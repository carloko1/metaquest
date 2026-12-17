# MetaQuest EPP

Capacitacion en EPP y seguridad laboral con Meta Quest 3/3S (realidad mixta). Monorepo:
`unity/` (app del visor), `api/` (Fastify + PostgreSQL), `web/` (panel Next.js 14), `docs/`.

## Comandos
```bash
docker compose up -d postgres                 # Postgres 16 en :5433
cd api && npm run migrate && npm run dev      # API :4000
cd api && npm test                            # pruebas (node:test)
cd api && npm run create-admin -- "Empresa" admin@empresa.cl 'Clave'
cd web && npm run dev                         # panel :3000
```

## Reglas
- **RLS**: tablas con tenant usan `FORCE ROW LEVEL SECURITY` y `current_tenant()`
  (`app.tenant_id`). Toda consulta sobre ellas va dentro de `withTenant()` (`api/src/db/pool.js`).
  `users` y `devices` NO tienen RLS: filtrar siempre por `tenant_id` explicito.
- **Roles de BD**: la API debe conectarse con un rol que NO sea superusuario ni dueno de las
  tablas (un superusuario se salta RLS). Las migraciones corren con el rol dueno.
  `verify_certificate()` es SECURITY DEFINER: su dueno necesita BYPASSRLS o ser superusuario.
- **Puntaje**: la regla vive en `api/src/lib/scoring.js` (oficial) y se replica en
  `unity/Assets/Scripts/Ppe/PpeDonningModule.cs` (`LocalScore`). Cambiar ambas juntas.
- **Escenarios**: el JSON de `unity/Assets/StreamingAssets/scenarios/` y la semilla de
  `api/migrations/002_seed_scenarios.sql` deben coincidir.
- **Idempotencia**: `POST /v1/sessions` usa `client_session_id`; el visor reintenta desde su cola offline.
- **JSX**: solo ASCII en texto JSX (sin tildes ni flechas); unicode solo en constantes JS.
- **Panel**: `Promise.allSettled` via `loadAll()`; ante 401 redirigir a `/login`.
- **Rewrite**: `/api-proxy` -> `INTERNAL_API_URL`, se fija en build-time.
- La app Unity no se compila en CI todavia: verificar en el editor tras tocar scripts de MRUK.

## API
```
POST /auth/login   GET /auth/me
POST /v1/devices/pairing-codes (usuario)   POST /v1/devices/pair (visor, publico)
GET  /v1/scenarios (usuario o visor)
POST /v1/sessions (visor)   GET /v1/sessions (usuario)
GET  /v1/public/certificates/:sha256 (publico)
```
