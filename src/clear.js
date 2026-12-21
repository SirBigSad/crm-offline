// ===== clear.js — clearer screens: the same header and actions on every record, sections that fold, reasons beside flags,
// empty screens that say what to do, one place for progress, and a sync status that explains itself =====

// ---------- why a customer's health is what it is ----------
function healthWhy(e) {
  if (!e || e.health == null) return ''; const days = e.last ? daysBetween(e.last.slice(0, 10), today()) : null, bits = [];
  // one line, said once: when they last ordered and how often they usually do (what they spent is right below it, in big figures)
  if (days != null) bits.push((days === 0 ? 'ordered today' : 'last order ' + days + (days === 1 ? ' day' : ' days') + ' ago') + (e.cycle ? ', usually every ' + Math.round(e.cycle) + ' days' : ''));
  if (days != null && e.cycle && days > e.cycle * 1.5) bits.push('overdue by ' + Math.round(days - e.cycle) + ' days');
  return bits.join('; ');
}

// ---------- trucks get the same header and actions as every other record ----------
DETAIL.truck = (t) => {
  const f = t.f, c = f.company && DB.get(f.company);
  return recHead('truck', 'Truck', titleOf(t), (f.unit ? pill('Unit ' + f.unit) : '') + (c ? '<button class="btn sm quiet" style="padding:0" data-a="open" data-t="company" data-id="' + c.id + '">' + esc(c.f.name) + '</button>' : ''), '<button class="icon-btn" data-a="edit" data-t="truck" data-id="' + t.id + '" aria-label="Edit">' + ic('edit') + '</button>') +
    '<div class="row-btns actions">' + (c ? '<button class="btn ink" data-a="new" data-k="quote" data-co="' + c.id + '">' + ic('quote') + 'Quote</button><button class="btn" data-a="new" data-k="log" data-co="' + c.id + '">' + ic('log') + 'Log</button>' : '') + (f.vin ? '<button class="btn" data-a="ecat-vin" data-id="' + t.id + '" title="Copies the VIN and opens ECAT in your browser">' + ic('next') + 'ECAT</button><button class="btn" data-a="copy" data-text="' + esc(vin8(f.vin)) + '">' + ic('copy') + 'Copy VIN</button>' + (f.esn ? '<button class="btn" data-a="copy" data-text="' + esc(f.esn) + '">' + ic('copy') + 'Copy ESN</button>' : '<button class="btn" data-a="esn-add" data-id="' + t.id + '">' + ic('plus') + 'Engine serial</button>') + (canFetch() ? '<button class="btn" data-a="vin-read" data-id="' + t.id + '" title="Reads the year, make, model and engine from the VIN with the public NHTSA decoder">' + ic('search') + (f.vinInfo ? 'Read VIN again' : 'Read VIN') + '</button>' : '') : '') + '</div>' +
    (f.vin && !Store.isSample(t.id) && vinOk(f.vin) === false ? '<div class="banner bad">This VIN does not add up: its check character is wrong, so one of the 17 characters is probably mistyped.</div>' : '') +
    kv([['VIN', vin8(f.vin)], ['Year', f.year], ['Make', f.make], ['Model', f.model], ['Engine', f.engine || f.esn ? engineLine(t) : '', true]].concat(f.vinInfo ? [['Body', f.vinInfo.body], ['Weight class', f.vinInfo.gvwr], ['Drive', f.vinInfo.drive], ['Brakes', f.vinInfo.brakes], ['Fuel', f.vinInfo.fuel], ['Built in', f.vinInfo.built]] : []).concat(Object.entries(f.x || {}))) +
    (f.vinInfo ? '<div class="muted small">Read from the VIN ' + ago(num(f.vinAt)) + '. Only blank fields were filled in.</div>' : vinFull(f.vin) ? (vinAuto(t.id) ? '<div class="muted small">Reading the year, make and model from the VIN…</div>' : canFetch() && !Store.isSample(t.id) && vinOk(f.vin) !== false ? '<div class="bar"><span class="muted small grow">The year, make, model and the rest have not been read from this VIN yet.</span><button class="btn sm" data-a="vin-read" data-id="' + t.id + '">Read the VIN</button></div>' : '') : f.vin ? '<div class="muted small">Only the last ' + normPn(f.vin).length + ' of the VIN are on this truck, so the year, make, model and the rest cannot be read from it. Get from ECAT puts the full VIN on it (ECAT\'s Chassis Print names it), or type the full VIN with Edit.</div>' : '') + recallsHtml(t);
};
// a truck with its full VIN that has never been read: read once, the first time it is opened, and fill in the blank fields
const vinFull = (v) => normPn(v).length === 17;
const VIN_TRIED = new Set();
function vinAuto(id) {
  const t = DB.get(id); if (!t || !vinFull(t.f.vin) || t.f.vinAt || VIN_TRIED.has(id) || (typeof Store !== 'undefined' && Store.isSample(id)) || !canFetch() || vinOk(t.f.vin) === false) return false;
  VIN_TRIED.add(id);
  setTimeout(async () => { let d = null; try { d = await fillTruck(id); } catch (_) {} render(); if (d) toast('Read from the VIN: ' + [d.year, d.make, d.model].filter(Boolean).join(' ')); }, 0);
  return true;
}
// recalls on record for this truck's model year, newest first, each with what the fix is and a link to the notice
function recallsHtml(t) { const rc = t.f.recalls; if (!rc) return ''; if (!rc.n) return '<section class="col" style="gap:6px"><h2>Recalls</h2><div class="muted">NHTSA has no recalls on record for a ' + esc(rc.for || '') + '. Checked ' + ago(num(rc.at)) + '.</div></section>';
  return '<section class="col" style="gap:8px"><h2>Recalls <span class="count">' + rc.n + '</span></h2><div class="muted small">Every recall NHTSA has on record for a ' + esc(rc.for || '') + ', checked ' + ago(num(rc.at)) + '. This is the model year, not this one VIN: whether this truck had the work done is for the dealer system to say.</div><div class="list">' + rc.list.map((x) => '<div class="row"><span class="grow"><div class="t">' + esc(x.part || 'Recall') + '</div><div class="s" style="white-space:normal">' + esc(x.text) + (x.fix ? ' <b>Fix:</b> ' + esc(x.fix) : '') + '</div></span><a class="btn sm" target="_blank" rel="noopener" href="https://www.nhtsa.gov/recalls?nhtsaId=' + encodeURIComponent(x.id) + '">' + esc(x.id) + '</a></div>').join('') + '</div>' + (rc.n > rc.list.length ? '<div class="muted small">The ' + rc.list.length + ' newest are shown.</div>' : '') + '</section>'; }
ACT['vin-read'] = async (el) => { if (!canFetch()) return; el.disabled = true; el.textContent = 'Reading'; let d = null; try { d = await fillTruck(el.dataset.id); } catch (_) {} render(); toast(d ? 'VIN read: ' + [d.year, d.make, d.model].filter(Boolean).join(' ') : 'The decoder had nothing for this VIN, or could not be reached'); };
ACT['q-dup'] = (el) => { const q = DB.get(el.dataset.id); if (q) quoteSheet(null, { company: q.f.company, lines: (q.f.lines || []).map((l) => Object.assign({}, l)) }); };
ACT['inv-requote'] = (el) => { const i = DB.get(el.dataset.id), lines = (DB.by('line', 'invoice').get(i.id) || []).filter((l) => !l.f.core).map((l) => ({ pn: l.f.pn, desc: l.f.desc, qty: l.f.qty, price: l.f.price })); quoteSheet(null, { company: i.f.company, lines }); };

// ---------- sections on a record fold away, and remember it ----------
let FOLD = {};
function foldSections() {
  const d = $('detail'); if (!d || !S.sel) return;
  d.querySelectorAll('.col > section').forEach((sec) => {
    const h = sec.querySelector(':scope > h2, :scope > .bar > h2'); if (!h || sec.dataset.fold) return; const name = h.childNodes[0] ? String(h.childNodes[0].textContent || '').trim() : ''; if (!name) return;
    const key = S.sel.t + '|' + name, rows = sec.querySelectorAll('.row').length; sec.dataset.fold = key; sec.classList.add('fold'); if (FOLD[key]) sec.classList.add('closed');
    if (rows && !h.querySelector('.muted')) h.insertAdjacentHTML('beforeend', ' <span class="muted">' + rows + '</span>');
    h.insertAdjacentHTML('afterbegin', '<span class="chev" aria-hidden="true">' + ic('next') + '</span>'); h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', FOLD[key] ? 'false' : 'true'); h.dataset.a = 'fold';
  });
}
ACT.fold = (el) => { const sec = el.closest('section.fold'); if (!sec) return; const shut = !sec.classList.contains('closed'); sec.classList.toggle('closed', shut); el.setAttribute('aria-expanded', shut ? 'false' : 'true'); FOLD[sec.dataset.fold] = shut ? 1 : 0; if (DISK) DISK.kvSet('fold', FOLD); };

// ---------- one place for progress on long jobs ----------
const JOBS = new Map();
function job(id, text, stop) { if (text) JOBS.set(id, { text, stop: stop || '' }); else JOBS.delete(id); paintJobs(); }
// Work that goes on by itself in the background (syncing, a long run of lookups) does not take the strip: the sync dot and the lookups page show those. The strip is for something you just asked for and are waiting on.
const JOB_QUIET = new Set(['sync', 'lookup']);
function jobsHtml() { const all = [...JOBS.entries()].filter(([id]) => !JOB_QUIET.has(id)).map(([, v]) => v); if (!all.length) return ''; const j = all.find((x) => x.stop) || all[all.length - 1], more = all.length - 1;   // one thin line: the job you can stop, and how many others are running
  return '<div class="job"><span class="spin" aria-hidden="true"></span><span class="grow">' + esc(j.text) + (more ? '<span class="muted"> and ' + more + ' more</span>' : '') + '</span>' + (j.stop ? '<button class="btn sm" data-a="' + j.stop + '">Stop</button>' : '') + '</div>'; }
function paintJobs() { const el = $('jobs'); if (el) { const h = jobsHtml(); if (el.innerHTML !== h) el.innerHTML = h; el.hidden = !h; } }

// ---------- the sync status explains itself ----------
function syncLive() {
  const n = DB.pending(), photos = SY ? SY.blobOut.length : 0, line = (k, v) => '<div class="bar"><span class="muted grow">' + k + '</span><b style="text-align:right">' + v + '</b></div>';
  const state = !SY ? 'Sync is off. Everything is saved on this device only.' : SY.busy ? (syncNote || 'Syncing now') + '.' : SY.error ? 'The last sync did not finish.' : n + photos ? 'Changes are waiting to go out.' : 'Everything is up to date.';
  return '<div style="font-size:18px;font-weight:600">' + esc(state) + '</div>' + (SY && SY.error && !SY.busy ? '<div class="banner"><span class="grow">' + esc(SY.error) + '</span></div><div class="muted small">Your changes are safe on this device and will go out on the next sync that works. Check the connection first; if the message mentions the key or the repository, open Settings and save them again.</div>' : '') +
    (SY ? line('Last synced', esc(SY.lastOk ? ago(SY.lastOk) : 'not yet')) + line('Changes waiting to send', String(n)) + (photos ? line('Photos waiting to send', String(photos)) : '') + (photos && SY.photoErr && !SY.busy ? '<div class="muted small">The photos stopped part way (' + esc(SY.photoErr) + ') and carry on with the next sync. Your records are not held up by them.</div>' : '') + line('This device', esc(DB.dev)) : '');
}
// the figures on the sheet keep themselves current while it is open
function syncLivePaint() { const el = typeof document !== 'undefined' && document.getElementById('sync-live'); if (el) el.innerHTML = syncLive(); }
if (typeof document !== 'undefined') setInterval(syncLivePaint, 2000);
function syncSheet() {
  sheet('Sync', '<div id="sync-live">' + syncLive() + '</div>' +
    '<div class="row-btns">' + (SY ? '<button class="btn ink" data-a="sync-now">Sync now</button>' : '') + '<button class="btn" data-a="sync-settings">' + (SY ? 'Sync settings' : 'Turn on sync') + '</button></div>' +
    '<div class="muted small">Phone and PC each save their changes to your private repository and pick up the other\'s from there. Edits merge field by field, so the same record can be changed on both. Now and then a device replaces its many small saves with one full copy of everything; that is the long one, and on the phone it waits for Wi-Fi.</div>');
}
Object.assign(ACT, { sync: () => syncSheet(), 'sync-now': () => { closeSheet(); syncNow(true); }, 'sync-settings': () => { closeSheet(); go('settings'); } });

async function loadClear() { try { FOLD = (await DISK.kvGet('fold')) || {}; } catch (_) {} }

ACT['esn-add'] = (el) => sheet('Engine serial number', '<div class="muted">The VIN does not carry the engine serial, so it is typed once. It is on the engine dataplate.</div>' + field({ k: 'esn', label: 'Engine serial number (ESN)' }, ''), { onSave: (v) => { const x = String(v.esn || '').trim().toUpperCase(); if (!x) return 'Type the serial number'; DB.put('truck', el.dataset.id, { esn: x }); closeSheet(); render(); toast('Engine serial saved'); } });
