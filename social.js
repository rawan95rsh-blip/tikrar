/* القروبات وطلبات الصداقة في الموقع المستقل. الواجهة في groups.js، وقواعد الحماية في firestore.rules. */
if (window.tikrarCloud && !window.tikrarCloud.missing) {
  const auth = firebase.auth(), db = firebase.firestore(), F = firebase.firestore.FieldValue, now = () => F.serverTimestamp();
  const uid = () => auth.currentUser.uid, doc = d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) });
  const person = u => db.doc('people/' + u), group = g => db.doc('groups/' + g), member = (g, u = uid()) => group(g).collection('members').doc(u), seeker = () => db.doc('seekers/' + uid());
  const link = (a, b) => db.doc('links/' + [a, b].sort().join('_'));
  const one = (ref, cb, err) => ref.onSnapshot(s => { if (s.exists || !s.metadata.fromCache) cb(s.exists ? doc(s) : null); }, err);
  const many = (q, cb, err) => q.onSnapshot(s => cb(s.docs.map(doc)), err);
  window.tikrarCloud.social = {
    id: uid,
    // بعد أن يصل الملف إلى الخادم، لأن قواعد القروبات تقرؤه منه
    me: (cb, err) => person(uid()).onSnapshot({ includeMetadataChanges: true }, s => { if (!s.metadata.hasPendingWrites && (s.exists || !s.metadata.fromCache)) cb(s.exists ? doc(s) : null); }, err),
    groups: (gender, cb, err) => many(db.collection('groups').where('gender', '==', gender).where('open', '==', true).limit(60), cb, err),
    group: (id, cb, err) => one(group(id), cb, err),
    members: (id, cb, err) => many(group(id).collection('members'), cb, err),
    seekers: (gender, cb, err) => many(db.collection('seekers').where('gender', '==', gender).limit(60), cb, err),
    links: (cb, err) => many(db.collection('links').where('ids', 'array-contains', uid()), cb, err),
    // فرق ساعة الجهاز عن ساعة الخادم، ليرى الجميع العد نفسه
    async offset() {
      const a = Date.now(); await person(uid()).update({ seen: now() }); const b = Date.now();
      return (await person(uid()).get({ source: 'server' })).data().seen.toMillis() - (a + b) / 2;
    },
    signUp: p => person(uid()).set({ name: p.name, gender: p.gender, groups: [], seen: now() }),
    async rename(name, { groups, links, seeking }) {
      const b = db.batch(); b.update(person(uid()), { name, seen: now() });
      groups.forEach(g => b.update(member(g), { name })); if (seeking) b.update(seeker(), { name });
      links.forEach(l => b.update(db.doc('links/' + l), new firebase.firestore.FieldPath('who', uid(), 'name'), name)); return b.commit();
    },
    async create(p, at) {
      const g = db.collection('groups').doc(), b = db.batch();
      b.set(g, { name: p.name, motif: p.motif, gender: p.gender, owner: uid(), size: 1, open: true, at: now(), timer: null });
      b.set(member(g.id), { ...at, sit: 0, at: now() }); b.update(person(uid()), { groups: F.arrayUnion(g.id), seen: now() });
      await b.commit(); return g.id;
    },
    join: (id, at) => db.runTransaction(async t => {
      const s = await t.get(group(id)); if (!s.exists) throw { code: 'gone' }; const size = s.data().size + 1; if (size > 8) throw { code: 'full' };
      t.update(group(id), { size, open: size < 8 }); t.set(member(id), { ...at, sit: 0, at: now() }); t.update(person(uid()), { groups: F.arrayUnion(id), seen: now() });
    }),
    leave: (id, next) => db.runTransaction(async t => {
      const s = await t.get(group(id)), g = s.data(), last = g.size === 1;
      t.delete(member(id)); t.update(person(uid()), { groups: F.arrayRemove(id), seen: now() });
      if (last) t.delete(group(id)); else t.update(group(id), { size: g.size - 1, open: true, owner: g.owner === uid() ? next : g.owner });
    }),
    kick: (id, u) => db.runTransaction(async t => {
      const s = await t.get(group(id)); t.update(group(id), { size: s.data().size - 1, open: true }); t.delete(member(id, u)); t.set(group(id).collection('out').doc(u), { at: now() });
    }),
    forget: id => person(uid()).update({ groups: F.arrayRemove(id), seen: now() }),
    timer: (id, min, k) => group(id).update({ timer: min ? { at: now(), min, by: uid(), k } : null }),
    sit: (id, sit) => member(id).update({ sit }),
    seek: (gender, at) => at ? seeker().set({ gender, ...at, at: now() }) : seeker().delete(),
    ask: (u, gender, at) => link(uid(), u).set({ ids: [uid(), u], gender, state: 'wait', who: { [uid()]: at }, at: now() }),
    answer: (id, yes, at) => yes ? db.doc('links/' + id).update(new firebase.firestore.FieldPath('state'), 'yes', new firebase.firestore.FieldPath('who', uid()), at) : db.doc('links/' + id).update({ state: 'no' }),
    drop: id => db.doc('links/' + id).delete(),
    // التقدم الجديد يصل إلى القروبات والأصدقاء
    publish: (at, { groups, links, seeking }) => Promise.allSettled([...groups.map(g => member(g).update(at)), ...links.map(l => db.doc('links/' + l).update(new firebase.firestore.FieldPath('who', uid()), at)), ...(seeking ? [seeker().update(at)] : [])]),
    report: (kind, target, name) => db.collection('reports').add({ by: uid(), kind, target, name, at: now() }),
  };
}
