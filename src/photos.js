// ===== photos.js — the camera: scanning labels and VIN plates, and photos on parts and customers =====

// ---------- what a scan means ----------
// A scan gives barcodes and/or printed text. This turns them into records: a part by its number,
// a truck by its VIN (whole, or the last 6 to 8), an invoice by its number.
const VIN_RE = /[A-HJ-NPR-Z0-9]{17}/g;
function scanMatches(codes, text) {
  const out = [], seen = new Set(), ix = partIndex(), add = (r, how) => { if (r && !seen.has(r.id)) { seen.add(r.id); out.push({ r, how }); } };
  const raw = (codes || []).map(String), words = String(text || '').toUpperCase().split(/[\s,;:|]+/).filter(Boolean);
  for (const c of raw) add(ix.byPn.get(normPn(c)), 'barcode');
  for (const w of words) if (normPn(w).length >= 4 && /\d/.test(w)) add(ix.byPn.get(normPn(w)), 'label');
  for (let i = 0; i + 1 < words.length; i++) { const k = normPn(words[i] + words[i + 1]); if (k.length >= 6 && /\d/.test(k)) add(ix.byPn.get(k), 'label'); }   // a number the label split in two
  const flat = raw.concat(words).join(' ').toUpperCase(), vins = new Set((flat.match(VIN_RE) || []).concat((flat.replace(/[^A-Z0-9]/g, '').match(VIN_RE) || [])));
  const trucks = DB.all('truck');
  for (const v of vins) for (const t of trucks) if (normPn(t.f.vin) === v) add(t, 'VIN');
  for (const w of raw.concat(words)) { const k = normPn(w); if (k.length >= 6 && k.length <= 8) for (const t of trucks) if (normPn(t.f.vin).length === 17 && normPn(t.f.vin).endsWith(k)) add(t, 'end of VIN'); }
  for (const w of raw.concat(words)) { const inv = linkIndex().inv.get(String(w).toUpperCase().trim()); if (inv) add(DB.get(inv), 'invoice number'); }
  const unknown = raw.filter((c) => !ix.byPn.has(normPn(c)) && normPn(c).length >= 3).concat([...vins].filter((v) => !trucks.some((t) => normPn(t.f.vin) === v)));
  return { hits: out, unknown: [...new Set(unknown)].slice(0, 3) };
}

// ---------- photos ----------
// A photo is a small record (who it belongs to, a thumbnail) that syncs like everything else, plus
// the full-size picture kept on the side: saved on this device, uploaded once, and fetched on the
// other device only when someone opens it.
const photosOf = (ownerId) => (DB.by('photo', 'owner').get(ownerId) || []).slice().sort((a, b) => num(a.f.at) - num(b.f.at));
function shrink(source, max, quality) { const w = source.videoWidth || source.naturalWidth || source.width, h = source.videoHeight || source.naturalHeight || source.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(source, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', quality); }
// opts.local: a picture the app found on the web by itself. Its small version travels with the record like any other; the full one stays here and is not uploaded, since either device can fetch it again from where it came from.
async function addPhoto(ownerType, ownerId, source, opts) {
  // on mobile data the full picture is kept a little smaller, so it uploads quickly and costs less; on Wi-Fi it is kept at full size
  const cell = typeof navigator !== 'undefined' && navigator.connection && (navigator.connection.type === 'cellular' || navigator.connection.saveData);
  const full = shrink(source, cell ? 1000 : 1400, cell ? 0.62 : 0.72), thumb = shrink(source, 220, 0.6);
  const r = DB.put('photo', null, { owner: ownerId, ownerType, thumb, at: Date.now() });
  await DISK.blobPut(r.id, full); if (opts && opts.local) return r; const q = (await DISK.kvGet('blobWait')) || []; q.push(r.id); await DISK.kvSet('blobWait', q); await flushBlobWait();
  return r;
}
// photos taken while sync was off wait here until it is on
async function flushBlobWait() { if (!SY) return; const q = (await DISK.kvGet('blobWait')) || []; if (!q.length) return; for (const id of q) await SY.queueBlob(id); await DISK.kvSet('blobWait', []); }
async function photoData(id) { let d = await DISK.blobGet(id); if (!d && SY) { d = await SY.fetchBlob(id); if (d) await DISK.blobPut(id, d); }
  // a picture found on the web is fetched again from there when this device does not hold the full one
  if (!d) { const r = DB.get(id), src = r && r.f.auto && r.f.src; if (src && HOST && HOST.webBytes) { try { const w = await HOST.webBytes(src); if (w && w.status === 200 && w.text && w.text.length > 1000) { d = 'data:image/jpeg;base64,' + w.text; await DISK.blobPut(id, d); } } catch (_) {} } }
  return d; }
const loadImage = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('That file is not a picture this app can read')); im.src = src; });
function photoStrip(ownerType, ownerId) {
  const ps = photosOf(ownerId);
  return '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">Photos</h2><button class="btn sm" data-a="photo-take" data-t="' + ownerType + '" data-id="' + ownerId + '">' + ic('cam') + 'Take</button><button class="btn sm" data-a="pick" data-kind="photo" data-t="' + ownerType + '" data-id="' + ownerId + '">' + ic('image') + 'Choose</button></div>' +
    (ps.length ? '<div class="thumbs">' + ps.map((p) => '<button data-a="photo-open" data-id="' + p.id + '" aria-label="Open photo"><img loading="lazy" decoding="async" src="' + esc(p.f.thumb) + '" alt="">' + (p.f.note ? '<small>' + esc(p.f.note) + '</small>' : '') + '</button>').join('') + '</div>' : '<div class="muted small">No photos yet.</div>') + '</section>';
}
const thumbOf = (ownerId) => { const p = (DB.by('photo', 'owner').get(ownerId) || [])[0]; return p ? '<img loading="lazy" decoding="async" class="thumb" src="' + esc(p.f.thumb) + '" alt="">' : ''; };
ACT['photo-open'] = async (el) => {
  const p = DB.get(el.dataset.id); if (!p) return;
  sheet('Photo', '<div class="zoom"><img loading="lazy" decoding="async" id="photo-big" data-a="photo-zoom" src="' + esc(p.f.thumb) + '" alt=""></div><div class="muted small" id="photo-note">' + esc(niceDate(dstr(new Date(num(p.f.at) || Date.now()))) + (p.f.auto ? '. Found on ' + (p.f.from || 'a shop page') + ' by a lookup' : '') + '. Tap the picture to zoom.') + '</div>' + field({ k: 'note', label: 'Note', type: 'textarea', ph: 'What it shows, or what to remember' }, p.f.note || '') + (p.f.auto ? '<div><button class="btn sm" data-a="photo-wrong" data-id="' + p.id + '" data-owner="' + esc(p.f.owner || p.f.ownerId || '') + '">Wrong picture</button></div>' : ''), { big: true, onSave: (v) => { if (v.note.trim() !== (p.f.note || '')) { DB.put('photo', p.id, { note: v.note.trim() }); toast('Note saved'); } closeSheet(); render(); }, onDelete: () => { DB.del(p.id); DISK.blobDel(p.id); closeSheet(); render(); toast('Photo deleted'); } });
  const d = await photoData(p.id), img = $('photo-big'); if (!img) return;
  if (d) img.src = d; else $('photo-note').textContent = 'The full-size photo is on the other device and has not synced here yet.';
};
ACT['photo-take'] = (el) => openCamera('photo', { t: el.dataset.t, id: el.dataset.id });

// ---------- the camera ----------
let CAM = null;
const SCANLIB = '__SCANLIB__';
let _zx = null;
function zxing() { if (!_zx) _zx = new Promise((res, rej) => { const s = document.createElement('script'); s.src = SCANLIB; s.onload = () => res(window.ZXing); s.onerror = () => { _zx = null; rej(new Error('The barcode reader could not be loaded.')); }; document.head.appendChild(s); }); return _zx; }
// read one frame: the phone uses its own reader (barcodes and printed text); elsewhere barcodes only
async function readFrame(canvas, wantText) {
  if (HOST && HOST.scan) return HOST.scan(canvas.toDataURL('image/jpeg', 0.8).split(',')[1], !!wantText);
  if ('BarcodeDetector' in window) { try { const found = await new window.BarcodeDetector().detect(canvas); return { codes: found.map((f) => f.rawValue), text: '', lines: [] }; } catch (_) {} }
  const ZX = await zxing();
  try { const bmp = new ZX.BinaryBitmap(new ZX.HybridBinarizer(new ZX.HTMLCanvasElementLuminanceSource(canvas))), hints = new Map(); hints.set(ZX.DecodeHintType.TRY_HARDER, true); return { codes: [new ZX.MultiFormatReader().decode(bmp, hints).getText()], text: '', lines: [] }; }
  catch (_) { return { codes: [], text: '', lines: [] }; }
}
// Get the reader ready before the first scan, so opening the camera does not wait on it.
let _warm = false;
function warmScanner() { if (_warm || typeof document === 'undefined') return; _warm = true; try { if (HOST && HOST.scan) { const c = document.createElement('canvas'); c.width = c.height = 32; c.getContext('2d').fillRect(0, 0, 32, 32); Promise.resolve(HOST.scan(c.toDataURL('image/jpeg', 0.5).split(',')[1], true)).catch(() => {}); } else zxing().catch(() => {}); } catch (_) {} }
async function openCamera(mode, target) {
  closeCamera(); closeSheet(); warmScanner();
  const el = document.createElement('div'); el.id = 'cam'; document.body.appendChild(el);
  el.innerHTML = '<div class="cam-top"><b>' + (mode === 'scan' ? 'Scan a part label, barcode or VIN' : 'Take a photo') + '</b><button class="icon-btn" data-a="cam-close" aria-label="Close" style="color:#fff">' + ic('x') + '</button></div><video id="cam-v" playsinline autoplay muted></video><div class="cam-bottom" id="cam-out">' + (mode === 'scan' ? '<div class="cam-hint">Hold the label steady in the picture.' + (HOST && HOST.scan ? '' : ' On this device it reads barcodes only.') + '</div>' : '<button class="shutter" data-a="cam-shoot" aria-label="Take the photo"></button>') + '</div>';
  const me = CAM = { mode, target, el, stream: null, timer: 0, busy: false, hits: new Map(), unknown: new Set(), n: 0 };
  // scanning reads a 1280-wide picture anyway, and the smaller stream starts sooner
  try { const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: mode === 'scan' ? 1280 : 1920 }, height: { ideal: mode === 'scan' ? 720 : 1080 } }, audio: false }); if (CAM !== me) { st.getTracks().forEach((t) => t.stop()); return; } me.stream = st; }
  catch (e) { if (CAM === me) closeCamera(); return toast(/NotAllowed|Permission/i.test(String(e && e.name)) ? 'The camera is blocked. Allow the camera for this app in the phone\'s settings.' : 'No camera could be opened on this device.'); }
  const c = CAM, v = $('cam-v'); if (!c || !v) return; v.srcObject = c.stream; try { await v.play(); } catch (_) {}
  if (CAM !== c) return;                 // closed while the camera was starting
  if (mode === 'scan') { c.timer = setInterval(scanTick, 350); scanTick(); }
}
function closeCamera() { if (!CAM) return; clearInterval(CAM.timer); if (CAM.stream) CAM.stream.getTracks().forEach((t) => t.stop()); CAM.el.remove(); CAM = null; }
async function scanTick() {
  const c = CAM, v = $('cam-v'); if (!c || c.busy || !v || !v.videoWidth) return;
  c.busy = true;
  try {
    const k = Math.min(1, 1280 / v.videoWidth), cv = document.createElement('canvas'); cv.width = Math.round(v.videoWidth * k); cv.height = Math.round(v.videoHeight * k); cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
    const res = await readFrame(cv, true); if (CAM !== c) return;
    const m = scanMatches(res.codes, res.text); let fresh = false;
    for (const h of m.hits) if (!c.hits.has(h.r.id)) { c.hits.set(h.r.id, h); fresh = true; }
    for (const u of m.unknown) if (!c.unknown.has(u)) { c.unknown.add(u); fresh = true; }
    if (fresh) { if (navigator.vibrate) navigator.vibrate(40); const hits = [...c.hits.values()].reverse();
      $('cam-out').innerHTML = '<div class="list">' + hits.slice(0, 5).map((h) => '<button class="row" data-a="cam-pick" data-t="' + h.r.t + '" data-id="' + h.r.id + '">' + kico(h.r.t) + '<span class="grow"><div class="t">' + esc(titleOf(h.r)) + '</div><div class="s">' + esc(subOf(h.r)) + '</div></span><span class="muted small">' + h.how + '</span></button>').join('') + (hits.length ? '' : [...c.unknown].slice(-2).map((u) => '<button class="row" data-a="cam-search" data-q="' + esc(u) + '">' + ic('search') + '<span class="grow"><div class="t">' + esc(u) + '</div><div class="s">Not a part or truck in the app. Tap to search for it.</div></span></button>' + (/^[A-HJ-NPR-Z0-9]{17}$/.test(u) ? '<button class="row" data-a="cam-truck" data-vin="' + esc(u) + '">' + kico('truck') + '<span class="grow"><div class="t">Add a truck with this VIN</div><div class="s">Year, make, model and engine are read from it when you save.</div></span></button>' : '')).join('')) + '</div>'; }
  } catch (e) { if (CAM === c && !c.warned) { c.warned = true; toast('The camera could not read that: ' + String(e.message || e).replace(/^Error:\s*/, '').slice(0, 90)); } }
  finally { c.busy = false; }
}
Object.assign(ACT, {
  scan: () => openCamera('scan'),
  'cam-close': () => closeCamera(),
  'cam-pick': (el) => { const t = el.dataset.t, id = el.dataset.id; closeCamera(); const tab = { part: 'parts', invoice: 'invoices' }[t]; if (tab) { S.tab = tab; S.q = ''; S.sel = null; S.stack = []; if (t === 'invoice') S.month = ymOf(DB.get(id).f.date) || S.month; } openRec(t, id, false); },
  'cam-search': (el) => { closeCamera(); S.q = el.dataset.q; S.searching = true; S.sel = null; render(); },
  'cam-shoot': async () => { const c = CAM, v = $('cam-v'); if (!c || !v.videoWidth) return; const ph = await addPhoto(c.target.t, c.target.id, v); closeCamera(); render(); toast('Photo added'); ACT['photo-open']({ dataset: { id: ph.id } }); syncSoon(); },
});
// used by the Windows build's self-check: read a barcode picture handed over as base64
window.__scanCheck = async (b64) => { const im = await loadImage('data:image/png;base64,' + b64), c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); const r = await readFrame(c, false); return r.codes.join(','); };

// ---------- scanned invoice PDFs: turn each page into a picture and read the print off it (phone only) ----------
async function pdfOcrText(buf) {
  if (!(HOST && HOST.scan)) return '';
  const lib = await pdfLib(), doc = await lib.getDocument({ data: new Uint8Array(buf) }).promise, pages = [];
  for (let p = 1; p <= Math.min(doc.numPages, 6); p++) {
    const page = await doc.getPage(p), vp = page.getViewport({ scale: 2 }), c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    const res = await HOST.scan(c.toDataURL('image/jpeg', 0.85).split(',')[1], true), ls = res.lines || [];
    if (!ls.length) { pages.push(res.text || ''); continue; }
    const hs = ls.map((l) => l.h).sort((a, b) => a - b), k = 10 / (hs[hs.length >> 1] || 10);          // scale so a line of print is about 10 units tall
    pages.push(layoutText(ls.map((l) => ({ s: l.s, x: l.x * k, y: (c.height - l.y) * k, w: l.w * k })), 4));
  }
  return pages.join('\n');
}

// ---------- insights ----------
TOOL.photos = () => { const g = DB.by('photo', 'owner'), rows = [...g].map(([id, ps]) => ({ r: DB.get(id), ps })).filter((x) => x.r && x.r.t === 'part').sort((a, b) => (a.r.f.pn || '').localeCompare(b.r.f.pn || '')); return rows.length ? '<div class="grid-photos">' + rows.map(({ r, ps }) => '<button data-a="open-pn" data-pn="' + esc(r.f.pn) + '"><img loading="lazy" decoding="async" src="' + esc(ps[0].f.thumb) + '" alt=""><span class="pn">' + esc(r.f.pn) + '</span><span class="s">' + esc(r.f.desc || '') + '</span></button>').join('') + '</div>' : '<div class="list"><div class="empty">No part has a photo yet. Open a part and tap Take.</div></div>'; };
TOOL.lowphoto = () => { const g = DB.by('photo', 'owner'), ix = partIndex(), rows = []; for (const [k, a] of ix.sold) { const p = ix.byPn.get(k); if (!p) continue; const n = (g.get(p.id) || []).length; if (n < 2) rows.push({ p, n, qty: a.reduce((s, x) => s + x.qty, 0) }); } rows.sort((a, b) => b.qty - a.qty); return listOf(rows.slice(0, 60).map(({ p, n, qty }) => '<div class="row">' + (thumbOf(p.id) || kico('part')) + '<button class="grow" data-a="open" data-t="part" data-id="' + p.id + '"><div class="t pn">' + esc(p.f.pn) + '</div><div class="s">' + esc((p.f.desc ? p.f.desc + '. ' : '') + 'Sold ' + qty + ', ' + (n ? '1 photo' : 'no photo')) + '</div></button><button class="btn sm" data-a="photo-take" data-t="part" data-id="' + p.id + '">' + ic('cam') + 'Take</button></div>'), 'Every part that sells has at least two photos.'); };
TOOL_GROUPS[2][1].push(['photos', 'Part photos', 'Every part that has a photo, as a grid', 'part', 'image'], ['lowphoto', 'Best sellers, few photos', 'Top-selling parts with fewer than 2 photos', 'part', 'cam']);
for (const t of TOOL_GROUPS[2][1].slice(-2)) TOOL_BY_ID[t[0]] = t;
