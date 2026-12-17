import { pool } from '../db/pool.js';

export default async function certificates(app) {
  // Verificacion publica de un certificado por su hash (sin datos personales completos).
  app.get('/v1/public/certificates/:sha256', async (req, reply) => {
    const { rows } = await pool.query('SELECT * FROM verify_certificate($1)', [req.params.sha256]);
    if (!rows[0]) return reply.code(404).send({ valid: false });
    return { valid: true, ...rows[0] };
  });
}
