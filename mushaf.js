/* صفحات المصحف والتفسير. نص الصفحات من بيانات quran-qcf4 بخط مجمع الملك فهد، وتُحمَّل ملفات البيانات عند الحاجة فقط. */
(function (root) {
  const CDN = 'https://cdn.jsdelivr.net/npm/quran-qcf4@1.1.0/fonts-woff2/';
  const SURAS = 'الفاتحة،البقرة،آل عمران،النساء،المائدة،الأنعام،الأعراف،الأنفال،التوبة،يونس،هود،يوسف،الرعد،إبراهيم،الحجر،النحل،الإسراء،الكهف،مريم،طه،الأنبياء،الحج،المؤمنون،النور،الفرقان،الشعراء،النمل،القصص،العنكبوت،الروم،لقمان،السجدة،الأحزاب،سبأ،فاطر،يس،الصافات،ص،الزمر،غافر،فصلت،الشورى،الزخرف،الدخان،الجاثية،الأحقاف،محمد،الفتح،الحجرات،ق،الذاريات،الطور،النجم،القمر،الرحمن،الواقعة،الحديد،المجادلة،الحشر،الممتحنة،الصف،الجمعة،المنافقون،التغابن،الطلاق،التحريم،الملك،القلم،الحاقة،المعارج،نوح،الجن،المزمل،المدثر،القيامة،الإنسان،المرسلات،النبأ،النازعات،عبس،التكوير،الانفطار،المطففين،الانشقاق،البروج،الطارق،الأعلى،الغاشية،الفجر،البلد،الشمس،الليل،الضحى،الشرح،التين،العلق،القدر،البينة،الزلزلة،العاديات،القارعة،التكاثر،العصر،الهمزة،الفيل،قريش،الماعون،الكوثر،الكافرون،النصر،المسد،الإخلاص،الفلق،الناس'.split("،");
  const SURAS_EN = "Al-Faatiha,Al-Baqara,Aal-i-Imraan,An-Nisaa,Al-Maaida,Al-An'aam,Al-A'raaf,Al-Anfaal,At-Tawba,Yunus,Hud,Yusuf,Ar-Ra'd,Ibrahim,Al-Hijr,An-Nahl,Al-Israa,Al-Kahf,Maryam,Taa-Haa,Al-Anbiyaa,Al-Hajj,Al-Muminoon,An-Noor,Al-Furqaan,Ash-Shu'araa,An-Naml,Al-Qasas,Al-Ankaboot,Ar-Room,Luqman,As-Sajda,Al-Ahzaab,Saba,Faatir,Yaseen,As-Saaffaat,Saad,Az-Zumar,Ghafir,Fussilat,Ash-Shura,Az-Zukhruf,Ad-Dukhaan,Al-Jaathiya,Al-Ahqaf,Muhammad,Al-Fath,Al-Hujuraat,Qaaf,Adh-Dhaariyat,At-Tur,An-Najm,Al-Qamar,Ar-Rahmaan,Al-Waaqia,Al-Hadid,Al-Mujaadila,Al-Hashr,Al-Mumtahana,As-Saff,Al-Jumu'a,Al-Munaafiqoon,At-Taghaabun,At-Talaaq,At-Tahrim,Al-Mulk,Al-Qalam,Al-Haaqqa,Al-Ma'aarij,Nooh,Al-Jinn,Al-Muzzammil,Al-Muddaththir,Al-Qiyaama,Al-Insaan,Al-Mursalaat,An-Naba,An-Naazi'aat,Abasa,At-Takwir,Al-Infitaar,Al-Mutaffifin,Al-Inshiqaaq,Al-Burooj,At-Taariq,Al-A'laa,Al-Ghaashiya,Al-Fajr,Al-Balad,Ash-Shams,Al-Lail,Ad-Dhuhaa,Ash-Sharh,At-Tin,Al-Alaq,Al-Qadr,Al-Bayyina,Az-Zalzala,Al-Aadiyaat,Al-Qaari'a,At-Takaathur,Al-Asr,Al-Humaza,Al-Fil,Quraish,Al-Maa'un,Al-Kawthar,Al-Kaafiroon,An-Nasr,Al-Masad,Al-Ikhlaas,Al-Falaq,An-Naas".split(',');
  const sura = n => root.L(SURAS, SURAS_EN)[n - 1];
  const chunks = {}, fonts = {};
  function page(p) {
    const c = Math.floor((p - 1) / 20);
    chunks[c] ??= fetch('data/q' + String(c).padStart(2, '0') + '.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); });
    chunks[c].catch(() => delete chunks[c]);
    return chunks[c].then(a => a[(p - 1) % 20]);
  }
  function font(name) {
    if (!fonts[name]) {
      const f = new FontFace(name, `url(${CDN}${name === 'QCF4_QBSML' ? name : name + '_W'}.woff2)`);
      fonts[name] = f.load().then(x => document.fonts.add(x)); fonts[name].catch(() => delete fonts[name]);
    }
    return fonts[name];
  }
  // موضع انتصاف الوجه: أقرب نهاية آية من منتصف الأسطر، وإلا فبعد السطر الثامن
  function half(pg) {
    let best = null;
    pg.l.forEach((l, i) => {
      const tot = l.reduce((s, r) => s + [...r[0]].length, 0); let c = 0;
      for (const r of l) { c += [...r[0]].length; if (r[1] === 1) { const at = i + c / tot, d = Math.abs(at - 7.5); if (!best || d < best.d) best = { d, v: r[2], at }; } }
    });
    return best && best.d <= 3 ? { v: best.v } : { line: 8 };
  }
  const cmp = (a, b) => { const [s, x] = a.split(':').map(Number), [t, y] = b.split(':').map(Number); return s - t || x - y; };
  // آيات الجزء المقرر (وجه كامل أو نصفه)
  function verses(pg, h) {
    if (!h) return pg.v;
    const cut = half(pg);
    if (cut.v) return pg.v.filter(v => (cmp(v[0] + ':' + v[1], cut.v) <= 0) === (h === 1));
    const inn = new Set(); pg.l.forEach((l, i) => l.forEach(r => { if (r[2] && (i < 8) === (h === 1)) inn.add(r[2]); }));
    return pg.v.filter(v => inn.has(v[0] + ':' + v[1]));
  }
  const need = (pg, runs) => Promise.all([...new Set(runs.map(r => r[3] || pg.f))].map(font));
  function run(pg, r, dim) {
    const s = document.createElement('span'); s.textContent = r[0]; s.style.fontFamily = r[3] || pg.f;
    s.className = 'g' + (r[1] === 1 ? ' e' : '') + (dim ? ' dim' : ''); return s;
  }
  // يرسم الوجه داخل العنصر
  async function draw(el, p, h) {
    el.className = 'mus'; el.textContent = '…';
    let pg; try { pg = await page(p); } catch { el.textContent = root.L('تعذّر تحميل الوجه. تحقق من الاتصال ثم أعد فتح الخطوة، أو افتح مصحفك الخاص.', 'The page could not load. Check your connection and reopen the step, or use your own mushaf.'); return; }
    const cut = h ? half(pg) : null, A = n => root.ar(n);
    const hd = document.createElement('div'); hd.className = 'hd';
    hd.innerHTML = `<span>${root.L('سورة', 'Surah')} ${[...new Set(pg.v.map(v => v[0]))].map(sura).join(root.L('، ', ', '))}</span><span>${root.L('الجزء', 'Juz')} ${A(pg.j)}</span>`;
    const ls = document.createElement('div'); ls.className = 'ls'; ls.setAttribute('role', 'img'); ls.setAttribute('aria-label', root.L(`الوجه ${p} من المصحف`, `Mushaf page ${p}`));
    const ft = document.createElement('div'); ft.className = 'ft'; ft.textContent = A(p);
    let plain = false;
    try { await need(pg, pg.l.flat()); } catch { plain = true; }
    if (plain) {
      el.classList.add('plain'); const d = document.createElement('p'); d.className = 'ln';
      d.textContent = verses(pg, h).map(v => v[2] + ' ﴿' + A(v[1]) + '﴾').join(' '); ls.append(d);
    } else {
      let past = false;
      pg.l.forEach((l, i) => {
        const d = document.createElement('div'); d.className = 'ln';
        l.forEach(r => {
          const second = cut && (cut.v ? past : i >= 8);
          d.append(run(pg, r, h && (second ? h === 1 : h === 2)));
          if (cut?.v && r[1] === 1 && r[2] === cut.v) past = true;
        });
        ls.append(d);
      });
    }
    el.replaceChildren(hd, ls, ft);
    if (plain) return;
    const fit = () => {
      ls.style.fontSize = '20px'; let w = 0;
      for (const d of ls.children) { const r = document.createRange(); r.selectNodeContents(d); w = Math.max(w, r.getBoundingClientRect().width); }
      if (w) ls.style.fontSize = Math.min(34, 20 * (ls.clientWidth - 4) / w) + 'px';
    };
    fit(); el._ro?.disconnect(); let last = ls.clientWidth;
    el._ro = new ResizeObserver(() => { if (ls.clientWidth !== last) { last = ls.clientWidth; fit(); } }); el._ro.observe(ls);
  }
  // الآية التي توصل بها نهاية المقدار: null إن انتهت السورة
  async function nextVerse(p, h) {
    const pg = await page(p), vs = verses(pg, h), last = vs.at(-1);
    let q = pg, v = h === 1 ? pg.v.find(x => cmp(x[0] + ':' + x[1], last[0] + ':' + last[1]) > 0) : null;
    if (!v) { if (p >= 604) return null; q = await page(p + 1); v = q.v[0]; }
    return v[0] === last[0] ? { q, v } : null;
  }
  async function drawWasl(el, p, h) {
    try {
      const n = await nextVerse(p, h);
      if (!n) { el.textContent = root.L('ينتهي المقدار بنهاية السورة، فلا وصل فيه.', 'This portion ends with the surah, so there is nothing to join.'); el.className = 'mute small'; return; }
      const runs = n.q.l.flat().filter(r => r[2] === n.v[0] + ':' + n.v[1]);
      try { await need(n.q, runs); el.replaceChildren(...runs.flatMap(r => [...r[0]].map(c => { const s = run(n.q, [c, r[1], r[2], r[3]]); s.style.display = 'inline-block'; return s; }))); /* كلمة كلمة ليلتف السطر */ }
      catch { el.style.fontFamily = '"Amiri Quran",serif'; el.textContent = n.v[2]; }
    } catch { el.textContent = root.L('أول سطر من الوجه التالي.', 'The first line of the next page.'); }
  }
  root.Mushaf = { page, verses, draw, drawWasl, SURAS, sura };
})(this);
