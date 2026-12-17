'use client';

export default function TopBar({ tenant }) {
  function logout() {
    window.localStorage.removeItem('mq_token');
    window.location.href = '/login';
  }
  return (
    <header className="top">
      <strong>MetaQuest EPP</strong>
      <nav>
        <a href="/">Capacitaciones</a>
        <a href="/dispositivos">Visores</a>
      </nav>
      <span style={{ marginLeft: 'auto' }} className="kicker">{tenant || ''}</span>
      <button className="btn" onClick={logout}>Salir</button>
    </header>
  );
}
