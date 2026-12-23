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
  const YESTERDAY = 5, RECORD = 3, MIN_SESSION = 15, ROUND = 6, RABT_MIN = 25, MAX_LEAVE = 4, MAX_ABSENT = 3;

  // كل وحدة قائمة أجزاء {p: رقم الوجه, h: 0 كامل | 1 النصف الأول | 2 النصف الثاني}
  const cache = {};
  function units(track) {
    if (cache[track]) return cache[track];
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

  // خطة يوم واحد. leave = إجازة عن الحفظ الجديد، idle = أمس لم يكن فيه حفظ جديد
  function dayPlan(track, n, rev, leave, idle) {
    const D = units(track).length, size = Math.min(rev.size, D);
    const cut = (k) => Math.floor((k * size) / ROUND);
    return {
      day: n + 1,
      total: D,
      done: n >= D,
      yesterday: !leave && n >= 1 && n <= D ? n : 0,
      fresh: !leave && n < D ? n + 1 : 0,
      rabt: range(size + 1, Math.min(leave && idle ? n : n - 1, D)),
      review: rev.r ? range(cut(rev.k - 1) + 1, cut(rev.k)) : null,
      round: rev.r, roundDay: rev.k,
    };
  }

  const partId = x => x.p + (x.h ? '-' + x.h : '');
  // الخطوات بالترتيب الملزم. كل وجه يُسمع ويُفسَّر ويُسجَّل ويُكرَّر وحده قبل الانتقال إلى الذي يليه.
  function steps(track, plan) {
    const t = TRACKS[track], U = units(track), out = [];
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

  const api = { TRACKS, YESTERDAY, RECORD, MIN_SESSION, ROUND, MAX_LEAVE, MAX_ABSENT, units, limits, reviewStart, reviewNext, dayPlan, steps, partId, sessionTarget, endSession, pages, key, parse, add, mark, setMark, absences, leaves };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(this);
