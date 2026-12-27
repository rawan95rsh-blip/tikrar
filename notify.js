{
const KEY = 'tikrar.note';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const save = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { } };
let prefs = load(), reminded = prefs.sent || '', token = prefs.token || '', timer = 0, waiting = '', prev = {}, pushOn = false;
const L = (a, e) => (window.L ? window.L(a, e) : a);
const native = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const plugin = name => native() && window.Capacitor.Plugins && window.Capacitor.Plugins[name];
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function copy() {
  return {
    title: L('ثَبِّت', 'Thabit'),
    remind: L('لم يُؤكَّد ورد اليوم.', 'Today’s portion is not confirmed.'),
    friend: name => L(`${name} أتم ورد اليوم.`, `${name} finished today’s portion.`),
  };
}

function decide(state, now = new Date(), sent = reminded) {
  if (!state.remind || state.demo || state.leave || state.done || !state.day) return 'off';
  const at = new Date(now); at.setHours(18, 0, 0, 0);
  if (now.getTime() >= at.getTime()) return sent === state.day ? 'off' : 'now';
  return 'wait';
}

async function permit(kind) {
  const local = plugin('LocalNotifications');
  if (local && kind === 'remind') {
    const p = await local.requestPermissions().catch(() => ({ display: 'denied' }));
    return p.display === 'granted';
  }
  const push = plugin('PushNotifications');
  if (push && kind === 'friends') {
    const p = await push.requestPermissions().catch(() => ({ receive: 'denied' }));
    const local = plugin('LocalNotifications');
    if (local) await local.requestPermissions().catch(() => { });
    return p.receive === 'granted';
  }
  if (typeof Notification === 'undefined') return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  return (await Notification.requestPermission()) === 'granted';
}

function ping(title, body, tag) {
  const local = plugin('LocalNotifications');
  if (local) { local.schedule({ notifications: [{ id: Math.floor(Math.random() * 1e8) + 2, title, body }] }).catch(() => { }); return; }
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try { new Notification(title, { body, tag, lang: document.documentElement.lang || 'ar' }); } catch { }
  }
}

async function arm(at, state) {
  const local = plugin('LocalNotifications');
  const text = copy();
  if (local) {
    await local.schedule({ notifications: [{ id: 1800, title: text.title, body: text.remind, schedule: { at, allowWhileIdle: true } }] }).catch(() => { });
    return;
  }
  clearTimeout(timer);
  timer = setTimeout(() => { if (decide(state, new Date(), reminded) === 'now') fire(state.day); }, Math.max(0, at.getTime() - Date.now()));
  if (!('serviceWorker' in navigator) || typeof TimestampTrigger !== 'function') return;
  try {
    const reg = await navigator.serviceWorker.register('sw.js');
    await reg.showNotification(text.title, { body: text.remind, tag: 'wird-' + state.day, showTrigger: new TimestampTrigger(at.getTime()) });
  } catch { }
}

async function cancel() {
  clearTimeout(timer); timer = 0;
  const local = plugin('LocalNotifications');
  if (local) await local.cancel({ notifications: [{ id: 1800 }] }).catch(() => { });
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const notes = await reg?.getNotifications?.({ includeTriggered: true }) || [];
    notes.filter(n => String(n.tag || '').startsWith('wird-')).forEach(n => n.close());
  } catch { }
}

function fire(day) {
  const text = copy();
  reminded = day; prefs.sent = day; save(prefs);
  ping(text.title, text.remind, 'wird-' + day);
}

async function sync(state) {
  const mode = decide({ ...state, remind: !!prefs.remind });
  if (mode === 'off') { waiting = ''; await cancel(); return; }
  if (mode === 'now') { waiting = ''; await cancel(); if (reminded !== state.day) fire(state.day); return; }
  const key = state.day + (document.documentElement.lang || 'ar');
  if (waiting === key) return;
  waiting = key;
  const at = new Date(); at.setHours(18, 0, 0, 0);
  await arm(at, { ...state, remind: true });
}

async function register(on) {
  const push = plugin('PushNotifications');
  if (!push || !window.tikrarCloud?.user?.()) return;
  if (!pushOn) {
    pushOn = true;
    push.addListener('registration', ev => {
      token = String(ev.value || '').replace(/[^0-9a-f]/gi, '').toLowerCase(); prefs.token = token; save(prefs);
      if (prefs.friends) window.tikrarCloud.req('/v1/push', { method: 'POST', body: JSON.stringify({ token, on: true }) }).catch(() => { });
    });
  }
  if (!on) {
    if (token) window.tikrarCloud.req('/v1/push', { method: 'POST', body: JSON.stringify({ token, on: false }) }).catch(() => { });
    return;
  }
  await push.register().catch(() => { });
}

function friends(list, demo) {
  const next = {};
  for (const f of list || []) if (f && f.live && f.id) next[f.id] = f.last || '';
  const day = dayKey();
  if (prefs.friends && !demo && (native() || (typeof Notification !== 'undefined' && Notification.permission === 'granted'))) {
    const text = copy();
    for (const id of Object.keys(next)) {
      if (next[id] === day && prefs.seen?.[id] !== day) {
        prefs.seen = { ...(prefs.seen || {}), [id]: day };
        ping(text.title, text.friend((list.find(f => f.id === id) || {}).name || ''), 'friend-' + id + '-' + day);
      }
    }
    save(prefs);
  }
  prev = next;
}

window.Notes = {
  on: () => ({ remind: !!prefs.remind, friends: !!prefs.friends }),
  decide,
  async toggle(el) {
    const kind = el.id === 'f-remind' ? 'remind' : 'friends';
    if (el.checked && !(await permit(kind))) {
      el.checked = false;
      window.toast?.(L('تعذّر الإذن. اسمح بالإشعارات من إعدادات الجهاز ثم أعد المحاولة.', 'Permission was not granted. Allow notifications in the device settings and try again.'));
      return;
    }
    prefs[kind] = el.checked; save(prefs);
    if (kind === 'friends') await register(el.checked);
    window.Notes.hook?.();
  },
  sync, friends,
  boot() { if (prefs.friends) register(true); },
};
}
