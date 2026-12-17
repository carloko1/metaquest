import { withTenant } from '../db/pool.js';

export default async function scenarios(app) {
  // Escenarios disponibles para el tenant del visor o del usuario del panel.
  app.get('/v1/scenarios', { preHandler: [app.authAny] }, async (req) => {
    return withTenant(req.user.tenant_id, async (db) => {
      const { rows } = await db.query(
        `SELECT id, code, title, module, version, pass_score, definition
           FROM scenarios WHERE active ORDER BY module, title`
      );
      return { scenarios: rows };
    });
  });
}
