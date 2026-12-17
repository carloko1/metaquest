// Uso: npm run create-admin -- "Nombre Empresa" admin@empresa.cl 'Clave123!'
import 'dotenv/config';
import { pool } from './pool.js';
import { hashPassword } from '../lib/password.js';

const [name, email, password] = process.argv.slice(2);
if (!name || !email || !password) {
  console.error('Uso: npm run create-admin -- "Empresa" email clave');
  process.exit(1);
}
const t = await pool.query('INSERT INTO tenants (name) VALUES ($1) RETURNING id', [name]);
await pool.query(
  "INSERT INTO users (tenant_id, email, password_hash, role) VALUES ($1, $2, $3, 'admin')",
  [t.rows[0].id, email, await hashPassword(password)]
);
console.log(`Empresa ${t.rows[0].id} creada con admin ${email}`);
await pool.end();
