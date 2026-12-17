import { pool } from '../db/pool.js';
import { verifyPassword } from '../lib/password.js';

export default async function auth(app) {
  app.post('/auth/login', async (req, reply) => {
    const { email, password } = req.body || {};
    const { rows } = await pool.query(
      'SELECT id, tenant_id, role, password_hash FROM users WHERE LOWER(email) = LOWER($1)',
      [email || '']
    );
    const u = rows[0];
    if (!u || !(await verifyPassword(password || '', u.password_hash))) {
      return reply.code(401).send({ error: 'invalid_credentials' });
    }
    const token = app.jwt.sign({ kind: 'user', user_id: u.id, tenant_id: u.tenant_id, role: u.role }, { expiresIn: '12h' });
    return { token };
  });

  app.get('/auth/me', { preHandler: [app.authUser] }, async (req) => {
    const { rows } = await pool.query(
      `SELECT u.id, u.email, u.role, t.id AS tenant_id, t.name AS tenant_name
         FROM users u JOIN tenants t ON t.id = u.tenant_id
        WHERE u.id = $1 AND u.tenant_id = $2`,
      [req.user.user_id, req.user.tenant_id]
    );
    return rows[0] || {};
  });
}
