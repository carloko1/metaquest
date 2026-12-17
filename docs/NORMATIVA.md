# Marco normativo chileno (referencia, validar con asesor legal / prevencionista)

- **Ley 16.744** — Seguro de accidentes del trabajo y enfermedades profesionales.
- **DS 44 (2024)** — Reglamento de gestion preventiva de riesgos laborales (reemplaza DS 40):
  obligacion de informar riesgos y capacitar. La plataforma debe dejar registro auditable
  (quien, cuando, que contenido, resultado).
- **DS 594** — Condiciones sanitarias y ambientales basicas en lugares de trabajo; EPP certificado.
- **Ley 19.628 / Ley 21.719** — Proteccion de datos personales (RUT, desempeno del trabajador).
  Minimizar datos, consentimiento informado, derechos ARCO, registro de accesos.
- **ISO 45001** — Sistema de gestion de SST (argumento comercial).
- **SENCE** — Codigo de curso para franquicia tributaria (fase 3).

## Implicancias en el producto
- `audit_log` inmutable para acciones sobre trabajadores y certificados.
- Certificado con hash SHA-256 y verificacion publica.
- Exportar historial de capacitaciones por trabajador (fiscalizacion / mutualidad).
