import { createHash } from 'node:crypto';
import { withTenant } from '../db/pool.js';
import { cleanRut, validateRut } from '../lib/rut.js';
import { scorePpeSequence } from '../lib/scoring.js';

export default async function sessions(app) {
  // El visor envia el resultado completo de una sesion (se encola offline y se reintenta).
  // client_session_id hace la operacion idempotente.
  app.post('/v1/sessions', { preHandler: [app.authDevice] }, async (req, reply) => {
    const b = req.body || {};
    if (!validateRut(b.worker_rut)) return reply.code(422).send({ error: 'invalid_rut' });
    if (!b.client_session_id || !b.scenario_code) return reply.code(400).send({ error: 'missing_fields' });

    return withTenant(req.user.tenant_id, async (db) => {
      const sc = await db.query('SELECT id, pass_score, definition FROM scenarios WHERE code = $1 AND active', [b.scenario_code]);
      if (!sc.rows[0]) return reply.code(404).send({ error: 'scenario_not_found' });
      const scenario = sc.rows[0];

      const worker = await db.query(
        `INSERT INTO workers (tenant_id, rut) VALUES (current_setting('app.tenant_id')::uuid, $1)
         ON CONFLICT (tenant_id, rut) DO UPDATE SET rut = EXCLUDED.rut RETURNING id`,
        [cleanRut(b.worker_rut)]
      );

      const def = scenario.definition || {};
      const result = def.module === 'ppe_donning'
        ? scorePpeSequence({ expected: def.expected_order || [], actual: b.ppe_sequence || [], forbidden: def.forbidden_items || [] })
        : { score: Number(b.score) || 0 };
      const passed = result.score >= scenario.pass_score;

      const ins = await db.query(
        `INSERT INTO training_sessions
           (tenant_id, client_session_id, worker_id, scenario_id, device_id, started_at, ended_at, score, passed, result)
         VALUES (current_setting('app.tenant_id')::uuid, $1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (tenant_id, client_session_id) DO NOTHING
         RETURNING id`,
        [b.client_session_id, worker.rows[0].id, scenario.id, req.user.device_id,
         b.started_at, b.ended_at, result.score, passed, result]
      );
      if (!ins.rows[0]) return { duplicate: true };
      const sessionId = ins.rows[0].id;

      for (const ev of b.events || []) {
        await db.query(
          `INSERT INTO session_events (tenant_id, session_id, ts, verb, object, data)
           VALUES (current_setting('app.tenant_id')::uuid, $1, $2, $3, $4, $5)`,
          [sessionId, ev.ts, ev.verb, ev.object, ev.data || {}]
        );
      }

      let certificate = null;
      if (passed) {
        const payload = JSON.stringify({ sessionId, rut: cleanRut(b.worker_rut), scenario: b.scenario_code, score: result.score, ended_at: b.ended_at });
        const sha256 = createHash('sha256').update(payload).digest('hex');
        const cert = await db.query(
          `INSERT INTO certificates (tenant_id, session_id, sha256, payload)
           VALUES (current_setting('app.tenant_id')::uuid, $1, $2, $3) RETURNING id`,
          [sessionId, sha256, payload]
        );
        certificate = { id: cert.rows[0].id, sha256, verify_url: `${process.env.PUBLIC_BASE_URL}/verificar/${sha256}` };
      }

      await db.query(
        `INSERT INTO audit_log (tenant_id, actor, action, entity, entity_id)
         VALUES (current_setting('app.tenant_id')::uuid, $1, 'session.recorded', 'training_session', $2)`,
        [`device:${req.user.device_id}`, sessionId]
      );

      return reply.code(201).send({ session_id: sessionId, ...result, passed, certificate });
    });
  });

  // Listado para el panel.
  app.get('/v1/sessions', { preHandler: [app.authUser] }, async (req) => {
    return withTenant(req.user.tenant_id, async (db) => {
      const { rows } = await db.query(
        `SELECT s.id, s.ended_at, s.score, s.passed, w.rut, w.full_name, sc.title AS scenario
           FROM training_sessions s
           JOIN workers w ON w.id = s.worker_id
           JOIN scenarios sc ON sc.id = s.scenario_id
          ORDER BY s.ended_at DESC NULLS LAST LIMIT 200`
      );
      return { sessions: rows };
    });
  });
}
