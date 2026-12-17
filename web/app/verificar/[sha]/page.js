// Pagina publica de verificacion de certificados (se renderiza en el servidor).
const API = process.env.INTERNAL_API_URL || 'http://127.0.0.1:4000';

export default async function Verificar({ params }) {
  let data = { valid: false };
  try {
    const res = await fetch(`${API}/v1/public/certificates/${encodeURIComponent(params.sha)}`, { cache: 'no-store' });
    if (res.ok) data = await res.json();
  } catch (err) {
    console.error("verificar: API no disponible", err.message);
  }

  return (
    <div className="shell" style={{ maxWidth: 560, paddingTop: 60 }}>
      <div className="kicker">Verificacion de certificado</div>
      {data.valid ? (
        <div className="card">
          <span className="pill ok">Certificado valido</span>
          <h2>{data.scenario}</h2>
          <p>Empresa: {data.company}</p>
          <p>Trabajador: <span className="mono">{data.worker_rut_masked}</span></p>
          <p>Puntaje: <span className="mono">{data.score}</span></p>
          <p>Emitido: <span className="mono">{new Date(data.issued_at).toLocaleString('es-CL')}</span></p>
        </div>
      ) : (
        <div className="card">
          <span className="pill bad">No encontrado</span>
          <p>No existe un certificado con este codigo.</p>
        </div>
      )}
      <p className="mono" style={{ fontSize: 11, wordBreak: 'break-all' }}>{params.sha}</p>
    </div>
  );
}
