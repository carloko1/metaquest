# MetaQuest EPP — Capacitacion en seguridad con realidad mixta

Plataforma para capacitar trabajadores en uso de EPP (Elementos de Proteccion Personal) y
prevencion de riesgos usando **Meta Quest 3 / 3S** en realidad mixta (passthrough).

## Estructura

| Carpeta | Que es |
|---------|--------|
| `unity/` | App para Quest 3 (Unity 6 + Meta XR SDK). Modulos de colocacion de EPP y deteccion de riesgos. |
| `api/` | API Fastify + PostgreSQL (multi-tenant por empresa). Recibe resultados de sesiones y emite certificados. |
| `web/` | Panel Next.js para empresas: trabajadores, cursos, resultados, certificados. |
| `docs/` | Alcance, arquitectura y marco normativo. |

## Arranque rapido (backend + panel)

```bash
docker compose up -d postgres
cd api && cp .env.example .env && npm install && npm run migrate && npm run dev   # :4000
cd web && npm install && npm run dev                                              # :3000
```

## App Quest

Ver `unity/README.md`. Requiere Unity 6 LTS con modulo Android Build Support y un Quest 3/3S
en modo desarrollador.

## Documentacion

- [Alcance del MVP](docs/ALCANCE.md)
- [Arquitectura](docs/ARQUITECTURA.md)
- [Marco normativo chileno](docs/NORMATIVA.md)
