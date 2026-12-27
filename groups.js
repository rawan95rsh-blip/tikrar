
(function (root) {
  const SEATS = 8, LEAD = 10e3, MINUTES = [15, 25, 45, 60], MOTIFS = [
    '<path fill="var(--a)" d="M0 58c20-14 38-14 58 0s42 14 62 0v32H0z"/><path fill="var(--b)" d="M0 70c20-12 40-12 60 0s40 12 60 0v20H0z"/><path fill="var(--c)" d="M68 14a20 20 0 1 0 14 34 17 17 0 1 1-14-34z"/>',
    '<path fill="var(--a)" d="M24 90V52a36 36 0 0 1 72 0v38z"/><path fill="var(--b)" d="M36 90V56a24 24 0 0 1 48 0v34z"/><path fill="var(--c)" d="M48 90V62a12 12 0 0 1 24 0v28z"/>',
    '<circle cx="60" cy="90" r="58" fill="var(--a)"/><circle cx="60" cy="90" r="41" fill="var(--b)"/><circle cx="60" cy="90" r="24" fill="var(--c)"/>',
    '<path fill="var(--a)" d="M60 90C28 84 14 62 16 34c26 4 42 24 44 56zM60 90c32-6 46-28 44-56-26 4-42 24-44 56z"/><path fill="var(--b)" d="M60 90C40 74 36 52 44 28c14 12 20 34 16 62zM60 90c20-16 24-38 16-62-14 12-20 34-16 62z"/><path fill="var(--c)" d="M60 90c-10-22-10-48 0-72 10 24 10 50 0 72z"/>',
    '<g transform="translate(60 45)"><path fill="var(--a)" d="M-25-25h50v50h-50zM0-35.4 35.4 0 0 35.4-35.4 0z"/><path fill="var(--b)" d="M-15-15h30v30h-30zM0-21.2 21.2 0 0 21.2-21.2 0z"/><circle r="8" fill="var(--c)"/></g>',
    '<path fill="var(--a)" d="M0 36c30-18 54 14 84 4 16-6 26-8 36-6v56H0z"/><path fill="var(--b)" d="M0 58c28-14 52 12 80 4 16-5 28-6 40-4v32H0z"/><path fill="var(--c)" d="M0 76c30-8 54 8 80 2 14-3 26-4 40-2v14H0z"/>',
  ];
  const ms = t => t?.toMillis ? t.toMillis() : +t || 0;

  root.Groups = function ({ $, L, ar, esc, IC, E, dialog, toast, anim, pop, rise, avatar, trackName, dayOf, mmss, seg, cloud, plan, isDemo, redraw, route, friendsChanged }) {
    let B = null, key = null, stops = [], opened = null, stopRoom = null;
    let me, groups = [], seekers = [], links = [], blocks = [], mine = {}, members = null, err = '', off = 0, tab = 'groups', sent = '', phase = '', busy = false;
    const w = (f, m) => (me?.gender === 'm' ? m : f);
    const at = () => ({ name: me.name, ...plan() });
    const now = () => Date.now() + off;
    const wait = () => `<p class="small mute mid">${L('لحظة…', 'One moment…')}</p>`;
    const uid = () => B.id();

    function start() {
      const k = isDemo() || !cloud ? 'preview' : cloud.user()?.uid || null; if (k === key) return;
      stop(); key = k; if (!k) return;
      if (k === 'preview') B = preview(L); else if (cloud.social) B = cloud.social; else return;
      stops.push(B.me(p => {
        const was = JSON.stringify([me?.name, me?.groups, me?.gender]), first = !me; me = p; err = '';
        if (p && first) { stops.push(B.links(x => { links = x; changed('links'); friendsChanged(); publish(); }, fail)); if (B.blocks) stops.push(B.blocks(x => { blocks = x; changed('blocks'); }, fail)); B.offset().then(o => off = o, () => { }); }
        if (p) follow(); if (was !== JSON.stringify([p?.name, p?.groups, p?.gender]) || first) changed('me'); if (p) publish();
      }, fail));
    }
    function stop() {
      stops.forEach(f => f()); stopRoom?.(); Object.values(mine).forEach(m => m.stop()); $('#sit')?.remove();
      stops = []; key = B = stopRoom = opened = members = null; me = undefined; groups = []; seekers = []; links = []; blocks = []; mine = {}; sent = phase = err = ''; off = 0; tab = 'groups'; listing = false;
    }
    const fail = e => { err = e?.code || 'x'; changed(); };
    function follow() {
      for (const id of me.groups) mine[id] ||= { g: null, stop: B.group(id, g => { if (!g) return drop(id); if (mine[id]) mine[id].g = g; changed('group'); }, () => { }) };
      for (const id in mine) if (!me.groups.includes(id)) { mine[id].stop(); delete mine[id]; }
    }
    const enter = id => { if (!me.groups.includes(id)) { me = { ...me, groups: [...me.groups, id] }; follow(); } location.hash = 'g-' + id; };
    const drop = id => { if (me?.groups.includes(id)) B.forget(id).catch(() => { }); };
    let listing = false;
    function list() {
      if (listing) return; listing = true;
      stops.push(B.groups(me.gender, x => { groups = x; changed('list'); }, fail), B.seekers(me.gender, x => { seekers = x; changed('list'); }, fail));
    }
    function publish() {
      if (!me || !B || !plan()) return; const L1 = links.filter(l => l.state === 'yes').map(l => l.id), s = JSON.stringify([plan(), me.groups, L1]);
      if (s === sent) return; sent = s; B.publish(at(), { groups: me.groups, links: L1, seeking: seekers.some(x => x.id === uid()) });
    }
    function changed() { if (/^(explore|group)$/.test(route().page)) redraw(); badge(); tick(); }
    async function run(b, f, no) {
      if (busy) return; busy = true; if (b) b.disabled = true;
      try { return await f() ?? true; } catch (e) { toast(no?.[e?.code] || L('تعذّر التنفيذ. تحقق من الاتصال ثم أعد المحاولة.', 'That did not work. Check your connection and try again.')); return false; }
      finally { busy = false; if (b) b.disabled = false; }
    }

    const other = l => { const u = l.ids.find(x => x !== uid()), p = l.who[u]; return p && { id: u, ...p }; };
    const linkOf = u => links.find(l => l.ids.includes(u));
    const isBlocked = (kind, id) => blocks.some(b => b.kind === kind && b.target === id);
    const asks = () => links.filter(l => l.state === 'wait' && l.ids[1] === uid() && !isBlocked('person', other(l)?.id));
    const friends = () => links.filter(l => l.state === 'yes').map(other).filter(p => p && !isBlocked('person', p.id)).map(p => ({ ...p, id: 'u:' + p.id, live: true }));
    function badge() { const a = $('#nav [href="#explore"]'); if (!a) return; const n = me ? asks().length : 0; a.classList.toggle('has', !!n); }

    const clockOf = g => {
      const t = g?.timer; if (!t) return null; const go = ms(t.at) + LEAD, end = go + t.min * 6e4, n = now();
      return n >= end ? null : { lead: Math.min(LEAD, Math.max(0, go - n)), left: Math.min(t.min * 6e4, end - n), f: Math.max(0, n - go) / (t.min * 6e4) };
    };
    const sat = {};
    const seated = g => g?.timer && (sat[g.id] === g.timer.k);
    const shownTime = c => c.lead ? ar(Math.ceil(c.lead / 1000)) : mmss(Math.ceil(c.left / 1000));
    function tick() {
      if (!me || !B) return; const r = route(), G = Object.values(mine).map(x => x.g).filter(Boolean), live = G.filter(clockOf);
      for (const g of G) if (seated(g) && !clockOf(g)) { delete sat[g.id]; toast(L(`انتهت الجلسة، تقبّل الله ${w('منكن', 'منكم')}.`, 'Session complete. May Allah accept it from you all.')); }

      const b = live.filter(g => g.id !== r.id).sort((x, y) => !!seated(y) - !!seated(x))[0]; let e = $('#sit');
      if (!b) e?.remove(); else {
        if (!e) { e = document.createElement('a'); e.id = 'sit'; e.innerHTML = '<span></span><b></b>'; $('#main').before(e); }
        e.href = '#g-' + b.id; const [n, t] = e.children, c = clockOf(b), x = seated(b) ? b.name : L(`بدأت جلسة: ${b.name}`, `Session started: ${b.name}`), y = c.lead ? L(`نبدأ بعد ${shownTime(c)}`, `Starts in ${shownTime(c)}`) : shownTime(c);
        if (n.textContent !== x) n.textContent = x; if (t.textContent !== y) t.textContent = y;
      }
      if (r.page !== 'group') return; const g = mine[r.id]?.g, c = clockOf(g), ph = c ? (c.lead ? 'lead' : 'run') + g.timer.k : '';
      if (ph !== phase) { phase = ph; redraw(); if (ph) pop($('.orb'), .85); return; }
      if (c) { const t = $('[data-t=gt]'), v = shownTime(c); if (t && t.textContent !== v) t.textContent = v; $('.orb .arc')?.setAttribute('stroke-dasharray', `${C * (1 - c.f)} ${C}`); }
    }
    const C = 2 * Math.PI * 47;

    const art = (m, cls = '') => `<span class="art m${m} ${cls}" aria-hidden="true"><svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMax slice">${MOTIFS[m] || MOTIFS[0]}</svg></span>`;
    const seats = n => `<span class="seats" role="img" aria-label="${L(`${ar(n)} من ${ar(SEATS)}`, `${n} of ${SEATS}`)}">${Array.from({ length: SEATS }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
    const card = g => `<button class="gc" data-a="g" data-g="open" data-i="${esc(g.id)}">${art(g.motif)}<b>${esc(g.name)}</b>${seats(g.size)}${clockOf(g) ? `<em>${L('جلسة الآن', 'Live now')}</em>` : ''}</button>`;
    const face = (p, extra = '') => `<button class="chip" data-a="g" data-g="person" data-i="${esc(p.id)}">${avatar(p)}<span class="nm">${esc(p.name)}</span><span class="small mute">${extra || L(`اليوم ${ar(dayOf(p))}`, `Day ${dayOf(p)}`)}</span></button>`;

    function draw() {
      start(); const r = route(), el = $('#main');
      if (r.page !== 'group' || r.id !== opened) { stopRoom?.(); stopRoom = null; opened = null; members = null; }
      if (!B || err) return el.innerHTML = `<div class="wrap"><div class="blank"><p>${L('تعذّر فتح القروبات. تحقق من الاتصال ثم أعد المحاولة.', 'Groups could not open. Check your connection and try again.')}</p><p class="small mute">${L('يظهر إنشاء قروب بعد نجاح التحميل.', 'Creating a group appears once groups load.')}</p><button class="btn" data-a="g" data-g="retry">${L('أعد المحاولة', 'Try again')}</button></div></div>`;
      if (me === undefined) return el.innerHTML = `<div class="wrap">${wait()}</div>`;
      if (!me) return drawSignUp(el);
      if (r.page === 'group') return drawRoom(el, r.id);
      list(); const n = asks().length;
      const old = $('.xp-in'), x = scrollY;
      el.innerHTML = `<div class="wrap xp-in">${seg(L('اكسبلور', 'Explore'), 'gtab', tab, [['groups', L('القروبات', 'Groups')], ['people', L(w('صديقة للخطة', 'صديق للخطة'), 'Plan friend') + (n ? ` <i class="n">${ar(n)}</i>` : '')]], 'xt')}${tab === 'groups' ? drawGroups() : drawPeople()}
      <button class="link who" data-a="g" data-g="name">${L(`${w('تظهرين', 'تظهر')} باسم: ${esc(me.name)}`, `You appear as: ${esc(me.name)}`)}</button></div>`;
      if (old) scrollTo(0, x);
    }
    function drawGroups() {
      const M = me.groups.map(id => mine[id]?.g).filter(g => g && !isBlocked('group', g.id)), O = groups.filter(g => !me.groups.includes(g.id) && g.size < SEATS && !isBlocked('group', g.id) && !isBlocked('person', g.owner)).sort((a, b) => !!clockOf(b) - !!clockOf(a) || b.size - a.size || ms(b.at) - ms(a.at));
      const add = me.groups.length < 3
        ? `<button class="gc new" data-a="g" data-g="new"><span class="art"><i>+</i></span><b>${L('قروب جديد', 'New group')}</b></button>`
        : `<div class="gc cap" role="note"><span class="art"><i>+</i></span><b>${L('قروب جديد', 'New group')}</b><span class="why">${L('أقصى عدد ثلاثة قروبات. غادر أحدها أولًا.', 'You can be in three groups at most. Leave one first.')}</span></div>`;
      return `${M.length ? `<h2 class="xh">${L('قروباتي', 'My groups')}</h2><div class="gs">${M.map(card).join('')}</div><h2 class="xh">${L(w('انضمي إلى', 'انضم إلى'), 'Join')}</h2>` : ''}<div class="gs">${O.map(card).join('')}${add}</div>`;
    }
    function drawPeople() {
      const a = asks(), F = friends(), on = seekers.some(x => x.id === uid()), P = seekers.filter(p => p.id !== uid() && linkOf(p.id)?.state !== 'yes' && !a.some(l => l.ids.includes(p.id)));
      return `${a.length ? `<ul class="asks">${a.map(l => { const p = other(l); return `<li>${avatar(p)}<span><b>${esc(p.name)}</b><small>${L(`${w('تطلب', 'يطلب')} صداقتك للخطة`, 'wants to be your plan friend')}</small></span><button class="btn main" data-a="g" data-g="yes" data-i="${esc(l.id)}">${L('قبول', 'Accept')}</button><button class="btn" data-a="g" data-g="no" data-i="${esc(l.id)}">${L('لا', 'No')}</button></li>`; }).join('')}</ul>` : ''}
      ${F.length ? `<h2 class="xh">${L(w('صديقاتي', 'أصدقائي'), 'My friends')}</h2><div class="faces">${F.map(p => face({ ...p, id: p.id.slice(2) })).join('')}</div>` : ''}
      <label class="ck sw"><input type="checkbox" data-a="g" data-g="seek" ${on ? 'checked' : ''}><span>${L(w('أظهريني لمن تبحث عن صديقة', 'أظهرني لمن يبحث عن صديق'), 'Show me to people looking for a friend')}</span></label>
      ${P.length ? `<div class="faces">${P.filter(p => !isBlocked('person', p.id)).map(p => face(p, linkOf(p.id) ? L('أُرسل الطلب', 'Request sent') : '')).join('')}</div>` : `<p class="small mute mid">${L(w('لا توجد باحثات عن صديقة الآن.', 'لا يوجد باحثون عن صديق الآن.'), 'Nobody is looking right now.')}</p>`}
      ${blocks.length ? `<button class="link who" data-a="g" data-g="blocked">${L('المحظورون', 'Blocked')}</button>` : ''}`;
    }
    function drawSignUp(el) {
      const f = $('#su'), g = f && new FormData(f).get('sx'), n = f ? $('#sn').value : '';
      const o = (v, t) => `<label class="opt"><input type="radio" name="sx" value="${v}" ${g === v ? 'checked' : ''}><span><b>${t}</b></span></label>`;
      el.innerHTML = `<div class="wrap"><form class="su" id="su">${art(3, 'lg')}<h2>${L('أهلًا بك في القروبات', 'Welcome to groups')}</h2><p class="mute">${L('قروبات النساء للنساء، وقروبات الرجال للرجال.', 'Women’s groups are for women, and men’s groups are for men.')}</p>
      <div class="two">${o('f', L('امرأة', 'Woman'))}${o('m', L('رجل', 'Man'))}</div>
      <label class="fld">${L('الاسم الذي يظهر للقروب', 'The name your group sees')}<input id="sn" maxlength="20" autocomplete="off" value="${esc(n)}" placeholder="${L('اسمك أو لقب تختاره', 'Your name or a nickname')}"></label>
      <button class="btn main wide">${L('دخول', 'Continue')}</button></form></div>`;
    }
    function drawRoom(el, id) {
      if (!me.groups.includes(id)) { location.hash = 'explore'; return; }
      if (opened !== id) { opened = id; members = null; stopRoom = B.members(id, x => { members = x; changed(); }, () => { if (opened !== id || !me.groups.includes(id)) return; drop(id); toast(L(w('لم تعودي في هذا القروب.', 'لم تعد في هذا القروب.'), 'You are no longer in this group.')); location.hash = 'explore'; }); }
      const g = mine[id]?.g; if (!g || !members) return el.innerHTML = `<div class="wrap">${wait()}</div>`;
      const t = $('#top h2'); if (t) t.textContent = g.name;
      const c = clockOf(g), in_ = p => c && p.sit === g.timer.k, I = members.filter(in_).length, meIn = in_(members.find(p => p.id === uid()) || {}); if (meIn) sat[id] = g.timer.k;
      const M = [...members].filter(p => p.id === uid() || !isBlocked('person', p.id)).sort((a, b) => (b.id === uid()) - (a.id === uid()) || ms(a.at) - ms(b.at));
      const orb = c ? `<${meIn ? 'div' : 'button data-a="g" data-g="sit"'} class="orb on ${c.lead ? 'lead' : ''}"><svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke-width="4" transform="rotate(-90 50 50)"><circle cx="50" cy="50" r="47" stroke="var(--line)"/><circle cx="50" cy="50" r="47" class="arc" stroke="var(--deep)" stroke-linecap="round" stroke-dasharray="${C * (1 - c.f)} ${C}"/></g></svg><span>${c.lead ? `<small>${L('نبدأ بعد', 'Starts in')}</small>` : ''}<b data-t="gt">${shownTime(c)}</b><small>${meIn ? (I > 1 ? L(`${ar(I)} معًا الآن`, `${I} together`) : L('بدأت الجلسة', 'Session on')) : L(w('انضمي', 'انضم'), 'Join in')}</small></span></${meIn ? 'div' : 'button'}>`
        : `<button class="orb go" data-a="g" data-g="timer"><span>${L(w('ابدأن', 'ابدؤوا'), 'Start')}<br>${L('معًا', 'together')}</span></button>`;
      const r = 40, ring = M.map((p, i) => { const a = (90 + 360 * i / M.length) * Math.PI / 180; return `<button class="st ${in_(p) ? 'in' : ''}" style="left:${(50 + r * Math.cos(a)).toFixed(2)}%;top:${(50 + r * Math.sin(a)).toFixed(2)}%" data-a="g" data-g="person" data-i="${esc(p.id)}">${avatar(p)}<span class="nm">${p.id === uid() ? L('أنا', 'Me') : esc(p.name)}</span></button>`; }).join('');
      const may = c && (g.timer.by === uid() || g.owner === uid());
      el.innerHTML = `<div class="wrap room"><div class="hq">${ring}${orb}</div><div class="rm">${may ? `<button class="btn" data-a="g" data-g="end">${L('أنهِ الجلسة', 'End the session')}</button>` : ''}
      <div class="row"><button class="link" data-a="g" data-g="leave">${L('مغادرة القروب', 'Leave group')}</button><button class="link" data-a="g" data-g="report">${L('إبلاغ', 'Report')}</button><button class="link" data-a="g" data-g="block">${L('حظر القروب', 'Block group')}</button></div></div></div>`;
    }

    const sheet = (h, on) => { const d = dialog(`<div class="grab"><i></i></div>${h}`, on); d.className = 'sheet'; return d; };
    function gate(g) {
      const c = clockOf(g), full = me.groups.length >= 3;
      sheet(`<div class="gate">${art(g.motif, 'lg')}<h2>${esc(g.name)}</h2>${seats(g.size)}${c ? `<p class="small mute">${L('فيه جلسة الآن', 'A session is on now')}</p>` : ''}${full ? `<p class="small mute">${L('أقصى عدد ثلاثة قروبات. غادر أحدها أولًا.', 'You can be in three groups at most. Leave one first.')}</p>` : ''}</div><div class="row"><button class="btn main" data-x="join" ${full ? 'disabled' : ''}>${L(w('انضمي', 'انضم'), 'Join')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button><button class="link" data-x="report">${L('إبلاغ', 'Report')}</button><button class="link" data-x="block">${L('حظر', 'Block')}</button></div>`, async (x, d, b) => {
        if (x === 'report') return report('group', g);
        if (x === 'block') return block('group', g);
        if (await run(b, () => B.join(g.id, at()), { full: L('اكتمل القروب الآن.', 'This group just filled up.'), gone: L('لم يعد هذا القروب موجودًا.', 'This group no longer exists.'), 'permission-denied': L('لا يمكن الانضمام إلى هذا القروب.', 'You cannot join this group.') })) { d.close(); enter(g.id); }
      });
    }
    function create() {
      sheet(`<h2>${L('قروب جديد', 'New group')}</h2><label class="fld">${L('اسم القروب', 'Group name')}<input id="gn" maxlength="24" autocomplete="off"></label><div class="motifs" role="radiogroup" aria-label="${L('الشكل', 'Artwork')}">${MOTIFS.map((_, i) => `<label><input type="radio" name="gm" value="${i}" ${i ? '' : 'checked'} aria-label="${ar(i + 1)}">${art(i)}</label>`).join('')}</div><div class="row"><button class="btn main" data-x="ok">${L('أنشئ', 'Create')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (x, d, b) => {
        const name = $('#gn').value.trim(); if (name.length < 2) return $('#gn').focus();
        const id = await run(b, () => B.create({ name, motif: +$('[name=gm]:checked').value, gender: me.gender }, at())); if (id) { d.close(); enter(id); }
      });
    }
    function timer(g) {
      let min = 25; const d = sheet(`<h2>${L('كم دقيقة؟', 'How many minutes?')}</h2><div class="mins">${MINUTES.map(m => `<button data-x="m${m}" aria-pressed="${m === min}">${ar(m)}</button>`).join('')}</div><div class="row"><button class="btn main" data-x="go">${L(w('ابدأن معًا', 'ابدؤوا معًا'), 'Start together')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (x, _, b) => {
        if (x[0] === 'm') { min = +x.slice(1); d.querySelectorAll('.mins button').forEach(y => y.setAttribute('aria-pressed', y === b)); return pop(b, .9); }
        const k = Math.floor(Math.random() * 1e9) + 1; if (await run(b, async () => { await B.timer(g.id, min, k); await B.sit(g.id, k); }, { 'permission-denied': L('بدأت جلسة قبلك بلحظة.', 'A session started just before yours.') })) d.close();
      });
    }
    function person(p, g) {
      if (p.id === uid()) return name(); const l = linkOf(p.id), st = l?.state === 'yes' ? 'yes' : !l ? 'new' : l.ids[0] === uid() ? 'sent' : l.state === 'no' ? 'no' : 'ask';
      const b = { yes: `<button class="btn bad" data-x="drop">${L('إزالة الصداقة', 'Remove friend')}</button>`, sent: `<button class="btn" data-x="drop">${L('إلغاء الطلب', 'Cancel request')}</button>`, ask: `<button class="btn main" data-x="yes">${L('قبول الطلب', 'Accept request')}</button>` }[st] || `<button class="btn main" data-x="ask">${L(w('اطلبي الصداقة للخطة', 'اطلب الصداقة للخطة'), 'Ask to be plan friends')}</button>`;
      const U = E.units(p.track).length;
      sheet(`<div class="gate">${avatar(p)}<h2>${esc(p.name)}</h2><p class="small mute">${trackName(p.track)}${L('، ', ', ')}${L(`اليوم ${ar(dayOf(p))} من ${ar(U)}`, `day ${dayOf(p)} of ${U}`)}</p></div><div class="row">${b}<button class="btn" data-x="close">${L('رجوع', 'Back')}</button>${g?.owner === uid() ? `<button class="link" data-x="kick">${L('إخراج من القروب', 'Remove from group')}</button>` : ''}<button class="link" data-x="report">${L('إبلاغ', 'Report')}</button><button class="link" data-x="block">${L('حظر', 'Block')}</button></div>`, async (x, d, b) => {
        if (x === 'report') return report('person', p);
        if (x === 'block') return block('person', p);
        const f = { ask: async () => { if (st === 'no') await B.drop(l.id); await B.ask(p.id, me.gender, at()); }, yes: () => B.answer(l.id, true, at()), drop: () => B.drop(l.id), kick: () => B.kick(g.id, p.id) }[x];
        if (await run(b, f)) { d.close(); if (x === 'ask') toast(L('أُرسل الطلب. يظهر تقدمكما لبعضكما بعد القبول.', 'Request sent. You will see each other’s progress once it is accepted.')); if (x === 'yes') toast(L(w('أصبحتما صديقتين. تظهر خطتها في صفحة اليوم.', 'أصبحتما صديقين. تظهر خطته في صفحة اليوم.'), 'You are now friends. Their plan shows on the Today page.')); }
      });
    }
    function name() {
      sheet(`<h2>${L('اسمك في القروبات', 'Your name in groups')}</h2><label class="fld">${L('الاسم الظاهر', 'Display name')}<input id="gn" maxlength="20" autocomplete="off" value="${esc(me.name)}"></label><div class="row"><button class="btn main" data-x="ok">${L('حفظ', 'Save')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (x, d, b) => {
        const v = $('#gn').value.trim(); if (v.length < 2) return $('#gn').focus();
        if (await run(b, () => B.rename(v, { groups: me.groups, links: links.filter(l => l.state === 'yes' || (l.state === 'wait' && l.ids[0] === uid())).map(l => l.id), seeking: seekers.some(x => x.id === uid()) }))) d.close();
      });
    }
    function report(kind, x) {
      sheet(`<h2>${L(`إبلاغ عن «${esc(x.name)}»؟`, `Report “${esc(x.name)}”?`)}</h2><p>${L('يصل البلاغ إلى إدارة التطبيق وحدها، ولا يعلم به القروب.', 'Only the app’s owner sees the report. The group is not told.')}</p><div class="row"><button class="btn bad" data-x="yes">${L('أرسل البلاغ', 'Send report')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (_, d, b) => { if (await run(b, () => B.report(kind, x.id, x.name))) { d.close(); toast(L('وصل البلاغ، شكرًا لك.', 'Report sent. Thank you.')); } });
    }
    function block(kind, x) {
      const group = kind === 'group';
      sheet(`<h2>${L(`حظر «${esc(x.name)}»؟`, `Block “${esc(x.name)}”?`)}</h2><p>${group ? L('لن يظهر لك هذا القروب، ولن تتمكن من الانضمام إليه.', 'This group will be hidden from you, and you will not be able to join it.') : L('لن يظهر لك هذا الشخص في البحث أو الطلبات أو القروب، ولن يتمكن من طلب صداقتك.', 'This person will be hidden from search, requests, and the group, and cannot send you a friend request.')}</p><div class="row"><button class="btn bad" data-x="yes">${L('حظر', 'Block')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (_, d, b) => {
        const ok = await run(b, () => B.block(kind, x.id, x.name));
        if (ok) { if (group) { stopRoom?.(); stopRoom = null; } d.close(); toast(L('تم الحظر.', 'Blocked.')); if (group && route().page === 'group') location.hash = 'explore'; }
      });
    }
    function blockedList() {
      sheet(`<h2>${L('المحظورون', 'Blocked')}</h2>${blocks.length ? `<ul class="asks">${blocks.map(b => `<li><span><b>${esc(b.name || b.target)}</b><small>${b.kind === 'group' ? L('قروب', 'Group') : L('شخص', 'Person')}</small></span><button class="btn" data-x="u:${esc(b.kind)}:${esc(b.target)}">${L('إلغاء الحظر', 'Unblock')}</button></li>`).join('')}</ul>` : `<p class="small mute">${L('لا يوجد محظورون.', 'Nobody is blocked.')}</p>`}<div class="row"><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (x, d, btn) => {
        if (!String(x).startsWith('u:')) return;
        const [, kind, target] = String(x).split(':');
        if (await run(btn, () => B.unblock(kind, target))) { d.close(); toast(L('أُلغي الحظر.', 'Unblocked.')); }
      });
    }
    function leave(g) {
      const last = g.size === 1;
      sheet(`<h2>${L(`مغادرة «${esc(g.name)}»؟`, `Leave “${esc(g.name)}”?`)}</h2><p>${last ? L('لا أحد غيرك في القروب، فسيُحذف.', 'You are the only one here, so the group will be deleted.') : L('يبقى القروب لبقية الأعضاء.', 'The group stays for the others.')}</p><div class="row"><button class="btn bad" data-x="yes">${L('مغادرة', 'Leave')}</button><button class="btn" data-x="close">${L('رجوع', 'Back')}</button></div>`, async (_, d, b) => {
        const next = [...members].sort((x, y) => ms(x.at) - ms(y.at)).find(p => p.id !== uid())?.id || null; stopRoom?.(); stopRoom = null;
        if (await run(b, () => B.leave(g.id, next))) { d.close(); location.hash = 'explore'; } else { opened = null; redraw(); }
      });
    }

    const DO = {
      open(b) { const id = b.dataset.i; if (me.groups.includes(id)) location.hash = 'g-' + id; else { const g = groups.find(x => x.id === id); if (g) gate(g); } },
      new: create, name, timer: () => timer(mine[opened].g), leave: () => leave(mine[opened].g), report: () => report('group', mine[opened].g), block: () => block('group', mine[opened].g), blocked: blockedList,
      sit: b => run(b, () => B.sit(opened, mine[opened].g.timer.k)), end: b => run(b, () => B.timer(opened, 0)),
      person(b) { const id = b.dataset.i, p = (members || []).find(x => x.id === id) || seekers.find(x => x.id === id) || links.map(other).find(x => x?.id === id); if (p) person(p, opened && mine[opened]?.g); },
      yes: b => run(b, () => B.answer(b.dataset.i, true, at())), no: b => run(b, () => B.answer(b.dataset.i, false)),
      seek: b => run(b, () => B.seek(me.gender, seekers.some(x => x.id === uid()) ? null : at())),
      tab(b) { tab = b.dataset.v; redraw(); rise($('.gs,.faces')); },
      retry() { key = '-'; start(); redraw(); },
    };
    document.addEventListener('submit', async ev => {
      if (ev.target.id !== 'su') return; const g = new FormData(ev.target).get('sx'), n = $('#sn').value.trim();
      if (!g) return toast(L('اختر أولًا: امرأة أو رجل.', 'Choose first: woman or man.')); if (n.length < 2) return $('#sn').focus();
      await run(ev.submitter, () => B.signUp({ name: n, gender: g }));
    });
    return { draw, tick, start, stop, publish, friends, badge, act: b => DO[b.dataset.g || 'tab'](b), unfriend: id => person(links.map(other).find(x => x?.id === id.slice(2))), title: id => mine[id]?.g?.name || '' };
  };

  function preview(L) {
    const subs = new Set(), D = { me: null, g: {}, m: {}, s: {}, l: {} }, today = () => root.Engine.key(new Date()), copy = x => JSON.parse(JSON.stringify(x)), T = Date.now();
    const on = f => { const g = () => f(); subs.add(g); setTimeout(() => subs.has(g) && g()); return () => subs.delete(g); }, emit = () => [...subs].forEach(f => f());
    const rows = o => Object.entries(o).map(([id, v]) => copy({ id, ...v })), done = f => async (...a) => { await new Promise(r => setTimeout(r, 60)); const v = f(...a); emit(); return v; };
    const P = (name, track, n, d) => ({ name, track, n, last: d ? today() : '', sit: 0, at: T - n * 1e6 });
    function seed(gender) {
      const f = gender === 'f', N = f ? [L('نور', 'Noor'), L('سارة', 'Sara'), L('مريم', 'Maryam'), L('هند', 'Hind'), L('ليان', 'Layan'), L('جود', 'Joud'), L('ريم', 'Reem')] : [L('عمر', 'Omar'), L('سالم', 'Salem'), L('يوسف', 'Yusuf'), L('فهد', 'Fahad'), L('طلال', 'Talal'), L('أنس', 'Anas'), L('بدر', 'Badr')];
      const people = N.map((x, i) => P(x, ['1', 'h', '1:s2', '2', '1', 'h:j30', '3'][i], [212, 96, 21, 40, 330, 12, 77][i], i % 2 === 0));
      [[L('الفجر', 'Fajr'), 0, 5], [L('أهل البقرة', 'Al-Baqara'), 1, 6], [L('وجه كل يوم', 'A page a day'), 2, 3], [L('سكينة', 'Stillness'), 3, 7], [L('بعد العشاء', 'After Isha'), 4, 2]].forEach(([name, motif, size], i) => {
        const id = 'pv' + i, M = {}; for (let k = 0; k < size; k++) M['x' + (k + i) % 7] = copy(people[(k + i) % 7]);
        D.m[id] = M; D.g[id] = { name, motif, gender, owner: Object.keys(M)[0], size, open: true, at: T - i, timer: i === 3 ? { at: T - 3e5, min: 45, by: 'x4', k: 7 } : null }; if (i === 3) Object.values(M).slice(0, 4).forEach(p => p.sit = 7);
      });
      people.slice(0, 5).forEach((p, i) => { D.s['x' + i] = { gender, ...p }; });
      D.l.x5_me = { ids: ['x5', 'me'], gender, state: 'wait', who: { x5: people[5] }, at: T };
    }
    return {
      id: () => 'me', offset: async () => 0,
      me: cb => on(() => cb(copy(D.me))), groups: (g, cb) => on(() => cb(rows(D.g))), seekers: (g, cb) => on(() => cb(rows(D.s))), links: cb => on(() => cb(rows(D.l))),
      group: (id, cb) => on(() => cb(D.g[id] ? copy({ id, ...D.g[id] }) : null)), members: (id, cb) => on(() => cb(rows(D.m[id] || {}))),
      blocks: cb => on(() => cb((D.me?.blocks || []).map(copy))),
      signUp: done(p => { D.me = { ...p, groups: [], blocks: [] }; seed(p.gender); }),
      rename: done(n => { D.me.name = n; D.me.groups.forEach(g => D.m[g].me.name = n); if (D.s.me) D.s.me.name = n; }),
      create: done((p, at) => { const id = 'n' + Date.now(); D.g[id] = { ...p, owner: 'me', size: 1, open: true, at: Date.now(), timer: null }; D.m[id] = { me: { ...at, sit: 0, at: Date.now() } }; D.me.groups.push(id); return id; }),
      join: done((id, at) => { if ((D.me.blocks || []).some(b => b.kind === 'group' && b.target === id)) throw Object.assign(new Error('permission-denied'), { code: 'permission-denied' }); D.g[id].size++; D.m[id].me = { ...at, sit: 0, at: Date.now() }; D.me.groups.push(id); }),
      leave: done((id, next) => { delete D.m[id].me; D.me.groups = D.me.groups.filter(x => x !== id); if (--D.g[id].size) D.g[id].owner = D.g[id].owner === 'me' ? next : D.g[id].owner; else delete D.g[id]; }),
      kick: done((id, u) => { delete D.m[id][u]; D.g[id].size--; }), forget: done(id => { D.me.groups = D.me.groups.filter(x => x !== id); }),
      timer: done((id, min, k) => { D.g[id].timer = min ? { at: Date.now(), min, by: 'me', k } : null; if (min) Object.entries(D.m[id]).filter(([u]) => u !== 'me').slice(0, 3).forEach(([, p], i) => setTimeout(() => { p.sit = k; emit(); }, 2000 * (i + 1))); }),
      sit: done((id, k) => { D.m[id].me.sit = k; }), seek: done((gender, at) => { if (at) D.s.me = { gender, ...at }; else delete D.s.me; }),
      ask: done((u, gender, at) => { D.l[u + '_me'] = { ids: ['me', u], gender, state: 'wait', who: { me: at }, at: Date.now() }; }),
      answer: done((id, yes, at) => { D.l[id].state = yes ? 'yes' : 'no'; if (yes) D.l[id].who.me = at; }), drop: done(id => { delete D.l[id]; }),
      publish: async () => { }, report: async () => { },
      block: done((kind, target, name) => { D.me.blocks = [...(D.me.blocks || []).filter(b => !(b.kind === kind && b.target === target)), { kind, target, name }]; if (kind === 'person') { for (const id of Object.keys(D.l)) if (D.l[id].ids.includes(target)) delete D.l[id]; } if (kind === 'group' && D.me.groups.includes(target)) { const next = Object.keys(D.m[target] || {}).find(u => u !== 'me') || null; delete D.m[target].me; D.me.groups = D.me.groups.filter(x => x !== target); if (D.g[target] && --D.g[target].size) D.g[target].owner = D.g[target].owner === 'me' ? next : D.g[target].owner; else delete D.g[target]; } }),
      unblock: done((kind, target) => { D.me.blocks = (D.me.blocks || []).filter(b => !(b.kind === kind && b.target === target)); }),
    };
  }
})(window);
