async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, { ...options, headers:{ 'Content-Type':'application/json', ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}
export async function fetchMovies({ page = 1, limit = 500, q = '', genre = '', status = '' } = {}) {
  const params = new URLSearchParams({ page:String(page), limit:String(limit) });
  if (q) params.set('q', q); if (genre && genre !== 'all') params.set('genre', genre); if (status && status !== 'all') params.set('status', status);
  return request(`/movies?${params}`);
}
export const syncMovies = () => request('/sync', { method:'POST' });
export const saveSources = (id, sources) => request(`/movies/${encodeURIComponent(id)}/sources`, { method:'POST', body:JSON.stringify({ sources }) });
export const setDubStatus = (id, status, verified) => request(`/movies/${encodeURIComponent(id)}/dub-status`, { method:'PATCH', body:JSON.stringify({ status, verified }) });
