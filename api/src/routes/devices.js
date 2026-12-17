import { pool } from '../db/pool.js';

// Emparejamiento de un visor Quest con una empresa.
// El panel genera un codigo de 6 digitos (POST /v1/devices/pairing-codes); el visor lo canjea aqui.
export default async function devices(app) {
  app.post('/v1/devices/pair', async (req, reply) => {
    const { code, device_name } = req.body || {};
    if (!/^\d{6}$/.test(String(code || ''))) return reply.code(400).send({ error: 'invalid_code' });

    const { rows } = await pool.query(
      `UPDATE devices SET paired_at = now(), name = COALESCE($2, name), pairing_code = NULL
         WHERE pairing_code = $1 AND pairing_expires_at > now()
       RETURNING id, tenant_id`,
      [code, device_name || null]
    );
    if (!rows[0]) return reply.code(404).send({ error: 'code_not_found_or_expired' });

    const token = app.jwt.sign({ kind: 'device', device_id: rows[0].id, tenant_id: rows[0].tenant_id });
    return { token, device_id: rows[0].id };
  });

  app.post('/v1/devices/pairing-codes', { preHandler: [app.authUser] }, async (req) => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const { rows } = await pool.query(
      `INSERT INTO devices (tenant_id, pairing_code, pairing_expires_at)
       VALUES ($1, $2, now() + interval '15 minutes') RETURNING id`,
      [req.user.tenant_id, code]
    );
    return { device_id: rows[0].id, code, expires_in_seconds: 900 };
  });
}
