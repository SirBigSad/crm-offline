// ===== ecat.js — working alongside Kenworth Web ECAT =====
// ECAT stays what it is: PACCAR's catalogue, opened in your own browser with your own sign-in. The app does two things around it:
//  1. hands you over to ECAT from a truck or a part, with the VIN or part number already copied;
//  2. takes back what you looked up. Print the parts list in ECAT, save it as a PDF, and drop it on the truck (or paste the text).
//     The parts are kept on that truck, so next time the answer is in the app.
// Nothing here signs in to ECAT or reads it by itself.

const ecatUrl = () => String(settings().ecatUrl || '').trim();
function ecatGo(text, what) { const u = ecatUrl(); if (!u) return ecatSetup(text, what); copyText(text); toast(what + ' copied. Paste it into ECAT.'); window.open(u, '_blank', 'noopener'); }   // the address is asked for first, so nothing else is on screen in its way
function ecatSetup(text, what) {
  sheet('Where is ECAT?', '<div class="muted">Paste the web address you sign in to ECAT at. It is saved once, and the ECAT buttons open it in your browser.</div>' + field({ k: 'url', label: 'ECAT web address', ph: 'https://' }, ecatUrl()), { saveLabel: 'Save and open', onSave: (v) => { const u = v.url.trim(); if (!/^https:\/\/[^\s]+\.[^\s]+/.test(u)) return 'Paste the full address, starting with https://'; setSetting({ ecatUrl: u }); closeSheet(); if (text) ecatGo(text, what); else toast('Saved'); } });
}

// ---------- reading a printed ECAT parts list ----------
// The layout of ECAT's printout is not known to the app in advance, so this goes by what a parts list looks like:
// a part number, words describing it, and usually a quantity, with headings in between.
const ECAT_PN = /^(?=[A-Z0-9\-\/.]*\d)[A-Z0-9][A-Z0-9\-\/.]{4,24}$/, ECAT_SKIP = /\b(part\s*(number|no\.?|#)|description|qty|quantity|page \d|printed|copyright|paccar|confidential|kenworth truck company|https?:|www\.)\b/i;
function parseEcat(text) {
  const out = [], seen = new Map(); let group = '';
  const vin = (String(text || '').toUpperCase().match(/\b[A-HJ-NPR-Z0-9]{17}\b/g) || []).find((v) => /\d/.test(v) && /[A-Z]/.test(v)) || '';
  for (const raw of String(text || '').split(/\r?\n/)) {
    const line = raw.replace(/\t/g, '   ').trim(); if (!line) continue;
    const cells = line.split(/\s{2,}|\s*\|\s*/).map((c) => c.trim()).filter(Boolean), flat = cells.length > 1 ? cells : line.split(/\s+/);
    const pi = flat.findIndex((c) => ECAT_PN.test(c.toUpperCase()) && !/^\d{1,4}$/.test(c) && !/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$/.test(c) && c.toUpperCase() !== vin && !/^(19|20)\d\d$/.test(c));
    if (pi < 0) { if (!ECAT_SKIP.test(line) && /[A-Za-z]{3}/.test(line) && line.length <= 70 && !/\d{5,}/.test(line) && (line === line.toUpperCase() || cells.length === 1)) group = line.replace(/\s+/g, ' ').replace(/[:\-–]+$/, '').trim(); continue; }
    if (ECAT_SKIP.test(line) && !/[a-z]{3}.*\d/i.test(flat.slice(pi + 1).join(' '))) continue;
    const pn = flat[pi].toUpperCase(), rest = flat.filter((c, i) => i !== pi), nums = rest.map((c, i) => [c, i]).filter(([c]) => /^\d{1,3}(\.0+)?$/.test(c)), words = rest.filter((c) => /[A-Za-z]{2}/.test(c) && !/^(EA|EACH|PC|PCS|KIT|FT|IN)$/i.test(c));
    const desc = (cells.length > 1 ? words.slice().sort((a, b) => b.length - a.length)[0] || '' : words.join(' ')).replace(/\s+/g, ' ').slice(0, 140); if (!desc && !nums.length) continue;
    // the quantity is the small whole number after the description; a number in front of the part number is the diagram callout
    const di = rest.indexOf(cells.length > 1 ? desc : words[words.length - 1]), after = nums.filter(([, i]) => i > di), qty = +(after.length ? after[after.length - 1][0] : nums.length > 1 ? nums[nums.length - 1][0] : (nums[0] && pi === 0 ? nums[0][0] : 1)) || 1;
    const k = normPn(pn), had = seen.get(k); if (had) { had.qty += qty; continue; }
    const row = { pn, desc, qty, group }; seen.set(k, row); out.push(row);
  }
  return { vin, lines: out };
}
// keep a looked-up list on the truck: merged by part number, so printing the same section twice changes nothing
function fileEcat(truckId, lines) {
  const t = DB.get(truckId); if (!t) return 0; const cur = (t.f.build || []).slice(), at = new Map(cur.map((b, i) => [normPn(b.pn), i])); let n = 0;
  for (const l of lines) { const k = normPn(l.pn), i = at.get(k), row = { pn: l.pn, desc: l.desc, qty: l.qty, group: l.group || '' }; if (i == null) { at.set(k, cur.length); cur.push(row); n++; } else cur[i] = Object.assign({}, cur[i], row, { desc: row.desc || cur[i].desc, group: row.group || cur[i].group }); }
  DB.put('truck', truckId, { build: cur, buildAt: Date.now() });
  const model = [t.f.make, t.f.model].filter(Boolean).join(' '), ix = partIndex();           // parts you already carry now know they fit this model
  if (model) for (const l of lines) { const p = ix.byPn.get(normPn(l.pn)); if (p && !(p.f.fitsModels || []).includes(model)) DB.put('part', p.id, { fitsModels: (p.f.fitsModels || []).concat(model) }); }
  return n;
}
let ECAT_PLAN = null;
function ecatReview(truckId, parsed, from) {
  const t = DB.get(truckId), mine = normPn(t.f.vin), other = parsed.vin && mine.length === 17 && parsed.vin !== mine; ECAT_PLAN = { truckId, lines: parsed.lines.map((l) => Object.assign({ on: true }, l)) };
  const ix = partIndex(), have = new Set((t.f.build || []).map((b) => normPn(b.pn))); let last = null;
  sheet('Parts from ECAT for ' + titleOf(t), (!parsed.lines.length ? '<div class="banner">No part numbers could be read from ' + esc(from) + '. If this is a scanned picture rather than text, try copying the list in ECAT and using Paste instead.</div>' : '<div class="muted">' + parsed.lines.length + ' part numbers read from ' + esc(from) + '. Untick anything that is not a part on this truck.</div>') +
    (other ? '<div class="banner">This list names VIN ' + esc(parsed.vin) + ', but this truck is ' + esc(t.f.vin) + '. Check it is the right truck before saving.</div>' : parsed.vin && mine.length !== 17 ? '<div class="muted small">The list names VIN ' + esc(parsed.vin) + '. It will be saved on the truck, which has none yet.</div>' : '') +
    '<div class="list">' + ECAT_PLAN.lines.map((l, i) => { const g = l.group !== last ? '<div class="group"><span>' + esc((last = l.group) || 'Parts') + '</span></div>' : '', p = ix.byPn.get(normPn(l.pn)); return g + '<label class="row" style="cursor:pointer"><input type="checkbox" data-c="ecat-line" data-ix="' + i + '" checked style="width:20px;height:20px;flex:none"><span class="grow"><div class="t pn">' + esc(l.pn) + '</div><div class="s two">' + esc(l.desc) + '</div></span><span class="r">' + (l.qty > 1 ? '<div class="num">×' + l.qty + '</div>' : '') + (have.has(normPn(l.pn)) ? pill('already on it') : p ? pill('in your parts', 'ok') : '') + '</span></label>'; }).join('') + '</div>' +
    (parsed.lines.length ? '<label class="bar"><input type="checkbox" name="addParts"> Also add the ones I do not carry yet to my parts list</label>' : ''), { big: true, saveLabel: parsed.lines.length ? 'Save on this truck' : 'Close', onSave: (v) => {
      const lines = ECAT_PLAN.lines.filter((l) => l.on); if (!lines.length) { closeSheet(); return; }
      const n = fileEcat(truckId, lines); if (parsed.vin && mine.length !== 17) DB.put('truck', truckId, { vin: parsed.vin });
      let added = 0; if (v.addParts) { const model = [t.f.make, t.f.model].filter(Boolean).join(' '); for (const l of lines) if (!partIndex().byPn.has(normPn(l.pn))) { DB.put('part', null, { pn: l.pn, desc: l.desc, category: l.group || '', fitsModels: model ? [model] : [], src: 'ECAT list for ' + titleOf(t) }); added++; } }
      closeSheet(); render(); toast(n + ' new on this truck, ' + (lines.length - n) + ' already there' + (added ? ', ' + added + ' added to your parts' : ''));
    } });
}
CHANGE['ecat-line'] = (el) => { if (ECAT_PLAN) ECAT_PLAN.lines[+el.dataset.ix].on = el.checked; };
PICK.ecat = { accept: 'application/pdf,.pdf,text/plain,.txt,.csv', multiple: true, got: async (files, data) => { let text = ''; sheet('Reading the ECAT list', '<div class="muted">Reading ' + files.length + (files.length === 1 ? ' file' : ' files') + '.</div>'); for (const f of files) text += '\n' + (/\.pdf$/i.test(f.name) || f.type === 'application/pdf' ? await pdfToText(await f.arrayBuffer()) : await f.text()); ecatReview(data.truck, parseEcat(text), files.length === 1 ? files[0].name : files.length + ' files'); } };
Object.assign(ACT, {
  'ecat-vin': (el) => { const t = DB.get(el.dataset.id); if (!t) return; if (!t.f.vin) return toast('This truck has no VIN yet. Add it with Edit.'); ecatGo(t.f.vin, 'VIN'); },
  'ecat-pn': (el) => ecatGo(el.dataset.pn, 'Part number'),
  'ecat-setup': () => ecatSetup('', ''),
  'ecat-add': (el) => sheet('Add parts from ECAT', '<div class="muted">In ECAT, open the parts list you want for this truck and use Print, then choose Save as PDF. Bring that file in here. Or copy the list in ECAT and paste it.</div><div class="tiles"><button class="tile" data-a="ecat-file" data-id="' + el.dataset.id + '">' + ic('invoice') + 'Choose the saved PDF</button><button class="tile" data-a="ecat-paste" data-id="' + el.dataset.id + '">' + ic('copy') + 'Paste a copied list</button><button class="tile" data-a="ecat-vin" data-id="' + el.dataset.id + '">' + ic('next') + 'Open ECAT</button></div>'),
  'ecat-file': (el) => { closeSheet(); pickFiles('ecat', { truck: el.dataset.id }); },
  'ecat-paste': (el) => sheet('Paste the list from ECAT', '<label class="field"><span>The copied list</span><textarea name="text" style="min-height:40vh" placeholder="Part number, description, quantity on each line"></textarea></label>', { big: true, saveLabel: 'Read it', onSave: (v) => { if (!v.text.trim()) return 'Paste the list first'; ecatReview(el.dataset.id, parseEcat(v.text), 'what you pasted'); } }),
  'ecat-drop': (el) => { const t = DB.get(el.dataset.id); if (!t) return; DB.put('truck', t.id, { build: (t.f.build || []).filter((b) => normPn(b.pn) !== normPn(el.dataset.pn)) }); render(); toast('Taken off this truck\'s list'); },
  'ecat-part': (el) => { const t = DB.get(el.dataset.id), b = (t.f.build || []).find((x) => normPn(x.pn) === normPn(el.dataset.pn)); if (!b) return; const model = [t.f.make, t.f.model].filter(Boolean).join(' '); const p = DB.put('part', null, { pn: b.pn, desc: b.desc, category: b.group || '', fitsModels: model ? [model] : [], src: 'ECAT list for ' + titleOf(t) }); render(); toast('Added to your parts'); return p; },
});
// on the truck: its parts as looked up in ECAT
SECTIONS.truck.push((t) => {
  const build = t.f.build || [], q = (S.f.bq || '').toLowerCase(), ix = partIndex(), rows = build.filter((b) => !q || (b.pn + ' ' + b.desc + ' ' + b.group).toLowerCase().includes(q)); let last = null;
  return '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">Parts on this truck <span class="muted">' + build.length + '</span></h2><button class="btn sm" data-a="ecat-add" data-id="' + t.id + '">' + ic('plus') + 'Add from ECAT</button></div>' +
    (!build.length ? '<div class="muted small">Look this truck up in ECAT, print its parts list to a PDF and add it here. The app then knows what this truck takes, and search by truck finds it.</div>' :
      (build.length > 12 ? '<input class="inp" data-i="lf" data-k="bq" id="bq" value="' + esc(S.f.bq || '') + '" placeholder="Find a part on this truck" aria-label="Find a part on this truck">' : '') +
      '<div class="list">' + rows.slice(0, S.limit).map((b) => { const g = b.group !== last ? '<div class="group"><span>' + esc((last = b.group) || 'Parts') + '</span></div>' : '', p = ix.byPn.get(normPn(b.pn)); return g + '<div class="row"><button class="grow" ' + (p ? 'data-a="open" data-t="part" data-id="' + p.id + '"' : 'data-a="ecat-part" data-id="' + t.id + '" data-pn="' + esc(b.pn) + '" title="Add to your parts"') + '><div class="t pn">' + esc(b.pn) + '</div><div class="s two">' + esc(b.desc) + '</div></button><span class="r">' + (b.qty > 1 ? '<span class="num">×' + b.qty + '</span> ' : '') + (p ? (p.f.price ? '<span class="num">' + money(p.f.price) + '</span>' : pill('in your parts', 'ok')) : '<span class="muted small">not in your parts</span>') + '</span><button class="icon-btn" data-a="ecat-drop" data-id="' + t.id + '" data-pn="' + esc(b.pn) + '" aria-label="Take off the list" title="Take off the list">' + ic('x') + '</button></div>'; }).join('') + (rows.length > S.limit ? '<button class="more" data-a="more">Show more (' + (rows.length - S.limit) + ' left)</button>' : '') + (rows.length ? '' : '<div class="empty">Nothing on this truck matches that.</div>') + '</div>' +
      '<div class="muted small">From ECAT lists you added' + (t.f.buildAt ? ', last on ' + niceDate(dstr(new Date(t.f.buildAt))) : '') + '. Tap a part you do not carry to add it to your parts.</div>') + '</section>';
});
