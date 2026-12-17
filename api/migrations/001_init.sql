-- Esquema inicial MetaQuest EPP. Multi-tenant con RLS forzado.
-- La API fija el tenant con: SELECT set_config('app.tenant_id', '<uuid>', true)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION current_tenant() RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('app.tenant_id', true), '')::uuid $$;

CREATE TABLE tenants (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  rut         text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Usuarios del panel (prevencionistas, administradores). Sin RLS: filtrar siempre por tenant_id.
CREATE TABLE users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid NOT NULL REFERENCES tenants(id),
  email          text NOT NULL,
  password_hash  text NOT NULL,
  role           text NOT NULL DEFAULT 'prevencionista' CHECK (role IN ('admin', 'prevencionista', 'lector')),
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX users_email_lower_uniq ON users (LOWER(email));

-- Visores emparejados. Sin RLS (el emparejamiento ocurre antes de conocer el tenant).
CREATE TABLE devices (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           uuid NOT NULL REFERENCES tenants(id),
  name                text,
  pairing_code        text,
  pairing_expires_at  timestamptz,
  paired_at           timestamptz,
  revoked_at          timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX devices_pairing_code_uniq ON devices (pairing_code) WHERE pairing_code IS NOT NULL;

CREATE TABLE workers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES tenants(id),
  rut         text NOT NULL,          -- limpio, sin puntos ni guion
  full_name   text,
  job_title   text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, rut)
);

-- tenant_id NULL = escenario global (catalogo base), visible para todos.
CREATE TABLE scenarios (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid REFERENCES tenants(id),
  code        text NOT NULL,
  title       text NOT NULL,
  module      text NOT NULL CHECK (module IN ('ppe_donning', 'hazard_hunt', 'industry')),
  version     int  NOT NULL DEFAULT 1,
  pass_score  int  NOT NULL DEFAULT 80 CHECK (pass_score BETWEEN 0 AND 100),
  definition  jsonb NOT NULL,
  active      boolean NOT NULL DEFAULT true,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX scenarios_code_uniq ON scenarios (COALESCE(tenant_id, '00000000-0000-0000-0000-000000000000'::uuid), code);

CREATE TABLE assignments (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid NOT NULL REFERENCES tenants(id),
  worker_id    uuid NOT NULL REFERENCES workers(id),
  scenario_id  uuid NOT NULL REFERENCES scenarios(id),
  due_at       timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE training_sessions (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id          uuid NOT NULL REFERENCES tenants(id),
  client_session_id  text NOT NULL,     -- generado en el visor, idempotencia
  worker_id          uuid NOT NULL REFERENCES workers(id),
  scenario_id        uuid NOT NULL REFERENCES scenarios(id),
  device_id          uuid REFERENCES devices(id),
  started_at         timestamptz,
  ended_at           timestamptz,
  score              int,
  passed             boolean,
  result             jsonb,
  created_at         timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, client_session_id)
);

-- Eventos estilo xAPI: actor implicito (worker de la sesion), verb, object.
CREATE TABLE session_events (
  id          bigserial PRIMARY KEY,
  tenant_id   uuid NOT NULL REFERENCES tenants(id),
  session_id  uuid NOT NULL REFERENCES training_sessions(id) ON DELETE CASCADE,
  ts          timestamptz NOT NULL,
  verb        text NOT NULL,     -- equipped, removed, identified, missed, completed
  object      text NOT NULL,     -- id del item o riesgo
  data        jsonb NOT NULL DEFAULT '{}'
);

CREATE TABLE certificates (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id   uuid NOT NULL REFERENCES tenants(id),
  session_id  uuid NOT NULL UNIQUE REFERENCES training_sessions(id),
  sha256      text NOT NULL UNIQUE,
  payload     text NOT NULL,
  pdf_key     text,
  issued_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id         bigserial PRIMARY KEY,
  tenant_id  uuid NOT NULL REFERENCES tenants(id),
  actor      text NOT NULL,
  action     text NOT NULL,
  entity     text,
  entity_id  uuid,
  at         timestamptz NOT NULL DEFAULT now()
);

-- RLS
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['workers','assignments','training_sessions','session_events','certificates','audit_log'] LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY tenant_isolation ON %I USING (tenant_id = current_tenant()) WITH CHECK (tenant_id = current_tenant())', t);
  END LOOP;
END $$;

ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE scenarios FORCE ROW LEVEL SECURITY;
CREATE POLICY scenarios_read ON scenarios FOR SELECT USING (tenant_id IS NULL OR tenant_id = current_tenant());
CREATE POLICY scenarios_write ON scenarios FOR ALL USING (tenant_id = current_tenant()) WITH CHECK (tenant_id IS NULL AND current_tenant() IS NULL OR tenant_id = current_tenant());

-- audit_log: solo insertar y leer (inmutable).
REVOKE UPDATE, DELETE ON audit_log FROM PUBLIC;

-- Verificacion publica: expone solo lo minimo, sin tenant fijado.
CREATE OR REPLACE FUNCTION verify_certificate(p_sha256 text)
RETURNS TABLE (issued_at timestamptz, scenario text, score int, company text, worker_rut_masked text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.issued_at, sc.title, s.score, t.name,
         '****' || right(w.rut, 4)
    FROM certificates c
    JOIN training_sessions s ON s.id = c.session_id
    JOIN scenarios sc ON sc.id = s.scenario_id
    JOIN workers w ON w.id = s.worker_id
    JOIN tenants t ON t.id = c.tenant_id
   WHERE c.sha256 = p_sha256
$$;
