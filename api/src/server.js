import 'dotenv/config';
import Fastify from 'fastify';
import jwt from '@fastify/jwt';
import health from './routes/health.js';
import auth from './routes/auth.js';
import devices from './routes/devices.js';
import scenarios from './routes/scenarios.js';
import sessions from './routes/sessions.js';
import certificates from './routes/certificates.js';

export function buildApp(opts = {}) {
  const app = Fastify({ logger: opts.logger ?? true });
  app.register(jwt, { secret: process.env.JWT_SECRET || 'dev-secret' });

  const verify = (kind) => async (req, reply) => {
    try {
      await req.jwtVerify();
    } catch {
      return reply.code(401).send({ error: 'unauthorized' });
    }
    if (kind && req.user.kind !== kind) return reply.code(403).send({ error: 'forbidden' });
  };
  app.decorate('authUser', verify('user'));
  app.decorate('authDevice', verify('device'));
  app.decorate('authAny', verify(null));

  app.register(health);
  app.register(auth);
  app.register(devices);
  app.register(scenarios);
  app.register(sessions);
  app.register(certificates);
  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = buildApp();
  app.listen({ port: Number(process.env.PORT) || 4000, host: '0.0.0.0' });
}
