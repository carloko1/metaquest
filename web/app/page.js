'use client';
import { useEffect, useState } from 'react';
import { loadAll } from '../lib/api';
import TopBar from './TopBar';

export default function Dashboard() {
  const [me, setMe] = useState(null);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    (async () => {
      const r = await loadAll(['/auth/me', '/v1/sessions']);
      if (!r) return;
      setMe(r[0]);
      setSessions(r[1]?.sessions || []);
    })();
  }, []);

  const passed = sessions.filter((s) => s.passed).length;
  const avg = sessions.length ? Math.round(sessions.reduce((a, s) => a + (s.score || 0), 0) / sessions.length) : 0;

  return (
    <div className="shell">
      <TopBar tenant={me?.tenant_name} />
      <div className="kicker">Registro de capacitaciones</div>
      <div className="stats">
        <div className="card"><div className="kicker">Sesiones</div><div className="num">{sessions.length}</div></div>
        <div className="card"><div className="kicker">Aprobadas</div><div className="num">{passed}</div></div>
        <div className="card"><div className="kicker">Puntaje promedio</div><div className="num">{avg}</div></div>
      </div>
      <table>
        <thead>
          <tr><th>Fecha</th><th>RUT</th><th>Trabajador</th><th>Escenario</th><th>Puntaje</th><th>Estado</th></tr>
        </thead>
        <tbody>
          {sessions.map((s) => (
            <tr key={s.id}>
              <td className="mono">{s.ended_at ? new Date(s.ended_at).toLocaleString('es-CL') : '-'}</td>
              <td className="mono">{s.rut}</td>
              <td>{s.full_name || '-'}</td>
              <td>{s.scenario}</td>
              <td className="mono">{s.score}</td>
              <td><span className={`pill ${s.passed ? 'ok' : 'bad'}`}>{s.passed ? 'Aprobado' : 'Reprobado'}</span></td>
            </tr>
          ))}
          {sessions.length === 0 && (
            <tr><td colSpan={6}>Aun no hay sesiones. Empareja un visor en la seccion Visores.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
