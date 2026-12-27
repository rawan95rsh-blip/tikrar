const crypto = require('crypto');
const fs = require('fs');
const http2 = require('http2');
const path = require('path');
const express = require('express');
const { MongoClient } = require('mongodb');

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || (process.env.RENDER ? '0.0.0.0' : '127.0.0.1');
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.MONGODB_DB || 'tikrar';
const ROOT = __dirname;
const PUBLIC_FILES = new Set([
  'index.html', 'app.css', 'app.js', 'cloud.js', 'config.js',
  'engine.js', 'mushaf.js', 'groups.js', 'social.js', 'notify.js', 'sw.js',
  'privacy.html', 'support.html', 'manifest.webmanifest', 'icon.png',
]);
const TRACK = /^[h1-4](:[sj][0-9]{1,3}([,|][sj][0-9]{1,3})*)?$/;
const MINS = new Set([15, 25, 45, 60]);

if (process.env.RENDER && !process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required on Render');
  process.exit(1);
}

const hash = value => crypto.createHash('sha256').update(String(value)).digest('hex');
const token = () => crypto.randomBytes(32).toString('hex');
const recoveryCode = () => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const chars = Array.from(crypto.randomBytes(12), b => alphabet[b % alphabet.length]);
  return `${chars.slice(0, 4).join('')}-${chars.slice(4, 8).join('')}-${chars.slice(8, 12).join('')}`;
};
const normalizeCode = value => String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const now = () => Date.now();
const fail = (res, status, error) => res.status(status).json({ error });
const deny = res => fail(res, 403, 'permission-denied');
const gone = res => fail(res, 404, 'gone');

const namedPerson = name => typeof name === 'string' && name.length >= 2 && name.length <= 20;
const namedGroup = name => typeof name === 'string' && name.length >= 2 && name.length <= 24;
const place = d => d && typeof d.track === 'string' && d.track.length < 700 && TRACK.test(d.track)
  && Number.isInteger(d.n) && d.n >= 0 && d.n <= 1300
  && typeof d.last === 'string' && /^([0-9]{4}-[0-9]{2}-[0-9]{2})?$/.test(d.last);
const linkId = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
let apnsJwt = { token: '', exp: 0 };
function apnsKey() {
  const raw = process.env.APNS_KEY || '';
  if (!raw) return '';
  if (raw.includes('BEGIN PRIVATE KEY')) return raw.replace(/\\n/g, '\n');
  try { return fs.readFileSync(raw, 'utf8'); } catch { return ''; }
}
function apnsToken() {
  const key = apnsKey(), kid = process.env.APNS_KEY_ID, team = process.env.APNS_TEAM_ID;
  if (!key || !kid || !team) return '';
  if (apnsJwt.token && apnsJwt.exp > Date.now() + 60e3) return apnsJwt.token;
  const header = Buffer.from(JSON.stringify({ alg: 'ES256', kid })).toString('base64url');
  const claims = Buffer.from(JSON.stringify({ iss: team, iat: Math.floor(Date.now() / 1000) })).toString('base64url');
  const data = `${header}.${claims}`;
  const sign = crypto.sign('sha256', Buffer.from(data), { key, dsaEncoding: 'ieee-p1363' });
  apnsJwt = { token: `${data}.${sign.toString('base64url')}`, exp: Date.now() + 3000e3 };
  return apnsJwt.token;
}
function sendApns(device, title, body) {
  const jwt = apnsToken();
  if (!jwt || !/^[0-9a-f]+$/i.test(device)) return;
  const host = process.env.APNS_ENV === 'sandbox' ? 'api.sandbox.push.apple.com' : 'api.push.apple.com';
  const client = http2.connect('https://' + host);
  const req = client.request({
    ':method': 'POST', ':path': '/3/device/' + device,
    authorization: 'bearer ' + jwt,
    'apns-topic': process.env.APNS_BUNDLE_ID || 'com.rawanalshatri.tikrar',
    'apns-push-type': 'alert', 'apns-priority': '10',
  });
  req.setEncoding('utf8');
  let raw = '';
  req.on('response', headers => { req.on('data', c => { raw += c; }); req.on('end', () => { client.close(); if (headers[':status'] === 410) sendApns.drop?.(device); }); });
  req.on('error', () => client.close());
  req.end(JSON.stringify({ aps: { alert: { title, body }, sound: 'default' } }));
}
async function tellFriends(pushes, uids, name) {
  const rows = await pushes.find({ uid: { $in: uids }, on: true }).toArray();
  const title = 'ثَبِّت', body = `${String(name || '').slice(0, 20)} أتم ورد اليوم.`;
  sendApns.drop = device => pushes.deleteOne({ token: device }).catch(() => { });
  for (const row of rows) sendApns(row.token, title, body);
}
const pub = (doc, idKey = '_id') => {
  if (!doc) return null;
  const { [idKey]: id, ...rest } = doc;
  delete rest.gid; delete rest.uid;
  return { id, ...rest };
};

async function main() {
  const client = new MongoClient(MONGO_URI);
  await client.connect();
  const db = client.db(DB_NAME);
  const accounts = db.collection('accounts');
  const progress = db.collection('progress');
  const people = db.collection('people');
  const groups = db.collection('groups');
  const members = db.collection('members');
  const outs = db.collection('outs');
  const seekers = db.collection('seekers');
  const links = db.collection('links');
  const reports = db.collection('reports');
  const blocks = db.collection('blocks');
  const support = db.collection('support');
  const pushes = db.collection('pushes');

  await accounts.createIndex({ tokenHash: 1 }, { unique: true });
  await accounts.createIndex({ recoveryHash: 1 }, { unique: true });
  await members.createIndex({ gid: 1, uid: 1 }, { unique: true });
  await members.createIndex({ uid: 1 });
  await outs.createIndex({ gid: 1, uid: 1 }, { unique: true });
  await groups.createIndex({ gender: 1, open: 1 });
  await seekers.createIndex({ gender: 1 });
  await links.createIndex({ ids: 1 });
  await reports.createIndex({ at: -1 });
  await blocks.createIndex({ by: 1, kind: 1, target: 1 }, { unique: true });
  await blocks.createIndex({ by: 1 });
  await support.createIndex({ at: -1 });
  await support.createIndex({ ip: 1, at: -1 });
  await pushes.createIndex({ token: 1 }, { unique: true });
  await pushes.createIndex({ uid: 1 });

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '400kb' }));
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  const auth = async (req, res, next) => {
    const header = req.get('authorization') || '';
    const raw = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!raw) return res.status(401).json({ error: 'missing_token' });
    const account = await accounts.findOne({ tokenHash: hash(raw) });
    if (!account) return res.status(401).json({ error: 'invalid_token' });
    req.account = account;
    req.uid = account._id;
    next();
  };

  const loadMe = async (req, res, next) => {
    req.me = await people.findOne({ _id: req.uid });
    next();
  };
  const needMe = (req, res, next) => req.me ? next() : deny(res);

  const memberOf = (gid, uid) => members.findOne({ gid, uid });
  const groupMembers = gid => members.find({ gid }).toArray();
  const blockedBy = uid => blocks.find({ by: uid }).toArray();
  const blockedSet = async (uid, kind) => new Set((await blockedBy(uid)).filter(b => b.kind === kind).map(b => b.target));
  const eitherBlocked = async (a, b) => !!(await blocks.findOne({ kind: 'person', $or: [{ by: a, target: b }, { by: b, target: a }] }));
  const hiddenPeople = async uid => {
    const rows = await blocks.find({ kind: 'person', $or: [{ by: uid }, { target: uid }] }).toArray();
    return new Set(rows.map(b => b.by === uid ? b.target : b.by));
  };

  async function leaveGroup(gid, uid, nextOwner) {
    const g = await groups.findOne({ _id: gid });
    if (!g) {
      await people.updateOne({ _id: uid }, { $pull: { groups: gid }, $set: { seen: now() } });
      return { gone: true };
    }
    const mine = await memberOf(gid, uid);
    if (!mine) return { denied: true };
    if (g.size <= 1) {
      await members.deleteMany({ gid });
      await groups.deleteOne({ _id: gid });
      await outs.deleteMany({ gid });
    } else {
      const owner = g.owner === uid ? nextOwner : g.owner;
      if (g.owner === uid) {
        const heir = await memberOf(gid, owner);
        if (!heir || owner === uid) return { denied: true };
      }
      const updated = await groups.findOneAndUpdate(
        { _id: gid, size: g.size },
        { $inc: { size: -1 }, $set: { open: true, owner } },
        { returnDocument: 'after' },
      );
      if (!updated) return leaveGroup(gid, uid, nextOwner);
      await members.deleteOne({ gid, uid });
    }
    await people.updateOne({ _id: uid }, { $pull: { groups: gid }, $set: { seen: now() } });
    return { ok: true };
  }

  app.get('/health', async (_req, res) => {
    try {
      await db.command({ ping: 1 });
      res.json({ ok: true });
    } catch {
      res.status(503).json({ ok: false });
    }
  });

  app.get('/v1/time', (_req, res) => res.json({ now: now() }));

  app.post('/v1/accounts', async (_req, res) => {
    const accountId = crypto.randomUUID();
    const rawToken = token();
    const code = recoveryCode();
    await accounts.insertOne({
      _id: accountId,
      tokenHash: hash(rawToken),
      recoveryHash: hash(normalizeCode(code)),
      createdAt: new Date(),
    });
    res.status(201).json({ accountId, token: rawToken, recoveryCode: code });
  });

  app.post('/v1/sessions', async (req, res) => {
    const code = normalizeCode(req.body?.recoveryCode);
    if (code.length !== 12) return res.status(401).json({ error: 'invalid_recovery_code' });
    const account = await accounts.findOne({ recoveryHash: hash(code) });
    if (!account) return res.status(401).json({ error: 'invalid_recovery_code' });
    const rawToken = token();
    await accounts.updateOne({ _id: account._id }, { $set: { tokenHash: hash(rawToken) } });
    res.json({ accountId: account._id, token: rawToken });
  });

  app.get('/v1/progress', auth, async (req, res) => {
    const row = await progress.findOne({ _id: req.uid });
    if (!row) return res.status(404).json({ error: 'not_found' });
    res.json({ upd: row.upd, json: row.json });
  });

  app.put('/v1/progress', auth, async (req, res) => {
    const upd = req.body?.upd, json = req.body?.json;
    if (typeof upd !== 'number' || typeof json !== 'string' || json.length >= 300000) {
      return res.status(400).json({ error: 'invalid_progress' });
    }
    await progress.updateOne(
      { _id: req.uid },
      { $set: { upd, json, updatedAt: new Date() } },
      { upsert: true },
    );
    res.json({ ok: true });
  });

  app.delete('/v1/account', auth, async (req, res) => {
    const uid = req.uid;
    const me = await people.findOne({ _id: uid });
    const mine = me?.groups || (await members.find({ uid }).toArray()).map(m => m.gid);
    for (const gid of mine) {
      const rest = (await groupMembers(gid)).filter(m => m.uid !== uid).sort((a, b) => a.at - b.at);
      await leaveGroup(gid, uid, rest[0]?.uid);
    }
    await members.deleteMany({ uid });
    await seekers.deleteOne({ _id: uid });
    await links.deleteMany({ ids: uid });
    await people.deleteOne({ _id: uid });
    await progress.deleteOne({ _id: uid });
    await accounts.deleteOne({ _id: uid });
    await pushes.deleteMany({ uid });
    await blocks.deleteMany({ $or: [{ by: uid }, { kind: 'person', target: uid }] });
    res.sendStatus(204);
  });

  app.get('/v1/me', auth, loadMe, async (req, res) => {
    if (!req.me) return res.json(null);
    await people.updateOne({ _id: req.uid }, { $set: { seen: now() } });
    res.json(pub(req.me));
  });

  app.post('/v1/me', auth, loadMe, async (req, res) => {
    if (req.me) return deny(res);
    const name = String(req.body?.name || '').trim();
    const gender = req.body?.gender;
    if (!namedPerson(name) || (gender !== 'f' && gender !== 'm')) return fail(res, 400, 'invalid');
    const doc = { _id: req.uid, name, gender, groups: [], seen: now() };
    await people.insertOne(doc);
    res.status(201).json(pub(doc));
  });

  app.patch('/v1/me', auth, loadMe, needMe, async (req, res) => {
    if (req.body?.gender && req.body.gender !== req.me.gender) return deny(res);
    const name = String(req.body?.name || '').trim();
    if (!namedPerson(name)) return fail(res, 400, 'invalid');
    await people.updateOne({ _id: req.uid }, { $set: { name, seen: now() } });
    await members.updateMany({ uid: req.uid }, { $set: { name } });
    await seekers.updateOne({ _id: req.uid }, { $set: { name } });
    const mine = await links.find({ ids: req.uid }).toArray();
    for (const row of mine) {
      if (row.who?.[req.uid]) await links.updateOne({ _id: row._id }, { $set: { [`who.${req.uid}.name`]: name } });
    }
    res.json({ ok: true });
  });

  app.get('/v1/groups', auth, loadMe, needMe, async (req, res) => {
    const hiddenGroups = await blockedSet(req.uid, 'group');
    const hidden = await hiddenPeople(req.uid);
    const rows = await groups.find({ gender: req.me.gender, open: true }).limit(60).toArray();
    res.json(rows.filter(g => !hiddenGroups.has(g._id) && !hidden.has(g.owner)).map(g => pub(g)));
  });

  app.get('/v1/groups/:id', auth, loadMe, needMe, async (req, res) => {
    const g = await groups.findOne({ _id: req.params.id });
    if (!g) return res.json(null);
    if (g.gender !== req.me.gender) return deny(res);
    const mine = await memberOf(g._id, req.uid);
    if (!mine && !g.open) return deny(res);
    if (!mine && (await blocks.findOne({ by: req.uid, kind: 'group', target: g._id }) || (g.owner && await eitherBlocked(req.uid, g.owner)))) return deny(res);
    res.json(pub(g));
  });

  app.get('/v1/groups/:id/members', auth, loadMe, needMe, async (req, res) => {
    const g = await groups.findOne({ _id: req.params.id });
    if (!g) return gone(res);
    if (g.gender !== req.me.gender) return deny(res);
    if (!await memberOf(g._id, req.uid)) return deny(res);
    const hidden = await hiddenPeople(req.uid);
    const rows = await groupMembers(g._id);
    res.json(rows.filter(m => m.uid === req.uid || !hidden.has(m.uid)).map(m => pub({ ...m, _id: m.uid })));
  });

  app.post('/v1/groups', auth, loadMe, needMe, async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const motif = req.body?.motif;
    const at = req.body?.at || {};
    if (!namedGroup(name) || !Number.isInteger(motif) || motif < 0 || motif > 5) return fail(res, 400, 'invalid');
    if (!place(at) || at.name !== req.me.name) return fail(res, 400, 'invalid');
    if ((req.me.groups || []).length >= 3) return deny(res);
    const id = crypto.randomUUID();
    const t = now();
    const g = { _id: id, name, motif, gender: req.me.gender, owner: req.uid, size: 1, open: true, at: t, timer: null };
    await groups.insertOne(g);
    await members.insertOne({ gid: id, uid: req.uid, name: req.me.name, track: at.track, n: at.n, last: at.last, sit: 0, at: t });
    await people.updateOne({ _id: req.uid }, { $addToSet: { groups: id }, $set: { seen: t } });
    res.status(201).json({ id });
  });

  app.post('/v1/groups/:id/join', auth, loadMe, needMe, async (req, res) => {
    const at = req.body || {};
    if (!place(at) || at.name !== req.me.name) return fail(res, 400, 'invalid');
    if ((req.me.groups || []).length >= 3) return deny(res);
    const gid = req.params.id;
    const g = await groups.findOne({ _id: gid });
    if (!g) return gone(res);
    if (g.gender !== req.me.gender) return deny(res);
    if (await outs.findOne({ gid, uid: req.uid })) return deny(res);
    if (await memberOf(gid, req.uid)) return deny(res);
    if (await blocks.findOne({ by: req.uid, kind: 'group', target: gid })) return deny(res);
    if (g.owner && await eitherBlocked(req.uid, g.owner)) return deny(res);
    const updated = await groups.findOneAndUpdate(
      { _id: gid, gender: req.me.gender, size: { $lt: 8 } },
      { $inc: { size: 1 } },
      { returnDocument: 'after' },
    );
    if (!updated) {
      const again = await groups.findOne({ _id: gid });
      if (!again) return gone(res);
      return fail(res, 409, 'full');
    }
    await groups.updateOne({ _id: gid }, { $set: { open: updated.size < 8 } });
    try {
      await members.insertOne({ gid, uid: req.uid, name: req.me.name, track: at.track, n: at.n, last: at.last, sit: 0, at: now() });
    } catch {
      await groups.updateOne({ _id: gid, size: { $gt: 0 } }, { $inc: { size: -1 }, $set: { open: true } });
      return deny(res);
    }
    await people.updateOne({ _id: req.uid }, { $addToSet: { groups: gid }, $set: { seen: now() } });
    res.json({ ok: true });
  });

  app.post('/v1/groups/:id/leave', auth, loadMe, needMe, async (req, res) => {
    const result = await leaveGroup(req.params.id, req.uid, req.body?.next);
    if (result.gone) return gone(res);
    if (result.denied) return deny(res);
    res.json({ ok: true });
  });

  app.post('/v1/groups/:id/kick', auth, loadMe, needMe, async (req, res) => {
    const gid = req.params.id, target = req.body?.u;
    const g = await groups.findOne({ _id: gid });
    if (!g) return gone(res);
    if (g.gender !== req.me.gender || g.owner !== req.uid || target === req.uid) return deny(res);
    if (!await memberOf(gid, target)) return deny(res);
    const updated = await groups.findOneAndUpdate(
      { _id: gid, size: { $gt: 1 } },
      { $inc: { size: -1 }, $set: { open: true } },
      { returnDocument: 'after' },
    );
    if (!updated) return deny(res);
    await members.deleteOne({ gid, uid: target });
    await outs.updateOne({ gid, uid: target }, { $set: { at: now() } }, { upsert: true });
    await people.updateOne({ _id: target }, { $pull: { groups: gid } });
    res.json({ ok: true });
  });

  app.post('/v1/groups/:id/forget', auth, loadMe, needMe, async (req, res) => {
    await people.updateOne({ _id: req.uid }, { $pull: { groups: req.params.id }, $set: { seen: now() } });
    res.json({ ok: true });
  });

  app.post('/v1/groups/:id/timer', auth, loadMe, needMe, async (req, res) => {
    const g = await groups.findOne({ _id: req.params.id });
    if (!g) return gone(res);
    if (g.gender !== req.me.gender || !await memberOf(g._id, req.uid)) return deny(res);
    const min = req.body?.min, k = req.body?.k;
    if (!min) {
      if (!g.timer || (g.timer.by !== req.uid && g.owner !== req.uid)) return deny(res);
      await groups.updateOne({ _id: g._id }, { $set: { timer: null } });
      return res.json({ ok: true });
    }
    if (!MINS.has(min) || !Number.isInteger(k)) return fail(res, 400, 'invalid');
    const idle = !g.timer || now() > g.timer.at + (g.timer.min * 60 + 10) * 1000;
    if (!idle) return deny(res);
    await groups.updateOne({ _id: g._id }, { $set: { timer: { at: now(), min, by: req.uid, k } } });
    res.json({ ok: true });
  });

  app.post('/v1/groups/:id/sit', auth, loadMe, needMe, async (req, res) => {
    const g = await groups.findOne({ _id: req.params.id });
    if (!g) return gone(res);
    if (g.gender !== req.me.gender) return deny(res);
    const mine = await memberOf(g._id, req.uid);
    if (!mine) return deny(res);
    const sit = req.body?.sit;
    if (!Number.isInteger(sit)) return fail(res, 400, 'invalid');
    await members.updateOne({ gid: g._id, uid: req.uid }, { $set: { sit } });
    res.json({ ok: true });
  });

  app.get('/v1/seekers', auth, loadMe, needMe, async (req, res) => {
    const hidden = await hiddenPeople(req.uid);
    const rows = await seekers.find({ gender: req.me.gender }).limit(60).toArray();
    res.json(rows.filter(s => !hidden.has(s._id)).map(s => pub(s)));
  });

  app.put('/v1/seekers', auth, loadMe, needMe, async (req, res) => {
    const at = req.body || {};
    if (at.gender && at.gender !== req.me.gender) return deny(res);
    if (!place(at) || at.name !== req.me.name) return fail(res, 400, 'invalid');
    await seekers.updateOne(
      { _id: req.uid },
      { $set: { gender: req.me.gender, name: req.me.name, track: at.track, n: at.n, last: at.last, at: now() } },
      { upsert: true },
    );
    res.json({ ok: true });
  });

  app.delete('/v1/seekers', auth, loadMe, needMe, async (req, res) => {
    await seekers.deleteOne({ _id: req.uid });
    res.json({ ok: true });
  });

  app.get('/v1/links', auth, loadMe, needMe, async (req, res) => {
    const hidden = await hiddenPeople(req.uid);
    const rows = await links.find({ ids: req.uid }).toArray();
    res.json(rows.filter(r => !r.ids.some(id => id !== req.uid && hidden.has(id))).map(r => pub(r)));
  });

  app.post('/v1/links', auth, loadMe, needMe, async (req, res) => {
    const other = req.body?.u, at = req.body?.at || {};
    if (!other || other === req.uid) return deny(res);
    const peer = await people.findOne({ _id: other });
    if (!peer || peer.gender !== req.me.gender) return deny(res);
    if (await eitherBlocked(req.uid, other)) return deny(res);
    if (!place(at) || at.name !== req.me.name) return fail(res, 400, 'invalid');
    const id = linkId(req.uid, other);
    const existing = await links.findOne({ _id: id });
    if (existing) return deny(res);
    await links.insertOne({
      _id: id, ids: [req.uid, other], gender: req.me.gender, state: 'wait',
      who: { [req.uid]: { name: req.me.name, track: at.track, n: at.n, last: at.last } }, at: now(),
    });
    res.status(201).json({ id });
  });

  app.post('/v1/links/:id/answer', auth, loadMe, needMe, async (req, res) => {
    const row = await links.findOne({ _id: req.params.id });
    if (!row || !row.ids.includes(req.uid) || row.gender !== req.me.gender) return deny(res);
    if (row.state !== 'wait' || row.ids[1] !== req.uid) return deny(res);
    const other = row.ids.find(id => id !== req.uid);
    if (other && await eitherBlocked(req.uid, other)) return deny(res);
    if (req.body?.yes) {
      const at = req.body?.at || {};
      if (!place(at) || at.name !== req.me.name) return fail(res, 400, 'invalid');
      await links.updateOne({ _id: row._id }, { $set: { state: 'yes', [`who.${req.uid}`]: { name: req.me.name, track: at.track, n: at.n, last: at.last } } });
    } else {
      await links.updateOne({ _id: row._id }, { $set: { state: 'no' } });
    }
    res.json({ ok: true });
  });

  app.delete('/v1/links/:id', auth, loadMe, needMe, async (req, res) => {
    const row = await links.findOne({ _id: req.params.id });
    if (!row || !row.ids.includes(req.uid)) return deny(res);
    const ok = row.state === 'yes'
      || (row.state === 'wait' && row.ids[0] === req.uid)
      || (row.state === 'no' && row.ids[1] === req.uid);
    if (!ok) return deny(res);
    await links.deleteOne({ _id: row._id });
    res.json({ ok: true });
  });

  app.post('/v1/publish', auth, loadMe, needMe, async (req, res) => {
    const at = req.body?.at || {};
    if (!place(at)) return fail(res, 400, 'invalid');
    const patch = { name: req.me.name, track: at.track, n: at.n, last: at.last };
    const gids = Array.isArray(req.body?.groups) ? req.body.groups : req.me.groups;
    for (const gid of gids) {
      if ((req.me.groups || []).includes(gid)) await members.updateOne({ gid, uid: req.uid }, { $set: patch });
    }
    const lids = Array.isArray(req.body?.links) ? req.body.links : [];
    const doneFor = [];
    for (const id of lids) {
      const row = await links.findOne({ _id: id, ids: req.uid, state: 'yes' });
      if (!row) continue;
      const other = row.ids.find(x => x !== req.uid);
      if (other && patch.last && row.who?.[req.uid]?.last !== patch.last) doneFor.push(other);
      await links.updateOne({ _id: id }, { $set: { [`who.${req.uid}`]: patch } });
    }
    if (req.body?.seeking) await seekers.updateOne({ _id: req.uid }, { $set: { ...patch, at: now() } });
    res.json({ ok: true });
    if (doneFor.length) tellFriends(pushes, doneFor, req.me.name).catch(() => { });
  });

  app.post('/v1/push', auth, async (req, res) => {
    const tokenValue = String(req.body?.token || '').replace(/[^0-9a-f]/gi, '').toLowerCase();
    if (tokenValue.length < 20 || tokenValue.length > 400) return fail(res, 400, 'invalid');
    if (!req.body?.on) { await pushes.deleteOne({ token: tokenValue, uid: req.uid }); return res.json({ ok: true }); }
    await pushes.updateOne({ token: tokenValue }, { $set: { uid: req.uid, on: true, at: now() } }, { upsert: true });
    res.json({ ok: true });
  });

  app.get('/v1/blocks', auth, loadMe, needMe, async (req, res) => {
    const rows = await blockedBy(req.uid);
    res.json(rows.map(b => ({ id: b._id, kind: b.kind, target: b.target, name: b.name || '' })));
  });

  app.post('/v1/blocks', auth, loadMe, needMe, async (req, res) => {
    const kind = req.body?.kind, target = String(req.body?.target || ''), name = String(req.body?.name || '').trim();
    if (!['group', 'person'].includes(kind) || !target || target.length >= 100 || target === req.uid) return fail(res, 400, 'invalid');
    if (name.length >= 40) return fail(res, 400, 'invalid');
    await blocks.updateOne(
      { by: req.uid, kind, target },
      { $set: { name, at: now() }, $setOnInsert: { by: req.uid, kind, target } },
      { upsert: true },
    );
    if (kind === 'person') await links.deleteOne({ _id: linkId(req.uid, target) });
    if (kind === 'group' && await memberOf(target, req.uid)) {
      const rest = (await groupMembers(target)).filter(m => m.uid !== req.uid).sort((a, b) => a.at - b.at);
      await leaveGroup(target, req.uid, rest[0]?.uid);
    }
    res.status(201).json({ ok: true });
  });

  app.delete('/v1/blocks/:kind/:target', auth, loadMe, needMe, async (req, res) => {
    if (!['group', 'person'].includes(req.params.kind)) return fail(res, 400, 'invalid');
    await blocks.deleteOne({ by: req.uid, kind: req.params.kind, target: req.params.target });
    res.json({ ok: true });
  });

  const supportHits = new Map();
  const supportEmail = value => typeof value === 'string' && value.length <= 80 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  async function sendSupportMail({ name, email, message }) {
    const to = String(process.env.CONTACT_TO || '').trim();
    if (!to) throw new Error('no_contact');
    const origin = String(process.env.RENDER_EXTERNAL_URL || 'https://tikrar-egdr.onrender.com').replace(/\/$/, '');
    const res = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(to), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Origin: origin,
        Referer: origin + '/support.html',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      body: JSON.stringify({
        name,
        email,
        message,
        _replyto: email,
        _subject: 'Thabit support',
        _template: 'table',
        _captcha: 'false',
      }),
    });
    const raw = await res.text();
    let data = {};
    try { data = JSON.parse(raw); } catch {}
    if (!res.ok || data.success === false || data.success === 'false') {
      console.error('support mail failed', res.status, String(data.message || data.title || raw).slice(0, 180));
      throw new Error('mail_failed');
    }
  }

  app.post('/v1/support', async (req, res) => {
    if (String(req.body?.website || '').trim()) return res.status(201).json({ ok: true });
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim();
    const message = String(req.body?.message || '').trim();
    if (name.length < 2 || name.length > 40 || !supportEmail(email) || message.length < 8 || message.length > 2000) return fail(res, 400, 'invalid');
    const ip = String(req.ip || '');
    const nowMs = Date.now();
    const recent = (supportHits.get(ip) || []).filter(t => nowMs - t < 60 * 60 * 1000);
    if (recent.length >= 5) return fail(res, 429, 'rate_limited');
    recent.push(nowMs);
    supportHits.set(ip, recent);
    await support.insertOne({ name, email, message, ip, at: new Date() });
    try {
      await sendSupportMail({ name, email, message });
    } catch (err) {
      console.error('support mail error', err && err.message);
      return fail(res, 502, 'mail_failed');
    }
    res.status(201).json({ ok: true });
  });

  app.post('/v1/reports', auth, loadMe, needMe, async (req, res) => {
    const kind = req.body?.kind, target = req.body?.target, name = req.body?.name;
    if (!['group', 'person'].includes(kind) || typeof target !== 'string' || target.length >= 100) return fail(res, 400, 'invalid');
    if (typeof name !== 'string' || name.length >= 40) return fail(res, 400, 'invalid');
    await reports.insertOne({ by: req.uid, kind, target, name, at: now() });
    res.status(201).json({ ok: true });
  });

  app.use('/data', express.static(path.join(ROOT, 'data')));
  app.use('/icons', express.static(path.join(ROOT, 'icons')));
  app.use((req, res, next) => {
    const file = req.path === '/' ? 'index.html' : req.path.slice(1);
    if (!PUBLIC_FILES.has(file)) return next();
    res.sendFile(path.join(ROOT, file === 'icon.png' ? 'resources/icon.png' : file));
  });
  app.use((_req, res) => res.status(404).json({ error: 'not_found' }));

  app.listen(PORT, HOST, () => {
    console.log(`Thabit API http://${HOST}:${PORT}`);
  });
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
