'use client';
import { useState } from 'react';
import { apiFetch } from '../../lib/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const { token } = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      window.localStorage.setItem('mq_token', token);
      window.location.href = '/';
    } catch {
      setError('Correo o clave incorrectos');
    }
  }

  return (
    <div className="shell" style={{ maxWidth: 420, paddingTop: 80 }}>
      <div className="kicker">Panel de empresa</div>
      <h1>MetaQuest EPP</h1>
      <form onSubmit={submit} className="card">
        <label>Correo</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label>Clave</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        <button className="btn cta" type="submit">Ingresar</button>
      </form>
    </div>
  );
}
