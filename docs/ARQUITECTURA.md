# Arquitectura

```
Quest 3 / 3S  (Unity 6 + Meta XR SDK: Interaction SDK, MR Utility Kit, Passthrough)
   |  1. login de dispositivo (codigo de emparejamiento)
   |  2. GET escenarios asignados
   |  3. POST eventos y resultado de sesion
   v
API Fastify (Node 20)  ---  PostgreSQL 16 (RLS por tenant)
   |                    \--  almacenamiento de certificados (S3/MinIO)
   v
Panel web Next.js (empresas, prevencionistas)
```

## Decisiones
- **Multi-tenant**: cada empresa es un `tenant`. Todas las tablas llevan `tenant_id` y RLS.
- **Dispositivos**: un Quest se empareja con un tenant via codigo de 6 digitos; recibe un token
  de dispositivo (no credenciales de usuario). El trabajador se identifica por RUT en el visor.
- **Eventos**: formato inspirado en xAPI (`actor`, `verb`, `object`, `result`) para poder
  exportar a un LMS mas adelante.
- **Escenarios como datos**: el contenido (items, orden esperado, riesgos, umbral) es JSON
  versionado; agregar un curso no requiere recompilar la app.
- **Offline-first en el visor**: los resultados se encolan localmente y se envian cuando hay red.

## Modelo de datos (resumen)
`tenants`, `users` (panel), `workers` (trabajadores, RUT), `devices`, `scenarios`,
`assignments`, `training_sessions`, `session_events`, `certificates`, `audit_log`.
Ver `api/migrations/001_init.sql`.
