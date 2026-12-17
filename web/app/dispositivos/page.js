'use client';
import { useEffect, useState } from 'react';
import { apiFetch, loadAll } from '../../lib/api';
import TopBar from '../TopBar';

export default function Dispositivos() {
  const [me, setMe] = useState(null);
  const [pairing, setPairing] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const r = await loadAll(['/auth/me']);
      if (r) setMe(r[0]);
    })();
  }, []);

  async function newCode() {
    setError('');
    try {
      setPairing(await apiFetch('/v1/devices/pairing-codes', { method: 'POST' }));
    } catch (e) {
      if (String(e).includes('401')) window.location.href = '/login';
      else setError('No se pudo generar el codigo');
    }
  }

  return (
    <div className="shell">
      <TopBar tenant={me?.tenant_name} />
      <div className="kicker">Emparejar visor Meta Quest</div>
      <div className="card" style={{ marginTop: 16 }}>
        <p>Genera un codigo y escribelo en el visor, en la pantalla Emparejar. El codigo vence en 15 minutos.</p>
        {pairing && <div className="code">{pairing.code}</div>}
        {error && <p className="error">{error}</p>}
        <button className="btn cta" onClick={newCode}>Generar codigo</button>
      </div>
    </div>
  );
}
