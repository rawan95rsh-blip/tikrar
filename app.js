{
const E = window.Engine, M = window.Mushaf;
const $ = (q, r = document) => r.querySelector(q);
/* اللغة: L يختار النص بحسب لغة الواجهة، ونص المصحف والتفسير عربي دائمًا */
let lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
const L = window.L = (a, e) => lang === 'en' ? e : a;
const arDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
const ar = window.ar = n => lang === 'en' ? String(n) : arDigits(n);
const dateFmt = o => new Intl.DateTimeFormat(L('ar', 'en-GB'), { ...o, numberingSystem: L('arab', 'latn') });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IC = {
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l5 5L19 7"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  now: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="5"/></svg>',
  logo: '<svg viewBox="8 12.5 84 71.5"><path fill="currentColor" d="M10 21C26 13 42 15 50 26C58 15 74 13 90 21V24.5C74 16.5 58 18.5 50 29.5C42 18.5 26 16.5 10 24.5ZM10 33C26 25 42 27 50 38C58 27 74 25 90 33V42.5C74 34.5 58 36.5 50 47.5C42 36.5 26 34.5 10 42.5ZM10 51C26 43 42 45 50 56C58 45 74 43 90 51V75C74 67 58 69 50 80C42 69 26 67 10 75Z"/></svg>',
  mark: '<svg viewBox="8 12.5 84 71.5"><path fill="#A07F5E" d="M10 21C26 13 42 15 50 26C58 15 74 13 90 21V24.5C74 16.5 58 18.5 50 29.5C42 18.5 26 16.5 10 24.5Z"/><path fill="#D0AE86" d="M10 33C26 25 42 27 50 38C58 27 74 25 90 33V42.5C74 34.5 58 36.5 50 47.5C42 36.5 26 34.5 10 42.5Z"/><path fill="#FAF6EF" d="M10 51C26 43 42 45 50 56C58 45 74 43 90 51V75C74 67 58 69 50 80C42 69 26 67 10 75Z"/></svg>',
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/></svg>',
  log: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  explore: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="6" r="2.5"/><circle cx="6" cy="16" r="2.5"/><circle cx="18" cy="16" r="2.5"/><path d="M9.4 7.8a7 7 0 0 0-3.2 4.4M14.6 7.8a7 7 0 0 1 3.2 4.4M9 18.6a7.4 7.4 0 0 0 6 0"/></svg>',
  plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4"/></svg>',
  go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  prefs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>',
};
let RECITERS, TAFSIR, NAMES, VIEWS, ENV, TRACK_NAMES;
function words() {
  RECITERS = {
    ayyub: [L('محمد أيوب', 'Muhammad Ayyub'), 'https://cdn.mp3quran.net/audio/muhammad-ayyub/r1/'],
    hudhaifi: [L('علي الحذيفي', 'Ali Al-Hudhaifi'), 'https://cdn.mp3quran.net/audio/ali-hudhaifi/r1/'],
    akhdar: [L('إبراهيم الأخضر', 'Ibrahim Al-Akhdar'), 'https://cdn.mp3quran.net/audio/ibrahim-akhdar/r1/'],
  };
  TAFSIR = {
    m: [L('التفسير الميسر', 'Al-Muyassar'), 3, 'https://tikrar.net/document/tfseer_moyssr.pdf', L('الميسر', 'Al-Muyassar')],
    k: [L('المختصر في التفسير', 'Al-Mukhtasar'), 4, 'https://tikrar.net/document/mukhtsr_tafseer.pdf', L('المختصر', 'Al-Mukhtasar')],
  };
  NAMES = L({ yesterday: 'تكرار الأمس', listen: 'السماع', tafsir: 'التفسير', record: 'التسجيل', repeat: 'التكرار', rabt: 'الربط', review: 'المراجعة' },
    { yesterday: 'Yesterday’s portion', listen: 'Listening', tafsir: 'Tafsir', record: 'Recording', repeat: 'Repetition', rabt: 'Linking', review: 'Review' });
  VIEWS = L({ today: 'اليوم', log: 'السجل', explore: 'اكسبلور', prefs: 'الضبط' }, { today: 'Today', log: 'Log', explore: 'Explore', prefs: 'Settings' });
  ENV = L(['مكان هادئ وتركيز تام', 'صوت مسموع', 'لا تكرار ولا ربط في السيارة أو الطريق', 'لا مصحف بعد التسجيل'],
    ['A quiet place and full focus', 'An audible voice', 'No repetition or linking in the car or on the road', 'No mushaf after recording']);
  TRACK_NAMES = L({ h: 'نصف وجه يوميًا', 1: 'وجه واحد يوميًا', 2: 'وجهان يوميًا', 3: 'ثلاثة أوجه يوميًا', 4: 'أربعة أوجه يوميًا' },
    { h: 'Half a page a day', 1: 'One page a day', 2: 'Two pages a day', 3: 'Three pages a day', 4: 'Four pages a day' });
  const h = document.documentElement; h.lang = lang; h.dir = L('rtl', 'ltr');
  document.title = L('ثَبِت، رفيق الحفظ والإتقان', 'Thabit, your memorisation companion');
  $('#nav').setAttribute('aria-label', L('أقسام التطبيق', 'App sections'));
}
words();
const IDLE = 10 * 60e3; // انقطاع أطول من هذا ينهي جلسة التكرار

/* ---------- الحالة والحفظ ---------- */
const LS = 'tikrar.v1', LSD = 'tikrar.demo';
let G; // القروبات، تُنشأ بعد تعريف الواجهة كلها
let S = null, demo = false, real = null, off = 0;
const load = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const store = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { } };
const clock = () => Date.now() + (demo ? off * 864e5 : 0);
const now = () => new Date(clock());
const today = () => E.key(now());

/* الدخول والخروج: في الموقع المستقل حساب برمز استعادة، وداخل Claude حساب Claude. الخروج يمحو نسخة هذا الجهاز بعد التأكد من حفظها. */
const flag = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) === '1'; v ? localStorage.setItem(k, '1') : localStorage.removeItem(k); } catch { return false; } };
// في الموقع المستقل يوفر cloud.js حساب المزامنة؛ وداخل Claude لا وجود له
const cloud = window.tikrarCloud;
let out = !cloud && flag('tikrar.out'), entered = !!cloud || flag('tikrar.in'), parked = null, unsub = null;
let doc = null, dbState = 'wait', saving = false, dirty = false, saveT = 0;
function save() {
  S.upd = Date.now(); if (!demo) G.publish();
  if (demo) return store(LSD, { S, off });
  store(LS, S); dirty = true; clearTimeout(saveT); saveT = setTimeout(push, 1200);
}
async function push() {
  if (!doc || dbState !== 'on' || saving || !dirty) return;
  const s = demo ? real : S; if (!s) return;
  saving = true; dirty = false;
  try { await doc.set({ upd: s.upd, json: JSON.stringify(s) }); }
  catch { dirty = true; setTimeout(push, 15000); }
  saving = false; if (dirty) push();
}
// لكل حساب نسخته على الجهاز: نسخة الحساب السابق تُنحّى ولا تختلط بغيرها
function own(uid) {
  let was = null; try { was = localStorage.getItem('tikrar.uid'); localStorage.setItem('tikrar.uid', uid); } catch { }
  if (was && was !== uid) { store(LS + '.' + was, load(LS)); store(LS, load(LS + '.' + uid)); store(LS + '.' + uid, null); store(LSD, null); }
}
async function connect() {
  const t = setTimeout(() => { if (dbState === 'wait') { dbState = 'off'; draw(); } }, 8000);
  try {
    const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]);
    const id = await user?.id(); if (!db || !id) throw 0;
    doc = db.doc('data/users/' + id + '/state');
    unsub = doc.onSnapshot(snap => {
      if (!snap.exists && snap.metadata?.fromCache) return;
      clearTimeout(t); const first = dbState !== 'on'; dbState = 'on';
      let r = null; try { r = snap.exists ? JSON.parse(snap.data().json) : null; } catch { }
      if (out) { parked = r; return drawEntry(); }
      const mine = demo ? real : S;
      if (r && (!mine || (first && mine.tentative) || r.upd > mine.upd)) {
        if (demo) real = r; else { if (rec) return; S = r; store(LS, S); draw(); }
      } else {
        if (mine?.tentative) delete mine.tentative;
        if (mine && (!r || mine.upd > r.upd)) { dirty = true; push(); }
        if (!mine && first) draw();
      }
    }, () => { clearTimeout(t); if (dbState !== 'on') { dbState = 'off'; draw(); } });
  } catch { clearTimeout(t); dbState = 'off'; draw(); }
}

/* ---------- حسابات اليوم ---------- */
function newProg() { return { date: today(), leave: false, env: false, done: {}, cnt: {}, tiles: {} }; }
function sync() { // يبدأ يومًا جديدًا عند منتصف الليل
  if (S && S.prog?.date !== today()) {
    const had = S.prog && !committed(S.prog.date) && Object.keys(S.prog.done).length;
    S.prog = newProg(); save(); return had ? 'late' : 'new';
  }
}
const committed = (k = today()) => S.last >= k;
const plan = () => E.dayPlan(S.track, S.n, S.rev, S.prog.leave, E.mark(S.log, E.add(today(), -1)) !== 'd');
const steps = pl => E.steps(S.track, pl);
// اسم المسار: السرعة، ومعها ما اختير من سور وأجزاء
const itemName = x => x[0] === 'j' ? L(`الجزء ${ar(x.slice(1))}`, `Juz ${x.slice(1)}`) : L('سورة ', 'Surah ') + M.sura(x.slice(1));
const scopeName = t => { const a = E.items(t).map(itemName), k = a.length > 3 ? 2 : 3; return a.slice(0, k).join(L('، ', ', ')) + (a.length > k ? L(`، و${ar(a.length - k)} غيرها`, ` and ${a.length - k} more`) : ''); };
const trackName = t => TRACK_NAMES[E.base(t)] + (E.scope(t) ? L('، ', ', ') + scopeName(t) : '');
// مواضع متصلة من الأوجه: الاختيار الحر قد يقفز من موضع إلى آخر
const runs = parts => { const R = []; for (const x of parts) { const r = R.at(-1), z = r?.at(-1); z && (x.p === z.p + 1 || x.p === z.p) ? r.push(x) : R.push([x]); } return R; };
const partName = x => x.h ? L(`${x.h === 1 ? 'النصف الأول' : 'النصف الثاني'} من الوجه ${ar(x.p)}`, `Page ${x.p}, ${x.h === 1 ? 'first' : 'second'} half`) : L(`الوجه ${ar(x.p)}`, `Page ${x.p}`);
function unitName(lo, hi = lo, track = S?.track ?? '1') {
  const U = E.units(track), a = U[lo - 1][0], b = U[hi - 1].at(-1);
  if (a === b) return partName(a);
  const R = E.scope(track) ? runs(U.slice(lo - 1, hi).flat()) : [];
  if (R.length > 1) {
    const n = E.pages(track, lo, hi), A = R.slice(0, 3).map(r => { const [x, y] = [r[0].p, r.at(-1).p]; return x === y ? ar(x) : L(`${ar(x)} إلى ${ar(y)}`, `${x} to ${y}`); });
    return R.length > 3 ? L(`${ar(n)} وجهًا من مواضع مختلفة`, `${n} pages from different places`) : L('الأوجه ', 'Pages ') + A.join(L('، ثم ', ', then '));
  }
  if (a.p === b.p) return L(`الوجه ${ar(a.p)}`, `Page ${a.p}`);
  const e = (x, end) => ar(x.p) + (x.h === (end ? 1 : 2) ? (end ? L(' (نصفه الأول)', ' (first half)') : L(' (نصفه الثاني)', ' (second half)')) : '');
  return L(`من الوجه ${e(a)} إلى ${e(b, 1)}`, `Pages ${e(a)} to ${e(b, 1)}`);
}
const short = (lo, hi) => { const U = E.units(S.track), a = U[lo - 1][0], b = U[hi - 1].at(-1); if (E.scope(S.track)) { const R = runs(U.slice(lo - 1, hi).flat()); if (R.length > 1) return R.length > 2 ? [ar(E.pages(S.track, lo, hi)), L('وجهًا', 'pages')] : [R.map(r => r[0].p === r.at(-1).p ? ar(r[0].p) : ar(r[0].p) + '–' + ar(r.at(-1).p)).join(L('، ', ', ')), '']; } return a.p === b.p ? [ar(a.p), a === b && a.h ? (a.h === 1 ? L('النصف ١', '1st half') : L('النصف ٢', '2nd half')) : ''] : [ar(a.p) + '–' + ar(b.p), '']; };
const nPages = r => ar(E.pages(S.track, r.lo, r.hi));
const suraOf = (() => { const m = {}, name = p => m[p] ? L('سورة ', 'Surah ') + m[p].map(M.sura).join(L('، ', ', ')) : ''; return p => { if (!m[p]) M.page(p).then(g => { m[p] = [...new Set(g.v.map(v => v[0]))]; document.querySelectorAll(`[data-sura="${p}"]`).forEach(e => e.textContent = name(p)); }).catch(() => { }); return name(p); }; })();
const months = () => { const a = []; let m = S.start.slice(0, 7); const e = today().slice(0, 7); while (m <= e) { a.push(m); const d = E.parse(m + '-01'); d.setMonth(d.getMonth() + 1); m = E.key(d).slice(0, 7); } return a; };
const absent = m => E.absences(S.log, S.start, today(), m);
const limitsText = x => { const l = E.limits(x); return l.min === 30 ? L('من نصف دقيقة إلى دقيقة', 'half a minute to one minute') : L('من دقيقة إلى دقيقة ونصف', 'one to one and a half minutes'); };
const mmss = s => { s = Math.max(0, Math.floor(s)); return ar(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); };
const maxOf = x => E.limits(x).max + (S.grace ? 5 : 0);

/* ---------- واجهة عامة ---------- */
// النهاري والليلي: يتبع الجهاز حتى تختار، ثم يُحفظ اختيارك على هذا الجهاز
const isDark = () => { const d = document.documentElement.dataset; return (d.mode || d.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark'; };
const applyMode = () => document.documentElement.style.setProperty('color-scheme', isDark() ? 'dark' : 'light', 'important'); // لأدوات المتصفح نفسها كالقوائم
applyMode();
const seg = (label, act, val, opts, cls = '') => `<div class="set ${cls}"><span>${label}</span><div class="seg" role="group" aria-label="${label}">${opts.map(([v, t, ic]) => `<button type="button" data-a="${act}" data-v="${v}" aria-pressed="${v === val}" ${act === 'lang' ? `lang="${v}"` : ''} ${ic ? `aria-label="${t}" title="${t}"` : ''}>${ic || t}</button>`).join('')}</div></div>`;
const modeSeg = () => seg(L('المظهر', 'Appearance'), 'mode', isDark() ? 'dark' : 'light', [['light', L('نهاري', 'Light'), IC.sun], ['dark', L('ليلي', 'Dark'), IC.moon]], 'mini');
const langSeg = () => seg(L('اللغة', 'Language'), 'lang', lang, [['ar', 'العربية', 'ع'], ['en', 'English', 'EN']], 'mini');
const syncMode = () => { applyMode(); document.querySelectorAll('[data-a=mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (isDark() ? 'dark' : 'light'))); };
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', syncMode);
new MutationObserver(syncMode).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
/* الحركة: قصيرة، وتتوقف كلها عند تفعيل تقليل الحركة في الجهاز */
const calm = matchMedia('(prefers-reduced-motion:reduce)'), SPRING = 'cubic-bezier(.34,1.5,.64,1)', EASE = 'cubic-bezier(.2,.8,.2,1)';
const anim = (e, frames, ms = 280, easing = EASE) => e && !calm.matches && e.animate(frames, { duration: ms, easing });
const pop = (e, from = .6) => anim(e, [{ transform: `scale(${from})` }, { transform: 'scale(1)' }], 380, SPRING);
const rise = e => anim(e, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], 340);
const shake = e => anim(e, [0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), 320, 'ease-out');
const slide = (e, dir) => anim(e, [{ opacity: 0, transform: `translateX(${dir * L(-1, 1) * 36}px)` }, { opacity: 1, transform: 'none' }], 300); // dir: ‏1 للتالي و‎-1 للسابق
let toastT = 0;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 5200); }
function dialog(html, on) {
  const d = $('#dlg'); d.className = ''; d.style.translate = ''; d.innerHTML = `<div class="in">${html}</div>`; d.oncancel = null; if (!d.open) d.showModal();
  d.onclick = ev => { const b = ev.target.closest('[data-x]'); if (b) { if (b.dataset.x === 'close') d.close(); else on?.(b.dataset.x, d, b); } else if (ev.target === d && d.className === 'sheet') d.close(); };
  return d;
}
// صفحة «خطتي» فرعية داخل الضبط: لها رابطها، ويبقى قسم الضبط هو المحدد في الشريط
// وصفحة القروب فرعية داخل اكسبلور: ‎#g-<معرّفه>
const PARENT = { 'my-plan': 'prefs', group: 'explore' }, up = p => PARENT[p] || p;
const page = () => { const h = location.hash.slice(1); return VIEWS[h] || h === 'my-plan' ? h : h.startsWith('g-') ? 'group' : 'today'; };
const view = () => up(page());
const PAGES = ['today', 'log', 'explore', 'group', 'prefs', 'my-plan'], TABS = PAGES.filter(p => !PARENT[p]);
let shown = 'today';
addEventListener('hashchange', () => {
  const dir = Math.sign(PAGES.indexOf(page()) - PAGES.indexOf(shown)), tab = view() !== up(shown), was = $('#nav [aria-current]')?.getBoundingClientRect().left;
  $('#main').style.transform = ''; draw(); scrollTo(0, 0); shown = page();
  if (!dir || !S) return; slide($('#main'), dir);
  const n = tab && $('#nav [aria-current]'); if (n && was != null) { anim($('i', n), [{ transform: `translateX(${was - n.getBoundingClientRect().left}px)` }, { transform: 'none' }], 340); pop($('svg', n), .75); }
});

function draw() {
  document.body.classList.toggle('demo', demo); $('#demo').hidden = !demo;
  if (!S) {
    $('#nav').hidden = true; $('#top').innerHTML = '';
    if (out) return drawEntry(); if (dbState === 'wait') return $('#main').innerHTML = `<div class="wait">${IC.logo}<p>${L('بسم الله، جارٍ فتح خطتك…', 'Opening your plan…')}</p></div>`; return entered ? drawJoin() : drawEntry();
  }
  const late = sync(); if (late === 'late') toast(L(`انتصف الليل وبدأ يوم جديد. لم يُؤكَّد برنامج أمس.`, `Midnight passed and a new day began. Yesterday was not confirmed.`));
  if (demo) $('#demo').innerHTML = `<div class="row"><b>${L(`وضع التجربة`, `Demo mode`)}</b><button data-a="d-step">${L(`أنجز الخطوة`, `Finish step`)}</button><button data-a="d-next">${L(`اليوم التالي`, `Next day`)}</button><button data-a="d-33">${L(`اليوم ٣٣`, `Day 33`)}</button><button data-a="d-exit">${L(`خروج`, `Exit`)}</button></div>`;
  const v = view(); $('#nav').hidden = false;
  $('#nav').innerHTML = Object.entries(VIEWS).map(([k, n]) => `<a href="#${k}" ${k === v ? 'aria-current="page"' : ''}>${k === v ? '<i></i>' : ''}${IC[k]}${n}</a>`).join('');
  drawTop(v); ({ today: () => { drawToday(); drawCrew(); }, log: drawLog, explore: G.draw, prefs: drawPrefs })[v]();
  G.start(); G.badge(); tick(); checkExclusion();
}

const ringDir = c => L(`matrix(0 -1 -1 0 ${2 * c} ${2 * c})`, `rotate(-90 ${c} ${c})`); // الحلقة تمتلئ مع اتجاه القراءة
function drawTop(v) {
  const m = today().slice(0, 7), a = absent(m); let w = '';
  if (a > E.MAX_ABSENT) w = `<div class="warn red"><div class="in">${L(`${ar(a)} أيام بلا تأكيد هذا الشهر، والمسموح ٣.`, `${a} unconfirmed days this month. The limit is 3.`)}</div></div>`;
  else if (a) w = `<div class="warn"><div class="in">${L(`${ar(a)} من ٣ أيام غياب مسموحة هذا الشهر`, `${a} of 3 allowed missed days this month`)}</div></div>`;
  if (v !== 'today') { $('#top').innerHTML = `<div class="hero"><div class="wrap" style="display:block;padding-block:12px">${page() === 'group' ? `<div class="hb"><a class="btn ico back" href="#explore" aria-label="${L('رجوع إلى اكسبلور', 'Back to Explore')}">${IC.go}</a><h2>${esc(G.title(location.hash.slice(3)))}</h2></div>` : page() === 'my-plan' ? `<div class="hb"><a class="btn ico back" href="#prefs" aria-label="${L('رجوع إلى الضبط', 'Back to Settings')}">${IC.go}</a><h2>${L('خطتي وتقدمي', 'My plan and progress')}</h2></div>` : `<h2>${VIEWS[v]}</h2>`}</div></div>` + w; return; }
  const pl = plan(), st = steps(pl), ok = committed() ? st.length : st.filter(s => S.prog.done[s.id]).length;
  const d = now(), f = o => dateFmt(o).format(d);
  const date = f({ weekday: 'long', day: 'numeric', month: 'long' });
  const N = committed() ? 1 : st.length || 1, C = 2 * Math.PI * 50, gap = N > 1 ? 4 : 0;
  const seg = Array.from({ length: N }, (_, i) => `<circle cx="60" cy="60" r="50" fill="none" stroke="${committed() || S.prog.done[st[i]?.id] ? 'var(--deep)' : 'var(--line)'}" stroke-width="9" stroke-dasharray="${C / N - gap} ${C}" stroke-dashoffset="${C * i / N}" transform="${ringDir(60)}"/>`).join('');
  const dn = committed() && !S.lastLeave ? S.n : pl.day;
  const head = committed() ? L(`تم، تقبّل الله`, `Done, may Allah accept it`) : S.prog.leave ? L(`إجازة`, `Day off`) : pl.fresh ? unitName(pl.fresh) : L(`مراجعة فقط`, `Review only`);
  $('#top').innerHTML = `<div class="hero"><div class="wrap"><div>
    <p class="date">${esc(date)}</p>
    <h1>${L(`اليوم ${ar(dn)} `, `Day ${dn} `)}${dn <= pl.total ? `<small>${L(`من ${ar(pl.total)}`, `of ${pl.total}`)}</small>` : ''}</h1>
    <p class="ward">${head}</p><p class="left">${L(`بقي`, `Time left:`)} <span data-t="mid"></span></p></div>
    <svg class="ring" viewBox="0 0 120 120" role="img" aria-label="${L(`أُنجز ${ok} من ${st.length}`, `${ok} of ${st.length} done`)}">${seg}<text x="60" y="${committed() ? 72 : 66}" font-size="34" font-weight="700">${committed() ? '✓' : ar(ok)}</text>${committed() ? '' : `<text x="60" y="84" font-size="12">${L(`من ${ar(st.length)}`, `of ${st.length}`)}</text>`}</svg></div></div>` + w;
}

/* ---------- البداية ---------- */
/* مع من تحفظ: وحدك أو مع صديق أو أصدقاء، ويتغير في أي وقت دون أن يمس الخطة */
const MODES = () => [['solo', L('وحدي', 'Alone')], ['friend', L('مع صديق', 'With a friend')], ['friends', L('مع أصدقاء', 'With friends')]];
const withSeg = v => seg(L('الحفظ', 'Memorise'), 'with', v, MODES(), 'n3');
let kept = null; // يبقى الأصدقاء عند تغيير المسار
const company = () => { const k = S || kept || {}; return { with: k.with || 'solo', friends: k.friends || [], me: k.me || null }; };
function legalLinks() {
  return `<p class="legal small"><a href="privacy.html">${L('سياسة الخصوصية', 'Privacy Policy')}</a><a href="support.html">${L('الدعم', 'Support')}</a></p>`;
}
function drawSignIn() {
  $('#nav').hidden = true; $('#top').innerHTML = ''; document.body.classList.remove('demo');
  $('#main').innerHTML = `<div class="entry"><div class="lang">${langSeg()}</div><div class="logo" aria-hidden="true">${IC.mark}</div><h1>${L('ثَبِت', 'Thabit')}</h1><p>${L('رفيق الحفظ والإتقان', 'Your memorisation companion')}</p>
  ${cloud.missing ? '' : `<button class="btn main wide" data-a="create">${L('إنشاء حساب للمزامنة', 'Create a sync account')}</button>
  <button class="btn wide" data-a="restore">${L('الدخول برمز الاستعادة', 'Sign in with a recovery code')}</button>`}
  <button class="btn wide" data-a="local">${L('المتابعة على هذا الجهاز', 'Continue on this device')}</button>
  <p class="small mute">${cloud.missing ? L('يُحفظ التقدم في هذا الجهاز فقط.', 'Progress is saved on this device only.') : L('الحساب اختياري، ويُستخدم لحفظ تقدمك ومزامنته فقط.', 'An account is optional and is used only to save and sync your progress.')}</p>
  ${legalLinks()}</div>`;
}
async function createAccount() {
  try {
    const { user, recoveryCode } = await cloud.createAccount();
    flag('tikrar.local', false); location.hash = 'today'; start(user); rise($('#main'));
    dialog(`<h2>${L('رمز الاستعادة', 'Recovery code')}</h2><p>${L('احفظ هذا الرمز. تحتاجه للدخول من جهاز آخر أو بعد تسجيل الخروج.', 'Save this code. You need it to sign in on another device or after signing out.')}</p><p class="big" style="text-align:center;letter-spacing:.08em">${esc(recoveryCode)}</p><div class="row"><button class="btn main" data-x="close">${L('حفظته', 'I saved it')}</button></div>`);
  } catch {
    toast(L('تعذّر إنشاء الحساب. تحقق من تشغيل الخادم ثم أعد المحاولة.', 'Could not create the account. Check that the server is running and try again.'));
  }
}
function restoreAccount() {
  dialog(`<h2>${L('رمز الاستعادة', 'Recovery code')}</h2><p>${L('أدخل الرمز الذي حفظته عند إنشاء الحساب.', 'Enter the code you saved when the account was created.')}</p><input id="rc" autocomplete="one-time-code" style="width:100%;min-height:48px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);text-align:center"><div class="row"><button class="btn main" data-x="yes">${L('دخول', 'Sign in')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (x, d, b) => {
    if (x !== 'yes') return d.close();
    b.disabled = true;
    try {
      const user = await cloud.restoreAccount($('#rc').value);
      d.close(); flag('tikrar.local', false); location.hash = 'today'; start(user); rise($('#main'));
    } catch {
      b.disabled = false; toast(L('رمز الاستعادة غير صحيح.', 'That recovery code is not valid.'));
    }
  });
  $('#rc')?.focus();
}
function start(user) { // بعد معرفة الحساب: نسخة الجهاز أولًا ثم ما في الحساب
  out = !user; if (!user) return draw(); flag('tikrar.local', false); own(user.uid); dbState = 'wait'; boot(); if (!S) draw(); connect();
}
function drawEntry() {
  if (cloud) return drawSignIn();
  const on = dbState === 'on', wait = dbState === 'wait';
  $('#nav').hidden = true; $('#top').innerHTML = ''; document.body.classList.remove('demo');
  $('#main').innerHTML = `<div class="entry"><div class="lang">${langSeg()}</div><div class="logo" aria-hidden="true">${IC.mark}</div><h1>${L('ثَبِت', 'Thabit')}</h1><p>${L('رفيق الحفظ والإتقان', 'Your memorisation companion')}</p>
  <button class="btn main wide" data-a="enter" ${wait ? 'disabled' : ''}>${wait ? L('جارٍ الاتصال بحسابك…', 'Connecting to your account…') : on ? L('الدخول بحسابي', 'Continue with my account') : L('المتابعة على هذا الجهاز', 'Continue on this device')}</button>
  <p class="small mute">${on || wait ? L('تدخل بحسابك في Claude، سواء فتحته بـ Apple أو Google. لا تحتاج كلمة مرور أخرى.', 'You continue with your Claude account, whether you opened it with Apple or Google. No extra password is needed.') : L('لم نتصل بحسابك في Claude، فيُحفظ التقدم في هذا المتصفح فقط.', 'We could not reach your Claude account, so progress is saved in this browser only.')}</p>
  ${on || wait ? '' : `<a class="btn wide" href="https://claude.ai/login" target="_blank" rel="noopener">${L('سجّل الدخول إلى Claude بـ Apple أو Google', 'Sign in to Claude with Apple or Google')}</a>`}</div>`;
}
function enter() {
  out = false; entered = true; flag('tikrar.out', false); flag('tikrar.in', true);
  S = parked || load(LS); parked = null; if (S && dbState === 'on') store(LS, S);
  location.hash = 'today'; draw(); scrollTo(0, 0); rise($('#main'));
}
function enterLocal() {
  flag('tikrar.local', true); flag('tikrar.out', false); flag('tikrar.in', true);
  out = false; entered = true; dbState = 'off'; boot(); if (!S) draw();
  location.hash = 'today'; draw(); scrollTo(0, 0); rise($('#main'));
}
function logout() {
  if (rec) return toast(L('أنهِ التسجيل أولًا.', 'Finish the recording first.'));
  const on = dbState === 'on';
  dialog(`<h2>${L('تسجيل الخروج؟', 'Sign out?')}</h2><p>${on ? L('يبقى تقدمك محفوظًا في حسابك، وتُمحى نسخته من هذا الجهاز. يعود كما هو عند الدخول.', 'Your progress stays in your account and is cleared from this device. It returns when you sign back in.') : L('تقدمك محفوظ في هذا المتصفح فقط، فلن يُمحى. تظهر شاشة الدخول حتى تعود.', 'Your progress is saved only in this browser, so it is not cleared. The sign-in screen shows until you return.')}</p><div class="row"><button class="btn bad" data-x="yes">${L('خروج', 'Sign out')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (x, d, b) => {
    b.disabled = true;
    if (on) { clearTimeout(saveT); for (let i = 0; i < 40 && (dirty || saving); i++) { if (!saving) await Promise.race([push(), new Promise(r => setTimeout(r, 2000))]); else await new Promise(r => setTimeout(r, 100)); if (dirty && !saving) break; } }
    d.close(); if (on && (dirty || saving)) return toast(L('لم يُحفظ آخر تقدمك في الحساب بعد. تحقق من الاتصال ثم أعد المحاولة.', 'Your latest progress is not in your account yet. Check your connection and try again.'));
    G.stop(); if (cloud && !cloud.missing) { unsub?.(); try { await cloud.signOut(); } catch { return connect(), toast(L('تعذّر الخروج. أعد المحاولة.', 'Could not sign out. Please try again.')); } }
    parked = on && !cloud ? S : null; out = true; flag('tikrar.local', false); if (!cloud) flag('tikrar.out', true); if (on) store(LS, null); S = null; cur = null; cm = pday = null; kept = null; crewId = null;
    draw(); scrollTo(0, 0); rise($('.entry'));
  });
}
/* ما تحفظ: القرآن كاملًا، أو سور وأجزاء تختارها بالترتيب الذي تريده */
let picked = []; // ['s2', 'j30']
const spec = k => picked.length ? k + ':' + picked.join(',') : k;
const count = (n, one, two, few, many, en) => L(n === 1 ? one : n === 2 ? two : `${ar(n)} ${n % 100 > 2 && n % 100 < 11 ? few : many}`, `${n} ${en}${n === 1 ? '' : 's'}`);
const days = n => count(n, 'يوم واحد', 'يومان', 'أيام', 'يومًا', 'day'), faces = n => count(n, 'وجه واحد', 'وجهان', 'أوجه', 'وجهًا', 'page');
const daysText = k => days(E.units(spec(k)).length);
function scopeBox() {
  return `${seg(L('المقدار', 'Portion'), 'scope', picked.length ? 'some' : 'all', [['all', L('القرآن كاملًا', 'Whole Quran')], ['some', L('سور أو أجزاء', 'Surahs or juz')]], 'sc')}${picked.length ? `<button type="button" class="go-row" data-a="scope" data-v="some"><b>${esc(scopeName(spec('1')))}</b><i class="go">${IC.go}</i></button>` : ''}`;
}
function setScope(a) { picked = a; $('#scope').innerHTML = scopeBox(); document.querySelectorAll('[data-days]').forEach(e => e.textContent = daysText(e.dataset.days)); }
// نافذة الاختيار: had ما في الخطة من قبل، وdone تستقبل المختار بترتيب الضغط
function picker(now, had, ok, done) {
  let sel = [...now], kind = sel.length && sel.every(x => x[0] === 'j') ? 'j' : 's';
  const grid = () => `<div class="picks ${kind}">${Array.from({ length: kind === 's' ? 114 : 30 }, (_, i) => { const x = kind + (i + 1), k = sel.indexOf(x), [a, z] = E.itemPages(x); return `<button data-x="${x}" aria-pressed="${k >= 0}" ${had.includes(x) ? 'disabled' : ''}><b>${kind === 's' ? esc(M.sura(i + 1)) : L(`الجزء ${ar(i + 1)}`, `Juz ${i + 1}`)}</b><small>${had.includes(x) ? L('في خطتك', 'In your plan') : faces(z - a + 1)}</small><i>${k < 0 ? '' : ar(k + 1)}</i></button>`; }).join('')}</div>`;
  const tot = () => { const b = had.length ? '1:' + had.join(',') : '', n = sel.length ? E.units((b ? b + '|' : '1:') + sel.join(',')).length - (b ? E.units(b).length : 0) : 0; $('#pt').textContent = sel.length ? faces(n) : L('اختر بالترتيب الذي تريده', 'Choose in the order you want'); $('[data-x=ok]').disabled = !n; };
  const d = dialog(`<div class="grab"><i></i></div><div class="pkh">${seg(L('النوع', 'Type'), 'none', kind, [['s', L('السور', 'Surahs')], ['j', L('الأجزاء', 'Juz')]])}<p class="small mute">${L('الحفظ بالوجه الكامل، فقد يبدأ الوجه بآخر سورة قبلها.', 'You memorise whole pages, so a page may begin with the end of the surah before.')}</p></div><div id="pg">${grid()}</div><div class="row foot"><span id="pt" class="small"></span><button class="btn main" data-x="ok">${ok}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, (x, d) => {
    if (x === 'ok') { d.close(); return done(sel); }
    sel = sel.includes(x) ? sel.filter(y => y !== x) : [...sel, x];
    d.querySelectorAll('.picks button').forEach(b => { const k = sel.indexOf(b.dataset.x); b.setAttribute('aria-pressed', k >= 0); $('i', b).textContent = k < 0 ? '' : ar(k + 1); }); pop($(`[data-x="${x}"] i`), .5); tot();
  });
  d.className = 'sheet pk'; d.querySelectorAll('.pkh button').forEach(b => { b.dataset.a = 'pkind'; }); picker.kind = b => { kind = b.dataset.v; d.querySelectorAll('.pkh button').forEach(y => y.setAttribute('aria-pressed', y === b)); $('#pg').innerHTML = grid(); }; tot();
}
function drawJoin() {
  const T = E.TRACKS, o = k => `<label class="opt"><input type="radio" name="track" value="${k}" ${k === '1' ? 'checked' : ''}><span><b>${TRACK_NAMES[k]}</b></span><em data-days="${k}">${daysText(k)}</em></label>`;
  $('#top').innerHTML = `<div class="hero"><div class="wrap" style="display:block;padding-block:18px"><h1 class="named"><i aria-hidden="true">${IC.logo}</i>${L(`ثَبِت`, `Thabit`)}</h1><p class="ward">${L(`اختر مسارك`, `Choose your track`)}</p>${langSeg()}</div></div>`;
  $('#main').innerHTML = `<div class="wrap"><form class="join" id="join"><div id="scope">${scopeBox()}</div><div class="tracks">
  <fieldset class="opts"><legend>${L(`الحفظ الجديد`, `New memorisation`)}</legend>${['h', '1', '2'].map(o).join('')}</fieldset>
  <fieldset class="opts"><legend>${L(`الإتقان`, `Mastery`)}</legend>${['3', '4'].map(o).join('')}</fieldset>
  </div>${withSeg(company().with)}<input type="hidden" name="with" value="${company().with}"><p class="small mute hint">${L('يمكنك تغيير هذا لاحقًا من الضبط.', 'You can change this later in Settings.')}</p>
  <div class="two">${prefFields({ reciter: 'ayyub', tafsir: 'm' })}</div>
  <details><summary>${L(`بدأتُ البرنامج من قبل`, `I have already started`)}</summary><label class="fld">${L(`يومي الحالي في الخطة`, `My current day in the plan`)}<input id="f-day" type="number" inputmode="numeric" min="1" value="1"></label></details>
  <button class="btn gold wide">${L(`ابدأ الخطة`, `Start the plan`)}</button>
  <button type="button" class="btn wide" data-a="d-start">${L(`جرّب أولًا`, `Try it first`)}</button></form></div>`;
}
const prefFields = s => `<label class="fld">${L(`القارئ`, `Reciter`)}<select id="f-rec">${Object.entries(RECITERS).map(([k, r]) => `<option value="${k}" ${k === s.reciter ? 'selected' : ''}>${r[0]}</option>`).join('')}</select></label>
  <label class="fld">${L(`التفسير`, `Tafsir`)}<select id="f-taf">${Object.entries(TAFSIR).map(([k, r]) => `<option value="${k}" ${k === s.tafsir ? 'selected' : ''}>${r[0]}</option>`).join('')}</select></label>`;
function fresh(track, day, reciter, tafsir) {
  const n = day - 1;
  return { v: 1, upd: Date.now(), track, reciter, tafsir, start: today(), first: n, n, rev: E.reviewStart(n), log: {}, last: '', ack: {}, cycles: 0, grace: false, prog: newProg(), ...company() };
}
document.addEventListener('submit', ev => {
  ev.preventDefault(); if (ev.target.id !== 'join') return;
  const track = spec(new FormData(ev.target).get('track')), max = E.units(track).length, day = Math.floor(+$('#f-day').value);
  if (!(day >= 1 && day <= max)) return toast(`${L(`اكتب رقم يوم بين ١ و${ar(max)}.`, `Enter a day between 1 and ${max}.`)}`);
  S = fresh(track, day, $('#f-rec').value, $('#f-taf').value); S.with = new FormData(ev.target).get('with'); picked = []; if (dbState !== 'on') S.tentative = true;
  save(); location.hash = 'today'; draw(); scrollTo(0, 0);
});

/* ---------- لوحة اليوم ---------- */
function drawToday() {
  const pl = plan(), st = steps(pl), P = S.prog, main = $('#main');
  if (committed()) {
    const lv = S.lastLeave, U = E.units(S.track).length;
    main.innerHTML = `<div class="wrap stack"><h2>${L(`أتممت برنامج اليوم`, `Today’s programme is complete`)}</h2><p>${S.n < U ? `${L(`الغد: `, `Tomorrow: `)}<b>${unitName(S.n + 1)}</b>${lv ? L(`. لم يتغير موضعك بالإجازة.`, `. The day off did not move your place.`) : ''}` : L(`أتممت المقرر، فداوم على المراجعة.`, `You have finished the plan. Keep up the review.`)}</p>${S.n >= U && E.scope(S.track) ? moreBtn() : ''}</div>`; return;
  }
  const lv = E.leaves(S.log, today().slice(0, 7)), started = Object.keys(P.done).length || Object.keys(P.cnt).length;
  const canLeave = S.n >= 2 && !pl.done && lv < E.MAX_LEAVE;
  const leaveBox = P.leave ? `<div class="tip">${L(`الربط والمراجعة لازمان في الإجازة. `, `Linking and review are still required on a day off. `)}<button class="btn" data-a="unleave">${L(`ألغِ الإجازة`, `Cancel day off`)}</button></div>`
    : pl.done || S.n < 2 ? '' : `<div class="row" style="justify-content:space-between"><span class="small mute">${L(`الإجازات ${ar(lv)} من ${ar(E.MAX_LEAVE)}`, `Days off: ${lv} of ${E.MAX_LEAVE}`)}</span><button class="btn" data-a="leave" ${canLeave ? '' : 'disabled'}>${L(`إجازة اليوم`, `Take today off`)}</button></div>`;
  if (!P.env) {
    main.innerHTML = `<div class="wrap today pre"><div class="pane"><div class="body env"><b>${L(`قبل أن تبدأ`, `Before you start`)}</b><ul>${ENV.map(t => `<li>${t}</li>`).join('')}</ul><button class="btn gold wide" data-a="env">${L(`أنا مستعد`, `I’m ready`)}</button></div></div><div class="side stack">${list(pl, st, -1)}${leaveBox}</div></div>`;
    return;
  }
  const cur = st.findIndex(s => !P.done[s.id]);
  main.innerHTML = `<div class="wrap ${cur < 0 ? '' : 'today'}"><div class="side stack">${list(pl, st, cur)}<button class="btn gold wide" data-a="commit" ${cur < 0 ? '' : 'disabled'}>${L(`تأكيد إتمام اليوم`, `Confirm today`)}</button>${started && !P.leave ? '' : leaveBox}</div>${cur < 0 ? '' : '<div class="pane"></div>'}</div>`;
  if (cur >= 0) { const act = document.createElement('div'); act.className = 'body'; act.id = 'act'; place(act); mount(st[cur], act); }
}
const times = n => L(n === 1 ? 'مرة' : n < 11 ? ar(n) + ' مرات' : ar(n) + ' مرة', n === 1 ? 'Once' : n + ' times');
// عند فتح الجهاز أو طيه تنتقل الخطوة نفسها بين القائمة واللوحة الجانبية، فلا ينقطع تسجيل ولا عدّ
const wide = matchMedia('(min-width:640px)');
function place(act = $('#act')) { if (act) $(wide.matches ? '.pane' : '.slot')?.append(act); }
wide.addEventListener('change', () => { place(); if (!wide.matches && !focus) $('.now')?.scrollIntoView({ block: 'start' }); });
function sub(s) { // وصف قصير بجانب اسم الخطوة
  if (s.t === 'tafsir') return TAFSIR[S.tafsir][3];
  return s.range ? short(s.range.lo, s.range.hi).filter(Boolean).join(L('، ', ', ')) : times(s.need);
}
const stepName = (s, pl) => (s.t === 'review' ? L(`المراجعة، الجولة ${ar(pl.round)}`, `Review, round ${pl.round}`) : NAMES[s.t]) + (s.t === 'yesterday' ? L('، ', ', ') + partName(s.part) : '');
function list(pl, st, cur) {
  const G = [];
  st.forEach((s, i) => {
    const g = s.t === 'yesterday' ? L('الأمس', 'Yesterday') : s.range ? L('السابق', 'Earlier') : partName(s.part);
    if (!G.length || G.at(-1).g !== g) G.push({ g, p: s.range || s.t === 'yesterday' ? 0 : s.part.p, a: [] }); G.at(-1).a.push([s, i]);
  });
  return G.map(g => `<section><h3 class="grp">${g.g} ${g.p ? `<span class="small mute" data-sura="${g.p}">${esc(suraOf(g.p))}</span>` : ''}</h3><ol class="steps">${g.a.map(([s, i]) => {
    const done = S.prog.done[s.id], c = done ? 'ok' : i === cur ? 'now' : 'lock';
    const tag = done ? 'button' : 'div';
    return `<li class="${c}" ${i === cur ? 'aria-current="step"' : ''}><${tag} class="sh" ${done ? `data-a="peek" data-i="${s.id}"` : ''}><i class="dot">${IC[c]}</i><b>${stepName(s, pl)}</b><span>${sub(s)}</span>${done ? `<i class="go">${IC.go}</i>` : ''}</${tag}>${i === cur ? '<div class="slot"></div>' : ''}</li>`;
  }).join('')}</ol></section>`).join('');
}
function finish(s) {
  S.prog.done[s.id] = 1; delete S.prog.cnt[s.id]; stopRec(true); save(); draw();
  pop($(`[data-i="${s.id}"] .dot`), .3); pop($('.ring'), .88); rise($('#act') || $('[data-a=commit]'));
  $(wide.matches ? '#main' : '.now')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}

/* ---------- الخطوات ---------- */
let cur = null; // الخطوة المعروضة
let focus = false; // ملء الشاشة: اللمس في أي مكان يعدّ
function setFocus(on) { focus = on; document.body.classList.toggle('focus', on); const b = $('#fs'); if (b) b.textContent = on ? L(`تصغير`, `Exit full screen`) : L(`ملء الشاشة`, `Full screen`); awake(on); }
let lock = null;
async function awake(on) { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { await lock?.release(); lock = null; } } catch { } }
let ac = null;
function beep(f, len = .07) { // نغمة خفيفة تغني عن النظر إلى الشاشة
  if (S.mute) return;
  try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); } catch { }
}
function mount(s, el) { cur = { s, el }; stopRec(); if (focus && !S.prog.cnt[s.id]?.t0) setFocus(false); ({ yesterday: vCount, listen: vListen, tafsir: vTafsir, record: vRecord, repeat: vRepeat, rabt: vTiles, review: vTiles })[s.t](s, el); tick(); }
const again = () => { if (cur) mount(cur.s, cur.el); };

/* مؤقت صافٍ: {t0, off مجموع ما استُثني, pa لحظة الإيقاف} */
const net = c => c.t0 ? ((c.pa || clock()) - c.t0 - c.off) / 1000 : 0;
const restart = c => { c.t0 = clock(); c.off = 0; c.pa = 0; };
const pause = c => { if (c.pa) { c.off += clock() - c.pa; c.pa = 0; } else c.pa = clock(); };

function dial(c, need, label) {
  const f = c.n / need, C = 2 * Math.PI * 47;
  return `<button class="tap" data-a="tap" id="tap" aria-label="${label}"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke-width="5" transform="${ringDir(50)}"><circle cx="50" cy="50" r="47" stroke="var(--line)"/><circle cx="50" cy="50" r="47" class="arc" stroke="var(--gold)" stroke-linecap="round" stroke-dasharray="${C * f} ${C}" ${f ? '' : 'opacity="0"'}/></g></svg><span class="face"><span class="num">${ar(c.n)}</span><span class="of">${L(`من ${ar(need)}`, `of ${need}`)}</span><span class="tm" data-t="net"></span></span></button>`;
}
const counterTools = c => `<div class="row" style="justify-content:center"><button class="btn" data-a="pause">${c.pa ? L(`استأنف`, `Resume`) : L(`إيقاف مؤقت`, `Pause`)}</button><button class="btn" data-a="undo" ${c.u ? '' : 'disabled'}>${L(`تراجع`, `Undo`)}</button><button class="btn" data-a="focus" id="fs">${focus ? L(`تصغير`, `Exit full screen`) : L(`ملء الشاشة`, `Full screen`)}</button></div>`;

function vCount(s, el) {
  const c = S.prog.cnt[s.id];
  if (!c) { el.innerHTML = `<p>${L(`غيبًا، كل قراءة ${limitsText(s.part)}.`, `From memory, ${limitsText(s.part)} per reading.`)}</p><button class="btn main" data-a="start">${L(`ابدأ`, `Start`)}</button>`; return; }
  el.innerHTML = `<div class="count">${dial(c, s.need, L(`أتممت قراءة`, `Finished a reading`))}<p class="small mute">${L(`اضغط عند نهاية كل قراءة`, `Tap at the end of each reading`)}</p>${counterTools(c)}</div>${closed(s)}`;
}
function closed(s) { return `${s.range ? '' : `<button class="link" data-a="redo">${L(`أعد القراءة من أولها`, `Restart this reading`)}</button>`}<button class="link" data-a="forgot">${L(`نسيت موضعًا`, `I forgot a spot`)}</button>`; }

function vRepeat(s, el) {
  const c = S.prog.cnt[s.id] || {}, tgt = E.sessionTarget(s.need, c.first);
  const wasl = `<p class="tip">${L(`صِل نهايته بأول سطر مما بعده.`, `Join its end to the first line of what follows.`)}</p>`;
  if (c.first && !c.ver) {
    el.innerHTML = `<p class="tip"><b>${L(`الجلسة الثانية والأخيرة.`, `Second and last session.`)}</b>${L(` أتممت ${ar(c.first)}، وبقي ${ar(tgt)}. سجّل المقدار أولًا للتأكد من حفظك.`, ` ${c.first} done, ${tgt} to go. Record the portion first to confirm you know it.`)}</p><div id="sub" class="stack"></div>`;
    return vRecord({ ...s, sub: true }, $('#sub', el));
  }
  if (!c.t0) {
    el.innerHTML = `${wasl}<p>${L(`${times(tgt)} غيبًا، كل قراءة ${limitsText(s.part)}. `, `${times(tgt)} from memory, ${limitsText(s.part)} per reading. `)}${c.first ? '' : L(`يجوز جلستان، لا تقل الواحدة عن ١٥.`, `You may split it into two sessions of at least 15.`)}</p><button class="btn main" data-a="start">${L(`ابدأ`, `Start`)}</button>`; return;
  }
  el.innerHTML = `${wasl}<div class="count">${dial(c, tgt, L(`أتممت تكرارًا`, `Finished a repetition`))}<p>${c.first ? `${L(`الجلسة الثانية، والمجموع ${ar(c.first + c.n)}. `, `Second session, ${c.first + c.n} in total. `)}` : ''}${L(`اضغط عند نهاية كل تكرار`, `Tap at the end of each repetition`)}</p>${c.over ? `<p class="small badt">${L(`${ar(c.over)} تجاوزت الحد الأعلى`, `${c.over} went over the time limit`)}</p>` : ''}${counterTools(c)}<button class="btn bad" data-a="endses">${L(`أنهِ الجلسة`, `End session`)}</button></div>${closed(s)}`;
}
function tapCount() {
  const { s } = cur, c = S.prog.cnt[s.id], t = net(c), l = E.limits(s.part), need = s.t === 'repeat' ? E.sessionTarget(s.need, c.first) : s.need;
  if (c.pa) return toast(L(`المؤقت متوقف. استأنفه ثم أتم القراءة.`, `The timer is paused. Resume it, then finish the reading.`));
  if (t < l.min) return shake($('#tap')), toast(`${L(`لم تُحتسب: القراءة لا تقل عن ${l.min === 30 ? 'نصف دقيقة' : 'دقيقة'}. مضى ${mmss(t)}.`, `Not counted: a reading takes at least ${l.min === 30 ? 'half a minute' : 'one minute'}. Elapsed: ${mmss(t)}.`)}`);
  c.u = { n: c.n, t0: c.t0, off: c.off, over: c.over || 0 };
  if (s.t !== 'listen' && t > maxOf(s.part)) c.over = (c.over || 0) + 1;
  c.n++; c.last = clock(); navigator.vibrate?.(30); beep(c.n >= need ? 880 : c.n % 10 ? 520 : 700, c.n >= need ? .5 : c.n % 10 ? .07 : .22);
  if (c.n >= need) return finish(s);
  restart(c);
  save(); again(); grow(c.n - 1, need);
}
function grow(from, need) { // الحلقة تمتد من موضعها السابق
  const r = $('#tap .arc'); if (!r) return; const to = r.getAttribute('stroke-dasharray'), C = 2 * Math.PI * 47;
  r.style.transition = 'none'; r.setAttribute('stroke-dasharray', `${C * from / need} ${C}`); r.getBoundingClientRect(); r.style.transition = ''; r.setAttribute('stroke-dasharray', to); $('#tap').focus({ preventScroll: true });
  pop($('#tap .num'), .7); const w = document.createElement('i'); w.className = 'wave'; $('#tap').prepend(w);
  const a = anim(w, [{ transform: 'scale(.82)', opacity: .7 }, { transform: 'scale(1.35)', opacity: 0 }], 620); a ? a.onfinish = () => w.remove() : w.remove();
}
function endSession(auto) {
  const { s } = cur, c = S.prog.cnt[s.id], r = E.endSession(s.need, c.first, c.n);
  S.prog.cnt[s.id] = r.result === 'split' ? { first: r.first } : c.first ? { first: c.first } : {};
  save(); again();
  toast((auto ? L('انقطعت الجلسة أكثر من عشر دقائق فانتهت. ', 'The session was idle for over ten minutes, so it ended. ') : '') + (r.result === 'split' ? `${L(`حُسبت الجلسة الأولى: ${ar(r.first)} تكرارًا.`, `First session counted: ${r.first} repetitions.`)}` : c.first ? L(`أُلغيت الجلسة الثانية لأنها لم تكتمل، فأعدها.`, `The second session was incomplete, so it was cancelled. Please redo it.`) : `${L(`أُلغيت الجلسة لأنها أقل من ${ar(E.MIN_SESSION)}.`, `The session was cancelled because it had fewer than ${E.MIN_SESSION}.`)}`));
}

const bySura = (pg, x) => { const by = {}; M.verses(pg, x.h).forEach(v => (by[v[0]] ||= []).push(v[1])); return by; };
const reciteLinks = by => Object.entries(by).map(([k, a]) => `<div class="row"><a class="btn" target="_blank" rel="noopener" href="${RECITERS[S.reciter][1]}${String(k).padStart(3, '0')}.mp3">${RECITERS[S.reciter][0]}${L('،', ',')} ${M.sura(k)}</a><span class="small mute">${a.length > 1 ? `${L(`الآيات ${ar(a[0])}–${ar(a.at(-1))}`, `Verses ${a[0]}–${a.at(-1)}`)}` : L('الآية ', 'Verse ') + ar(a[0])}</span></div>`).join('');
const fillTafsir = (b, pg, x) => { b.lang = 'ar'; b.dir = 'rtl'; b.innerHTML = M.verses(pg, x.h).map(v => `<p><b>${M.SURAS[v[0] - 1]} ${arDigits(v[1])}</b>  ${esc(v[TAFSIR[S.tafsir][1]])}</p>`).join(''); };
function vListen(s, el) {
  const c = S.prog.cnt[s.id] ||= { n: 0 };
  el.innerHTML = `<div id="lnk" class="stack"></div><div class="laps">${s.need > 1 ? [1, 2, 3].map(i => `<span class="${i <= c.n ? 'ok' : i === c.n + 1 ? 'on' : ''}">${L(`السماع ${ar(i)}`, `Listen ${i}`)}</span>`).join('') : ''}</div>${c.t0 ? `<button class="btn main wide" data-a="tap" id="lsn" disabled></button>` : `<button class="btn main wide" data-a="start">${L(`بدأت الاستماع`, `I started listening`)}</button>`}<p class="small mute" style="text-align:center">${s.need > 1 ? L(`يُفتح التفسير بعد ثلاث مرات`, `Tafsir opens after three listens`) : L(`يُفتح التفسير بعد مرة واحدة`, `Tafsir opens after one listen`)}</p><div id="mus"></div>
  <div class="tip"><b>${L(`الوصل`, `Joining line`)}</b><div class="wasl" id="wasl"></div></div>`;
  M.draw($('#mus'), s.part.p, s.part.h); M.drawWasl($('#wasl'), s.part.p, s.part.h);
  M.page(s.part.p).then(pg => {
    const by = bySura(pg, s.part);
    const box = $('#lnk'); if (!box) return;
    box.innerHTML = reciteLinks(by);
  }).catch(() => { });
}

function vTafsir(s, el) {
  const T = TAFSIR[S.tafsir];
  el.innerHTML = `<div class="taf" id="taf" tabindex="0">${L(`جارٍ التحميل…`, `Loading…`)}</div><div class="row"><button class="btn main" data-a="taf" id="tafok" disabled>${L(`قرأته`, `I’ve read it`)}</button><a href="${T[2]}" target="_blank" rel="noopener">${L(`الكتاب كاملًا`, `Full book`)}</a></div>`;
  M.page(s.part.p).then(pg => {
    const b = $('#taf'); if (!b) return;
    fillTafsir(b, pg, s.part);
    const chk = () => { if (b.scrollTop + b.clientHeight >= b.scrollHeight - 24) $('#tafok') && ($('#tafok').disabled = false); };
    b.onscroll = chk; chk();
  }).catch(() => { const b = $('#taf'); if (b) { b.textContent = L(`تعذّر تحميل التفسير. افتحه من الرابط أدناه.`, `The tafsir could not load. Open it from the link below.`); $('#tafok').disabled = false; } });
}

function vTiles(s, el) {
  const { lo, hi } = s.range, N = hi - lo + 1, step = Math.ceil(N / 30), T = [];
  for (let a = lo; a <= hi; a += step) T.push([a, Math.min(hi, a + step - 1)]);
  const on = S.prog.tiles[s.id] ||= {}; s.T = T;
  el.innerHTML = `<p>${L(`مرة واحدة غيبًا`, `Once from memory`)}${s.t === 'rabt' ? L('، والأفضل في صلاة', ', ideally in prayer') : ''}${L(`. المس ما قرأته، أو مرّر إصبعك على الأوجه.`, `. Tap what you have read, or slide across the pages.`)}</p>
  <div class="tiles">${T.map(([a, b], i) => { const [x, y] = short(a, b); return `<button data-a="tile" data-i="${i}" aria-pressed="${!!on[i]}">${x}${y ? `<small>${y}</small>` : ''}</button>`; }).join('')}</div>
  <div class="row" style="justify-content:space-between"><b id="tc"></b><button class="btn main" data-a="tiles" id="tok">${L(`تم`, `Done`)}</button></div>${closed(s)}`;
  tileCount(s);
}
function tileCount(s) { const k = Object.values(S.prog.tiles[s.id]).filter(Boolean).length; $('#tc').textContent = `${L(`${ar(k)} من ${ar(s.T.length)}`, `${k} of ${s.T.length}`)}`; $('#tok').disabled = k < s.T.length; }

/* ---------- المسجل ---------- */
let rec = null; // {mr, stream, chunks, lap, laps, c, url, audio, heard, step}
function stopRec(keep) {
  if (!rec) return; const r = rec; rec = null;
  try { r.mr?.state !== 'inactive' && r.mr?.stop(); } catch { } r.stream?.getTracks().forEach(t => t.stop()); r.audio?.pause(); if (r.url) URL.revokeObjectURL(r.url);
}
function vRecord(s, el, msg = '') {
  el.innerHTML = `${msg ? `<p class="tip bad">${msg}</p>` : ''}<p>${L(`أغلق المصحف واقرأ ثلاث مرات متتالية، كل قراءة ${limitsText(s.part)}. أي خطأ أو تردد يعيدها.`, `Close the mushaf and recite three times in a row, ${limitsText(s.part)} each. Any mistake or hesitation restarts all three.`)}</p>
  <button class="btn gold" data-a="rec">${L(`ابدأ التسجيل`, `Start recording`)}</button>
  <label class="small mute file"><span class="link">${L(`أو أرفق مقطعًا مسجلًا`, `Or attach a recording`)}</span><input type="file" id="recfile" accept="audio/*"></label>`;
  cur.rs = s; cur.rel = el;
}
async function startRec() {
  const { rs: s, rel: el } = cur; let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (e) { return vRecord(s, el, e?.name === 'NotFoundError' ? L(`لم يُعثر على ميكروفون. أرفق مقطعًا من مسجل جهازك.`, `No microphone found. Attach a clip from your device’s recorder.`) : L(`لم يُسمح بالميكروفون. إن سمحت به الآن فاضغط ابدأ مرة أخرى، وإلا فافتح التطبيق من المتصفح أو أرفق مقطعًا من مسجل جهازك.`, `Microphone access was not allowed. If you have allowed it now, press start again. Otherwise open the app in a browser or attach a clip from your device’s recorder.`)); }
  if (!el.isConnected) return stream.getTracks().forEach(t => t.stop());
  const mr = new MediaRecorder(stream), r = rec = { mr, stream, chunks: [], lap: 0, laps: [], c: {}, s, el };
  mr.ondataavailable = e => e.data.size && r.chunks.push(e.data);
  mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); if (rec === r) review(r, new Blob(r.chunks, { type: mr.mimeType })); };
  mr.start(1000); restart(r.c); recUI();
}
function recUI() {
  const r = rec;
  r.el.innerHTML = `<div class="count"><p class="rec">${L(`● يُسجَّل الآن`, `● Recording`)}</p><div class="big" data-t="rec"></div><div class="laps">${[0, 1, 2].map(i => `<span class="${i < r.lap ? 'ok' : i === r.lap ? 'on' : ''}">${L(`القراءة ${ar(i + 1)}`, `Reading ${i + 1}`)}${r.laps[i] ? '<br>' + mmss(r.laps[i]) : ''}</span>`).join('')}</div>
  <button class="btn main wide" data-a="lap">${L(`أتممت القراءة ${ar(r.lap + 1)}`, `Finished reading ${r.lap + 1}`)}</button><div class="row" style="justify-content:center"><button class="btn" data-a="rpause">${r.c.pa ? L(`استأنف`, `Resume`) : L(`إيقاف مؤقت`, `Pause`)}</button><button class="btn bad" data-a="rcancel">${L(`أخطأت`, `I made a mistake`)}</button></div></div>`; tick();
}
function lap() {
  const r = rec, t = net(r.c), l = E.limits(r.s.part);
  if (r.c.pa) return toast(L(`المؤقت متوقف. استأنفه أولًا.`, `The timer is paused. Resume it first.`));
  const fail = t < l.min ? `${L(`أُلغي التسجيل: القراءة ${ar(r.lap + 1)} استغرقت ${mmss(t)}، والحد الأدنى ${mmss(l.min)}.`, `Recording cancelled: reading ${r.lap + 1} took ${mmss(t)}, and the minimum is ${mmss(l.min)}.`)}` : t > maxOf(r.s.part) ? `${L(`أُلغي التسجيل: القراءة ${ar(r.lap + 1)} استغرقت ${mmss(t)}، والحد الأعلى ${mmss(l.max)}.`, `Recording cancelled: reading ${r.lap + 1} took ${mmss(t)}, and the maximum is ${mmss(l.max)}.`)}` : '';
  if (fail) { const { s, el } = r; stopRec(); return vRecord(s, el, fail + L(' أعد المرات الثلاث.', ' Redo all three readings.')); }
  r.laps[r.lap++] = t; if (r.lap === E.RECORD) { r.el.innerHTML = `<p>${L(`جارٍ تجهيز المقطع…`, `Preparing the clip…`)}</p>`; return r.mr.stop(); }
  restart(r.c); recUI();
}
function review(r, blob) {
  r.url = URL.createObjectURL(blob); r.audio = new Audio(r.url); r.total = r.laps.reduce((a, b) => a + b, 0);
  r.el.innerHTML = `<p><b>${L(`استمع كاملًا وتابع في المصحف.`, `Listen to all of it and follow in the mushaf.`)}</b> ${r.laps.map(mmss).join(L('، ', ', '))}</p>
  <div class="row"><button class="btn main" data-a="play" id="play">${L(`استمع`, `Play`)}</button><span class="small mute" data-t="play"></span></div><div class="bar"><i id="pb"></i></div><div id="mus"></div>
  <div class="row"><button class="btn gold" data-a="clean" id="clean" disabled>${L(`سليم`, `Correct`)}</button><button class="btn bad" data-a="fault">${L(`فيه خطأ`, `Has a mistake`)}</button></div>`;
  r.audio.ontimeupdate = () => { const d = isFinite(r.audio.duration) ? r.audio.duration : r.total; $('#pb') && ($('#pb').style.width = Math.min(100, r.audio.currentTime / d * 100) + '%'); };
  r.audio.onended = () => { r.heard = true; if ($('#clean')) { $('#clean').disabled = false; $('#play').textContent = L(`استمع مرة أخرى`, `Play again`); $('#pb').style.width = '100%'; } };
  r.audio.onerror = () => { if (rec === r) { const { s, el } = r; stopRec(); vRecord(s, el, L(`تعذّر تشغيل هذا المقطع. سجّل من جديد أو أرفق مقطعًا بصيغة أخرى.`, `This clip could not play. Record again or attach another format.`)); } };
  M.draw($('#mus'), r.s.part.p, r.s.part.h);
}
document.addEventListener('change', ev => {
  if (ev.target.id === 'recfile' && ev.target.files[0]) {
    const f = ev.target.files[0], { rs: s, rel: el } = cur, l = E.limits(s.part), a = new Audio(), u = URL.createObjectURL(f);
    a.onloadedmetadata = () => {
      URL.revokeObjectURL(u); const d = a.duration;
      if (!isFinite(d) || d < 3 * l.min || d > 3 * maxOf(s.part)) return vRecord(s, el, `${L(`مدة المقطع ${isFinite(d) ? mmss(d) : 'غير معروفة'}. ثلاث قراءات متتالية تكون بين ${mmss(3 * l.min)} و${mmss(3 * l.max)}.`, `Clip length: ${isFinite(d) ? mmss(d) : 'unknown'}. Three readings in a row take between ${mmss(3 * l.min)} and ${mmss(3 * l.max)}.`)}`);
      stopRec(); rec = { s, el, laps: [d / 3, d / 3, d / 3], c: {} }; review(rec, f); $('p', el).lastChild.textContent = ' ' + mmss(d);
    };
    a.onerror = () => vRecord(s, el, L(`تعذّرت قراءة الملف. جرّب صيغة أخرى.`, `The file could not be read. Try another format.`)); a.src = u;
  }
  if (S && view() === 'prefs') { if (ev.target.id === 'f-rec') S.reciter = ev.target.value; else if (ev.target.id === 'f-taf') S.tafsir = ev.target.value; else if (ev.target.id === 'f-grace') S.grace = ev.target.checked; else if (ev.target.id === 'f-snd') { S.mute = !ev.target.checked; beep(520); } else return; save(); toast(L(`حُفظ.`, `Saved.`)); }
  if (S && ev.target.id === 'pd') { pday = Math.min(E.units(S.track).length, Math.max(1, Math.floor(+ev.target.value) || 1)); drawPlan(); }
});

/* ---------- الرجوع إلى خطوة منجزة ---------- */
function peek(id, dir = 0) {
  if (rec) return toast(L('أنهِ التسجيل أولًا، ثم ارجع إلى ما قبله.', 'Finish the recording first, then go back.'));
  const pl = plan(), done = steps(pl).filter(x => S.prog.done[x.id]), k = done.findIndex(x => x.id === id), s = done[k]; if (!s) return;
  const d = $('#dlg'), c = cur && S.prog.cnt[cur.s.id];
  if (!d.open) { // يتوقف مؤقت الخطوة الحالية ما دامت النافذة مفتوحة
    const hold = c?.t0 && !c.pa ? c : null; if (hold) pause(hold);
    d.addEventListener('close', () => { if (hold?.pa && !d.dataset.redo) pause(hold); delete d.dataset.redo; if (S) save(); }, { once: true });
  }
  const recorded = s.part && S.prog.done['r' + E.partId(s.part)], n = s.range ? unitName(s.range.lo, s.range.hi) : partName(s.part);
  const info = { yesterday: L(`كررته ${times(s.need)} غيبًا.`, `Repeated ${s.need} times from memory.`), record: L('سجّلته ثلاث مرات وراجعته. لا يُحفظ المقطع بعد إتمام الخطوة.', 'Recorded three times and checked. The clip is not kept after the step.'), repeat: L(`كررته ${times(s.need)} غيبًا.`, `Repeated ${s.need} times from memory.`), rabt: L('قرأته مرة واحدة غيبًا.', 'Recited once from memory.'), review: L('قرأته مرة واحدة غيبًا.', 'Recited once from memory.') }[s.t];
  const arrow = (j, t, w) => `<button class="btn ico ${w}" data-x="to" data-i="${done[j]?.id || ''}" data-d="${j - k}" aria-label="${t}" ${done[j] ? '' : 'disabled'}>${IC.go}</button>`;
  dialog(`<div class="grab"><i></i><div class="ph">${arrow(k - 1, L('الخطوة السابقة', 'Previous step'), 'back')}<div><h2>${stepName(s, pl)}</h2><span class="small mute">${s.t === 'yesterday' ? L('أُنجزت', 'Done') : n}</span></div>${arrow(k + 1, L('الخطوة التالية', 'Next step'), '')}</div></div>
  <div id="pk" class="stack">${info ? `<p>${info}</p>` : s.t === 'tafsir' ? `<div class="taf" id="pktaf" tabindex="0">${L('جارٍ التحميل…', 'Loading…')}</div>` : `<div id="pklnk" class="stack"></div>${recorded ? `<div id="pkm" class="tip"><p>${L('سجّلت هذا الوجه، فلا يُفتح المصحف إلا إن جزمت بالنسيان.', 'You have recorded this page, so open the mushaf only if you are sure you forgot.')}</p><button class="btn bad" data-x="mus">${L('افتح المصحف', 'Open the mushaf')}</button></div>` : '<div id="pkm"></div>'}`}</div>
  <div class="row"><button class="btn main" data-x="close">${L('رجوع إلى خطوتي', 'Back to my step')}</button><button class="btn" data-x="redo">${L('أعد هذه الخطوة', 'Redo this step')}</button></div>`, (x, _, b) => {
    if (x === 'to') return peek(b.dataset.i, +b.dataset.d);
    if (x === 'mus') { const m = $('#pkm'); m.innerHTML = ''; M.draw(m, s.part.p, s.part.h); return rise(m); }
    if (c?.t0 && c.n && cur.s.t === 'repeat') return d.close(), toast(L('أنهِ جلسة التكرار الجارية أولًا حتى لا يضيع عدّها.', 'End the current repetition session first so its count is not lost.'));
    dialog(`<h2>${L('إعادة الخطوة؟', 'Redo this step?')}</h2><p>${L('تعود هذه الخطوة غير منجزة وتبدأ من أولها، وتبقى الخطوات الأخرى كما هي.', 'This step becomes unfinished and starts from the beginning. The other steps stay as they are.')}</p><div class="row"><button class="btn bad" data-x="yes">${L('أعدها', 'Redo it')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, () => {
      d.dataset.redo = 1; d.close(); delete S.prog.done[s.id]; delete S.prog.cnt[s.id]; delete S.prog.tiles[s.id]; save(); draw(); rise($('#act')); $(wide.matches ? '#main' : '.now')?.scrollIntoView({ block: 'start' });
    });
  });
  d.className = 'sheet'; if (dir) slide($('#pk'), dir);
  if (s.t === 'listen' || s.t === 'tafsir') M.page(s.part.p).then(pg => { const l = $('#pklnk'), t = $('#pktaf'); if (l) l.innerHTML = reciteLinks(bySura(pg, s.part)); if (t) fillTafsir(t, pg, s.part); }).catch(() => { const t = $('#pktaf'); if (t) t.textContent = L('تعذّر التحميل. تحقق من الاتصال.', 'Could not load. Check your connection.'); });
  if (s.t === 'listen' && !recorded) M.draw($('#pkm'), s.part.p, s.part.h);
}

/* ---------- نسيان موضع ---------- */
function forgot() {
  const { s } = cur, P = s.part ? [s.part] : E.units(S.track).slice(s.range.lo - 1, s.range.hi).flat();
  dialog(`<h2>${L(`هل تجزم بالنسيان؟`, `Are you sure you forgot?`)}</h2><p>${L(`إن كان مجرد شك فأكمل. فتح المصحف يلغي القراءة الحالية، وبعده كرّر موضع الخطأ ٤٠ مرة.`, `If it is only a doubt, carry on. Opening the mushaf cancels the current reading, and you then repeat the mistaken spot 40 times.`)}</p>${P.length > 1 ? `<label class="fld">${L(`الوجه`, `Page`)}<select id="fp">${[...new Set(P.map(x => x.p))].map(p => `<option value="${p}">${ar(p)}</option>`).join('')}</select></label>` : ''}<div class="row"><button class="btn main" data-x="close">${L(`أكمل`, `Carry on`)}</button><button class="btn bad" data-x="open">${L(`افتح المصحف`, `Open the mushaf`)}</button></div>`, (x, d) => {
    const p = +($('#fp')?.value || P[0].p);
    dialog(`<div id="fm"></div><button class="btn main wide" data-x="back">${L(`أغلق المصحف`, `Close the mushaf`)}</button>`, () => { d.close(); });
    M.draw($('#fm'), p, 0); const c = S.prog.cnt[s.id];
    if (c?.t0) { c.pa = c.pa || clock(); d.addEventListener('close', () => { restart(c); c.last = clock(); save(); again(); }, { once: true }); }
  });
}

/* ---------- التأكيد والإجازة والاستبعاد ---------- */
function commit() {
  dialog(`<h2>${L(`أمانة بينك وبين الله`, `A trust between you and Allah`)}</h2><p>${L(`تأكيدك شهادة أنك أديت كل فقرة بشروطها.`, `By confirming, you testify that you did every part as required.`)}</p><label class="ck"><input type="checkbox" id="oath"><span>${L(`أتممت برنامج اليوم بصدق وأمانة.`, `I completed today’s programme honestly.`)}</span></label><div class="row"><button class="btn gold" data-x="yes" id="oathgo" disabled>${L(`أؤكد`, `I confirm`)}</button><button class="btn" data-x="close">${L(`رجوع`, `Back`)}</button></div>`, (x, d) => { d.close(); doCommit(); });
  $('#oath').onchange = e => $('#oathgo').disabled = !e.target.checked;
}
function doCommit() {
  sync(); const pl = plan(); if (committed() || steps(pl).some(s => !S.prog.done[s.id])) return draw();
  const lv = S.prog.leave; S.log = E.setMark(S.log, today(), lv ? 'h' : 'd');
  if (!lv) S.n++; S.rev = E.reviewNext(S.rev, S.n); S.last = today(); S.lastLeave = lv;
  save(); draw(); scrollTo(0, 0);
}
function checkExclusion() {
  const m = months().find(m => absent(m) > E.MAX_ABSENT && !S.ack[m]); if (!m || $('#dlg').open) return;
  dialog(`<h2>${L(`تنبيه الاستبعاد`, `Exclusion notice`)}</h2><p>${L(`مرّت ${ar(absent(m))} أيام في شهر دون تأكيد، والمسموح ثلاثة. أعد الدورة من اليوم الأول، أو استأنف إن كان لك عذر.`, `${absent(m)} days in one month passed without confirmation, and the limit is three. Restart from day one, or resume if you had a valid excuse.`)}</p><div class="row"><button class="btn main" data-x="go">${L(`أستأنف`, `Resume`)}</button><button class="btn bad" data-x="restart">${L(`أعد الدورة`, `Restart the course`)}</button></div>`, (x, d) => {
    if (x === 'restart') return confirmReset();
    months().forEach(k => { if (absent(k) > E.MAX_ABSENT) S.ack[k] = 1; }); d.close(); save(); draw();
  }).oncancel = e => e.preventDefault();
}
function confirmReset() {
  dialog(`<h2>${L(`إعادة الدورة`, `Restart the course`)}</h2><p>${L(`سيُمحى موضعك (اليوم ${ar(S.n + 1)}) وسجل أيامك، وتبدأ من اليوم الأول. لا يمكن التراجع.`, `This erases your place (day ${S.n + 1}) and your log, and starts again from day one. It cannot be undone.`)}</p><div class="row"><button class="btn bad" data-x="yes">${L(`امحُ وابدأ من جديد`, `Erase and start over`)}</button><button class="btn" data-x="no">${L(`رجوع`, `Back`)}</button></div>`, (x, d) => {
    d.close(); if (x === 'yes') { const o = S; S = { ...fresh(o.track, 1, o.reciter, o.tafsir), grace: o.grace, cycles: o.cycles + 1 }; save(); location.hash = 'today'; } draw();
  });
}

/* ---------- السجل ---------- */
let cm = null;
function stats() {
  const t = today(), U = E.units(S.track).length, mem = Math.min(S.n, U); let el = 0, ok = 0, st = 0, d = S.start;
  while (d < t || (d === t && committed())) { el++; if (E.mark(S.log, d) !== '.') { ok++; st++; } else st = 0; d = E.add(d, 1); }
  return { U, mem, all: E.pages(S.track, 1, U), pages: mem ? E.pages(S.track, 1, mem) : 0, left: U - mem, el, ok, st };
}
function drawLog() {
  const s = stats(), t = today(); cm ??= t.slice(0, 7); if (!months().includes(cm)) cm = t.slice(0, 7);
  const f = E.parse(cm + '-01'), len = new Date(f.getFullYear(), f.getMonth() + 1, 0).getDate(), pad = f.getDay();
  const cells = Array(pad).fill('<span></span>');
  for (let i = 1; i <= len; i++) { const k = cm + '-' + String(i).padStart(2, '0'), m = E.mark(S.log, k), c = m !== '.' ? m : k < S.start || k >= t ? 'f' : 'x'; cells.push(`<div class="${c} ${k === t ? 't' : ''}">${ar(i)}<small>${{ d: L(`تم`, `Done`), h: L(`إجازة`, `Day off`), x: L(`فات`, `Missed`) }[c] || ''}</small></div>`); }
  const ms = months(), i = ms.indexOf(cm), end = new Date(now()); end.setDate(end.getDate() + s.left - (committed() ? 0 : 1));
  $('#main').innerHTML = `<div class="wrap split"><div><div class="figs">
  <div class="g"><b>${ar(s.pages)}</b><span>${L(`وجهًا من ${ar(s.all)}`, `of ${s.all} pages`)}</span></div><div><b>${ar(s.left)}</b><span>${L(`${E.scope(S.track) ? 'يومًا للإتمام' : 'يومًا للختم'}`, `days to finish`)}</span></div>
  <div><b>${S.rev.r ? ar(S.rev.r) : '—'}</b><span>${S.rev.r ? L(`الجولة`, `Round`) : L(`الجولة، من اليوم ٣٣`, `Round, from day 33`)}</span></div>
  <div><b>${s.el ? ar(Math.round(s.ok / s.el * 100)) + L('٪', '%') : '—'}</b><span>${L(`التزام`, `Consistency`)}</span></div></div>
  ${s.left ? `<p class="small mute" style="margin-top:14px">${L(E.scope(S.track) ? `الإتمام المتوقع ` : `الختم المتوقع `, `Expected finish: `)}<b>${dateFmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(end)}</b>${L(` بإذن الله`, `, God willing`)}</p>` : ''}
  <div class="sec"><div class="row" style="justify-content:space-between"><button class="btn" data-a="cm" data-d="-1" ${i < 1 ? 'disabled' : ''}>${L(`السابق`, `Previous`)}</button><h2>${dateFmt({ month: 'long', year: 'numeric' }).format(f)}</h2><button class="btn" data-a="cm" data-d="1" ${i >= ms.length - 1 ? 'disabled' : ''}>${L(`التالي`, `Next`)}</button></div>
  <div class="cal">${[L(`أحد`, `Sun`), L(`اثنين`, `Mon`), L(`ثلاثاء`, `Tue`), L(`أربعاء`, `Wed`), L(`خميس`, `Thu`), L(`جمعة`, `Fri`), L(`سبت`, `Sat`)].map(x => `<i>${x}</i>`).join('')}${cells.join('')}</div>
  <p class="small">${L(`إجازات ${ar(E.leaves(S.log, cm))} من ٤، غياب `, `Days off: ${E.leaves(S.log, cm)} of 4, missed: `)}<span class="${absent(cm) > 3 ? 'badt' : ''}">${L(`${ar(absent(cm))} من ٣`, `${absent(cm)} of 3`)}</span></p></div></div><div>${friendsBox()}<div class="sec" id="plan"></div></div></div>`;
  drawPlan();
}

/* ---------- الأصدقاء ----------
   لا خادم بين الحسابات، فيتبادل الأصدقاء رمزًا قصيرًا فيه الاسم والمسار وموضع الحفظ وآخر يوم مؤكد فقط */
const MAX_FRIENDS = { friend: 1, friends: 10 };
function setWith(v) { document.querySelectorAll('[data-a=with]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); const i = $('#join [name=with]'); if (i) i.value = v; }
function friendsBox() {
  const w = S.with || 'solo'; if (w === 'solo') return '';
  const F = S.friends || [], t = today();
  const row = f => { const U = E.units(f.track).length, d = Math.min(f.n, U); return `<li><div class="fh"><b>${esc(f.name)}</b><span class="small mute">${f.last === t ? L('أتم اليوم', 'Done today') : f.last ? L('آخر إتمام: ', 'Last done: ') + dateFmt({ day: 'numeric', month: 'long' }).format(E.parse(f.last)) : f.n ? '' : L('لم يبدأ بعد', 'Not started yet')}</span><button class="link" data-a="f-del" data-i="${esc(f.id)}">${L('حذف', 'Remove')}</button></div>
    <div class="bar"><i style="width:${d / U * 100}%"></i></div><span class="small mute">${esc(trackName(f.track))}${L('، أتم ', ', ')}${L(`${ar(d)} من ${ar(U)} يومًا`, `${d} of ${U} days done`)}</span></li>`; };
  return `<div class="sec fr"><h2>${w === 'friend' ? L('صديقي', 'My friend') : L('أصدقائي', 'My friends')}</h2>${F.length ? `<ul>${F.map(row).join('')}</ul>` : `<p class="small mute">${L('أرسل رمزك إلى صديقك، وألصق رمزه هنا ليظهر تقدمه.', 'Send your code to your friend and paste theirs here to see their progress.')}</p>`}
  <div class="row"><button class="btn" data-a="f-mine">${L('رمزي', 'My code')}</button><button class="btn" data-a="f-add">${F.length ? L('أضف أو حدّث رمزًا', 'Add or update a code') : L('أضف رمز صديق', 'Add a friend’s code')}</button></div>
  ${F.length ? `<p class="small mute">${L('يتحدث تقدم الصديق عندما تلصق رمزه الجديد.', 'A friend’s progress updates when you paste their new code.')}</p>` : ''}</div>`;
}
/* خطط الأصدقاء في الرئيسية: دائرة لكل شخص، والضغط عليها يفتح خطته يومًا بيوم */
let crewId = null, crewDay = 1;
const crewAll = () => [{ id: 'me', name: L('أنا', 'Me'), track: S.track, n: S.n, last: S.last }, ...((S.with || 'solo') === 'solo' ? [] : S.friends || []), ...G.friends()];
const dayOf = f => Math.min(E.units(f.track).length, f.n + (f.last === today() ? 0 : 1)) || 1;
function avatar(f) { const C = 2 * Math.PI * 21, v = Math.min(1, f.n / E.units(f.track).length), ok = f.last === today(); return `<span class="av"><svg viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke-width="3.5" transform="${ringDir(24)}"><circle cx="24" cy="24" r="21" stroke="var(--line)"/>${v ? `<circle cx="24" cy="24" r="21" stroke="var(--deep)" stroke-linecap="round" stroke-dasharray="${C * v} ${C}"/>` : ''}</g></svg><b>${esc([...f.name][0])}</b>${ok ? `<i role="img" aria-label="${L('أتم اليوم', 'Done today')}">${IC.ok}</i>` : ''}</span>`; }
function drawCrew() {
  const solo = (S.with || 'solo') === 'solo'; if (solo && !G.friends().length) return $('.crew')?.remove();
  const all = crewAll(); if (!all.some(f => f.id === crewId)) crewId = null;
  const chip = f => { return `<button class="chip" data-a="crew" data-i="${esc(f.id)}" aria-expanded="${f.id === crewId}">${avatar(f)}<span class="nm">${esc(f.name)}</span><span class="small mute">${L(`اليوم ${ar(dayOf(f))}`, `Day ${dayOf(f)}`)}</span></button>`; };
  const more = !solo && (S.friends || []).length < MAX_FRIENDS[S.with] ? `<button class="chip add" data-a="f-add"><span class="av"><b>+</b></span><span class="nm">${L('أضف صديقًا', 'Add friend')}</span></button>` : '';
  const el = document.createElement('section'); el.className = 'wrap crew'; el.setAttribute('aria-label', L('خطط الأصدقاء', 'Friends’ plans'));
  el.innerHTML = `<div class="chips">${all.map(chip).join('')}${more}</div><div class="cd"></div>`;
  const old = $('.crew'), x = $('.chips')?.scrollLeft; if (old) old.replaceWith(el); else $('#main').prepend(el); if (x) $('.chips').scrollLeft = x;
  crewDetail();
}
function crewPick(id) {
  crewId = id; const f = crewAll().find(x => x.id === id); if (f) crewDay = dayOf(f);
  document.querySelectorAll('.chip[data-i]').forEach(b => { b.setAttribute('aria-expanded', b.dataset.i === id); if (b.dataset.i === id) { pop($('.av', b), .8); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); } });
  crewDetail(); if (id) rise($('.cd > div'));
}
function crewDetail() {
  const box = $('.cd'), f = crewAll().find(x => x.id === crewId); if (!box) return; if (!f) { box.innerHTML = ''; return; }
  const U = E.units(f.track).length, d = dayOf(f), me = f.id === 'me', b = (t, v, off) => `<button class="btn ico ${v < 0 ? 'back' : ''}" data-a="cday" data-d="${v}" aria-label="${t}" ${off ? 'disabled' : ''}>${IC.go}</button>`;
  const state = f.n >= U ? L('أتم الخطة كاملة', 'Finished the whole plan') : f.last === today() ? L('أتم اليوم', 'Done today') : f.last ? L('آخر إتمام: ', 'Last done: ') + dateFmt({ day: 'numeric', month: 'long' }).format(E.parse(f.last)) : '';
  box.innerHTML = `<div class="body"><div class="ph">${b(L('اليوم السابق', 'Previous day'), -1, crewDay < 2)}<div><h2>${esc(f.name)}${L('، ', ', ')}${L(`اليوم ${ar(crewDay)}`, `day ${crewDay}`)}</h2><span class="small mute">${crewDay === d ? (f.last === today() ? L('آخر يوم أتمه', 'Last completed day') : L('الخطة الحالية', 'Current plan')) : crewDay < d ? L('يوم سابق', 'Earlier day') : L('يوم قادم', 'Upcoming day')}</span></div>${b(L('اليوم التالي', 'Next day'), 1, crewDay >= U)}</div>
  ${planRows(f.track, crewDay)}<p class="small mute">${esc(trackName(f.track))}${L('، أتم ', ', ')}${L(`${ar(Math.min(f.n, U))} من ${ar(U)} يومًا`, `${Math.min(f.n, U)} of ${U} days done`)}${state ? L('. ', '. ') + state : ''}</p>${me ? `<button class="btn" data-a="f-mine">${L('أرسل رمزي', 'Send my code')}</button>` : f.live ? `<button class="btn" data-a="f-live">${L('إزالة الصداقة', 'Remove friend')}</button>` : `<button class="btn" data-a="f-add">${L('حدّث برمز جديد', 'Update with a new code')}</button>`}</div>`;
}
function friendsChanged(id) { // لا يعاد رسم الصفحة كلها حتى لا ينقطع تسجيل أو عدّ
  if (view() === 'log') { drawLog(); pop($('.fr'), .97); } else if (view() === 'today') { drawCrew(); if (id) crewPick(id); }
}
const encode = f => 'TKR1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([f.id, f.name, f.track, f.n, f.last])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function decode(t) { // الرمز نص من شخص آخر، فلا يُقبل منه إلا الشكل المعروف
  try {
    const m = /TKR1\.([\w-]{10,1400})/.exec(t), a = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))), [id, name, track, n, last] = a;
    if (!/^[a-z0-9]{6,20}$/.test(id) || typeof name !== 'string' || !name.trim() || !E.valid(String(track)) || !Number.isInteger(n) || n < 0 || n > 1300 || !(last === '' || (/^\d{4}-\d\d-\d\d$/.test(last) && !isNaN(E.parse(last))))) return null;
    return { id, name: name.trim().slice(0, 24), track: String(track), n, last };
  } catch { return null; }
}
function myCode() {
  if (demo) return toast(L('اخرج من وضع التجربة أولًا.', 'Leave demo mode first.'));
  S.me ||= { id: Array.from(crypto.getRandomValues(new Uint8Array(10)), x => (x % 36).toString(36)).join(''), name: '' };
  dialog(`<h2>${L('رمزي', 'My code')}</h2><p>${L('فيه اسمك ومسارك وموضعك وآخر يوم أكدته فقط.', 'It holds only your name, track, place and last confirmed day.')}</p><label class="fld">${L('الاسم الذي يراه صديقك', 'The name your friend sees')}<input id="fn" maxlength="24" autocomplete="off" value="${esc(S.me.name)}"></label><textarea id="fc" class="code" readonly rows="3" dir="ltr" aria-label="${L('الرمز', 'Code')}"></textarea><div class="row"><button class="btn gold" data-x="copy" id="fcopy">${L('انسخ الرمز', 'Copy code')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, () => {
    const c = $('#fc'), ok = () => { $('#fcopy').textContent = L('نُسخ', 'Copied'); pop($('#fcopy'), .92); };
    const no = () => { c.focus(); c.select(); $('#fcopy').textContent = L('انسخه من المربع', 'Copy it from the box'); };
    try { navigator.clipboard.writeText(c.value).then(ok, no); } catch { no(); }
  });
  const put = () => { S.me.name = $('#fn').value.trim(); const y = !!S.me.name; $('#fc').value = y ? encode({ ...S.me, track: S.track, n: S.n, last: S.last }) : ''; $('#fcopy').disabled = !y; $('#fcopy').textContent = L('انسخ الرمز', 'Copy code'); save(); };
  $('#fn').oninput = put; put(); if (!S.me.name) $('#fn').focus();
}
function addFriend() {
  if (demo) return toast(L('اخرج من وضع التجربة أولًا.', 'Leave demo mode first.'));
  dialog(`<h2>${L('رمز صديق', 'A friend’s code')}</h2><label class="fld">${L('ألصق الرمز هنا', 'Paste the code here')}<textarea id="fc" class="code" rows="3" dir="ltr"></textarea></label><p class="small badt" id="fe" role="alert"></p><div class="row"><button class="btn gold" data-x="add">${L('أضف', 'Add')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, (x, d) => {
    const f = decode($('#fc').value), F = S.friends ||= [], i = f ? F.findIndex(y => y.id === f.id) : -1, bad = m => { $('#fe').textContent = m; shake($('#fc')); };
    if (!f) return bad(L('الرمز غير صحيح. انسخه كاملًا من صديقك.', 'This code is not valid. Copy all of it from your friend.'));
    if (f.id === S.me?.id) return bad(L('هذا رمزك أنت.', 'This is your own code.'));
    if (i < 0 && F.length >= MAX_FRIENDS[S.with]) return bad(S.with === 'friend' ? L('لديك صديق واحد. اختر «مع أصدقاء» من الضبط لتضيف غيره.', 'You already have one friend. Choose “With friends” in Settings to add more.') : L('الحد الأعلى عشرة أصدقاء.', 'You can add up to ten friends.'));
    if (i < 0) F.push(f); else F[i] = f; save(); d.close(); friendsChanged(f.id);
  });
  $('#fc').focus();
}

/* ---------- الخطة ---------- */
let pday = null;
function planRows(track, day) {
  const p = E.dayPlan(track, day - 1, E.reviewStart(day - 1), false, false), row = (a, b) => `<dt>${a}</dt><dd>${b}</dd>`, rg = r => r ? unitName(r.lo, r.hi, track) : '—';
  return `<dl class="body">${row(L(`الورد الجديد`, `New portion`), unitName(day, day, track))}${row(L(`تكرار الأمس`, `Yesterday’s portion`), p.yesterday ? unitName(p.yesterday, p.yesterday, track) : '—')}${row(L(`الربط`, `Linking`), rg(p.rabt))}${row(L(`المراجعة`, `Review`), p.review ? rg(p.review) : L(`من اليوم ٣٣`, `From day 33`))}</dl>`;
}
function drawPlan() {
  const U = E.units(S.track).length; pday ??= Math.min(U, S.n + 1);
  $('#plan').innerHTML = `<h2>${L(`خطة أي يوم`, `Plan for any day`)}</h2><div class="row"><button class="btn" data-a="pd" data-d="-1" ${pday < 2 ? 'disabled' : ''}>${L(`السابق`, `Previous`)}</button><label class="row">${L(`اليوم`, `Day`)} <input id="pd" type="number" inputmode="numeric" min="1" max="${U}" value="${pday}" style="width:84px;min-height:48px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);text-align:center"></label><button class="btn" data-a="pd" data-d="1" ${pday >= U ? 'disabled' : ''}>${L(`التالي`, `Next`)}</button></div>
  ${planRows(S.track, pday)}`;
}

/* ---------- الضبط ---------- */
const moreBtn = () => `<p><button class="btn main" data-a="more">${L('أضف سورًا أو أجزاء', 'Add surahs or juz')}</button></p>`;
function drawMine() {
  $('#main').innerHTML = `<div class="wrap">
  <div class="sec"><p class="small mute">${esc(trackName(S.track))}${L(`، بدأت في `, `, started on `)}${dateFmt({ day: 'numeric', month: 'long', year: 'numeric' }).format(E.parse(S.start))}${S.first ? `${L(` من اليوم ${ar(S.first + 1)}`, ` from day ${S.first + 1}`)}` : ''}. ${demo ? '' : dbState === 'on' ? L(`التقدم محفوظ في حسابك.`, `Your progress is saved in your account.`) : L(`التقدم محفوظ في هذا المتصفح فقط.`, `Your progress is saved in this browser only.`)}</p>
  ${E.scope(S.track) ? moreBtn() : ''}<div class="row"><button class="btn bad" data-a="reset">${L(`أعد الدورة`, `Restart the course`)}</button><button class="btn bad" data-a="change">${L(`غيّر المسار`, `Change track`)}</button>${demo ? '' : `<button class="btn" data-a="d-start">${L(`وضع التجربة`, `Demo mode`)}</button>`}</div>
  <p class="small mute">${L(`المصحف طبعة ١٤٤١هـ. إن اختلف عن مصحفك فاعتمد مصحفك.`, `The mushaf is the 1441 AH edition. If yours differs, follow yours.`)}</p></div></div>`;
}
function drawPrefs() {
  if (page() === 'my-plan') return drawMine();
  $('#main').innerHTML = `<div class="wrap"><div class="minis">${modeSeg()}${langSeg()}</div><div class="two">${prefFields(S)}</div>${withSeg(S.with || 'solo')}
  <label class="ck" style="margin-top:12px"><input type="checkbox" id="f-grace" ${S.grace ? 'checked' : ''}><span>${L(`اسمح بخمس ثوانٍ فوق الحد الأعلى`, `Allow five seconds over the time limit`)}</span></label>
  <label class="ck"><input type="checkbox" id="f-snd" ${S.mute ? '' : 'checked'}><span>${L(`نغمة خفيفة عند كل عدّة`, `Soft tone on every count`)}</span></label>
  <details><summary>${L(`شروط البرنامج`, `Programme rules`)}</summary><ul class="rules">
  <li>${L(`يبدأ اليوم وينتهي عند منتصف الليل، وما لم يُؤكَّد قبله يُحسب يومًا فائتًا.`, `The day runs from midnight to midnight. A day not confirmed by then counts as missed.`)}</li>
  <li>${L(`قراءة الوجه من دقيقة إلى دقيقة ونصف، ونصف الوجه من نصف دقيقة إلى دقيقة، دون احتساب النحنحة والعطاس. الوجهان ١ و٢ يُعاملان كنصف وجه لقصرهما.`, `A page takes one to one and a half minutes and a half page takes half a minute to one minute, not counting coughs and sneezes. Pages 1 and 2 are short, so they are timed as half pages.`)}</li>
  <li>${L(`يُسجَّل كل وجه ثلاث مرات متتالية في مقطع واحد، ثم يُستمع إليه مع النظر في المصحف. أي خطأ يعيد الثلاث.`, `Each page is recorded three times in a row in one clip, then played back while looking at the mushaf. Any mistake restarts all three.`)}</li>
  <li>${L(`التكرار جلسة أو جلستان، ولا تقل الجلسة عن ١٥، ويسبق الثانية تسجيل ثلاث مرات. انقطاع أكثر من عشر دقائق ينهي الجلسة.`, `Repetition takes one or two sessions of at least 15, and the second starts with three recorded readings. A break of over ten minutes ends the session.`)}</li>
  <li>${L(`كل وجه يُكرَّر بمفرده، ولا تُجمع الأوجه في تكرارة واحدة.`, `Each page is repeated on its own. Pages are never combined in one repetition.`)}</li>
  <li>${L(`لا يُفتح المصحف بعد التسجيل إلا عند الجزم بالنسيان.`, `After recording, the mushaf is opened only when you are sure you forgot.`)}</li>
  <li>${L(`تبدأ المراجعة في اليوم ٣٣، ويُختم المحفوظ القديم كل ستة أيام، وتسمى الختمة جولة. لا ينقص الربط عن ٢٥ يومًا ولا يزيد على ٣٠.`, `Review starts on day 33. Older pages are completed every six days, and each completion is called a round. Linking (rabt) always covers 25 to 30 days.`)}</li>
  <li>${L(`أربعة أيام إجازة في الشهر عن الحفظ الجديد فقط، ويبقى الربط والمراجعة.`, `You get four days off a month from new memorisation only. Linking and review continue.`)}</li>
  <li>${L(`أربعة أيام بلا تأكيد في الشهر توجب الاستبعاد أو إعادة الدورة.`, `Four unconfirmed days in a month lead to exclusion or restarting the course.`)}</li></ul></details>
  <a class="go-row" href="#my-plan"><b>${L('خطتي وتقدمي', 'My plan and progress')}</b><i class="go">${IC.go}</i></a>${demo ? '' : `
  <button class="btn wide exit" data-a="logout">${L('تسجيل الخروج', 'Sign out')}</button>
  ${cloud?.user?.() ? `<button class="btn wide bad" data-a="delacc">${L('حذف الحساب', 'Delete account')}</button>` : ''}`}
  ${legalLinks()}
  <div class="sig"><i aria-hidden="true">${IC.logo}</i><b>${L('ثَبِت', 'Thabit')}</b></div>
  <p class="small mute rights">${L('جميع حقوق المنهج والخطة محفوظة لبرنامج تكرار لحفظ القرآن وإتقانه، جمعية تحفيظ القرآن بالدرعية. أُعدّ هذا التطبيق للاستخدام الشخصي، وهو غير تابع لأي جهة أو حلقة ولا يمثلها.', 'All rights to the method and plan are reserved to the Tikrar Programme for Memorising and Mastering the Quran, Quran Memorisation Association in Diriyah. This app is intended for personal use. It is not affiliated with, and does not represent, any organisation or study circle.')}</p></div>`;
}

/* ---------- الأوامر ---------- */
const ACT = {
  g: b => G.act(b), gtab: b => G.act(b), pkind: b => picker.kind(b),
  scope(b) { if (b.dataset.v === 'all') return setScope([]); picker(picked, [], L('اعتمد', 'Use these'), a => { setScope(a); rise($('#scope .go-row')); }); },
  more() { picker([], E.items(S.track), L('أضف', 'Add'), a => { Object.assign(S, E.extend(S.track, a.join(','), S.n, S.rev)); pday = null; save(); draw(); toast(L('أُضيف إلى آخر خطتك، وموضعك كما هو.', 'Added to the end of your plan. Your place is unchanged.')); }); },
  mode(b) { document.documentElement.dataset.mode = b.dataset.v; try { localStorage.setItem('tikrar.mode', b.dataset.v); } catch { } syncMode(); },
  lang(b) {
    if (b.dataset.v === lang) return;
    lang = b.dataset.v; try { localStorage.setItem('tikrar.lang', lang); } catch { }
    const keep = $('#join') && [...$('#join').elements].map(e => [e.checked, e.value]), open = $('#join details')?.open; // اختيارات شاشة البداية لا تضيع
    words(); draw();
    if (keep && $('#join')) { [...$('#join').elements].forEach((e, i) => { if (e.type === 'radio') e.checked = keep[i][0]; else if (e.matches('input,select')) e.value = keep[i][1]; }); $('#join details').open = open; setWith($('#join [name=with]').value); }
    $(`[data-a=lang][data-v=${lang}]`)?.focus({ preventScroll: true });
  },
  with(b) {
    if (!S) return setWith(b.dataset.v); if ((S.with || 'solo') === b.dataset.v) return;
    S.with = b.dataset.v; save(); setWith(S.with); toast(S.with === 'solo' ? L('تحفظ وحدك الآن، ويبقى أصدقاؤك محفوظين.', 'You now memorise alone. Your friends stay saved.') : L('تظهر خطط أصدقائك في صفحة اليوم.', 'Your friends’ plans appear on the Today page.'));
  },
  enter, logout, create: createAccount, restore: restoreAccount, local: enterLocal,
  delacc() {
    dialog(`<h2>${L('حذف الحساب؟', 'Delete account?')}</h2><p>${L('يُحذف حسابك وخطة الحفظ المحفوظة فيه حذفًا نهائيًا. لا يمكن التراجع.', 'Your account and the memorisation plan saved in it will be permanently deleted. This cannot be undone.')}</p><div class="row"><button class="btn bad" data-x="yes">${L('احذف الحساب', 'Delete account')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (x, d, b) => {
      if (x !== 'yes') return d.close();
      b.disabled = true;
      try {
        G.stop(); unsub?.(); await cloud.deleteAccount();
        store(LS, null); store(LSD, null); S = null; real = null; demo = false; out = true; entered = false;
        flag('tikrar.local', false); flag('tikrar.in', false); flag('tikrar.out', true);
        d.close(); draw(); scrollTo(0, 0);
      } catch {
        b.disabled = false; toast(L('تعذّر حذف الحساب. أعد تسجيل الدخول ثم حاول مرة أخرى.', 'Could not delete the account. Sign in again and try once more.'));
      }
    });
  },
  crew(b) { crewPick(b.dataset.i === crewId ? null : b.dataset.i); },
  cday(b) { crewDay += +b.dataset.d; crewDetail(); slide($('.cd dl'), +b.dataset.d); },
  'f-live'() { G.unfriend(crewId); }, 'f-mine': myCode, 'f-add': addFriend, 'f-del'(b) { const f = S.friends.find(x => x.id === b.dataset.i); dialog(`<h2>${L('حذف الصديق؟', 'Remove this friend?')}</h2><p>${L(`يُحذف ${esc(f.name)} من قائمتك فقط.`, `${esc(f.name)} is removed from your list only.`)}</p><div class="row"><button class="btn bad" data-x="yes">${L('احذف', 'Remove')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, (x, d) => { d.close(); S.friends = S.friends.filter(x => x !== f); save(); friendsChanged(); }); },
  env() { S.prog.env = true; save(); draw(); rise($('#act')); },
  peek(b) { peek(b.dataset.i); },
  leave() { dialog(`<h2>${L(`إجازة اليوم؟`, `Take today off?`)}</h2><p>${L(`يتوقف الحفظ الجديد فقط، ويبقى الربط${S.rev.r ? ' والمراجعة' : ''}. يبقى لك ${ar(E.MAX_LEAVE - E.leaves(S.log, today().slice(0, 7)) - 1)} من ٤ هذا الشهر.`, `Only new memorisation stops. You still do linking${S.rev.r ? ' and review' : ''}. You will have ${E.MAX_LEAVE - E.leaves(S.log, today().slice(0, 7)) - 1} of 4 left this month.`)}</p><div class="row"><button class="btn gold" data-x="yes">${L(`خذ الإجازة`, `Take the day off`)}</button><button class="btn" data-x="close">${L(`رجوع`, `Back`)}</button></div>`, (x, d) => { d.close(); S.prog.leave = true; save(); draw(); }); },
  unleave() { S.prog = { ...newProg(), env: S.prog.env }; save(); draw(); },
  start() { const { s } = cur, c = S.prog.cnt[s.id] ||= {}; c.n ||= 0; c.last = clock(); restart(c); save(); again(); },
  tap: tapCount,
  undo() { const c = S.prog.cnt[cur.s.id]; if (!c.u) return; Object.assign(c, c.u, { pa: 0, last: clock() }); delete c.u; save(); again(); toast(L(`أُلغيت آخر عدّة.`, `Last count undone.`)); },
  focus() { setFocus(!focus); },
  pause() { pause(S.prog.cnt[cur.s.id]); save(); again(); },
  redo() { restart(S.prog.cnt[cur.s.id]); save(); again(); toast(L(`بدأ مؤقت القراءة من جديد.`, `The reading timer restarted.`)); },
  endses() { const { s } = cur, c = S.prog.cnt[s.id], void_ = c.first || c.n < E.MIN_SESSION; dialog(`<h2>${L(`إنهاء الجلسة؟`, `End the session?`)}</h2><p>${void_ ? (c.first ? L(`لم تكتمل الجلسة الثانية، فستُلغى كلها.`, `The second session is incomplete, so all of it will be cancelled.`) : `${L(`كررت ${ar(c.n)} فقط، وما دون ${ar(E.MIN_SESSION)} يُلغى ولا يُحسب.`, `You have done only ${c.n}. Anything under ${E.MIN_SESSION} is cancelled and not counted.`)}`) : `${L(`ستُحسب ${ar(c.n)} في الجلسة الأولى، وتبقى جلسة واحدة عددها ${ar(E.sessionTarget(s.need, c.n))}، ويسبقها تسجيل ثلاث مرات.`, `The first session will count ${c.n}. One session of ${E.sessionTarget(s.need, c.n)} remains, and it starts with three recorded readings.`)}`}</p><div class="row"><button class="btn main" data-x="close">${L(`أكمل الجلسة`, `Continue session`)}</button><button class="btn bad" data-x="yes">${L(`أنهها`, `End it`)}</button></div>`, (x, d) => { d.close(); endSession(); }); },
  forgot,
  taf() { finish(cur.s); }, tiles() { finish(cur.s); },
  tile(b) { const o = S.prog.tiles[cur.s.id], i = b.dataset.i; o[i] = !o[i]; b.setAttribute('aria-pressed', o[i]); pop(b, o[i] ? .86 : .95); save(); tileCount(cur.s); },
  rec: startRec, lap, rpause() { pause(rec.c); recUI(); },
  rcancel() { const { s, el } = rec; stopRec(); vRecord(s, el, L(`أُلغي التسجيل. أعد المرات الثلاث من البداية.`, `Recording cancelled. Redo all three readings from the start.`)); },
  play() { const a = rec.audio; if (a.paused) { a.play().catch(() => toast(L(`تعذّر التشغيل، اضغط مرة أخرى.`, `Could not play. Tap again.`))); $('#play').textContent = L(`إيقاف مؤقت`, `Pause`); } else { a.pause(); $('#play').textContent = L(`أكمل الاستماع`, `Keep listening`); } },
  fault() { const { s, el } = rec; stopRec(); vRecord(s, el, L(`أُلغي التسجيل. صحّح الخطأ من المصحف، ثم أعد المرات الثلاث.`, `Recording cancelled. Correct the mistake from the mushaf, then redo all three readings.`)); },
  clean() { if (!rec?.heard) return; if (rec.s.sub) { const s = rec.s; stopRec(); S.prog.cnt[s.id].ver = 1; save(); again(); } else finish(rec.s); },
  commit, reset: confirmReset,
  change() { dialog(`<h2>${L(`تغيير المسار`, `Change track`)}</h2><p>${L(`لكل مسار خطته، فتغييره يمحو موضعك وسجلك ويعيدك إلى شاشة الاختيار. لا يمكن التراجع.`, `Each track has its own plan, so changing it erases your place and log and returns you to the track screen. It cannot be undone.`)}</p><div class="row"><button class="btn bad" data-x="yes">${L(`امحُ وغيّر المسار`, `Erase and change track`)}</button><button class="btn" data-x="close">${L(`رجوع`, `Back`)}</button></div>`, (x, d) => { d.close(); kept = company(); S = null; if (dbState === 'wait') dbState = 'off'; if (!demo) store(LS, null); $('#top').innerHTML = ''; cm = pday = null; draw(); scrollTo(0, 0); }); },
  cm(b) { const m = months(); cm = m[m.indexOf(cm) + +b.dataset.d]; drawLog(); slide($('.cal'), +b.dataset.d); },
  pd(b) { pday = +b.dataset.d ? pday + +b.dataset.d : null; drawPlan(); slide($('#plan dl'), +b.dataset.d); },
  'd-start'() { const t = $('#join') ? spec(new FormData($('#join')).get('track')) : S.track; real = S; demo = true; off = 0; pday = cm = null; S = fresh(t, 1, S?.reciter || 'ayyub', S?.tafsir || 'm'); save(); location.hash = 'today'; draw(); scrollTo(0, 0); },
  'd-exit'() { demo = false; off = 0; S = real; real = null; pday = cm = null; store(LSD, null); $('#dlg').close(); location.hash = 'today'; draw(); scrollTo(0, 0); },
  'd-step'() { if (committed()) return toast(L(`أُكد اليوم. انتقل إلى اليوم التالي.`, `Today is confirmed. Move to the next day.`)); if (!S.prog.env) return ACT.env(); const s = steps(plan()).find(s => !S.prog.done[s.id]); s ? finish(s) : commit(); },
  'd-next'() { off++; draw(); },
  'd-33'() { S = { ...S, n: 32, first: 32, rev: E.reviewStart(32), last: '', log: {}, start: today(), prog: newProg() }; pday = null; save(); location.hash = 'today'; draw(); scrollTo(0, 0); },
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (!b && focus && ev.target.closest('#act') && $('#tap')) return tapCount();
 if (b && !b.disabled) { ev.preventDefault(); ACT[b.dataset.a](b); } });

document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && focus) setFocus(false); });
// التعليم بالسحب: مرّر الإصبع أفقيًا على الأوجه
let drag = null;
document.addEventListener('pointerdown', ev => { const b = ev.target.closest('.tiles button'); drag = b ? { b, x: ev.clientX, on: b.getAttribute('aria-pressed') !== 'true', moved: false } : null; if (b?.hasPointerCapture?.(ev.pointerId)) b.releasePointerCapture(ev.pointerId); });
document.addEventListener('pointermove', ev => {
  if (!drag) return; const b = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.tiles button');
  if (!drag.moved && (!b || b === drag.b)) return; drag.moved = true;
  for (const x of [drag.b, b]) if (x && (x.getAttribute('aria-pressed') === 'true') !== drag.on) ACT.tile(x);
});
addEventListener('pointerup', () => { if (drag?.moved) { drag.end = true; setTimeout(() => drag = null); } else drag = null; });
addEventListener('pointercancel', () => drag = null);
document.addEventListener('click', ev => { if (drag?.end) { ev.stopPropagation(); ev.preventDefault(); } }, true);

// السحب الأفقي بين الأقسام، وعلى التقويم بين الشهور، وسحب نافذة الخطوة إلى أسفل لإغلاقها
let sw = null;
document.addEventListener('pointerdown', ev => {
  sw = null; const t = ev.target, g = t.closest('.sheet .grab');
  if (g && !t.closest('button')) { sw = { g: $('#dlg'), y: ev.clientY, dy: 0 }; try { g.setPointerCapture(ev.pointerId); } catch { } return; }
  if (ev.pointerType !== 'touch' || !S || rec || focus || $('#dlg').open || !t.closest('#main') || t.closest('.tiles,.crew,input,select,textarea')) return;
  sw = { e: t.closest('.cal') || $('#main'), x: ev.clientX, y: ev.clientY, dx: 0 };
});
document.addEventListener('pointermove', ev => {
  if (!sw) return;
  if (sw.g) { sw.dy = Math.max(0, ev.clientY - sw.y); sw.g.style.transition = 'none'; sw.g.style.translate = `0 ${sw.dy}px`; return; }
  const dx = ev.clientX - sw.x; if (!sw.on) { if (Math.abs(ev.clientY - sw.y) > 14) return sw = null; if (Math.abs(dx) < 14) return; sw.on = true; }
  sw.dx = dx; sw.dir = dx * L(1, -1) > 0 ? 1 : -1; sw.to = swipeTo(sw); sw.e.style.transform = `translateX(${dx * (sw.to ? .55 : .15)}px)`;
});
function swipeTo({ e, dir }) {
  if (e.matches('.cal')) return $(`[data-a=cm][data-d="${dir}"]:not(:disabled)`);
  const p = page(); if (PARENT[p]) return dir < 0 ? PARENT[p] : undefined; return TABS[TABS.indexOf(p) + dir]; // الصفحات الفرعية تُفتح من أزرارها فقط
}
function swipeEnd(ok) {
  const w = sw; sw = null; if (!w) return;
  if (w.g) { w.g.style.transition = w.g.style.translate = ''; if (ok && w.dy > 90) w.g.close(); return; } // تعود أو تخرج بالانتقال المعرّف في CSS
  if (!w.on) return; const from = w.e.style.transform; w.e.style.transform = '';
  drag = { end: true }; setTimeout(() => drag = null); // لا يُحسب السحب ضغطة
  if (ok && w.to && Math.abs(w.dx) > 64) { if (typeof w.to === 'string') location.hash = w.to; else ACT.cm(w.to); } else anim(w.e, [{ transform: from }, { transform: 'none' }], 300, SPRING);
}
addEventListener('pointerup', () => swipeEnd(true)); addEventListener('pointercancel', () => swipeEnd(false));

/* ---------- القروبات ---------- */
G = window.Groups({ $, L, ar, esc, IC, E, dialog, toast, anim, pop, rise, avatar, trackName, dayOf, mmss, seg, cloud,
  plan: () => { const s = demo ? real : S; return s && { track: s.track, n: s.n, last: s.last }; }, isDemo: () => demo, redraw: () => S && draw(),
  route: () => ({ page: page(), id: location.hash.slice(3) }), friendsChanged: () => { if (S && view() === 'today') drawCrew(); } });

/* ---------- النبض ---------- */
function tick() {
  if (!S) return; G.tick();
  if (S.prog.date !== today()) { stopRec(); $('#dlg').close(); draw(); return; }
  const set = (k, v) => document.querySelectorAll(`[data-t=${k}]`).forEach(e => { if (e.textContent !== v) e.textContent = v; });
  const d = now(), m = new Date(d); m.setHours(24, 0, 0, 0); const left = Math.ceil((m - d) / 6e4);
  set('mid', `${left >= 60 ? ar(Math.floor(left / 60)) + L(' س و', ' h ') : ''}${ar(left % 60)}${L(' د', ' min')}`);
  if (rec?.mr?.state === 'recording') { const t = net(rec.c), l = E.limits(rec.s.part); set('rec', mmss(t)); const b = $('[data-t=rec]'); if (b) b.style.color = t > l.max ? 'var(--bad)' : t >= l.min ? 'var(--goldink)' : ''; }
  if (rec?.audio) set('play', mmss(rec.audio.currentTime));
  const c = cur && view() === 'today' && !committed() && S.prog.cnt[cur.s.id];
  if (c?.t0) {
    const t = net(c), l = E.limits(cur.s.part); set('net', mmss(t));
    const lb = $('#lsn'); if (lb && cur.s.t === 'listen') { // الزر يعدّ تنازليًا حتى الحد الأدنى
      const wait = Math.ceil(l.min - t), tx = wait > 0 ? `${L(`بقي ${mmss(wait)}`, `${mmss(wait)} left`)}` : `${L(`أتممت السماع ${cur.s.need > 1 ? ar(c.n + 1) : ''}`, `Finished listening ${cur.s.need > 1 ? c.n + 1 : ''}`)}`; lb.disabled = wait > 0; if (lb.textContent !== tx) lb.textContent = tx;
    }
    $('#tap')?.setAttribute('data-st', t < l.min ? 'early' : t > l.max ? 'over' : 'ok');
    if (cur.s.t === 'repeat' && !$('#dlg').open && clock() - c.last > IDLE && $('#tap')) endSession(true);
  }
}
setInterval(tick, 250);
addEventListener('visibilitychange', () => { if (document.hidden) { clearTimeout(saveT); push(); } else tick(); });

function boot() {
  const dm = load(LSD); real = load(LS); demo = false; off = 0;
  if (dm?.S) { demo = true; S = dm.S; off = dm.off || 0; } else { S = real; real = null; }
  if (out && !demo) S = null;
  if (S || out) draw();
}
if (cloud) {
  cloud.ready.then(() => {
    if (flag('tikrar.local') && !cloud.user?.()) enterLocal();
    else if (cloud.missing) { out = true; draw(); }
    else start(cloud.user());
  });
} else { boot(); connect(); }
}
