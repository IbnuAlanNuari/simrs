/** Basis URL API. Kosongkan untuk pakai proxy Vite (`/api` → backend). */
const raw = import.meta.env.VITE_API_BASE_URL;
const base = raw === undefined || raw === '' ? '' : String(raw).replace(/\/$/, '');

export function apiUrl(path) {
  const p = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${p}` : p;
}
