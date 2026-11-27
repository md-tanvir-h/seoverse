// Offline preview backend: fakes the Supabase REST + auth API in the browser.
// Data is kept in localStorage so edits survive a refresh. Only used when VITE_MOCK=true.
type Row = Record<string, unknown>;
const KEY = 'seoverse-preview-db';
let counter = 0;

function load(): Record<string, Row[]> {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}
function save(db: Record<string, Row[]>) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ }
}

const b64 = (o: unknown) => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const user = { id: 'preview-user', aud: 'authenticated', role: 'authenticated', email: 'demo@seoverse.app', app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() };
const makeSession = () => {
  const exp = Math.floor(Date.now() / 1000) + 3600 * 24 * 365;
  return { access_token: `${b64({ alg: 'none' })}.${b64({ sub: user.id, exp, role: 'authenticated' })}.sig`, token_type: 'bearer', expires_in: 3600 * 24 * 365, expires_at: exp, refresh_token: 'preview-refresh', user };
};

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

export const mockFetch: typeof fetch = async (input, init) => {
  const req = input instanceof Request ? input : null;
  const url = new URL(req ? req.url : String(input));
  const method = (init?.method || req?.method || 'GET').toUpperCase();

  if (url.pathname.startsWith('/auth/v1/')) {
    if (url.pathname.includes('/logout')) return new Response(null, { status: 204 });
    if (url.pathname.includes('/user')) return json(user);
    return json(makeSession());
  }

  const table = url.pathname.split('/rest/v1/')[1];
  if (!table) return json({}, 404);

  const db = load();
  const rows = (db[table] = db[table] || []);
  const eq: Record<string, string> = {};
  url.searchParams.forEach((v, k) => { if (v.startsWith('eq.')) eq[k] = v.slice(3); });
  const match = (r: Row) => Object.entries(eq).every(([k, v]) => String(r[k]) === v);

  if (method === 'GET' || method === 'HEAD') {
    let out = rows.filter(match);
    const ord = url.searchParams.get('order');
    if (ord) {
      const [col, dir] = ord.split('.');
      out = out.slice().sort((a, b) => String(a[col] ?? '').localeCompare(String(b[col] ?? '')) * (dir === 'desc' ? -1 : 1));
    }
    const lim = url.searchParams.get('limit');
    if (lim) out = out.slice(0, +lim);
    const range = `0-${Math.max(out.length - 1, 0)}/${out.length}`;
    return new Response(method === 'HEAD' ? null : JSON.stringify(out), { status: 200, headers: { 'content-type': 'application/json', 'content-range': range } });
  }

  let payload: unknown = [];
  const raw = init?.body ?? (req ? await req.clone().text() : undefined);
  if (typeof raw === 'string' && raw) payload = JSON.parse(raw);

  if (method === 'POST') {
    const list = (Array.isArray(payload) ? payload : [payload]) as Row[];
    list.forEach((r) => {
      r.id = r.id || crypto.randomUUID();
      r.created_at = r.created_at || new Date(Date.now() + counter++).toISOString();
      rows.push(r);
    });
    save(db);
    return json(list, 201);
  }
  if (method === 'PATCH') {
    rows.filter(match).forEach((r) => Object.assign(r, payload));
    save(db);
    return json([]);
  }
  if (method === 'DELETE') {
    db[table] = rows.filter((r) => !match(r));
    save(db);
    return json([]);
  }
  return json([]);
};
