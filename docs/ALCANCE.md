# Alcance del MVP

## Objetivo
Que un trabajador complete una capacitacion practica de EPP en Quest 3, que el resultado quede
registrado de forma auditable y que la empresa obtenga un certificado verificable.

## Modulos

### M1 — Colocacion y retiro de EPP (prototipo, fase 1)
- Items virtuales sobre una mesa real (detectada con MR Utility Kit): casco, lentes de seguridad,
  protector auditivo, mascarilla, guantes, chaleco reflectante, arnes.
- El trabajador los toma con las manos (hand tracking) y los "se pone".
- Se evalua: orden correcto, items omitidos, items incorrectos para la tarea, tiempo.
- Retiro (doffing) en orden inverso cuando aplica (ej. guantes antes que mascarilla).

### M2 — Deteccion de riesgos en el entorno (MVP)
- Sobre la sala real se colocan riesgos virtuales (derrame, cable expuesto, carga suspendida,
  extintor bloqueado, borde sin baranda).
- El trabajador los senala dentro de un tiempo limite. Se registran aciertos, falsos positivos, tiempo.

### M3 — Escenarios por rubro (MVP)
- Trabajo en altura, espacio confinado, sustancias peligrosas, bloqueo y etiquetado (LOTO).
- Cada escenario es un JSON (`unity/Assets/StreamingAssets/scenarios/`), luego servido por la API.

### M4 — Evaluacion y certificado (MVP)
- Puntaje 0-100, umbral de aprobacion por escenario.
- Certificado PDF con hash SHA-256 y URL de verificacion publica.

## Fuera de alcance del MVP
- Ray-Ban Meta / deteccion de EPP real con vision (fase 2).
- Multijugador / instructor remoto.
- Integracion SENCE (fase 3).

## Etapas
| Etapa | Duracion | Entregable |
|-------|----------|-----------|
| Prototipo | 4-6 semanas | M1 en Quest 3, resultados en JSON local |
| MVP | 8-10 semanas | M1-M4 + API + panel web + certificado |
| Piloto | 4 semanas | 1 empresa / mutualidad, 20-50 trabajadores |
| Fase 2 | por definir | Ray-Ban Meta: verificacion de EPP en terreno |
