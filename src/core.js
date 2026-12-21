// ===== core.js — dates, money, the record store, and sync =====
// Runs the same in the browser, the phone app, the PC app and in Node tests.

const pad2 = (n) => String(n).padStart(2, '0');
// Dates are kept as text, yyyy-mm-dd (a time may follow). Anything else that arrives in a date field (a number, 12/31/2026,
// a day that does not exist) is turned into that form, or emptied, so no screen ever has to cope with it.
const DATE_KEYS = new Set(['date', 'followUp', 'expires', 'opened', 'due', 'since', 'ends', 'returned', 'closed']);
function normDate(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number') v = String(v); if (typeof v !== 'string') return '';
  v = v.trim(); let m = v.match(/^(\d{4})-(\d{2})-(\d{2})(.*)$/), y, mo, d, rest = '';
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; rest = m[4]; }
  else if ((m = v.match(/^(\d{4})(\d{2})(\d{2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else if ((m = v.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})$/))) { mo = +m[1]; d = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
  else { const t = /[a-z]{3}/i.test(v) && /\d{4}/.test(v) ? Date.parse(v) : NaN; if (!isFinite(t)) return ''; const x = new Date(t); y = x.getFullYear(); mo = x.getMonth() + 1; d = x.getDate(); }
  if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > new Date(y, mo, 0).getDate()) return '';
  return y + '-' + (mo < 10 ? '0' : '') + mo + '-' + (d < 10 ? '0' : '') + d + (/^T\d\d:\d\d/.test(rest) ? rest : '');
}
// Words are kept as text and line lists as lists, whatever an import or an old file handed over: a part number that arrived as a
// number becomes its digits, and anything that is not text at all is emptied.
const TEXT_KEYS = new Set(['creditOf', 'pdfName', 'name', 'title', 'desc', 'text', 'pn', 'number', 'phone', 'email', 'city', 'state', 'zip', 'address', 'note', 'notes', 'unit', 'make', 'model', 'vin', 'brand', 'category', 'role', 'type', 'status', 'account', 'dock', 'topic', 'direction', 'driver', 'aka', 'xref', 'bzBin', 'bzId', 'bzBy', 'bzCust']);
function normField(k, v) {
  if (DATE_KEYS.has(k)) return normDate(v);
  if (TEXT_KEYS.has(k)) return typeof v === 'string' ? v : typeof v === 'number' && isFinite(v) ? String(v) : '';
  if (k === 'fitsModels') return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : typeof v === 'string' && v ? [v] : [];
  if (k === 'per' || k === 'sites') return Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : [];
  if (k === 'hist') return Array.isArray(v) ? v.filter((x) => Array.isArray(x) && x[0] > 1e11 && isFinite(x[1]) && x[1] > 0) : [];
  if (k === 'lines') return Array.isArray(v) ? v.filter((l) => l && typeof l === 'object' && !Array.isArray(l)) : [];
  return v;
}
function fixDates(r) { for (const k in r.f) { const v = r.f[k], n = normField(k, v); if (n !== v && !(Array.isArray(n) && Array.isArray(v) && n.length === v.length)) r.f[k] = n; } return r; }
function dstr(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
let NOW = () => new Date();              // tests can replace this
function today() { return dstr(NOW()); }
function shiftDate(s, days) { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + days); return dstr(d); }
function daysBetween(a, b) { if (!a || !b) return 0; return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000); }
function ymOf(s) { return String(s || '').slice(0, 7); }
function shiftMonth(ym, n) { const d = new Date(ym + '-15T12:00:00'); d.setMonth(d.getMonth() + n); return dstr(d).slice(0, 7); }
function money(n) { n = Number(n) || 0; return (n < 0 ? '−$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function moneyShort(n) { n = Number(n) || 0; const a = Math.abs(n); const s = a >= 1e6 ? (a / 1e6).toFixed(1) + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'k' : a >= 1e3 ? (a / 1e3).toFixed(1) + 'k' : String(Math.round(a)); return (n < 0 ? '−$' : '$') + s; }
function num(v) { if (typeof v === 'number') return isFinite(v) ? v : 0; const n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, '')); return isFinite(n) ? n : 0; }
function niceDate(s, opts) {
  if (!s) return '';
  const d = new Date(s.slice(0, 10) + 'T12:00:00'); if (isNaN(d)) return s;
  return d.toLocaleDateString('en-US', opts || { month: 'short', day: 'numeric', year: d.getFullYear() === NOW().getFullYear() ? undefined : 'numeric' });
}
function relDay(s) {
  if (!s) return '';
  const n = daysBetween(today(), s.slice(0, 10));
  if (n === 0) return 'today'; if (n === 1) return 'tomorrow'; if (n === -1) return 'yesterday';
  if (n < 0) return (-n) + ' days ago'; if (n < 7) return 'in ' + n + ' days';
  return niceDate(s);
}
function ago(ms) {
  if (!ms) return 'never';
  const m = Math.max(0, Math.round((Date.now() - ms) / 60000));
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  const h = Math.floor(m / 60); if (h < 24) return h + ' hr ago';
  return Math.floor(h / 24) + ' d ago';
}
function uid() {
  const a = new Uint8Array(12);
  (globalThis.crypto || require('crypto').webcrypto).getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
}
function normPn(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function same(a, b) { return a === b || JSON.stringify(a) === JSON.stringify(b); }

// ---------- Hybrid logical clock ----------
// Every field edit gets a stamp "time.counter.device". Stamps sort as plain
// strings, never repeat, and never go backwards even if a device's clock does.
class Clock {
  constructor(dev) { this.dev = dev; this.l = 0; this.c = 0; }
  now() {
    const p = Date.now();
    if (p > this.l) { this.l = p; this.c = 0; } else if (++this.c > 46655) { this.l++; this.c = 0; }   // the counter keeps to three characters, so stamps always sort in order
    return Clock.fmt(this.l, this.c, this.dev);
  }
  see(stamp) {
    if (!stamp) return;
    const l = parseInt(stamp.slice(0, 9), 36), c = parseInt(stamp.slice(10, 13), 36);
    // ignore stamps from a device whose clock is wildly ahead (over a day)
    if (l > Date.now() + 86400000) return;
    if (l > this.l || (l === this.l && c > this.c)) { this.l = l; this.c = c; }
  }
  // move past a stamp already on a field, whatever its time, so an edit made here always wins over the value it replaces
  pass(stamp) { const l = parseInt(stamp.slice(0, 9), 36), c = parseInt(stamp.slice(10, 13), 36); if (l > this.l || (l === this.l && c > this.c)) { this.l = l; this.c = c; } }
  static fmt(l, c, dev) { return l.toString(36).padStart(9, '0') + '.' + c.toString(36).padStart(3, '0') + '.' + dev; }
  static at(ms, dev) { return Clock.fmt(Math.max(0, ms), 0, dev); }
}

// ---------- Store ----------
// A record: { id, t: type, f: {field: value}, m: {field: stamp} }.
// Deleting sets the field _del, so a delete syncs and merges like any edit.
// Everything lives in memory (reads are instant) and is written to disk in
// the background. Merging is per field, newest stamp wins, so two devices
// editing different fields of one record both keep their edit.
class Store {
  constructor(dev, disk) {
    this.dev = dev; this.disk = disk || null;
    this.clock = new Clock(dev);
    this.recs = new Map(); this.lists = new Map(); this.idx = new Map();
    this.outbox = new Map();          // id -> Set(fields) changed here, not yet uploaded
    this.toDisk = new Set(); this.timer = null; this.rev = 0; this.tr = {}; this.gen = 0;
    this.onChange = null; this.jr = null;   // while set: how each record looked before a big action first changed it
  }
  async load() {
    if (!this.disk) return;
    for (const r of await this.disk.loadAll()) { fixDates(r); this.recs.set(r.id, r); for (const k in r.m) this.clock.see(r.m[k]); }
    const ob = await this.disk.kvGet('outbox');
    if (ob) for (const [id, fs] of ob) this.outbox.set(id, new Set(fs));
  }
  // Deleted means: marked deleted, and nothing was edited after that mark. So an edit
  // made on another device after a delete brings the record back instead of being lost.
  gone(r) { if (!r.f._del) return false; const d = r.m._del; for (const k in r.m) if (r.m[k] > d) return false; return true; }
  get(id) { const r = this.recs.get(id); return r && !this.gone(r) ? r : null; }
  raw(id) { return this.recs.get(id) || null; }
  all(t) {
    let l = this.lists.get(t);
    if (!l) { l = []; for (const r of this.recs.values()) if (r.t === t && !this.gone(r)) l.push(r); this.lists.set(t, l); }
    return l;
  }
  // records of type t grouped by the value of one field (cached until the next change)
  by(t, field) {
    const key = t + '|' + field; let m = this.idx.get(key);
    if (!m) { m = new Map(); for (const r of this.all(t)) { const v = r.f[field]; if (v == null || v === '') continue; let a = m.get(v); if (!a) m.set(v, a = []); a.push(r); } this.idx.set(key, m); }
    return m;
  }
  touch(r, local, fields) {
    this.lists.delete(r.t); for (const k of this.idx.keys()) if (k.startsWith(r.t + '|')) this.idx.delete(k);
    this.rev++; this.tr[r.t] = (this.tr[r.t] || 0) + 1; this.toDisk.add(r.id);
    if (local && !Store.isSample(r.id)) { let s = this.outbox.get(r.id); if (!s) this.outbox.set(r.id, s = new Set()); for (const k of fields) s.add(k); }
    if (!this.timer && this.disk) this.timer = setTimeout(() => { this.timer = null; this.flush().catch((e) => { if (!this.timer) this.timer = setTimeout(() => { this.timer = null; this.flush(); }, 5000); throw e; }); }, 250);
    if (this.onChange) this.onChange(r, local);
  }
  // Big actions (imports, restoring a copy) note how every record looked before they first touched it, so one Undo puts all of it back.
  keep(id, r) { if (this.jr && !this.jr.has(id)) this.jr.set(id, r ? { f: JSON.parse(JSON.stringify(r.f)), gone: this.gone(r) } : null); }
  // a stamp later than every field of the record, so a delete or a restore always counts, even over a stamp from a clock that ran ahead
  after(r) { let top = ''; for (const k in r.m) if (r.m[k] > top) top = r.m[k]; let st = this.clock.now(); if (top && st <= top) { this.clock.pass(top); st = this.clock.now(); } return st; }
  journalStart() { this.jr = new Map(); }
  journalEnd() { const j = this.jr; this.jr = null; return j; }
  undoJournal(j) {
    let n = 0; const was = this.jr; this.jr = null;
    for (const [id, old] of j) {
      const r = this.recs.get(id); if (!r) continue;
      if (!old || old.gone) { if (!this.gone(r)) { this.del(id); n++; } continue; }
      if (this.gone(r)) this.restore(id);
      const patch = {}; for (const k in r.f) if (k !== '_del' && !same(r.f[k], old.f[k])) patch[k] = old.f[k] !== undefined ? old.f[k] : Array.isArray(r.f[k]) ? [] : typeof r.f[k] === 'number' ? 0 : typeof r.f[k] === 'boolean' ? false : '';
      if (Object.keys(patch).length) { Store.prototype.put.call(this, r.t, id, patch); n++; }
    }
    this.jr = was; return n;
  }
  put(t, id, fields) {
    let r = id ? this.recs.get(id) : null;
    if (r && !('_del' in fields) && this.gone(r)) return r;   // deleted while a lookup was still running: its late answer does not bring it back
    if (this.jr && r) this.keep(r.id, r);
    if (!r) { r = { id: id || uid(), t, f: {}, m: {} }; this.recs.set(r.id, r); if (this.jr && !this.jr.has(r.id)) this.jr.set(r.id, null); }
    const changed = [];
    for (const k in fields) {
      let v = fields[k]; if (v === undefined) continue;
      if (typeof v === 'string') v = v.trim();
      v = normField(k, v);
      if (same(r.f[k], v) && r.m[k]) continue;
      let st = this.clock.now(); if (r.m[k] && st <= r.m[k]) { this.clock.pass(r.m[k]); st = this.clock.now(); }
      r.f[k] = v; r.m[k] = st; changed.push(k);
    }
    if (changed.length) this.touch(r, true, changed);
    return r;
  }
  del(id) { const r = this.recs.get(id); if (r && !this.gone(r)) { this.keep(id, r); r.f._del = true; r.m._del = this.after(r); this.touch(r, true, ['_del']); } }
  restore(id) { const r = this.recs.get(id); if (r && this.gone(r)) { this.keep(id, r); r.f._del = false; r.m._del = this.after(r); this.touch(r, true, ['_del']); } }
  // Merge a record (or part of one) that came from another device or an import.
  // queue=true also lines the change up for upload: used by imports, which arrive on one device only.
  merge(inc, queue) {
    let r = this.recs.get(inc.id), changed = false; const got = [];
    if (this.jr) this.keep(inc.id, r);
    if (!r) { r = { id: inc.id, t: inc.t, f: {}, m: {} }; this.recs.set(r.id, r); }
    for (const k in inc.m) {
      const st = inc.m[k]; this.clock.see(st);
      if (!r.m[k] || st > r.m[k]) { r.f[k] = normField(k, inc.f[k]); r.m[k] = st; changed = true; got.push(k); }
    }
    if (changed) this.touch(r, !!queue && !Store.isSample(r.id), got);
    return changed;
  }
  // Sample records are for trying the app out; they stay on the device they were made on.
  static isSample(id) { return String(id).startsWith('demo-'); }
  // line up every real record, whole, for upload (the first sync of a device that already holds data)
  queueAll() { for (const r of this.recs.values()) { if (Store.isSample(r.id)) continue; let s = this.outbox.get(r.id); if (!s) this.outbox.set(r.id, s = new Set()); for (const k in r.m) s.add(k); } return this.saveOutbox(); }
  pending() { return this.outbox.size; }
  // the changed fields of every record waiting to upload
  takeOutbox() {
    const out = [];
    for (const [id, fs] of this.outbox) {
      const r = this.recs.get(id); if (!r || Store.isSample(id)) continue;
      const p = { id, t: r.t, f: {}, m: {} };
      for (const k of fs) { p.f[k] = r.f[k]; p.m[k] = r.m[k]; }
      out.push(p);
    }
    return out;
  }
  // forget what was uploaded, unless it changed again while uploading
  sent(parts) {
    for (const p of parts) {
      const s = this.outbox.get(p.id), r = this.recs.get(p.id); if (!s || !r) continue;
      for (const k in p.m) if (r.m[k] === p.m[k]) s.delete(k);
      if (!s.size) this.outbox.delete(p.id);
    }
    this.saveOutbox();
  }
  saveOutbox() { if (this.disk) return this.disk.kvSet('outbox', [...this.outbox].map(([id, s]) => [id, [...s]])); }
  async flush() {
    if (this.flushing) { await this.flushing; }
    return (this.flushing = this._flush().finally(() => { this.flushing = null; }));
  }
  async _flush() {
    if (!this.disk || !this.toDisk.size) return;
    const ids = [...this.toDisk]; this.toDisk.clear();
    try { await this.disk.saveRecs(ids.map((id) => this.recs.get(id)).filter(Boolean)); await this.saveOutbox(); if (this.disk.wantsPack()) await this.disk.pack(this.snapshot()); }
    catch (e) { for (const id of ids) this.toDisk.add(id); throw e; }
  }
  snapshot() { return [...this.recs.values()]; }
  realSnapshot() { return this.snapshot().filter((r) => !Store.isSample(r.id)); }
  // remove records outright (sample data only: these never synced, so no delete needs to travel)
  purge(test) {
    const ids = []; for (const r of this.recs.values()) if (test(r)) ids.push(r.id);
    for (const id of ids) { this.recs.delete(id); this.outbox.delete(id); this.toDisk.delete(id); }
    this.lists.clear(); this.idx.clear(); this.rev++; this.gen++;
    if (this.disk) { this.disk.delRecs(ids); this.saveOutbox(); }
    return ids.length;
  }
  wipe() { this.recs.clear(); this.lists.clear(); this.idx.clear(); this.outbox.clear(); this.rev++; this.gen++; }
  // A stamp that changes only when one of these kinds of record changes. Indexes built from invoices need not be rebuilt because a note was edited or a price check landed.
  revOf(...types) { let s = this.gen + ':'; for (const t of types) s += (this.tr[t] || 0) + '.'; return s; }
}

// ---------- Disk: IndexedDB, with an in-memory stand-in ----------
class MemDisk {
  constructor() { this.r = new Map(); this.k = new Map(); }
  async loadAll() { return [...this.r.values()].map((x) => JSON.parse(x)); }
  async saveRecs(rs) { for (const r of rs) this.r.set(r.id, JSON.stringify(r)); }
  async kvGet(k) { const v = this.k.get(k); return v === undefined ? null : JSON.parse(v); }
  async kvSet(k, v) { this.k.set(k, JSON.stringify(v)); }
  async delRecs(ids) { for (const id of ids) this.r.delete(id); }
  wantsPack() { return false; }
  async blobPut(id, data) { (this.b = this.b || new Map()).set(id, data); }
  async blobGet(id) { return (this.b && this.b.get(id)) || null; }
  async blobDel(id) { if (this.b) this.b.delete(id); }
  async blobKeys() { return this.b ? [...this.b.keys()] : []; }
}
// Records are kept two ways: a packed copy of everything (a few big blocks, quick to read at
// start-up) plus a small pile of the records changed since. When the pile grows, both are
// rewritten together in one all-or-nothing step.
class IdbDisk {
  constructor(name) { this.name = name; this.db = null; this.loose = 0; }
  open() {
    return new Promise((res, rej) => {
      const q = indexedDB.open(this.name, 3);
      q.onupgradeneeded = () => { const d = q.result; for (const n of ['recs', 'kv', 'pack', 'blobs']) if (!d.objectStoreNames.contains(n)) d.createObjectStore(n, n === 'recs' ? { keyPath: 'id' } : undefined); };
      q.onsuccess = () => { this.db = q.result; res(this); }; q.onerror = () => rej(q.error);
    });
  }
  tx(stores, mode, fn) {
    return new Promise((res, rej) => {
      const t = this.db.transaction(stores, mode); const out = fn(typeof stores === 'string' ? t.objectStore(stores) : t);
      t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
    });
  }
  async loadAll() {
    const packs = await this.tx('pack', 'readonly', (s) => s.getAll()), loose = await this.tx('recs', 'readonly', (s) => s.getAll());
    const m = new Map(); for (const p of packs || []) for (const r of JSON.parse(p)) m.set(r.id, r);
    for (const r of loose) { if (r.gone) m.delete(r.id); else m.set(r.id, r); }
    this.loose = loose.length; return [...m.values()];
  }
  saveRecs(rs) { this.loose += rs.length; return this.tx('recs', 'readwrite', (s) => { for (const r of rs) s.put(r); }); }
  delRecs(ids) { this.loose += ids.length; return this.tx('recs', 'readwrite', (s) => { for (const id of ids) s.put({ id, gone: true }); }); }
  wantsPack() { return this.loose > 2500; }
  pack(all) {
    this.loose = 0;
    return this.tx(['pack', 'recs'], 'readwrite', (t) => { const p = t.objectStore('pack'); p.clear(); t.objectStore('recs').clear(); for (let i = 0, n = 0; i < all.length; i += 4000) p.put(JSON.stringify(all.slice(i, i + 4000)), n++); });
  }
  async kvGet(k) { const v = await this.tx('kv', 'readonly', (s) => s.get(k)); return v === undefined ? null : v; }
  kvSet(k, v) { return this.tx('kv', 'readwrite', (s) => { s.put(v, k); }); }
  // full-size photos live here, one per key, and are only read when one is opened
  blobPut(id, data) { return this.tx('blobs', 'readwrite', (s) => { s.put(data, id); }); }
  async blobGet(id) { const v = await this.tx('blobs', 'readonly', (s) => s.get(id)); return v === undefined ? null : v; }
  blobDel(id) { return this.tx('blobs', 'readwrite', (s) => { s.delete(id); }); }
  blobKeys() { return this.tx('blobs', 'readonly', (s) => s.getAllKeys()); }
}

// ---------- Sync ----------
// Each device only ever ADDS small change files under its own folder, so two
// devices can never overwrite each other's upload. Reading every other
// device's files and merging per field always ends in the same result on
// every device, whatever order the files arrive in. Nothing "needs a
// decision" and a half-finished sync is safe to simply run again.
const SYNC_CHUNK = 1500, SYNC_BYTES = 700000, SYNC_COMPACT_AT = 600;   // small files cost the other device nothing once read; a full copy costs it the whole set again, so that is done rarely
function syncChunks(recs) { const out = []; let cur = [], size = 0; for (const r of recs) { const n = JSON.stringify(r).length; if (cur.length && (cur.length >= SYNC_CHUNK || size + n > SYNC_BYTES)) { out.push(cur); cur = []; size = 0; } cur.push(r); size += n; } if (cur.length) out.push(cur); return out; }
class Sync {
  constructor(store, transport, kv) {
    this.store = store; this.t = transport; this.kv = kv;
    this.seen = new Set(); this.seq = 0; this.lastOk = 0; this.busy = null; this.error = ''; this.seeded = false; this.blobOut = [];
  }
  async init() {
    const s = (await this.kv.kvGet('sync')) || {};
    this.seen = new Set(s.seen || []); this.seq = s.seq || 0; this.lastOk = s.lastOk || 0; this.seeded = !!s.seeded; this.blobOut = s.blobOut || []; this.fullN = s.fullN || 0;
  }
  async save() { if (this.store.toDisk.size) await this.store.flush(); return this.kv.kvSet('sync', { seen: [...this.seen], seq: this.seq, lastOk: this.lastOk, seeded: this.seeded, blobOut: this.blobOut, fullN: this.fullN || 0 }); }
  run(onProgress) {
    if (!this.busy) this.busy = this._run(onProgress || (() => {})).finally(() => { this.busy = null; });
    return this.busy;
  }
  async _run(prog) {
    if (this.hold && Date.now() < this.hold) return { ok: false, error: this.error || slowDown(this.hold) };   // GitHub asked for a wait: nothing is sent until it is over
    try {
      const mine = 'changes/' + this.store.dev + '/';
      const files = (await this.t.list()).filter((f) => /^changes\/[^/]+\/\d+\.json$/.test(f.path)).sort((a, b) => a.path < b.path ? -1 : 1);
      // 1. pull
      const todo = files.filter((f) => !f.path.startsWith(mine) && !this.seen.has(f.path));
      let got = 0, n = 0;
      const line = todo.slice(); let since = 0, saving = null;
      const fetchNext = async () => {
        while (line.length) {
          const f = line.shift(); let data = null;
          // the other device may have folded this file into its full copy since the list was read: it is gone, and the full copy carries what it held
          try { data = await this.t.get(f.path); } catch (e) { if (!e || e.status !== 404) throw e; prog('Downloading ' + (++n) + ' of ' + todo.length); continue; }
          for (const r of (data && data.recs) || []) if (this.store.merge(r)) got++;
          this.seen.add(f.path); prog('Downloading ' + (++n) + ' of ' + todo.length);
          if (++since >= 12 && !saving) { since = 0; saving = (async () => { await this.store.flush(); await this.save(); })(); try { await saving; } finally { saving = null; } }
        }
      };
      await Promise.all(Array.from({ length: Math.min(4, todo.length) }, fetchNext));
      const live = new Set(files.map((f) => f.path));
      for (const p of [...this.seen]) if (!live.has(p)) this.seen.delete(p);
      // 2. push (own seq continues past anything already on the server)
      const own = files.filter((f) => f.path.startsWith(mine));
      for (const f of own) this.seq = Math.max(this.seq, parseInt(f.path.slice(mine.length), 10) || 0);
      // The first sync from this device sends everything it already holds, not only what changes from now on.
      if (!this.seeded) { await this.store.queueAll(); for (const id of await this.kv.blobKeys()) if (!this.blobOut.includes(id)) this.blobOut.push(id); }
      const parts = this.store.takeOutbox(), chunks = syncChunks(parts);
      let sent = 0;
      for (let i = 0; i < chunks.length;) {
        const group = (this.t.putMany && chunks.length - i > 2 ? chunks.slice(i, i + 10) : [chunks[i]]).map((chunk) => ({ chunk, path: mine + String(++this.seq).padStart(6, '0') + '.json', data: { v: 1, dev: this.store.dev, recs: chunk } }));
        prog('Uploading ' + Math.min(sent + group.reduce((s, g) => s + g.chunk.length, 0), parts.length) + ' of ' + parts.length);
        let together = false;
        if (group.length > 1) { try { await this.t.putMany(group); together = true; } catch (e) { if (e && (e.status === 401 || e.status === 403 || e.status === 429)) throw e; } }   // any other trouble: fall back to one file at a time
        if (!together) for (const g of group) await this.t.put(g.path, g.data);
        for (const g of group) { this.store.sent(g.chunk); sent += g.chunk.length; } await this.save(); i += group.length;
      }
      this.seeded = true;
      // The records are across at this point, so this counts as synced: photos that follow are extra and never hold that up.
      this.lastOk = Date.now(); this.error = ''; await this.save();
      // Pictures the app found on the web by itself are not uploaded (either device can fetch them again), nor are pictures of something since deleted.
      { const keep = this.blobOut.filter((id) => { const r = this.store.raw(id); return !(r && (this.store.gone(r) || (r.f.auto && r.f.src))); }); if (keep.length !== this.blobOut.length) { this.blobOut = keep; await this.save(); } }
      // full-size photos: several to a save; if one group fails the rest wait for the next sync and nothing else is held back
      this.photoErr = '';
      while (this.blobOut.length) { const ids = this.blobOut.slice(0, this.t.putMany ? 10 : 1), group = []; prog('Uploading photos, ' + this.blobOut.length + ' to go'); for (const id of ids) { const data = await this.kv.blobGet(id); if (data) group.push({ path: 'photos/' + id + '.json', data: { data } }); }
        try { let together = false; if (group.length > 1) { try { await this.t.putMany(group); together = true; } catch (e) { if (e && (e.status === 401 || e.status === 403 || e.status === 429)) throw e; } } if (!together) for (const g of group) await this.t.put(g.path, g.data); }
        catch (e) { if (e && (e.status === 401 || e.status === 403 || e.status === 429)) throw e; this.photoErr = plainSyncError(e); break; }
        this.blobOut.splice(0, ids.length); await this.save(); }
      // 3. tidy: fold many small files into one full copy
      // counted from the size of the last full copy: a big set of records takes many files by itself, and that alone must not set this off every time
      // A full copy is the whole set of records again, for this device to send and the other to fetch: it waits for Wi-Fi unless the pile of small files has grown very large.
      const extra = own.length + chunks.length - (this.fullN || 0), metered = !!(this.metered && this.metered());
      if (extra > SYNC_COMPACT_AT * (metered ? 3 : 1)) {
        const full = syncChunks(this.store.realSnapshot());
        // several files to a save, and it says how far along it is: this is the long part of a sync on a large set of records
        for (let i = 0; i < full.length;) { const group = full.slice(i, i + (this.t.putMany ? 8 : 1)).map((chunk) => ({ path: mine + String(++this.seq).padStart(6, '0') + '.json', data: { v: 1, dev: this.store.dev, full: true, recs: chunk } }));
          prog('Saving a full copy, ' + Math.min(i + group.length, full.length) + ' of ' + full.length); let together = false;
          if (group.length > 1) { try { await this.t.putMany(group); together = true; } catch (e) { if (e && (e.status === 401 || e.status === 403 || e.status === 429)) throw e; } } if (!together) for (const g of group) await this.t.put(g.path, g.data); i += group.length; }
        prog('Clearing ' + own.length + ' old files');
        let cleared = false; if (this.t.delMany) { try { await this.t.delMany(own); cleared = true; } catch (e) { if (e && (e.status === 401 || e.status === 403 || e.status === 429)) throw e; } } if (!cleared) for (const f of own) await this.t.del(f);
        this.fullN = full.length;
      }
      prog('Finishing'); await this.store.flush();
      this.lastOk = Date.now(); this.error = ''; await this.save();
      return { ok: true, got, sent };
    } catch (e) {
      if (e && e.status === 429) this.hold = Math.min(e.until || 0, Date.now() + 65 * 60000) || Date.now() + 10 * 60000;
      this.error = e && e.status === 429 ? slowDown(this.hold) : plainSyncError(e); await this.save().catch(() => {});
      return { ok: false, error: this.error };
    }
  }
}
// a photo taken on the other device: fetched the first time it is opened here, then kept
Sync.prototype.queueBlob = function (id) { if (!this.blobOut.includes(id)) { this.blobOut.push(id); return this.save(); } };
Sync.prototype.fetchBlob = async function (id) { try { const j = await this.t.get('photos/' + id + '.json'); return (j && j.data) || null; } catch (e) { return null; } };
const slowDown = (until) => 'GitHub has asked your devices to slow down: too many saves in the last hour. Nothing is lost. Syncing starts again by itself at ' + new Date(until).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '.';
function plainSyncError(e) {
  const s = (e && e.status) || 0, m = String((e && e.message) || e);
  if (s === 401) return 'The sync key was not accepted. Check it in Settings.';
  if (s === 429) return slowDown((e && e.until) || Date.now() + 10 * 60000);
  if (s === 403) return 'The sync key is not allowed to write to that storage. It needs read and write access to Contents.' + (e && e.said ? ' GitHub said: ' + e.said : '');
  if (s === 404) return 'Sync storage not found. Check the name in Settings and that the key can see it.';
  if (s === 409 || s === 422) return 'Your other device was saving at the same moment. This one will try again by itself in a little while; nothing is lost.';
  if (/Failed to fetch|NetworkError|network|ENOTFOUND|timeout/i.test(m)) return 'No connection. Your changes are saved here and will upload when you are back online.';
  return m;
}

// In-memory transport: used by tests and by "two devices" simulations.
class MemTransport {
  constructor(shared) { this.files = shared || new Map(); this.fail = null; }
  async list() { if (this.fail) throw this.fail(); return [...this.files.keys()].map((path) => ({ path })); }
  async get(path) { if (this.fail) throw this.fail(); return JSON.parse(this.files.get(path)); }
  async put(path, data) { if (this.fail) throw this.fail(); this.files.set(path, JSON.stringify(data)); }
  async putMany(files) { if (this.fail) throw this.fail(); if (this.noMany) throw new Error('not here'); this.many = (this.many || 0) + 1; for (const f of files) this.files.set(f.path, JSON.stringify(f.data)); }
  async del(f) { this.files.delete(f.path); }
}

// A private GitHub repository as the meeting point between phone and PC.
class GitHubTransport {
  constructor(repo, token, fetchFn) { this.repo = repo.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/$/, ''); this.token = token.trim(); this.fetch = fetchFn || ((u, o) => fetch(u, o)); this.branch = null; }
  async api(path, opts, raw) {
    // a request that gets no answer is given up on after a while, so one stalled connection cannot leave a sync hanging for good
    let timer = 0; const res = await Promise.race([new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('timeout: no answer from GitHub')), 120000); }), this.fetch('https://api.github.com/repos/' + this.repo + path, Object.assign({ cache: 'no-store' }, opts, {
      headers: Object.assign({ Authorization: 'Bearer ' + this.token, Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }, opts && opts.body ? { 'Content-Type': 'application/json' } : {})
    }))]).finally(() => clearTimeout(timer));
    if (!res.ok) { let msg = 'GitHub ' + res.status, said = ''; try { said = String((await res.json()).message || ''); msg += ': ' + said; } catch (_) {} const e = new Error(msg); e.status = res.status; e.said = said;
      // GitHub answers 403 or 429 when one account has made too many requests: that is a wait, not a wrong key
      const h = (k) => { try { return res.headers && res.headers.get ? res.headers.get(k) : ''; } catch (_) { return ''; } };
      if ((res.status === 403 || res.status === 429) && (/rate limit|abuse|too many|try again later/i.test(said) || h('x-ratelimit-remaining') === '0' || h('retry-after'))) { e.status = 429; const ra = parseInt(h('retry-after'), 10), reset = parseInt(h('x-ratelimit-reset'), 10) * 1000; e.until = ra > 0 ? Date.now() + ra * 1000 : reset > Date.now() ? reset : Date.now() + 10 * 60000; }
      throw e; }
    return res;
  }
  async list() {
    if (!this.branch) this.branch = (await (await this.api('')).json()).default_branch || 'main';
    try {
      const j = await (await this.api('/git/trees/' + encodeURIComponent(this.branch) + '?recursive=1')).json();
      return (j.tree || []).filter((e) => e.type === 'blob').map((e) => ({ path: e.path, sha: e.sha }));
    } catch (e) { if (e.status === 409 || e.status === 404) return []; throw e; }   // brand-new empty repo
  }
  async get(path) { return (await this.api('/contents/' + path, {}, true)).json(); }
  b64(data) { const bytes = new TextEncoder().encode(JSON.stringify(data)); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin); }
  // Many files in one commit: the file contents go up four at a time, then one commit adds them all.
  // This is what makes a first sync of a large data set quick. If anything here fails, the caller sends the files one by one.
  async putMany(files) {
    if (!this.branch) this.branch = (await (await this.api('')).json()).default_branch || 'main';
    const post = async (path, body, method) => (await this.api(path, { method: method || 'POST', body: JSON.stringify(body) })).json();
    const shas = new Array(files.length); let next = 0;
    const blob = async () => { while (next < files.length) { const i = next++; shas[i] = (await post('/git/blobs', { content: this.b64(files[i].data), encoding: 'base64' })).sha; } };
    await Promise.all([blob(), blob(), blob(), blob()]);
    await this.commit(files.map((f, i) => ({ path: f.path, mode: '100644', type: 'blob', sha: shas[i] })), 'sync ' + files.length + ' files');
  }
  // One commit that adds or removes files. If the other device moved the branch in between, it is built again on the new tip, waiting a little longer each time.
  async commit(entries, message) {
    const post = async (path, body, method) => (await this.api(path, { method: method || 'POST', body: JSON.stringify(body) })).json();
    for (let tries = 0; ; tries++) {
      const parent = (await (await this.api('/git/ref/heads/' + this.branch)).json()).object.sha, base = (await (await this.api('/git/commits/' + parent)).json()).tree.sha;
      const tree = (await post('/git/trees', { base_tree: base, tree: entries })).sha;
      const commit = (await post('/git/commits', { message, tree, parents: [parent] })).sha;
      try { await post('/git/refs/heads/' + this.branch, { sha: commit }, 'PATCH'); return; }
      catch (e) { if ((e.status === 422 || e.status === 409) && tries < 7) { if (tries) await new Promise((r) => setTimeout(r, Math.min(4000, 300 * tries) + Math.random() * 300)); continue; } throw e; }
    }
  }
  // Files that are no longer needed go in one commit, not one commit each.
  async delMany(files) { if (!files.length) return; if (!this.branch) this.branch = (await (await this.api('')).json()).default_branch || 'main'; for (let i = 0; i < files.length; i += 200) await this.commit(files.slice(i, i + 200).map((f) => ({ path: f.path, mode: '100644', type: 'blob', sha: null })), 'tidy ' + Math.min(200, files.length - i) + ' files'); }
  // A single file goes the same way as many (a blob, then a commit that is rebuilt if the branch moved), because the simple one-call way fails whenever the other device saves at the same moment. The simple way is kept for a brand-new empty storage, where there is no branch yet to build on.
  async put(path, data) {
    try { await this.putMany([{ path, data }]); return; } catch (e) { if (e && (e.status === 401 || e.status === 403 || e.status === 429)) throw e; }
    const body = JSON.stringify({ message: 'sync ' + path, content: this.b64(data) });
    for (let tries = 0; ; tries++) {
      try { await this.api('/contents/' + path, { method: 'PUT', body }); return; }
      catch (e) {
        if (e.status === 422) return;                      // this exact file is already there (a retry after a dropped reply)
        if (e.status === 409 && tries < 7) { await new Promise((r) => setTimeout(r, 500 * (tries + 1) + Math.random() * 400)); continue; }   // the other device committed at the same moment
        throw e;
      }
    }
  }
  async del(f) { try { await this.api('/contents/' + f.path, { method: 'DELETE', body: JSON.stringify({ message: 'tidy ' + f.path, sha: f.sha }) }); } catch (e) { if (e.status !== 404 && e.status !== 409) throw e; } }
}
