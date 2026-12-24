/* المزامنة: حساب برمز استعادة، والتقدم والقروبات على خادم MongoDB.
   يعرض للتطبيق الواجهة نفسها التي يجدها داخل Claude ‏(claude.use)، فيبقى app.js واحدًا في المكانين. */
{
const cfg = window.TIKRAR || {};
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { } },
};
const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const apiBase = () => {
  if (cfg.apiBase) return String(cfg.apiBase).replace(/\/$/, '');
  if (native) return '';
  if (location.protocol.startsWith('http')) {
    if (location.hostname.endsWith('github.io') || location.port === '5500') return 'http://127.0.0.1:8787';
    return '';
  }
  return '';
};
const url = path => `${apiBase()}${path}`;

let session = null;
try { session = JSON.parse(store.get('tikrar.session') || 'null'); } catch { session = null; }

async function req(path, opt = {}) {
  const headers = { ...(opt.body ? { 'Content-Type': 'application/json' } : {}), ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}) };
  const res = await fetch(url(path), { ...opt, headers });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const err = new Error(data.error || res.status); err.code = data.error || String(res.status); err.status = res.status; throw err; }
  return data;
}

function setSession(next) {
  session = next;
  store.set('tikrar.session', next ? JSON.stringify(next) : '');
}

const cloud = window.tikrarCloud = {
  missing: true,
  ready: null,
  req,
  user: () => session,
  async createAccount() {
    const data = await req('/v1/accounts', { method: 'POST' });
    setSession({ uid: data.accountId, token: data.token });
    return { user: session, recoveryCode: data.recoveryCode };
  },
  async restoreAccount(recoveryCode) {
    const data = await req('/v1/sessions', { method: 'POST', body: JSON.stringify({ recoveryCode }) });
    setSession({ uid: data.accountId, token: data.token });
    return session;
  },
  async signOut() { setSession(null); },
  async deleteAccount() {
    await req('/v1/account', { method: 'DELETE' });
    setSession(null);
  },
};

window.claude = {
  async use(name) {
    if (!session) return null;
    if (name === 'user') return { id: async () => session.uid };
    if (name !== 'db') return null;
    return {
      doc() {
        let timer = 0, stopped = false;
        const read = async () => {
          try {
            const data = await req('/v1/progress');
            return { exists: true, data: () => data, metadata: {} };
          } catch (e) {
            if (e.status === 404) return { exists: false, data: () => null, metadata: {} };
            throw e;
          }
        };
        return {
          async set(value) { await req('/v1/progress', { method: 'PUT', body: JSON.stringify(value) }); },
          async delete() {},
          onSnapshot(next, fail) {
            const tick = async () => {
              if (stopped) return;
              try { next(await read()); } catch (e) { fail?.(e); }
              timer = setTimeout(tick, 8000);
            };
            tick();
            return () => { stopped = true; clearTimeout(timer); };
          },
        };
      },
    };
  },
};

cloud.ready = (async () => {
  try {
    if (native && !cfg.apiBase) throw 0;
    const health = await fetch(url('/health'));
    if (!health.ok) throw 0;
    cloud.missing = false;
    return session;
  } catch {
    cloud.missing = true;
    return null;
  }
})();
}
