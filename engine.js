/* محرك خطة «تكرار»: دوال صافية بلا واجهة، تعمل في المتصفح وفي الاختبارات.
   الوحدة = مقدار حفظ يوم واحد. n = عدد الوحدات التي أُتمّت، ويوم الخطة = n + 1. */
(function (root) {
  const TRACKS = {
    h: { name: 'نصف وجه يوميًا', kind: 'hifz', listen: 3, repeat: 40 },
    1: { name: 'وجه واحد يوميًا', kind: 'hifz', listen: 3, repeat: 40, size: 1, days: 600 },
    2: { name: 'وجهان يوميًا', kind: 'hifz', listen: 3, repeat: 40, size: 2, days: 300 },
    3: { name: 'ثلاثة أوجه يوميًا', kind: 'itqan', listen: 1, repeat: 30, size: 3, days: 201 },
    4: { name: 'أربعة أوجه يوميًا', kind: 'itqan', listen: 1, repeat: 30, size: 4, days: 151 },
  };
  const YESTERDAY = 5, RECORD = 3, MIN_SESSION = 15, ROUND = 6, RABT_MIN = 25, MAX_LEAVE = 4, MAX_ABSENT = 4;

  /* المسار نص: رقمه وحده للقرآن كاملًا ('1')، أو يتبعه ما اختير بترتيبه: '1:s2,j30' (s سورة، j جزء).
     العلامة | تفصل ما أُضيف لاحقًا، حتى لا تتغير الأيام التي سبقته. الخطة بالوجه الكامل، ولا يتكرر وجه مشترك. */
  const SURA_PAGES = [1,1,2,49,50,76,77,106,106,127,128,150,151,176,177,186,187,207,208,221,221,235,235,248,249,255,255,261,262,267,267,281,282,293,293,304,305,312,312,321,322,331,332,341,342,349,350,359,359,366,367,376,377,385,385,396,396,404,404,410,411,414,415,417,418,427,428,434,434,440,440,445,446,452,453,458,458,467,467,476,477,482,483,489,489,495,496,498,499,502,502,506,507,510,511,515,515,517,518,520,520,523,523,525,526,528,528,531,531,534,534,537,537,541,542,545,545,548,549,551,551,552,553,554,554,555,556,557,558,559,560,561,562,564,564,566,566,568,568,570,570,571,572,573,574,575,575,577,577,578,578,580,580,581,582,583,583,584,585,586,586,586,587,587,587,589,589,590,590,590,591,591,591,592,592,593,593,594,594,595,595,595,595,596,596,596,596,597,597,597,597,598,598,598,598,599,599,599,599,600,600,600,600,600,601,601,601,601,601,601,602,602,602,602,602,602,603,603,603,603,603,603,604,604,604,604,604,604];
  const JUZ_PAGES = [1,21,22,41,42,62,62,81,82,101,102,121,121,141,142,161,162,181,182,201,201,221,222,241,242,261,262,281,282,301,302,321,322,341,342,361,362,381,382,401,402,421,422,441,442,461,462,481,482,502,502,521,522,541,542,561,562,581,582,604];
  const base = track => String(track)[0], scope = track => String(track).slice(2);
  const itemPages = x => { const T = x[0] === 's' ? SURA_PAGES : JUZ_PAGES, i = 2 * (x.slice(1) - 1); return [T[i], T[i + 1]]; };
  const items = track => scope(track).split(/[,|]/).filter(Boolean);
  const valid = track => /^[h1-4](:[sj]\d{1,3}([,|][sj]\d{1,3})*)?$/.test(track) && items(track).every(x => +x.slice(1) >= 1 && +x.slice(1) <= (x[0] === 's' ? 114 : 30));
  function chosen(track) {
    const b = base(track), seen = new Set(), out = [];
    for (const part of scope(track).split('|')) {
      const P = [];
      for (const x of part.split(',')) { const [a, z] = itemPages(x); for (let p = a; p <= z; p++) if (!seen.has(p)) { seen.add(p); P.push({ p, h: 0 }); } }
      if (b === 'h') P.forEach(x => x.p <= 2 ? out.push([x]) : out.push([{ p: x.p, h: 1 }], [{ p: x.p, h: 2 }]));
      else for (let i = 0; i < P.length; i += TRACKS[b].size) out.push(P.slice(i, i + TRACKS[b].size));
    }
    return out;
  }

  // كل وحدة قائمة أجزاء {p: رقم الوجه, h: 0 كامل | 1 النصف الأول | 2 النصف الثاني}
  const cache = {};
  function units(track) {
    if (cache[track]) return cache[track];
    if (scope(track)) return (cache[track] = chosen(track));
    const out = [];
    if (track === 'h') {
      out.push([{ p: 1, h: 0 }], [{ p: 2, h: 0 }]);
      for (let p = 3; p <= 604; p++) out.push([{ p, h: 1 }], [{ p, h: 2 }]);
    } else {
      const t = TRACKS[track];
      // كما في المذكرات: الأيام الأخيرة تجمع ما تبقى من الأوجه
      const tail = { 1: [[599, 601], [602, 604]], 2: [[595, 597], [598, 600], [601, 604]], 3: [[601, 604]], 4: [] }[track];
      for (let d = 1; d <= t.days - tail.length; d++) out.push(span((d - 1) * t.size + 1, d * t.size));
      tail.forEach(([a, b]) => out.push(span(a, b)));
    }
    return (cache[track] = out);
  }
  const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => ({ p: a + i, h: 0 }));

  // حدود القراءة بالثواني. الوجهان 1 و2 نصف وجه في مقدارهما، وكذلك تعاملهما مذكرة نصف الوجه.
  const limits = part => (part.h || part.p <= 2 ? { min: 30, max: 60 } : { min: 60, max: 90 });

  // موضع المراجعة: r رقم الجولة، k اليوم داخلها، size عدد الوحدات التي خرجت من الربط
  function reviewStart(n) {
    if (n < 32) return { r: 0, k: 0, size: 0 };
    const i = n - 32, r = Math.floor(i / ROUND);
    return { r: r + 1, k: (i % ROUND) + 1, size: ROUND * (r + 1) };
  }
  // n بعد التأكيد. عند بداية كل جولة ينتقل إلى المراجعة ما زاد على 25 يومًا في الربط.
  function reviewNext(rev, n) {
    if (!rev.r) return n >= 32 ? { r: 1, k: 1, size: n - 1 - RABT_MIN } : rev;
    if (rev.k < ROUND) return { ...rev, k: rev.k + 1 };
    return { r: rev.r + 1, k: 1, size: Math.max(rev.size, n - 1 - RABT_MIN) };
  }

  const range = (lo, hi) => (hi >= lo ? { lo, hi } : null);

  // خطة يوم واحد. leave = إجازة عن الحفظ الجديد، idle = أمس لم يكن فيه حفظ جديد، hold = قفل بعد الغياب فيبقى الربط والمراجعة فقط
  function dayPlan(track, n, rev, leave, idle, hold) {
    const D = units(track).length, size = Math.min(rev.size, D);
    const cut = (k) => size < ROUND ? (k > 0 ? size : 0) : Math.floor((k * size) / ROUND), from = k => size < ROUND ? 1 : cut(k - 1) + 1; // المقدار القصير يُراجع كله كل يوم
    const stopNew = leave || hold;
    return {
      day: n + 1,
      total: D,
      done: n >= D,
      yesterday: !stopNew && n >= 1 && n <= D ? n : 0,
      fresh: !stopNew && n < D ? n + 1 : 0,
      rabt: range(size + 1, Math.min(stopNew && idle ? n : n - 1, D)),
      review: rev.r ? range(from(rev.k), cut(rev.k)) : null,
      round: rev.r, roundDay: rev.k,
    };
  }

  const partId = x => x.p + (x.h ? '-' + x.h : '');
  // الخطوات بالترتيب الملزم. كل وجه يُسمع ويُفسَّر ويُسجَّل ويُكرَّر وحده قبل الانتقال إلى الذي يليه.
  function steps(track, plan) {
    const t = TRACKS[base(track)], U = units(track), out = [];
    if (plan.yesterday) for (const x of U[plan.yesterday - 1]) out.push({ id: 'y' + partId(x), t: 'yesterday', part: x, need: YESTERDAY });
    if (plan.fresh) for (const x of U[plan.fresh - 1]) {
      const i = partId(x);
      out.push({ id: 'l' + i, t: 'listen', part: x, need: t.listen }, { id: 't' + i, t: 'tafsir', part: x },
        { id: 'r' + i, t: 'record', part: x, need: RECORD }, { id: 'c' + i, t: 'repeat', part: x, need: t.repeat });
    }
    if (plan.rabt) out.push({ id: 'rabt', t: 'rabt', range: plan.rabt });
    if (plan.review) out.push({ id: 'review', t: 'review', range: plan.review });
    return out;
  }

  // جلسات التكرار: جلستان حدًّا أقصى، ولا تقل الواحدة عن 15.
  const sessionTarget = (need, first) => (first ? Math.max(MIN_SESSION, need - first) : need);
  // إنهاء الجلسة قبل بلوغ المطلوب: يعيد {first, result}
  function endSession(need, first, count) {
    if (first) return { first, result: 'void' };              // الثانية يجب أن تُكمل المطلوب
    if (count < MIN_SESSION) return { first: 0, result: 'void' };
    return { first: count, result: 'split' };
  }

  // مجموع الأوجه في مدى وحدات (النصف = 0.5)
  function pages(track, lo, hi) {
    let s = 0;
    for (const u of units(track).slice(lo - 1, hi)) for (const x of u) s += x.h ? 0.5 : 1;
    return s;
  }

  /* ---- التقويم ---- log: {'2026-12': 'd.h…'} حرف لكل يوم: d تأكيد كامل، h إجازة مؤكدة، . بلا تأكيد */
  const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const add = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
  const mark = (log, k) => (log[k.slice(0, 7)] || '')[+k.slice(8) - 1] || '.';
  function setMark(log, k, c) {
    const m = k.slice(0, 7), a = (log[m] || '').padEnd(+k.slice(8), '.').split('');
    a[+k.slice(8) - 1] = c; return { ...log, [m]: a.join('') };
  }
  // أيام الشهر التي مضت بلا تأكيد (اليوم الجاري لا يُحسب قبل انتهائه)
  function absences(log, start, today, month) {
    let c = 0;
    const last = new Date(+month.slice(0, 4), +month.slice(5), 0).getDate();
    for (let d = 1; d <= last; d++) {
      const k = month + '-' + String(d).padStart(2, '0');
      if (k >= start && k < today && mark(log, k) === '.') c++;
    }
    return c;
  }
  const leaves = (log, month) => (log[month] || '').split('h').length - 1;

  // إضافة سور أو أجزاء إلى آخر الخطة: يبقى الموضع، ولا تُحسب الإضافة محفوظة
  function extend(track, add, n, rev) {
    const D = units(track).length, m = Math.min(n, D); return { track: track + '|' + add, n: m, rev: rev.r ? { ...rev, size: Math.min(rev.size, m) } : rev };
  }

  const api = { base, scope, items, itemPages, valid, extend, TRACKS, YESTERDAY, RECORD, MIN_SESSION, ROUND, MAX_LEAVE, MAX_ABSENT, units, limits, reviewStart, reviewNext, dayPlan, steps, partId, sessionTarget, endSession, pages, key, parse, add, mark, setMark, absences, leaves };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(this);
