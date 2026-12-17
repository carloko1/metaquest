const BASE = '/api-proxy';

export function getToken() {
  return typeof window === 'undefined' ? null : window.localStorage.getItem('mq_token');
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const res = await fetch(BASE + path, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${data.error || ''}`.trim());
  return data;
}

// Carga varios endpoints sin que uno caido bloquee al resto. Redirige a /login ante un 401.
export async function loadAll(calls) {
  const results = await Promise.allSettled(calls.map((c) => apiFetch(c)));
  if (results.some((r) => r.status === 'rejected' && String(r.reason).includes('401'))) {
    window.location.href = '/login';
    return null;
  }
  results.forEach((r, i) => r.status === 'rejected' && console.warn(`Fallo ${calls[i]}:`, r.reason));
  return results.map((r) => (r.status === 'fulfilled' ? r.value : null));
}
