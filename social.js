
if (window.tikrarCloud) {
  const req = (...a) => window.tikrarCloud.req(...a);
  const POLL = 2000;
  const watch = (load, cb, err) => {
    let stopped = false, timer = 0;
    const tick = async () => {
      if (stopped) return;
      try { cb(await load()); } catch (e) { err?.(e); }
      if (!stopped) timer = setTimeout(tick, POLL);
    };
    tick();
    return () => { stopped = true; clearTimeout(timer); };
  };
  const uid = () => window.tikrarCloud.user()?.uid;
  window.tikrarCloud.social = {
    id: uid,
    me: (cb, err) => watch(() => req('/v1/me'), cb, err),
    groups: (gender, cb, err) => watch(() => req('/v1/groups'), cb, err),
    group: (id, cb, err) => watch(() => req('/v1/groups/' + encodeURIComponent(id)), cb, err),
    members: (id, cb, err) => watch(() => req('/v1/groups/' + encodeURIComponent(id) + '/members'), cb, err),
    seekers: (gender, cb, err) => watch(() => req('/v1/seekers'), cb, err),
    links: (cb, err) => watch(() => req('/v1/links'), cb, err),
    blocks: (cb, err) => watch(() => req('/v1/blocks'), cb, err),
    async offset() {
      const a = Date.now();
      const data = await req('/v1/time');
      const b = Date.now();
      return data.now - (a + b) / 2;
    },
    signUp: p => req('/v1/me', { method: 'POST', body: JSON.stringify(p) }),
    rename: (name, extra) => req('/v1/me', { method: 'PATCH', body: JSON.stringify({ name, ...extra }) }),
    create: (p, at) => req('/v1/groups', { method: 'POST', body: JSON.stringify({ ...p, at }) }).then(r => r.id),
    join: (id, at) => req('/v1/groups/' + encodeURIComponent(id) + '/join', { method: 'POST', body: JSON.stringify(at) }),
    leave: (id, next) => req('/v1/groups/' + encodeURIComponent(id) + '/leave', { method: 'POST', body: JSON.stringify({ next }) }),
    kick: (id, u) => req('/v1/groups/' + encodeURIComponent(id) + '/kick', { method: 'POST', body: JSON.stringify({ u }) }),
    forget: id => req('/v1/groups/' + encodeURIComponent(id) + '/forget', { method: 'POST' }),
    timer: (id, min, k) => req('/v1/groups/' + encodeURIComponent(id) + '/timer', { method: 'POST', body: JSON.stringify({ min, k }) }),
    sit: (id, sit) => req('/v1/groups/' + encodeURIComponent(id) + '/sit', { method: 'POST', body: JSON.stringify({ sit }) }),
    seek: (gender, at) => at ? req('/v1/seekers', { method: 'PUT', body: JSON.stringify({ gender, ...at }) }) : req('/v1/seekers', { method: 'DELETE' }),
    ask: (u, gender, at) => req('/v1/links', { method: 'POST', body: JSON.stringify({ u, gender, at }) }),
    answer: (id, yes, at) => req('/v1/links/' + encodeURIComponent(id) + '/answer', { method: 'POST', body: JSON.stringify({ yes, at }) }),
    drop: id => req('/v1/links/' + encodeURIComponent(id), { method: 'DELETE' }),
    publish: (at, extra) => req('/v1/publish', { method: 'POST', body: JSON.stringify({ at, ...extra }) }),
    report: (kind, target, name) => req('/v1/reports', { method: 'POST', body: JSON.stringify({ kind, target, name }) }),
    block: (kind, target, name) => req('/v1/blocks', { method: 'POST', body: JSON.stringify({ kind, target, name }) }),
    unblock: (kind, target) => req('/v1/blocks/' + encodeURIComponent(kind) + '/' + encodeURIComponent(target), { method: 'DELETE' }),
  };
}
