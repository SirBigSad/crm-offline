// ===== ecat.js — working alongside Kenworth Web ECAT =====
// ECAT stays what it is: PACCAR's catalogue, opened in your own browser with your own sign-in. The app does two things around it:
//  1. hands you over to ECAT from a truck or a part, with the VIN or part number already copied;
//  2. takes back what you looked up. Print the parts list in ECAT, save it as a PDF, and drop it on the truck (or paste the text).
//     The parts are kept on that truck, so next time the answer is in the app.
// Nothing here signs in to ECAT or reads it by itself.

const ecatUrl = () => String(settings().ecatUrl || '').trim();
function ecatGo(text, what) { const u = ecatUrl(); if (!u) return ecatSetup(text, what); copyText(text); toast(what + ' copied. Paste it into ECAT.'); window.open(u, '_blank', 'noopener'); }   // the address is asked for first, so nothing else is on screen in its way
function ecatSetup(text, what) {
  sheet('Where is ECAT?', '<div class="muted">Paste the web address you sign in to ECAT at. It is saved once, and the ECAT buttons open it in your browser.</div>' + field({ k: 'url', label: 'ECAT web address', ph: 'https://ecat.lob.paccar.net/webecat/' }, ecatUrl()), { saveLabel: 'Save and open', onSave: (v) => { const u = v.url.trim(); if (!/^https:\/\/[^\s]+\.[^\s]+/.test(u)) return 'Paste the full address, starting with https://'; setSetting({ ecatUrl: u }); closeSheet(); if (text) ecatGo(text, what); else toast('Saved'); } });
}

// ---------- reading a printed ECAT parts list ----------
// An ECAT printout for a truck is a build record: it carries real part numbers, and also a great deal that only looks like
// one: option and paint codes, placeholders, dates and times, the VIN, sizes and engine names. The reader works like a person:
//  1. find the column the part numbers are in (from the "Part Number" heading, or from where number-like words line up);
//  2. take a part number only from that column, so a number mentioned inside a description is not mistaken for a part;
//  3. throw out what is plainly not a part number;
//  4. leave unticked anything it is not sure of, and say why, so you decide.
const ECAT_SKIP = /\b(part\s*(number|no\.?|#)|description|page \d+|printed|copyright|confidential|all rights|https?:|www\.)\b/i;
const ECAT_UNIT = /^\d+(\.\d+)?(IN|INCH|MM|CM|M|FT|LB|LBS|KG|PSI|KPA|V|VDC|A|AMP|AMPS|W|KW|GAL|QT|OZ|L|NM|RPM|HP|DEG|CCA|AH|GPM|CFM|MPH|PK|PC|PCS|EA)$/i;
const ECAT_PACCAR = /^[A-Z]\d{2,3}-\d{2,5}(-[A-Z0-9]{1,12}){0,4}$/;                                 // K129-161, K066-4120, G15-1000-10, K295-419-1-1155-55L, G50-6022-100RNCTL
const ECAT_CODE = /^[A-Z]\d{4}[A-Z]{0,3}$/;                                                        // N0006, L0895EB: option, note and paint codes
let _ecatNot = null;
function ecatNotPart(tok, vin) {
  const t = String(tok || '').toUpperCase().replace(/^[^A-Z0-9]+|[^A-Z0-9]+$/g, ''), k = t.replace(/[^A-Z0-9]/g, '');
  if (k.length < 5 || k.length > 22 || !/\d/.test(k) || /[^A-Z0-9\-\/.]/.test(t)) return 'not shaped like a part number';
  if (/^\d{1,4}$/.test(k) || /^(19|20)\d\d$/.test(k)) return 'a short number';
  if (/^0{3,}-/.test(t) || /ZZZ|XXX/.test(k) || /^0+$/.test(k)) return 'a placeholder';
  if (vin && (k === vin || (vin.endsWith(k) && k.length >= 6))) return 'the VIN or chassis number';
  if (/^[A-HJ-NPR-Z0-9]{17}$/.test(k) && /[A-Z]/.test(k) && !t.includes('-')) return 'a VIN';
  if (/^\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}$/.test(t) || /^(19|20)\d{2}-\d{2}-\d{2}/.test(t) || /^\d{1,2}:\d{2}/.test(t)) return 'a date or time';
  if (/^\d{3}-\d{3}-\d{4}$/.test(t)) return 'a phone number';
  if (/^\d+(\.\d+)?(X\d+(\.\d+)?)+[A-Z]{0,4}$/.test(t) || /^M\d+(\.\d+)?X\d+(\.\d+)?/.test(t) || /^M?\d+(\/\d+)?-\d{1,2}(\.\d+)?(UNC|UNF|NPT|NPTF)?$/.test(t) || /^\d+\/\d+(-\d+)?$/.test(t) || /^\d+-\d+\/\d+$/.test(t)) return 'a size or thread';
  if (ECAT_UNIT.test(k) || (/^\d+\.\d+$/.test(t))) return 'a measurement';
  if (/^(FIG|FIGURE|PG|PAGE|REV|ITEM|REF|SEC|SECTION|GROUP|GRP|NOTE|STEP|QTY|SN|SER|SERIAL|MY|MODEL|UNIT)[\-.#]?\d+[A-Z]?$/.test(t)) return 'a page, figure or item reference';
  if (!_ecatNot) { _ecatNot = new Set(); for (const [, list] of TRUCK_MODELS) for (const m of list) _ecatNot.add(m.toUpperCase().replace(/[^A-Z0-9]/g, '')); for (const e of ENGINES) _ecatNot.add(e.toUpperCase().replace(/[^A-Z0-9]/g, '')); for (const x of ['ISX15', 'MX13', 'MX11', 'DD15', 'J1939', 'J1587', 'SAE30', 'SAE40', '15W40', '10W30', '5W40', '75W90', '80W90', 'R134A', 'R1234YF', 'DOT3', 'DOT4', 'EPA07', 'EPA10', 'EPA13', 'EPA17', 'GHG17', 'GHG21', 'IMRON5000']) _ecatNot.add(x); }
  if (_ecatNot.has(k)) return 'a model, engine or standard, not a part';
  return '';
}
// why a number that could be a part is still doubtful; '' when it is not
function ecatDoubt(pn, desc, sold) {
  const t = String(pn).toUpperCase(), k = normPn(t);
  if (sold) return '';                                              // you have invoiced it: it is a part
  if (!/[A-Za-z]{3}/.test(desc || '')) return 'no description beside it';
  if (ECAT_CODE.test(t)) return 'looks like an option or paint code';
  if (ECAT_PACCAR.test(t) || /^\d{6,10}$/.test(k) || (/-/.test(t) && k.length >= 6 && /\d{3}/.test(k)) || (/[A-Z]/.test(k) && /\d/.test(k) && k.length >= 8)) return '';
  return 'may not be a part number';
}
// PACCAR's usual section numbers, from a Chassis Print's contents, for sections a truck's own contents does not cover
const ECAT_RANGES = [[1, 1, 'FRONT AXLE'], [2, 2, 'REAR AXLE AND SUSPENSION'], [11, 12, 'AIR BRAKE PIPING'], [15, 16, 'TRANSMISSION AND CLUTCH'], [17, 17, 'EXHAUST SYSTEM'], [18, 21, 'DRIVELINES'], [22, 28, 'FRAME AND BUMPERS'], [30, 30, 'CAB COMPONENTS'], [32, 32, 'FUEL TANKS'], [35, 37, 'HOOD AND SHEET METAL'], [38, 38, 'RADIATOR'], [39, 39, 'ENGINE'], [46, 46, 'ELECTRICAL SYSTEM'], [47, 47, 'LAMPS'], [48, 48, 'INSTRUMENTS'], [51, 52, 'STEERING'], [57, 62, 'MUD FLAPS, FENDERS, TOOLS'], [63, 63, 'FIFTH WHEEL'], [67, 67, 'CAB STRUCTURE'],
  [2000, 2099, 'ENGINES'], [2100, 2199, 'ENGINE EQUIPMENT'], [2200, 2249, 'TRANSMISSIONS'], [2250, 2299, 'FRT AXLES & SUSPENSIONS'], [2300, 2399, 'REAR AXLES & SUSPENSION'], [2400, 2499, 'TIRES'], [2500, 2599, 'WHEELS & RIMS'], [2600, 2699, 'FRAME & EQUIPMENT'], [2800, 2899, 'BRAKE AIR PIPING'], [2900, 2999, 'MISC REFLECTORS & LTS']].map(([lo, hi, n]) => [String(lo).padStart(4, '0'), String(hi).padStart(4, '0'), n])
  // newer trucks: digits and a letter (from a 2027 T880's contents)
  .concat([['3A', 'FRAME'], ['3B', 'FRONT AXLE/SUSPENSION'], ['3C', 'REAR AXLE/SUSPENSION'], ['3D', 'ENGINE AND ENGINE EQUIPMENT'], ['3E', 'TRANS/CLUTCH/DRIVELINES'], ['3F', 'COOLING SYSTEM'], ['3G', 'AIR SYSTEM'], ['3H', 'TIRES/WHEELS'], ['3J', 'STEERING'], ['3K', 'FUEL/HYDRAULIC TANKS'], ['3L', 'HOOD'], ['3M', 'EXHAUST'], ['3N', 'BUMPER/BATTERY BOX/TOOL BOX'], ['3P', 'ELECTRICAL'], ['3Q', 'INSTRUMENTS/CONTROLS'], ['3R', 'CAB STRUCTURE/EXTERIOR TRIM'], ['3S', 'CAB INTERIOR/TRIM'], ['3T', 'SLPR STRUCTURE/EXTERIOR TRIM'], ['3U', 'SLPR INTERIOR/TRIM'], ['3Y', 'CERT,LABELS, DOCUMENTS']].map(([p, n]) => [p + '00', p + '99', n]));
function parseEcat(text) {
  const src = String(text || '').replace(/\t/g, '    '), vin = (src.toUpperCase().match(/\b[A-HJ-NPR-Z0-9]{17}\b/g) || []).find((v) => /\d/.test(v) && /[A-Z]/.test(v)) || '';
  const rows = src.split(/\r?\n/).map((raw) => { const toks = []; let m; const re = /\S+/g; while ((m = re.exec(raw))) toks.push({ s: m[0].replace(/^[|,;:*]+|[|,;:*]+$/g, ''), w: m[0].replace(/^[|*]+|[|*]+$/g, ''), at: m.index, end: m.index + m[0].length }); return { raw, toks: toks.filter((t) => t.s) }; });
  // 1. the columns, from the heading line if there is one
  let pnCol = -1, qtyCol = -1;
  for (const r of rows) { const h = /part\s*(number|no\.?|num\.?|#)/i.exec(r.raw); if (h && /desc/i.test(r.raw)) { pnCol = h.index; const q = /\b(qty|quantity|qnty)\b/i.exec(r.raw); qtyCol = q ? q.index : -1; break; } }
  // ... or from where the number-like words line up
  const cand = (r) => r.toks.filter((t) => !ecatNotPart(t.s, vin));
  if (pnCol < 0) { const hist = new Map(); let lines = 0; for (const r of rows) { const c = cand(r); if (!c.length || ECAT_SKIP.test(r.raw)) continue; lines++; for (const at of new Set(c.map((t) => t.at))) hist.set(at, (hist.get(at) || 0) + 1); }
    let best = -1, bestN = 0; for (const [at] of hist) { let n = 0; for (const [a2, c2] of hist) if (Math.abs(a2 - at) <= 2) n += c2; if (n > bestN || (n === bestN && at < best)) { bestN = n; best = at; } }
    if (lines >= 3 && bestN >= Math.max(3, lines * 0.6) && rows.some((r) => /\S\s{2,}\S/.test(r.raw))) pnCol = best; }
  const inCol = (t) => pnCol >= 0 && t.at >= pnCol - 4 && t.at <= pnCol + 6, sold = partIndex().sold;
  // ECAT's Chassis Print: a section heading is a code and a title on one line ("2820-443-B17 REAR SERVICE/SPRING BRAKE CHAMBER FTGS");
  // a part is a part number at the left, then a wide gap, its description, and the quantity at the far right;
  // everything else (the italic lines, even ones that start with a number like "G97-1093 VALVE BRKT INSLT") is a note.
  const HEAD = /^\s*([0-9][0-9A-Z]{3}-[A-Z0-9]{3}-[A-Z0-9]{2,4})\s(\S.*)$/, gapAfter = (r, t) => { const nx = r.toks.find((x) => x.at > t.at); return nx ? nx.at - t.end : 0; };
  const chassis = rows.some((r) => HEAD.test(r.raw) && gapAfter(r, r.toks[0]) < 2), columnar = chassis || rows.filter((r) => { const c = cand(r); return c.length && r.toks[0] === c[0] && gapAfter(r, c[0]) >= 2; }).length >= 2;
  // when nearly every part line ends in a small whole number, that number is the quantity even if the gap before it came out narrow
  const partLines = columnar ? rows.filter((r) => { const c = cand(r); return c.length && r.toks[0] === c[0] && gapAfter(r, c[0]) >= 2; }) : [], endInt = partLines.filter((r) => r.toks.length >= 3 && /^\d{1,3}$/.test(r.toks[r.toks.length - 1].s)).length, qtyLast = chassis || (partLines.length >= 3 && endInt >= partLines.length * 0.6);
  const open = (d) => (d.match(/\(/g) || []).length > (d.match(/\)/g) || []).length;
  // The print opens with a table of contents that names each system and the section numbers it covers ("AIR BRAKE PIPING 0011", "ENGINES 2010-2099").
  // A section's code starts with that number, so every part can be filed under its system as well as its own section.
  const toc = []; { let on = false; for (const r of rows) { const line = r.raw.trim(); if (/^TABLE OF CONTENTS$/i.test(line)) { on = true; continue; } if (!on) continue; if (HEAD.test(r.raw)) break; const m = /^(.+?)[\s.]+([0-9][0-9A-Z]{3})(?:-([0-9][0-9A-Z]{3}))?$/.exec(line); if (m && /^CONT\b/i.test(m[1]) && toc.length) toc.push({ name: toc[toc.length - 1].name, lo: m[2], hi: m[3] || m[2] }); else if (m && !/^CONT\b/i.test(m[1]) && /[A-Za-z]{3}/.test(m[1])) toc.push({ name: m[1].replace(/[\s.*]+$/, '').replace(/\s+/g, ' '), lo: m[2], hi: m[3] || m[2] }); } }
  // a section the contents does not name goes to the nearest system in the same hundred (2804 sits beside BRAKE AIR PIPING 2810-2879), then to PACCAR's usual ranges
  // section numbers are four characters, digits on older trucks (0011, 2010) and digits and letters on newer ones (3K00 is fuel tanks); a range holds the ones between its ends
  const sysOf = (code) => { const c = String(code).slice(0, 4).toUpperCase(); if (c === '0000') return 'CHASSIS INFORMATION'; const e = toc.find((x) => x.lo === c && x.hi === c) || toc.find((x) => c >= x.lo && c <= x.hi); if (e) return e.name;
    const tail = (x) => parseInt(x.slice(2), 10), near = /^\d\d$/.test(c.slice(2)) ? toc.filter((x) => x.lo.slice(0, 2) === c.slice(0, 2) || x.hi.slice(0, 2) === c.slice(0, 2)).map((x) => ({ x, d: c < x.lo ? tail(x.lo) - tail(c) : tail(c) - tail(x.hi) })).filter((y) => y.d >= 0).sort((a, b) => a.d - b.d)[0] : null;
    if (near && near.d <= 60) return near.x.name; if (!toc.length) return ''; const d = ECAT_RANGES.find(([lo, hi]) => c >= lo && c <= hi); return d ? d[2] : 'OTHER SECTIONS'; };
  const out = [], seen = new Map(), missed = []; let tot = 0, soft = 0, group = '', where = '', prevRow = null, sys = '', sec = '', descCol = -1;
  for (const r of rows) {
    const line = r.raw.trim(); if (!line) continue; const c = cand(r);
    if (columnar) {
      const h = HEAD.exec(r.raw); if (h && gapAfter(r, r.toks[0]) < 2) { group = /^0000-/.test(h[1]) ? 'CHASSIS INFORMATION' : h[2].replace(/\s+/g, ' ').trim(); sys = /^0000-/.test(h[1]) ? 'CHASSIS INFORMATION' : sysOf(h[1]); sec = h[1]; where = ''; prevRow = null; continue; }
      // In the Chassis Print the layout decides: a number at the left, a wide gap, a description and a quantity is a part, however short or plain the number (CD50, 4023, 10-30 and 75W90 are all real).
      // newer prints put one-letter marks after the quantity ("2  S E V"): the number before them is the quantity, and the marks are kept apart
      let toks = r.toks, marks = ''; { let e = toks.length; while (e > 2 && /^[SEV]$/.test(toks[e - 1].s)) e--; if (e < toks.length && (chassis || /^\d{1,4}(\.\d+)?$/.test(toks[e - 1].s))) { marks = toks.slice(e).map((t) => t.s).join(' '); toks = toks.slice(0, e); } }
      const first = toks[0], lastTok = toks[toks.length - 1], byLayout = chassis && first && r.toks.length >= 3 && first.at <= 10 && gapAfter(r, first) >= 2 && /^\d{1,3}(\.\d+)?$/.test(lastTok.s) && /^[A-Z0-9][A-Z0-9\-./]*$/i.test(first.s) && /\d/.test(first.s) && first.s.length >= 2 && first.s.length <= 24 && first.s.toUpperCase() !== vin && /[A-Za-z]{3}/.test(toks.slice(1, -1).map((t) => t.s).join(' '));
      const isPart = first && (byLayout || (c[0] === first && gapAfter(r, first) >= 2));
      // a description too long for its box runs onto the next line ("45° Elbow Fitting (1/2-14" then "NPTF)"): it belongs to the part above, and is never a heading
      // In the saved PDF the rest of a long description sits on the next line, set in under the description column; notes start at the left edge. That indent is the surest sign, and several such lines may follow.
      if (!isPart && prevRow && first && descCol > 8 && first.at >= descCol - 2 && line.length <= 70) { prevRow.desc = (prevRow.desc + ' ' + line.replace(/\s+/g, ' ')).trim().slice(0, 160); continue; }
      if (!isPart && prevRow && line.length <= 60 && !/:$/.test(line) && (open(prevRow.desc) || (/\)$/.test(line) && !/\(/.test(line)))) { prevRow.desc = (prevRow.desc + ' ' + line.replace(/\s+/g, ' ')).trim().slice(0, 140); prevRow = null; continue; }
      if (!isPart) prevRow = null;
      // laid out like a part, and yet not read as one: counted, so the person is told instead of it going missing
      if (!isPart && chassis && first && toks.length >= 3 && first.at <= 10 && gapAfter(r, first) >= 2 && /^\d{1,4}$/.test(lastTok.s) && /[0-9]/.test(first.s) && !/^0000-/.test(first.s)) missed.push(line.replace(/\s+/g, ' ').slice(0, 140));
      if (!isPart) { if (/:$/.test(line) && line.length <= 60) where = line.replace(/:$/, '').replace(/\s+/g, ' '); else if (!chassis && !c.length && !ECAT_SKIP.test(line) && /[A-Za-z]{3}/.test(line) && line.length <= 70 && line === line.toUpperCase() && !/^[\d*#(]/.test(line) && !/\)$/.test(line)) { group = line.replace(/[:\-–*]+$/, '').trim(); where = ''; } continue; }
      const rest = toks.slice(1), lastT = rest[rest.length - 1], prev = rest[rest.length - 2], qt = lastT && (/^\d{1,4}$/.test(lastT.s) || (marks && /^\d{1,4}\.\d+$/.test(lastT.s))) && (!prev || lastT.at - prev.end >= 2 || (qtyLast && lastT.s.length <= 3 && rest.length >= 2) || (marks && /\./.test(lastT.s))) ? lastT : null;
      const pn = first.s.toUpperCase().replace(/^[^A-Z0-9]+|[^A-Z0-9]+$/g, ''), desc = rest.filter((t) => t !== qt).map((t) => t.w).join(' ').replace(/\s+/g, ' ').trim().slice(0, 140), k = normPn(pn);
      if (/^PRMTR\b/i.test(desc)) { soft++; prevRow = null; continue; }      // a software setting for the truck's computer, not a part
      descCol = rest[0] ? rest[0].at : -1; tot++;
      const why = sold.has(k) ? '' : !/[A-Za-z]{3}/.test(desc) ? 'no description beside it' : chassis ? (qt ? '' : 'no quantity beside it') : ecatDoubt(pn, desc, false), qty = qt ? Math.round(parseFloat(qt.s) * 100) / 100 || 1 : 1, had = seen.get(k);
      // a number seen again: quantities add up; a line without one (a heading echoed, a note) adds nothing, and a later line with one replaces the guess
      if (had) { ecatPlace(had, { sec, sys, group, where }, qt ? qty : 0, had.nq); if (qt && had.nq) { had.qty = qty; had.nq = false; had.why = ''; had.sure = true; if (desc.length > had.desc.length || /^[A-Z0-9 ,\-/]+$/.test(had.desc)) had.desc = desc; } else if (qt) had.qty = Math.round((had.qty + qty) * 100) / 100; if (where && had.where && !had.where.split(', ').includes(where)) had.where += ', ' + where; prevRow = had.desc.length < desc.length + 2 ? had : { desc }; continue; }
      const row = { pn, desc, qty, group, where, sys, sure: !why, why }; if (!qt) row.nq = true; if (sec) row.sec = sec; if (marks) row.marks = marks; if (chassis) ecatPlace(row, row, qt ? qty : 0); seen.set(k, row); out.push(row); prevRow = row; continue;
    }
    // 2. the part number: from its column when there is one; otherwise one of the first words on the line
    const pick = pnCol >= 0 ? c.find(inCol) : c.find((t) => r.toks.indexOf(t) <= 2);
    if (!pick) { if (!ECAT_SKIP.test(line) && /[A-Za-z]{3}/.test(line) && line.length <= 70 && !c.length && !/\d{5,}/.test(line) && (line === line.toUpperCase() || r.toks.length <= 5) && !/^[\d*#(]/.test(line) && !/\)$/.test(line)) group = line.replace(/\s+/g, ' ').replace(/[:\-–*]+$/, '').trim(); continue; }
    const pn = pick.s.toUpperCase().replace(/^[^A-Z0-9]+|[^A-Z0-9]+$/g, '');
    if (ECAT_SKIP.test(line) && !ECAT_PACCAR.test(pn)) continue;
    const after = r.toks.filter((t) => t.at > pick.at), isInt = (t) => /^\d{1,3}(\.0+)?$/.test(t.s);
    // the quantity: under the Qty heading if there is one, else the last small whole number after the words
    let qt = qtyCol >= 0 ? after.filter(isInt).find((t) => Math.abs(t.at - qtyCol) <= 5 || Math.abs(t.end - qtyCol - 3) <= 4) : null; if (!qt) { const ints = after.filter(isInt); qt = ints.length ? ints[ints.length - 1] : null; }
    const desc = after.filter((t) => t !== qt).map((t) => t.w).join(' ').replace(/\s+/g, ' ').replace(/^(\d{1,3}\s+)+/, '').replace(/\s+(EA|EACH|PC|PCS)$/i, '').trim().slice(0, 140);
    const k = normPn(pn), why = ecatDoubt(pn, desc, sold.has(k)), had = seen.get(k), qty = qt ? +qt.s || 1 : 1; tot++; if (had) { ecatPlace(had, { group }, qty); had.qty += qty; continue; }
    const row = { pn, desc, qty, group, sure: !why, why }; ecatPlace(row, row, qty); seen.set(k, row); out.push(row);
  }
  for (const r of out) { delete r.nq; if (r.at && r.at.length < 2) delete r.at; }
  // the Chassis Print names the engine's serial ("0039-A00-000 ENGINE S/N:6NZ79807")
  const em = /ENGINE\s+S\/N\s*[:#]?\s*([A-Z0-9][A-Z0-9-]{4,14})\b/i.exec(src), esn = em && /\d{3}/.test(em[1]) && !/ZZZ|XXX|^0+$/i.test(em[1]) ? em[1].toUpperCase() : '';
  return { vin, esn, lines: out, column: pnCol >= 0 || columnar, chassis, tot, soft, missed };
}
// One part number is often used in several places: the same shock at the front and the rear. Each section it is in is kept, with how many go there.
function ecatPlace(row, p, qty) { const at = row.at || (row.at = []), k = (p.sec || p.group || '') + '|' + (p.where || ''), was = at.find((x) => (x.sec || x.group || '') + '|' + (x.where || '') === k); if (was) was.qty = Math.round((was.qty + qty) * 100) / 100; else if (qty || !at.length) { if (at.length === 1 && !at[0].qty) at.length = 0; at.push({ sec: p.sec || '', sys: p.sys || '', group: p.group || '', where: p.where || '', qty }); } }
const ecatAt = (b) => (b.at && b.at.length ? b.at : [{ sec: b.sec || '', sys: b.sys || '', group: b.group || '', where: b.where || '', qty: num(b.qty) || 1 }]);
// two readings of the same number: a section read again replaces itself, a section not seen before is added. A list from before sections were kept gives way to one that has them.
function ecatJoin(a, b) { const has = (x) => ecatAt(x).some((p) => p.sec), key = (p) => p.sec || p.group || ''; if (a.group === 'Added by you' || (has(b) && !has(a))) return ecatAt(b); if (has(a) && !has(b)) return ecatAt(a); const now = new Set(ecatAt(b).map(key)); return ecatAt(a).filter((p) => !now.has(key(p))).concat(ecatAt(b)); }
// keep a looked-up list on the truck: merged by part number, so printing the same section twice changes nothing
function fileEcat(truckId, lines, replace) {
  const t = DB.get(truckId); if (!t) return 0; const cur = replace ? (t.f.build || []).filter((b) => b.group === 'Added by you') : (t.f.build || []).slice(), at = new Map(cur.map((b, i) => [normPn(b.pn), i])); let n = 0;
  for (const l of lines) { const k = normPn(l.pn), i = at.get(k), row = { pn: l.pn, desc: l.desc, qty: l.qty, group: l.group || '', where: l.where || '', sys: l.sys || '' }; if (l.sec) row.sec = l.sec; if (l.marks) row.marks = l.marks; if (l.at && l.at.length > 1) row.at = l.at;
    if (i == null) { at.set(k, cur.length); cur.push(row); n++; continue; }
    const was = cur[i], pl = ecatJoin(was, row), one = Object.assign({}, was, row, { desc: row.desc || was.desc, group: pl[0].group || was.group, sys: pl[0].sys, where: pl.length > 1 ? row.where || was.where || '' : pl[0].where, qty: Math.round(pl.reduce((a, p) => a + (num(p.qty) || 0), 0) * 100) / 100 || 1 }); delete one.at; if (pl[0].sec) one.sec = pl[0].sec; if (pl.length > 1) one.at = pl; cur[i] = one; }
  DB.put('truck', truckId, { build: cur, buildAt: Date.now() });
  const model = [t.f.make, t.f.model].filter(Boolean).join(' '), ix = partIndex();           // parts you already carry now know they fit this model
  if (model) for (const l of lines) { const p = ix.byPn.get(normPn(l.pn)); if (p && !(p.f.fitsModels || []).includes(model)) DB.put('part', p.id, { fitsModels: (p.f.fitsModels || []).concat(model) }); }
  return n;
}
const ecatCount = (p) => p.tot + (p.tot === 1 ? ' part line' : ' part lines') + ' in the print, for ' + p.lines.length + ' different numbers' + (p.lines.some((l) => l.at && l.at.length > 1) ? '. ' + p.lines.filter((l) => l.at && l.at.length > 1).length + (p.lines.filter((l) => l.at && l.at.length > 1).length === 1 ? ' of them is' : ' of them are') + ' used in more than one place' : '') + (p.soft ? '. ' + p.soft + ' more are computer settings, not parts' : '') + '.';
// what the last read had against what was saved, so a part left behind is never a surprise
const ecatSumLine = (t) => { const s = t.f.buildSum; if (!s || !(t.f.build || []).length) return ''; const n = (s.left || []).length; return '<div class="muted small">The last read had ' + s.nums + ' different numbers and ' + (n || s.miss ? s.saved + ' were saved.' : 'all were saved.') + (n ? ' Left off: ' + s.left.slice(0, 12).map(esc).join(', ') + (n > 12 ? ' and ' + (n - 12) + ' more' : '') + '.' : '') + (s.miss ? ' ' + s.miss + (s.miss === 1 ? ' line' : ' lines') + ' could not be read.' : '') + '</div>'; };
let ECAT_PLAN = null;
function ecatReview(truckId, parsed, from) {
  const t = DB.get(truckId), mine = normPn(t.f.vin), other = parsed.vin && mine.length === 17 && parsed.vin !== mine; ECAT_PLAN = { truckId, lines: parsed.lines.map((l) => Object.assign({ on: l.sure !== false }, l)) }; const missed = parsed.missed || [], short = parsed.sent ? Math.max(0, parsed.sent - parsed.tot - parsed.soft) : missed.length; const unsure = parsed.lines.filter((l) => l.sure === false).length;
  const ix = partIndex(), have = new Set((t.f.build || []).map((b) => normPn(b.pn))); let last = null;
  sheet('Parts from ECAT for ' + titleOf(t), (!parsed.lines.length ? '<div class="banner">No part numbers could be read from ' + esc(from) + '. If this is a scanned picture rather than text, try copying the list in ECAT and using Paste instead.</div>' : '<div class="muted">' + (parsed.lines.length - unsure) + ' part numbers read from ' + esc(from) + '.' + (unsure ? ' ' + unsure + ' more ' + (unsure === 1 ? 'is' : 'are') + ' left unticked because the app is not sure ' + (unsure === 1 ? 'it is a part number' : 'they are part numbers') + '. Tick any that are.' : ' Untick anything that is not a part on this truck.') + '</div><div class="muted small">Saving keeps these on the truck only. Nothing is added to your parts list; each part has its own Add button on the truck.</div>' + (parsed.tot ? '<div class="muted small">' + ecatCount(parsed) + '</div>' : '') +
    (short ? '<div class="banner">' + short + (short === 1 ? ' line' : ' lines') + ' could not be read, so ' + (short === 1 ? 'it is' : 'they are') + ' not in this list. Look ' + (short === 1 ? 'it' : 'them') + ' up in ECAT.' + (missed.length ? '<br>' + missed.slice(0, 8).map(esc).join('<br>') : '') + '</div>' : '')) +
    (other ? '<div class="banner">This list names VIN ' + esc(vin8(parsed.vin)) + ', but this truck is ' + esc(vin8(t.f.vin)) + '. Check it is the right truck before saving.</div>' : parsed.vin && mine.length !== 17 ? (!mine || normPn(parsed.vin).endsWith(mine) ? '<div class="muted small">The list names the full VIN, ending ' + esc(vin8(parsed.vin)) + '. It is saved on the truck, and the year, make, model and the rest are read from it.</div>' : '<div class="banner">This list names a VIN ending ' + esc(vin8(parsed.vin)) + ', but this truck is ' + esc(vin8(t.f.vin)) + '. Check it is the right truck before saving. Its VIN is left as it is.</div>') : '') +
    (parsed.esn && normPn(parsed.esn) !== normPn(t.f.esn) ? '<label class="row" style="cursor:pointer"><input type="checkbox" name="esn"' + (!String(t.f.esn || '').trim() ? ' checked' : '') + ' style="width:20px;height:20px;flex:none"><span class="grow"><div class="t">Put engine serial ' + esc(parsed.esn) + ' on this truck</div><div class="s">' + (String(t.f.esn || '').trim() ? 'It has ' + esc(t.f.esn) + ' now.' : 'Read from the list. The engine parts can then be looked up by it.') + '</div></span></label>' : '') +
    ((t.f.build || []).length && parsed.lines.length ? '<label class="row" style="cursor:pointer"><input type="checkbox" name="replace"' + (ecatOld(t) || ecatMarked(t) || ecatUnsorted(t) ? ' checked' : '') + ' style="width:20px;height:20px;flex:none"><span class="grow"><div class="t">Replace this truck\'s list with this one</div><div class="s">' + (ecatOld(t) ? 'Its list was read by an earlier version of the reader, which took some notes for headings. Replacing it sorts the parts by system.' : ecatMarked(t) ? 'Its list was read before the app knew the S, E and V marks after the quantity, so some quantities are wrong and some descriptions end in them. Replacing it fixes that.' : ecatUnsorted(t) ? 'Its list was read before the app kept ECAT\'s section codes. Replacing it puts more parts in the right place on the X-Ray.' : 'Leave unticked to add these to the ' + (t.f.build || []).length + ' parts already on it.') + '</div></span></label>' : '') +
    '<div class="list">' + ECAT_PLAN.lines.map((l, i) => [l, i]).sort((a, b) => (a[0].sure === false ? 0 : 1) - (b[0].sure === false ? 0 : 1) || a[1] - b[1]).map(([l, i]) => { const head = l.sure === false ? 'Need a look: tick the real parts' : l.group || '', g = head !== last ? '<div class="group"><span>' + esc((last = head) || 'Parts') + '</span></div>' : '', p = ix.byPn.get(normPn(l.pn)); return g + '<label class="row" style="cursor:pointer"><input type="checkbox" data-c="ecat-line" data-ix="' + i + '"' + (l.sure !== false ? ' checked' : '') + ' style="width:20px;height:20px;flex:none"><span class="grow"><div class="t pn">' + esc(l.pn) + '</div><div class="s two">' + esc(l.desc + (l.where ? '  (' + l.where.toLowerCase() + ')' : '')) + '</div></span><span class="r">' + (l.qty > 1 ? '<div class="num">×' + l.qty + '</div>' : '') + (l.sure === false ? pill(l.why || 'not sure', 'warn') : have.has(normPn(l.pn)) ? pill('already on it') : p ? pill('in your parts', 'ok') : '') + '</span></label>'; }).join('') + '</div>', { big: true, saveLabel: parsed.lines.length ? 'Save on this truck' : 'Close', onSave: (v) => {
      const lines = ECAT_PLAN.lines.filter((l) => l.on); if (!lines.length) { closeSheet(); return; }
      // the full VIN from the print, when the truck has only its last 8 (or none) and they match; then the year, make, model and the rest are read from it
      const replace = !!v.replace && v.replace !== 'off', n = fileEcat(truckId, lines, replace); if (parsed.tot) DB.put('truck', truckId, { buildSum: { lines: parsed.tot, nums: parsed.lines.length, saved: lines.length, left: parsed.lines.filter((l) => !(ECAT_PLAN.lines.find((x) => x.pn === l.pn) || {}).on).map((l) => l.pn).slice(0, 60), miss: short } }); if (parsed.vin && mine.length !== 17 && (!mine || normPn(parsed.vin).endsWith(mine))) { DB.put('truck', truckId, { vin: parsed.vin, vinAt: 0 }); if (typeof vinAuto === 'function') vinAuto(truckId); } if (v.esn === true && parsed.esn) DB.put('truck', truckId, { esn: parsed.esn });
      closeSheet(); render(); toast(replace ? 'This truck\'s list replaced: ' + n + ' parts' : n + ' new on this truck' + (lines.length - n ? ', ' + (lines.length - n) + ' already there' : ''));
    } });
}
CHANGE['ecat-line'] = (el) => { if (ECAT_PLAN) ECAT_PLAN.lines[+el.dataset.ix].on = el.checked; };
PICK.ecat = { accept: 'application/pdf,.pdf,text/plain,.txt,.csv', multiple: true, got: async (files, data) => { let text = ''; sheet('Reading the ECAT list', '<div class="muted">Reading ' + files.length + (files.length === 1 ? ' file' : ' files') + '.</div>'); for (const f of files) text += '\n' + (/\.pdf$/i.test(f.name) || f.type === 'application/pdf' ? await pdfToText(await f.arrayBuffer(), true) : await f.text()); ecatKeepText(data.truck, text); ecatReview(data.truck, parseEcat(text), files.length === 1 ? files[0].name : files.length + ' files'); } };
Object.assign(ACT, {
  'ecat-vin': (el) => { const t = DB.get(el.dataset.id); if (!t) return; if (!t.f.vin) return toast('This truck has no VIN yet. Add it with Edit.'); ecatGo(vin8(t.f.vin), 'Serial'); },
  'ecat-pn': (el) => ecatGo(el.dataset.pn, 'Part number'),
  'ecat-setup': () => ecatSetup('', ''),
  'ecat-add': (el) => sheet('Add parts from ECAT', '<div class="muted">In ECAT, open the parts list you want for this truck and use Print, then choose Save as PDF. Bring that file in here. Or copy the list in ECAT and paste it.</div><div class="tiles">' + (HOST && HOST.pc && DB.get(el.dataset.id) ? '<button class="tile" data-a="ecat-get" data-id="' + el.dataset.id + '">' + ic('sync') + 'Get it from ECAT now</button>' : '') + '<button class="tile" data-a="ecat-file" data-id="' + el.dataset.id + '">' + ic('invoice') + 'Choose the saved PDF</button><button class="tile" data-a="ecat-paste" data-id="' + el.dataset.id + '">' + ic('copy') + 'Paste a copied list</button><button class="tile" data-a="ecat-vin" data-id="' + el.dataset.id + '">' + ic('next') + 'Open ECAT</button></div>'),
  'ecat-get': async (el) => { const t = DB.get(el.dataset.id); if (!t) return; closeSheet();
    if (ECAT_BUSY) return toast(ECAT_BUSY === t.id ? 'ECAT is already reading this truck' : 'ECAT is reading another truck. Try again when it finishes, or press Stop on that truck.');
    if (typeof _pcRunning !== 'undefined' && (_pcRunning || (typeof PCRUN !== 'undefined' && PCRUN.on))) return toast('A PACCAR lookup is using the PACCAR window. Try again when it finishes.');
    // no VIN the app can take ECAT's serial from: ask for it, and keep it on the truck when it has no VIN
    const serial = el.dataset.serial || ecatSerial(t);
    if (!serial) return sheet('ECAT serial for this truck', '<div class="muted">ECAT looks a truck up by the last 8 of its VIN, like 7J173210. Type them here, or the full VIN.</div>' + field({ k: 'serial', label: 'Last 8 of the VIN', ph: '7J173210' }, vin8(t.f.vin)), { saveLabel: 'Get from ECAT', onSave: (v) => { const s = normPn(v.serial), ok = s.length === 17 ? s.slice(-8) : /^[A-Z0-9]{2}\d{6}$/.test(s) ? s : ''; if (!ok) return 'Type the last 8 of the VIN, like 7J173210'; if (!normPn(t.f.vin)) DB.put('truck', t.id, { vin: s }); closeSheet(); ACT['ecat-get']({ dataset: { id: t.id, serial: ok } }); } });
    ECAT_BUSY = t.id; ECAT_STEP = ''; render(); toast('Asking ECAT for ' + serial + '…');
    const say = (m) => { ECAT_STEP = m; const e = $('ecat-step'); if (e) e.textContent = m; };
    try { const got = await ecatFetch(t, say, serial); ecatKeepText(t.id, got.text); ECAT_BUSY = ''; ECAT_STEP = ''; render(); ecatReview(t.id, Object.assign(parseEcat(got.text), { sent: got.n }), 'ECAT, serial ' + got.serial); }
    catch (e) { const at = ECAT_STEP; ECAT_BUSY = ''; ECAT_STEP = ''; render(); const m = String((e && e.message) || e); if (!/^Stopped\.?$/.test(m)) ecatTraceSheet(m); else if (ECAT_TRACE.length > 4) ecatTraceSheet('You pressed Stop' + (at ? ' while it said: ' + at : '') + '.'); else toast('ECAT read stopped'); } },
  // a look at the PACCAR window while it reads, to see what ECAT is showing; Back to CRM Offline (or closing it on the PC) returns, and the read carries on
  'ecat-peek': () => { if (HOST && HOST.pc) HOST.pc.show(true); },
  'ecat-text': (el) => { const t = DB.get(el.dataset.id), k = t && ecatTextFor(t.id); if (!k) return toast('Get from ECAT again first; the text is kept from the last read on this device.'); saveText('ECAT ' + (vin8(t.f.vin) || 'truck') + '.txt', k.text); },
  'ecat-trace-copy': () => { try { navigator.clipboard.writeText(ECAT_TRACE_TEXT); toast('Copied'); } catch (_) { toast('Could not copy on this device. Take a screenshot instead.'); } },
  'ecat-stop': () => { ECAT_STOP = true; toast('Stopping the ECAT read'); },
  'ecat-file': (el) => { closeSheet(); pickFiles('ecat', { truck: el.dataset.id }); },
  'ecat-paste': (el) => sheet('Paste the list from ECAT', '<label class="field"><span>The copied list</span><textarea name="text" style="min-height:40vh" placeholder="Part number, description, quantity on each line"></textarea></label>', { big: true, saveLabel: 'Read it', onSave: (v) => { if (!v.text.trim()) return 'Paste the list first'; ecatReview(el.dataset.id, parseEcat(v.text), 'what you pasted'); } }),
  'ecat-drop': (el) => { const t = DB.get(el.dataset.id); if (!t) return; DB.put('truck', t.id, { build: (t.f.build || []).filter((b) => normPn(b.pn) !== normPn(el.dataset.pn)) }); render(); toast('Taken off this truck\'s list'); },
  'ecat-part': (el) => { const t = DB.get(el.dataset.id), b = (t.f.build || []).find((x) => normPn(x.pn) === normPn(el.dataset.pn)); if (!b) return; const model = [t.f.make, t.f.model].filter(Boolean).join(' '); const p = DB.put('part', null, { pn: b.pn, desc: b.desc, category: b.group || '', fitsModels: model ? [model] : [], src: 'ECAT list for ' + titleOf(t) }); render(); toast('Added to your parts'); return p; },
});

// ---------- ECAT in one press ----------
// ECAT runs in the app's PACCAR window, where you sign in yourself; the app never sees the password. When you press Get from ECAT on a truck,
// the app opens ECAT's search page there, searches the truck's serial (the last eight of its VIN) and reads that one truck's Chassis Print,
// the same page you save as a PDF, then shows it for you to check, as a PDF would be. One page per truck, only when you press.
// This function runs inside the ECAT page, never in this app, so it uses nothing from here.
function ecatReader(serial) {
  if (window !== window.top) return null;
  if (window.__ecatRun && window.__ecatRun.on) return 'busy';
  const T0 = Date.now(), R = window.__ecatRun = { on: true, step: 'search', st: 'Searching ECAT for ' + serial, err: '', said: '', text: '', n: 0, log: [] };
  const secs = () => Math.round((Date.now() - T0) / 1000) + ' s';
  const note = (m) => { R.log.push('at ' + secs() + ': ' + String(m).slice(0, 300)); if (R.log.length > 40) R.log.shift(); };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { let v = null; try { v = fn(); } catch (e) {} if (v) return v; await sleep(300); } return null; };
  const frames = (w, out) => { out.push(w); try { for (let i = 0; i < w.frames.length; i++) frames(w.frames[i], out); } catch (e) {} return out; };
  const quiet = (w) => { try { if (w.__crmQuiet) return; w.__crmQuiet = 1; w.alert = (m) => { R.said = String(m || '').slice(0, 200); note('ECAT said: ' + R.said); }; w.confirm = () => false; w.print = () => {}; } catch (e) {} };
  const words = (w) => { try { const b = w.document.body; return b ? (b.innerText || b.textContent || '') : ''; } catch (e) { return ''; } };
  const where = (w) => { try { return w.location.pathname.split('/').pop(); } catch (e) { return '?'; } };
  const digits = String(serial).replace(/\D/g, '').slice(-6);
  const txt = (e) => String(e.textContent || '').replace(/\s+/g, ' ').trim();
  // the print as the saved PDF lays it out: headings and notes at the left, a part as its number, a wide gap, the description and the quantity
  const lay = (doc) => { const out = []; let n = 0; for (const k of Array.from(doc.body ? doc.body.children : [])) { const c = String(k.className || '');
      if (c === 'BOM' || c === 'Remark') { const t = txt(k); if (t) out.push('     ' + t); }
      else if (c === 'row') { const q = Array.from(k.children).map(txt); if (q[0]) { const more = q.slice(2).filter(Boolean).join('  '); out.push('     ' + q[0] + ' '.repeat(Math.max(2, 24 - q[0].length)) + (q[1] || '') + (more ? '  ' + more : '')); n++; } } }
    return { text: out.join('\n'), n, bom: doc.querySelectorAll('div.BOM').length }; };
  (async () => {
    try {
      frames(window, []).forEach(quiet);
      const d = await waitFor(() => { const x = window.frames.data && window.frames.data.document; return x && x.querySelector('[name=serial0]') ? x : null; }, 20000);
      if (!d) { R.err = 'nosearch'; note('no search box; frames: ' + frames(window, []).map(where).join(', ')); return; }
      const box = d.querySelector('[name=serial0]'); box.value = serial;
      const btn = Array.from(d.querySelectorAll('input[type=button],button')).find((b) => /^search$/i.test(String(b.value || b.textContent || '').trim()));
      if (btn) btn.click(); else if (box.form.requestSubmit) box.form.requestSubmit(); else box.form.submit();
      note('searched ' + serial + (btn ? ' with the Search button' : ' by the form'));
      R.step = 'chassis'; R.st = 'Waiting for ECAT to open chassis ' + digits;
      // the chassis is open when one of ECAT's frames names it, and its parts list frame has loaded
      const bt = await waitFor(() => { frames(window, []).forEach(quiet); if (R.said) return 'said'; const all = frames(window, []); const named = all.some((w) => new RegExp('Chassis:\\s*0*' + digits + '\\b').test(words(w)));
        const toc = all.find((w) => /BOMTOC/i.test(where(w))); return named && toc ? toc : null; }, 40000);
      if (!bt || bt === 'said') { R.err = R.said ? 'said' : 'nochassis'; note('chassis not shown; frames: ' + frames(window, []).map((w) => where(w) + ' ' + words(w).replace(/\s+/g, ' ').slice(0, 60)).join(' | ')); return; }
      note('chassis open');
      R.step = 'print'; R.st = 'Asking ECAT for the Chassis Print';
      const url = bt.location.pathname.replace(/[^/]*$/, '') + 'PrintChassis.asp';
      // 1. the page as it comes from ECAT
      // ECAT makes the whole print before it sends it; given 3 minutes, and read as it arrives so the app can say how much has come
      const AC = bt.AbortController || window.AbortController, ac = AC ? new AC() : null; let late = false; const tm = setTimeout(() => { late = true; if (ac) ac.abort(); }, 180000);
      let r, html = '';
      try {
        r = await bt.fetch(url, ac ? { credentials: 'include', signal: ac.signal } : { credentials: 'include' }); note('ECAT answered ' + r.status + ' for the print');
        const parts = []; let kb = 0;
        if (r.body && r.body.getReader) { const rd = r.body.getReader(); for (;;) { const c = await rd.read(); if (c.done) break; kb += c.value.length; parts.push(c.value); R.st = 'ECAT has sent ' + Math.round(kb / 1024) + ' KB of the Chassis Print'; } }
        else { const b = new Uint8Array(await r.arrayBuffer()); parts.push(b); kb = b.length; }
        const all = new Uint8Array(kb); let at = 0; for (const c of parts) { all.set(c, at); at += c.length; }
        const named = (/charset=["']?([\w-]+)/i.exec(r.headers.get('content-type') || '') || /<meta[^>]+charset=["']?([\w-]+)/i.exec(new TextDecoder('windows-1252').decode(all.subarray(0, 4096))) || [])[1];
        try { html = new TextDecoder(named || 'utf-8', { fatal: !named }).decode(all); } catch (e) { html = new TextDecoder('windows-1252').decode(all); }
        note('the print came as ' + (named || (/\uFFFD/.test(html) ? 'utf-8 with bad characters' : 'plain text')) + ', ' + Math.round(kb / 1024) + ' KB');
      } catch (e) { if (late) { R.err = 'slow'; note('ECAT did not finish sending the print in 3 minutes' + (html ? ' (' + Math.round(html.length / 1024) + ' KB came)' : '')); return; } throw e; } finally { clearTimeout(tm); }
      R.st = 'Reading the Chassis Print (' + Math.round(html.length / 1024) + ' KB)';
      const doc = new DOMParser().parseFromString(html, 'text/html'); let got = lay(doc);
      note('print page: ' + r.status + ', ' + html.length + ' characters, ' + got.bom + ' sections, ' + got.n + ' parts' + (got.n ? '' : '; it starts: ' + txt(doc.body || doc.documentElement).slice(0, 160)));
      // 2. ECAT's print is put together by its own script (PrintDetail, a line at a time): how it is built, for the record
      if (!got.n) {
        const re = /(function\s+)?PrintDetail\s*\(/g; let mm, calls = 0, first = -1; while ((mm = re.exec(html))) if (!mm[1]) { calls++; if (first < 0) first = mm.index; }
        note('the print is built by its own script: ' + (html.match(/<script/gi) || []).length + ' scripts, ' + calls + ' PrintDetail lines, document.write ' + (/document\.write/i.test(html) ? 'yes' : 'no') + (first >= 0 ? '; the first: ' + html.slice(first, first + 200).replace(/\s+/g, ' ') : ''));
      }
      // 3. let its script build it out of sight: a closed-off copy that cannot load pictures, print, show messages or reach the ECAT window, and hands back only its lines
      if (!got.n && bt.document.body) {
        R.st = 'Putting the Chassis Print together out of sight';
        const tok = 'e' + Math.random().toString(36).slice(2), org = bt.location.origin, abs = org + url; let seen = null;
        const head = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' ' + org + '; style-src \'unsafe-inline\' ' + org + '"><base href="' + abs + '">';
        const tail = '<scr' + 'ipt>(function(){var txt=' + txt.toString() + ';var lay=' + lay.toString() + ';var last=-1,k=0;function go(){var g;try{g=lay(document)}catch(e){g={text:"",n:0,bom:0}}var rd=document.readyState;parent.postMessage({crm:"' + tok + '",n:g.n,bom:g.bom,rd:rd,text:(g.n>0&&g.n===last&&rd!=="loading")?g.text:"",shows:g.n?"":String((document.body&&document.body.textContent)||"").replace(/\\s+/g," ").slice(0,160)},"*");last=g.n;if(++k<90)setTimeout(go,1000)}setTimeout(go,300)})();</scr' + 'ipt>';
        const hear = (e) => { const d = e.data; if (d && d.crm === tok) seen = d; }; bt.addEventListener('message', hear);
        const f = bt.document.createElement('iframe'); f.setAttribute('sandbox', 'allow-scripts'); f.style.cssText = 'position:absolute;left:0;top:0;width:1000px;height:800px;border:0;opacity:0;pointer-events:none;z-index:-1'; f.srcdoc = head + html + tail; bt.document.body.appendChild(f);
        const t1 = Date.now(); let idle = 0;
        while (Date.now() - t1 < 60000) { await sleep(1000); const d = seen; R.st = 'Chassis Print out of sight: ' + (d && d.n ? d.n + ' parts so far' : 'putting it together') + ', ' + Math.round((Date.now() - t1) / 1000) + ' s';
          if (d && d.text) { got = { text: d.text, n: d.n, bom: d.bom }; break; } if (d && !d.n && d.rd === 'complete') { if (++idle >= 6) break; } else idle = 0; }
        bt.removeEventListener('message', hear); try { f.remove(); } catch (e) {}
        note('print put together out of sight in ' + Math.round((Date.now() - t1) / 1000) + ' s: ' + (seen ? seen.bom + ' sections, ' + seen.n + ' parts, ' + seen.rd + (seen.n ? '' : '; it shows: ' + seen.shows) : 'no answer from it'));
      }
      // 4. still nothing: read the lines straight out of its script, the text of each PrintDetail line and whether it is a heading or a part
      if (!got.n) {
        const yes = (a) => !!a && /^(true|1|-1)$/i.test(a.raw);
        const plain = (s) => { const d = doc.createElement('div'); d.innerHTML = String(s).replace(/<\/(div|td|th|span|p|li)>/gi, '$&   ').replace(/<br\s*\/?>/gi, '   '); return String(d.textContent || '').replace(/ /g, ' '); };
        const args = (s, i) => { const out = []; let str = '', raw = '', depth = 0;
          while (i < s.length) { const c = s[i];
            if (c === '"' || c === "'") { let j = i + 1, v = ''; while (j < s.length && s[j] !== c) { if (s[j] === '\\') { const e = s[j + 1]; if (e === 'x') { v += String.fromCharCode(parseInt(s.substr(j + 2, 2), 16)); j += 4; } else if (e === 'u') { v += String.fromCharCode(parseInt(s.substr(j + 2, 4), 16)); j += 6; } else { v += e === 'n' ? '\n' : e === 't' ? '\t' : e === 'r' ? '' : e; j += 2; } } else v += s[j++]; } str += v; raw += s.slice(i, j + 1); i = j + 1; continue; }
            if (c === '(' || c === '[') depth++;
            else if (c === ')' || c === ']') { if (depth === 0) { out.push({ str, raw: raw.trim() }); return out; } depth--; }
            else if (c === ',' && depth === 0) { out.push({ str, raw: raw.trim() }); str = ''; raw = ''; i++; continue; }
            raw += c; i++; }
          return null; };
        const out = []; let n = 0, bom = 0; const re = /(function\s+)?PrintDetail\s*\(/g; let mm;
        while ((mm = re.exec(html))) { if (mm[1]) continue; const a = args(html, re.lastIndex); if (!a || !a.length) continue; const t = plain(a[0].str).trim(); if (!t) continue;
          if (yes(a[1])) { out.push('     ' + t); bom++; }
          else if (yes(a[2])) { let pn, desc, qty = '', marks = ''; const seg = t.split(/\s{2,}|\s*[|\t~]\s*/).filter(Boolean), mk = (w) => { while (w.length > 2 && /^[A-Z]$/.test(w[w.length - 1])) marks = w.pop() + (marks ? ' ' + marks : ''); };
            if (seg.length >= 2) { pn = seg[0]; const w = seg.slice(1).join(' ').split(/\s+/); mk(w); if (w.length >= 2 && /^\d{1,4}$/.test(w[w.length - 1])) qty = w.pop(); else if (marks) { w.push(...marks.split(' ')); marks = ''; } desc = w.join(' '); }
            else { const w = t.split(/\s+/); pn = w.shift(); mk(w); if (w.length >= 2 && /^\d{1,4}$/.test(w[w.length - 1])) qty = w.pop(); else if (marks) { w.push(...marks.split(' ')); marks = ''; } desc = w.join(' '); }
            out.push('     ' + pn + ' '.repeat(Math.max(2, 24 - pn.length)) + desc + (qty ? '  ' + qty : '') + (marks ? '  ' + marks : '')); n++; }
          else out.push('     ' + t); }
        note('read straight from its script: ' + bom + ' sections, ' + n + ' parts');
        if (n) got = { text: out.join('\n'), n, bom };
      }
      R.text = got.text; R.n = got.n; if (!R.n) R.err = 'empty';
    } catch (e) { R.err = String((e && e.message) || e).slice(0, 200); note('stopped: ' + R.err); } finally { R.on = false; }
  })();
  return 'started';
}
let ECAT_BUSY = '', ECAT_STEP = '';
const ECAT_HOME_DEF = 'https://ecat.lob.paccar.net/webecat/kw/webecat.cfm?BrowserE=0&IViewer=0';
const ecatHome = () => { const u = ecatUrl(); return /^https:\/\/ecat\.lob\.paccar\.net\/webecat\/[a-z]+\/webecat\.cfm/i.test(u) ? u.replace(/#.*$/, '') : ECAT_HOME_DEF; };
// ECAT's serial for a truck: the last eight of its VIN ("7J173210")
const ecatSerial = (t) => { const v = normPn(t.f.vin); return v.length === 17 ? v.slice(-8) : /^[A-Z0-9]{2}\d{6}$/.test(v) ? v : ''; };
const pcWithin = (pr, ms) => Promise.race([pr, new Promise((res) => setTimeout(() => res(null), ms))]);
let ECAT_STOP = false;
async function pcEvalTop(js) { const r = await pcWithin(HOST.pc.eval(js), 20000); const a = (Array.isArray(r) ? r : [r]).filter((x) => x != null); return a.length ? a[0] : null; }
// what the last ECAT run saw, step by step, to show when it does not work (addresses without their query, no logins, no codes)
let ECAT_TRACE = [];
const ecatNote = (m) => { ECAT_TRACE.push(new Date().toTimeString().slice(0, 8) + '  ' + String(m).slice(0, 400)); if (ECAT_TRACE.length > 80) ECAT_TRACE.shift(); };
let ECAT_RESET = false;
if (typeof window !== 'undefined') window.__pcSaid = (m) => { ecatNote('The PACCAR window said: ' + m); if (/session|logged back/i.test(m)) ECAT_RESET = true; };
// PACCAR's code from Microsoft Authenticator: asked of you in the app, typed into PACCAR's page, never kept
function askSiteCode(title, text, stopped) {
  return new Promise((res) => {
    const o = { saveLabel: 'Send the code', onSave: (v) => { const c = String(v.code || '').replace(/\s/g, ''); if (c.length < 4) return 'Type the code'; closeSheet(); res(c); } };
    sheet(title, '<div class="muted">' + esc(text) + '</div>' + field({ k: 'code', label: 'Code', ph: '123456' }), o);
    setTimeout(() => { const i = document.querySelector('#sheet [name=code]'); if (i) { i.setAttribute('inputmode', 'numeric'); i.setAttribute('autocomplete', 'one-time-code'); try { i.focus(); } catch (_) {} } }, 50);
    const watch = setInterval(() => { if (SHEET !== o || stopped()) { clearInterval(watch); res(null); } }, 400);
  });
}
function ecatAskCode(again) { return askSiteCode('Code for PACCAR', (again ? 'PACCAR did not take that code. ' : '') + 'PACCAR wants a code from Microsoft Authenticator. Open Authenticator and type the 6-digit code for PACCAR here.', () => ECAT_STOP); }
async function ecatFetch(t, say, asked) {
  const pc = HOST && HOST.pc; if (!pc) throw new Error('Getting the list straight from ECAT works in the installed phone and PC apps. Here, save the Chassis Print as a PDF and add that.');
  const serial = normPn(asked || '') || ecatSerial(t); if (!serial) throw new Error('This truck needs its VIN, or the last 8 of it, before ECAT can be asked.');
  ECAT_STOP = false; ECAT_RESET = false; ECAT_TRACE = []; ecatNote('Get from ECAT for serial ' + serial);
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(), creds = await paccarCreds(); let shown = false, p = null, readAt = Date.now(), pageLog = [], loginAt = 0, chose = 0, codes = 0, codeAt = 0, lastSt = '';
  const show = (m) => { if (!shown) { pc.show(true); shown = true; } say(m); ecatNote('Window shown: ' + m); };
  ecatNote(creds ? 'Login to use: ' + (creds.from || 'the PACCAR login saved on this device') : 'No PACCAR login saved');
  if (creds && pc.creds) pc.creds(creds.user, creds.pass);
  try {
    for (let attempt = 1; ; attempt++) {
      await pc.load(ecatHome()); ecatNote('Opened ECAT' + (attempt > 1 ? ' again' : ''));
      let started = false, onEcat = 0;
      while (!started) {
        if (Date.now() - t0 > 8 * 60000) throw new Error(shown ? 'ECAT was not open within a few minutes. Press Get from ECAT again when you are ready.' : 'ECAT did not open. Check the connection.');
        if (ECAT_STOP) throw new Error('Stopped.');
        await nap(1500); const info = (await pcWithin(pc.info(), 15000)) || { loading: true, url: '' }; if (info.loading) continue;
        const where = (() => { try { const u = new URL(info.url); return u.hostname.toLowerCase() + u.pathname; } catch (_) { return ''; } })(), host = where.split('/')[0];
        const st = host === 'ecat.lob.paccar.net' ? await pcEvalTop("(function(){if(window!==window.top)return null;try{var d=window.frames.data&&window.frames.data.document;if(d&&d.querySelector('[name=serial0]'))return 'search';}catch(e){}return 'wait';})()") : 'away';
        if (st + where !== lastSt) { lastSt = st + where; ecatNote('Window at ' + where + ' (' + (st === 'search' ? 'ECAT search page' : st === 'wait' ? 'ECAT, not ready' : 'not ECAT') + ')'); }
        if (st === 'search') { const r = await pcEvalTop('(' + ecatReader.toString() + ')(' + JSON.stringify(serial) + ')'); if (r === 'started' || r === 'busy') { started = true; readAt = Date.now(); p = null; pageLog = []; ecatNote('Reading started'); if (shown) { pc.show(false); shown = false; } } continue; }
        if (!onEcat) onEcat = Date.now();
        if (shown) continue;
        // PACCAR's sign-in, then its second step: the authenticator app is chosen, and its code asked of you here
        const mfa = (await pcIn(PCX.MFA)).find(Boolean) || '', login = !mfa && (await pcIn(PCX.STATE)).some((x) => x && x.login);
        if (mfa === 'choose') { if (chose < 2) { chose++; ecatNote('Chose Authenticator App'); say('Choosing the authenticator app for PACCAR'); await pcIn(PCX.MFA_CHOOSE); onEcat = Date.now(); } else show('Choose Authenticator App in the window that opened. The app carries on by itself after.'); continue; }
        if (mfa === 'code') { if (codeAt && Date.now() - codeAt < 12000) continue; if (codes < 2) { say('Waiting for your code from Microsoft Authenticator'); ecatNote('Asked you for the code'); const code = await ecatAskCode(codes > 0); if (!code) throw new Error('Stopped.'); codes++; codeAt = Date.now(); say('Sending the code to PACCAR'); ecatNote('Typed the code in'); await pcIn(PCX.MFA_CODE, [code]); onEcat = Date.now(); } else show('PACCAR did not take the codes. Finish signing in in the window that opened. The app carries on by itself after.'); continue; }
        // typed in once with the PACCAR PORTAL login from the Logins page, never again in the same run, so a wrong password cannot lock the account
        if (login && creds && !loginAt) { say('Signing in to PACCAR with ' + (creds.from ? 'the ' + creds.from + ' login' : 'the saved login')); ecatNote('Typed the login in'); await pcIn(PCX.LOGIN, [creds.user, creds.pass]); loginAt = Date.now(); onEcat = Date.now(); continue; }
        if (login && loginAt && Date.now() - loginAt > 15000) { show('PACCAR did not take the ' + (creds.from || 'saved') + ' login. Sign in in the window that opened, and check the login on the Logins page. The app carries on by itself once ECAT is open.'); continue; }
        if (login && !creds) { show('Sign in to PACCAR in the window that opened. A login named PACCAR PORTAL on the Logins page lets the app sign in by itself.'); continue; }
        if (Date.now() - onEcat > (st === 'away' ? 20000 : 30000)) show('Sign in to PACCAR in the window that opened. The app carries on by itself once ECAT is open.');
      }
      while (true) {
        if (ECAT_STOP) throw new Error('Stopped.');
        await nap(1500); const mins = Math.floor((Date.now() - readAt) / 60000), sec = Math.round((Date.now() - readAt) / 1000) % 60; say((p && p.st ? p.st : 'Opening ' + serial + ' in ECAT') + ', ' + (mins ? mins + ' min ' : '') + sec + ' s');
        const j = await pcEvalTop('(function(){if(window!==window.top)return null;var R=window.__ecatRun;return R?JSON.stringify({on:R.on,step:R.step,st:R.st,err:R.err,said:R.said,n:R.n,len:R.text.length,log:R.log}):""})()');
        let q = null; try { q = JSON.parse(j || 'null'); } catch (_) { q = null; }
        if (q) { p = q; pageLog = q.log || pageLog; }
        if (Date.now() - readAt > 7 * 60000) throw new Error('ECAT was still not done after 7 minutes' + (p && p.st ? ' (last: ' + p.st + ')' : '') + '.');
        if (!q) { if (Date.now() - t0 > 12 * 60000) throw new Error('Lost track of the ECAT page.'); continue; }
        if (!p.on) break;
      }
      for (const l of pageLog) ecatNote('ECAT page: ' + l); pageLog = [];
      // "Your session information is missing. You will be logged back into ECAT": ECAT starts itself over, so the app does too, once
      if (attempt < 2 && ((p.err === 'said' && /session|logged back|log ?in/i.test(p.said || '')) || p.err === 'empty' || (p.err === 'nochassis' && ECAT_RESET))) { ecatNote('ECAT ' + (p.err === 'empty' ? 'gave an empty print' : 'started its session over') + '; trying once more'); ECAT_RESET = false; continue; }
      if (p.err) throw new Error(p.err === 'said' ? 'ECAT said: ' + p.said : p.err === 'nochassis' ? 'ECAT did not open serial ' + serial + '. Check the VIN on this truck.' : p.err === 'empty' ? 'ECAT\'s Chassis Print for ' + serial + ' came back without parts.' : p.err === 'nosearch' ? 'ECAT\'s search page did not open.' : p.err === 'slow' ? 'ECAT did not finish sending the Chassis Print for ' + serial + ' within 3 minutes.' : 'ECAT: ' + p.err);
      let text = ''; for (let i = 0; i < p.len; i += 60000) text += (await pcEvalTop('(function(){if(window!==window.top)return null;return window.__ecatRun.text.slice(' + i + ',' + (i + 60000) + ')})()')) || '';
      ecatNote('Read ' + p.n + ' parts'); return { text, n: p.n, serial };
    }
  } catch (e) { for (const l of pageLog) ecatNote('ECAT page: ' + l); ecatNote('Stopped: ' + ((e && e.message) || e)); throw e; } finally { if (shown) { try { pc.show(false); } catch (_) {} } }
}
// shown when Get from ECAT does not work: what it saw, to copy or screenshot
function ecatTraceSheet(msg) {
  const text = 'Get from ECAT, build ' + (typeof BUILD_NO !== 'undefined' ? BUILD_NO : '?') + '\n' + msg + '\n\n' + ECAT_TRACE.join('\n');
  sheet('Get from ECAT stopped', '<div class="banner">' + esc(msg) + '</div><div class="muted small">What the app saw in the PACCAR window, step by step. Copy it or take a screenshot to show what happened. No passwords or codes are in it.</div><pre class="small" style="white-space:pre-wrap;word-break:break-word;user-select:text">' + esc(ECAT_TRACE.join('\n')) + '</pre><div class="row-btns"><button class="btn" data-a="ecat-trace-copy">Copy</button></div>');
  ECAT_TRACE_TEXT = text;
}
let ECAT_TRACE_TEXT = '';
// on the truck: its parts as looked up in ECAT. They stay on the truck; a part joins your parts list only with its own button.
// A long list opens as its sections (like ECAT's own index): tap one to see its parts. Searching looks through all of them.
const B_FOLD = { id: '', open: new Set() }, B_PICK = { id: '', pns: [], qty: new Map() };
let B_HITS = {};      // how often each section has been opened on this device: the ones you use most are offered first
async function loadEcatHits() { try { B_HITS = (await DISK.kvGet('bgroupHits')) || {}; } catch (_) {} }
// Lists read by the reader before it knew the Chassis Print's sections took note lines for headings: the end of a long description
// ("18 NPTF)"), a thread size, a spec ("17.3 DEG TIE ROD ARM ANGLE"), a marked note ("STEER AXLE BEAM *1*"). Those are not
// sections: their parts are shown under the heading before them. Banner headings lose their stars.
function ecatJunkHead(g) {
  const s = String(g || '').trim(), opens = (s.match(/\(/g) || []).length, shuts = (s.match(/\)/g) || []).length;
  if (!s) return false;
  if (opens !== shuts || /^\(/.test(s)) return true;
  if (/\b\d+\/\d+-\d+|\bNPTF?\b|\bUN[CF]\b|\b\d+-\d+ NF\b/i.test(s)) return true;
  if (/\*\d+\*\s*$/.test(s) || /^\d+(\.\d+)?\s*DEG\b/i.test(s) || /^#/.test(s)) return true;
  if (/^(COMPATIBLE|THIS ORDER IS\b|SALES CHANGE ORDER\b|NOTE\b|SEE\b|REF\b)/i.test(s)) return true;
  return false;
}
// the last ECAT read's text, kept on this device only (never synced), so it can be saved as a file and looked at
let ECAT_TEXT = null, _ecatTextLoading = false;
function ecatKeepText(id, text) { ECAT_TEXT = { id, at: Date.now(), text: String(text || '') }; try { if (typeof DISK !== 'undefined' && DISK) DISK.kvSet('ecatText', ECAT_TEXT); } catch (_) {} }
function ecatTextFor(id) { if (ECAT_TEXT) return ECAT_TEXT.id === id && ECAT_TEXT.text ? ECAT_TEXT : null; if (!_ecatTextLoading && typeof DISK !== 'undefined' && DISK) { _ecatTextLoading = true; Promise.resolve(DISK.kvGet('ecatText')).then((v) => { ECAT_TEXT = v && v.text ? v : { id: '', text: '' }; if (ECAT_TEXT.id) render(); }).catch(() => { ECAT_TEXT = { id: '', text: '' }; }); } return null; }
// parts filed under Other sections by a reader that did not know PACCAR's usual ranges: worth reading again
const ecatUnsorted = (t) => { const b = t.f.build || [], n = b.filter((x) => x.sys === 'OTHER SECTIONS').length; return (n >= 20 && n >= b.length * 0.15) || (b.length >= 50 && b.some((x) => x.sys) && !b.some((x) => x.sec)) ? Math.max(n, 1) : 0; };
// a list read before the app knew ECAT's marks after the quantity ("Hex Bolt (M6 x 1.00 x 20mm) 2 S V"), or with a broken character from the wrong character set
const ecatMarked = (t) => (t.f.build || []).filter((b) => /\s\d{1,4}(\s[A-Z])+$/.test(b.desc || '') || /\uFFFD/.test(b.desc || '')).length >= 3;
const ecatHead = (g) => String(g || '').replace(/^[\s*]+|[\s*]+$/g, '').replace(/\s+/g, ' ');
// the heading each part is shown under; only for lists without systems (a list read from a real Chassis Print has systems and is left as it is)
function ecatGroups(build) {
  if (build.some((b) => b.sys)) return null;
  const out = new Map(); let last = '';
  for (const b of build) { const g = b.group || ''; if (!ecatJunkHead(g)) last = ecatHead(g); out.set(b, last); }
  return out;
}
// a list read the old way: no systems, and several note lines taken for headings
const ecatOld = (t) => { const b = t.f.build || []; if (b.length < 40 || b.some((x) => x.sys)) return false; return new Set(b.map((x) => x.group || '').filter(ecatJunkHead)).size >= 3; };
function buildRows(t) {
  const build = t.f.build || [], words = (S.f.bq || '').toLowerCase().split(/\s+/).filter(Boolean), ix = partIndex(), flat = (x) => x.replace(/[^a-z0-9]/g, '');
  if (B_FOLD.id !== t.id) { B_FOLD.id = t.id; B_FOLD.open = new Set(); } if (B_PICK.id !== t.id) { B_PICK.id = t.id; B_PICK.pns = []; }
  const alts = words.length ? termAlts(S.f.bq || '') : [], used = new Set(), textOf = (b) => (b.pn + ' ' + b.desc + ' ' + (b.group || '') + ' ' + (b.sys || '') + ' ' + (b.where || '')).toLowerCase();
  const hit = (b) => { const text = textOf(b), f = flat(text); if (words.every((w) => text.includes(w) || (flat(w).length >= 3 && f.includes(flat(w))))) return true; for (const a of alts) if (textHasWords(text, a.words)) { used.add(a); return true; } return false; };
  const seq = build.some((b) => b.sys) ? build.flatMap((b) => (b.at && b.at.length > 1 ? b.at.map((a) => Object.assign({}, b, { sys: a.sys, group: a.group, where: a.where, qty: a.qty || 1 })) : [b])) : build, rows = seq.filter(hit);   // a number used in two places is listed in both
  // a list read from a real Chassis Print knows each part's system (AIR BRAKE PIPING, CAB COMPONENTS): those thirty or so are what folds, with the sections as headings inside
  const bySys = build.some((b) => b.sys), tidy = ecatGroups(build), fold = (b) => (bySys ? b.sys || 'OTHER SECTIONS' : tidy ? tidy.get(b) : b.group || '');
  const counts = new Map(); for (const b of rows) counts.set(fold(b), (counts.get(fold(b)) || 0) + 1);
  const folding = !words.length && build.length > 150 && counts.size > 1, mine = t.f.company ? ix.sold : null, bought = (pn) => { if (!mine) return null; const a = (mine.get(normPn(pn)) || []).filter((x) => x.company === t.f.company); return a.length ? a.reduce((m, x) => (String(x.date || '') > String(m.date || '') ? x : m), a[0]) : null; };
  let last = null, lastSub = null, shown = 0, left = 0, out = '';
  // parts of one system are kept together even where the print returns to it later
  const ordered = bySys || tidy ? (() => { const first = new Map(); rows.forEach((b, i) => { if (!first.has(fold(b))) first.set(fold(b), i); }); return rows.map((b, i) => [first.get(fold(b)), i, b]).sort((x, y) => x[0] - y[0] || x[1] - y[1]).map((x) => x[2]); })() : rows;
  for (const b of ordered) {
    const gk = fold(b);
    if (gk !== last) { last = gk; lastSub = null; const isOpen = !folding || B_FOLD.open.has(gk); out += folding ? '<button class="group fold' + (isOpen ? ' open' : '') + '" data-a="bgroup" data-g="' + esc(gk) + '"><span>' + esc(gk || 'Parts') + '</span><span>' + counts.get(gk) + '</span></button>' : '<div class="group"><span>' + esc(gk || 'Parts') + '</span></div>'; }
    if (folding && !B_FOLD.open.has(gk)) continue;
    if (shown >= S.limit) { left++; continue; } shown++;
    if (bySys && (b.group || '') !== lastSub) { lastSub = b.group || ''; if (lastSub) out += '<div class="group sub"><span>' + esc(lastSub) + '</span></div>'; }
    const p = ix.byPn.get(normPn(b.pn)), was = bought(b.pn), picked = B_PICK.pns.includes(b.pn);
    out += '<div class="row' + (picked ? ' picked' : '') + '">' + (p ? '<button class="grow" data-a="open" data-t="part" data-id="' + p.id + '">' : '<button class="grow" data-a="bopen" data-id="' + t.id + '" data-pn="' + esc(b.pn) + '" title="Open this part: stock, price and where to check it">') + '<div class="t pn">' + esc(b.pn) + '</div><div class="s two">' + esc(b.desc + (b.where ? '  (' + b.where.toLowerCase() + ')' : '')) + '</div></button>' +
      '<span class="r">' + (b.qty > 1 ? '<span class="num">×' + b.qty + '</span> ' : '') + (was ? pill('bought ' + niceDate(was.date), 'ok') : p ? (p.f.price ? '<span class="num">' + money(p.f.price) + '</span>' : pill('in your parts', 'ok')) : '') + '</span>' +
      '<button class="btn sm' + (picked ? ' ink' : '') + '" data-a="bpick" data-id="' + t.id + '" data-pn="' + esc(b.pn) + '" title="Pick this part for a quote">' + (picked ? ic('check') : '') + '<span>Quote</span></button>' +
      (p ? '' : '<button class="btn sm" data-a="ecat-part" data-id="' + t.id + '" data-pn="' + esc(b.pn) + '" title="Add this one to your parts list">' + ic('plus') + '<span class="wide-only">Add to my parts</span><span class="narrow-only">My parts</span></button>') +
      '<button class="icon-btn" data-a="ecat-drop" data-id="' + t.id + '" data-pn="' + esc(b.pn) + '" aria-label="Take off the list" title="Take off this truck\'s list">' + ic('x') + '</button></div>';
  }
  const fav = folding ? [...counts.keys()].filter((g) => B_HITS[g] >= 2).sort((x, y) => B_HITS[y] - B_HITS[x]).slice(0, 5) : [];
  const favBar = fav.length ? '<div class="chips" style="padding:8px 10px"><span class="muted small">You open these most</span>' + fav.map((g) => '<button class="chip' + (B_FOLD.open.has(g) ? ' on' : '') + '" data-a="bgroup" data-g="' + esc(g) + '" data-jump="1">' + esc(g.length > 28 ? g.slice(0, 27) + '\u2026' : g) + '</button>').join('') + '</div>' : '';
  const bar = B_PICK.pns.length ? '<div class="picked-bar bar"><b>' + B_PICK.pns.length + ' picked</b><span class="grow"></span><button class="btn sm" data-a="bpick-clear">Clear</button><button class="btn sm ink" data-a="bquote" data-id="' + t.id + '">' + ic('quote') + 'Start a quote</button></div>' : '';
  const extra = likelyRows(t, words, alts, used, new Set(build.map((b) => normPn(b.pn))));
  return bar + favBar + altsHint(alts, used) + (rows.length ? out + (left ? '<button class="more-btn" data-a="build-more">Show more (' + left + ' left)</button>' : '') : words.length && !extra ? '<div class="empty">Nothing on this truck matches “' + esc(S.f.bq || '') + '”.</div>' : '') + extra +
    '<div class="group"><span>' + (words.length ? new Set(rows.map((b) => b.pn)).size + ' of ' + build.length + ' match' : build.length + ' on this truck' + (folding ? ', in ' + counts.size + (bySys ? ' systems' : ' sections') : '')) + '</span>' + (folding ? '<button class="btn sm quiet" data-a="bgroup-all">' + (B_FOLD.open.size ? 'Close all' : 'Open all') + '</button>' : '') + '</div>';
}
// ---------- beyond the truck's own list: what was sold for it, and what your other trucks of the same model take ----------
// These are marked for what they are. A part on another truck of the same model is likely, not certain: builds differ by options.
const B_PEER = new Map();
let _peerRev = '', _peers = null;
function truckPeers(t) {
  const key = DB.revOf('truck'); if (_peerRev !== key) { _peerRev = key; _peers = new Map(); for (const x of DB.all('truck')) { if (!(x.f.build || []).length || !x.f.model) continue; const k = (String(x.f.make || '') + '|' + x.f.model).toLowerCase(); let a = _peers.get(k); if (!a) _peers.set(k, a = []); a.push(x); } }
  if (!t.f.model) return []; return (_peers.get((String(t.f.make || '') + '|' + t.f.model).toLowerCase()) || []).filter((x) => x.id !== t.id);
}
function likelyRows(t, words, alts, used, own) {
  B_PEER.clear(); const ix = partIndex(), flat = (x) => x.replace(/[^a-z0-9]/g, ''), match = (text) => { if (!words.length) return true; const f = flat(text); if (words.every((w) => text.includes(w) || (flat(w).length >= 3 && f.includes(flat(w))))) return true; for (const a of alts) if (textHasWords(text, a.words)) { used.add(a); return true; } return false; };
  const row = (pn, desc, tag) => { const p = ix.byPn.get(normPn(pn)), picked = B_PICK.pns.includes(pn); B_PEER.set(pn, { pn, desc, qty: 1 }); return '<div class="row' + (picked ? ' picked' : '') + '">' + (p ? '<button class="grow" data-a="open" data-t="part" data-id="' + p.id + '">' : '<button class="grow" data-a="bopen" data-id="' + t.id + '" data-pn="' + esc(pn) + '">') + '<div class="t pn">' + esc(pn) + '</div><div class="s two">' + esc(desc) + '</div></button><span class="r">' + tag + '</span><button class="btn sm' + (picked ? ' ink' : '') + '" data-a="bpick" data-id="' + t.id + '" data-pn="' + esc(pn) + '">' + (picked ? ic('check') : '') + '<span>Quote</span></button></div>'; };
  let out = ''; const shown = new Set(own);
  // with a list of its own and nothing typed, the truck's list is shown as it is; these extras join in on a search, or stand in when the truck has no list
  const sold = !words.length && own.size ? [] : [...(truckHistory().get(t.id) || new Map()).values()].filter((e) => !shown.has(normPn(e.pn)) && match((e.pn + ' ' + e.desc).toLowerCase())).sort((a, b) => String(b.dates[b.dates.length - 1]).localeCompare(String(a.dates[a.dates.length - 1]))).slice(0, 25);
  if (sold.length) { out += '<div class="group"><span>Sold for this truck before</span></div>' + sold.map((e) => { shown.add(normPn(e.pn)); return row(e.pn, e.desc, pill('sold ' + niceDate(e.dates[e.dates.length - 1]), 'ok')); }).join(''); }
  if (words.length) { const peers = truckPeers(t), tally = new Map(); for (const x of peers) for (const b of x.f.build || []) { const k = normPn(b.pn); if (shown.has(k) || !match((b.pn + ' ' + b.desc + ' ' + (b.group || '') + ' ' + (b.sys || '')).toLowerCase())) continue; let e = tally.get(k); if (!e) tally.set(k, e = { pn: b.pn, desc: b.desc, n: 0 }); e.n++; }
    const list = [...tally.values()].sort((a, b) => b.n - a.n).slice(0, 25);
    if (list.length) out += '<div class="group"><span>On your other ' + esc([t.f.make, t.f.model].filter(Boolean).join(' ')) + ' trucks: likely, check before quoting</span></div>' + list.map((e) => row(e.pn, e.desc, pill('on ' + e.n + ' of ' + peers.length))).join(''); }
  return out;
}
// A part on the list that is not in your parts yet: opening it puts it there and reads Blaze for it, so stock and price are on screen in one tap.
ACT.bopen = (el) => { const t = DB.get(el.dataset.id), pn = el.dataset.pn; if (!t || !pn) return; const ix = partIndex(); let p = ix.byPn.get(normPn(pn));
  if (!p) { const b = (t.f.build || []).find((x) => normPn(x.pn) === normPn(pn)) || B_PEER.get(pn) || { pn, desc: '' }, model = [t.f.make, t.f.model].filter(Boolean).join(' '); p = DB.put('part', null, { pn: b.pn, desc: b.desc, category: b.group || '', fitsModels: model ? [model] : [], src: 'ECAT list for ' + titleOf(t) }); }
  openRec('part', p.id); try { if (typeof blazeReady === 'function' && blazeReady() && !p.f.bzId && ACT['blaze-one']) ACT['blaze-one']({ dataset: { id: p.id } }); } catch (_) {} };
// An ECAT printout shared to the app from the phone's share menu, or dropped in with invoices: it is recognised, matched to its truck by the VIN on it, and opens the same review. Whatever is not an ECAT list is handed back.
async function ecatShared(files) {
  const rest = []; let done = false;
  for (const f of files) { let parsed = null;
    if (!done) { try { const text = await pdfToText(f.buf.slice(0), true); if (!/please\s+pay|invoice\s*(#|no|number)|quotation/i.test(text)) { const p = parseEcat(text); if (p && p.lines.length >= 8 && (p.vin || p.chassis)) parsed = p; } } catch (_) {} }
    if (!parsed) { rest.push(f); continue; }
    let t = parsed.vin ? DB.all('truck').find((x) => normPn(x.f.vin) === parsed.vin) : null; if (!t && S.sel && S.sel.t === 'truck') t = DB.get(S.sel.id);
    if (!t && parsed.vin) { t = DB.put('truck', null, { vin: parsed.vin }); toast('New truck made for VIN ' + vin8(parsed.vin) + '. Add its customer with Edit.'); }
    if (!t) { rest.push(f); continue; }
    done = true; openRec('truck', t.id); ecatReview(t.id, parsed, f.name || 'the shared file');
  }
  return rest;
}
const redrawBuild = () => { const t = listTruck(), box = $('build-list'); if (t && box) box.innerHTML = buildRows(t); };
Object.assign(ACT, {
  bgroup: (el) => { const g = el.dataset.g, jump = el.dataset.jump; if (B_FOLD.open.has(g) && !jump) B_FOLD.open.delete(g); else { B_FOLD.open.add(g); if (g) { B_HITS[g] = (B_HITS[g] || 0) + 1; if (DISK) DISK.kvSet('bgroupHits', B_HITS); } } redrawBuild(); if (jump) { const h = [...document.querySelectorAll('#build-list button.group.fold')].find((b) => b.dataset.g === g); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); } },
  'bgroup-all': () => { const t = listTruck(); if (!t) return; if (B_FOLD.open.size) B_FOLD.open.clear(); else { const tidy = ecatGroups(t.f.build || []); for (const b of t.f.build || []) { B_FOLD.open.add(b.group || ''); B_FOLD.open.add(b.sys || 'OTHER SECTIONS'); if (tidy) B_FOLD.open.add(tidy.get(b)); } } S.limit = Math.max(S.limit, 300); redrawBuild(); },
  bpick: (el) => { const pn = el.dataset.pn; B_PICK.qty.delete(pn); B_PICK.pns = B_PICK.pns.includes(pn) ? B_PICK.pns.filter((x) => x !== pn) : B_PICK.pns.concat([pn]); redrawBuild(); if (XR_ON) xrBarUp(); },
  'bpick-clear': () => { B_PICK.pns = []; redrawBuild(); },
  bquote: (el) => { const t = DB.get(el.dataset.id); if (!t) return; const by = new Map([...B_PEER.entries()].concat((t.f.build || []).map((b) => [b.pn, b]))), ix = partIndex(), lines = B_PICK.pns.map((pn) => { const b = by.get(pn) || {}, p = ix.byPn.get(normPn(pn)); return { pn, desc: (p && p.f.desc) || b.desc || '', qty: b.qty || 1, price: (p && p.f.price) || '' }; }); B_PICK.pns = []; quoteSheet(null, { company: t.f.company || '', title: titleOf(t), lines }); },
});
ACT['build-more'] = () => { S.limit += 300; const t = listTruck(), box = $('build-list'); if (t && box) box.innerHTML = buildRows(t); };
// the find box redraws only the list under it, so typing keeps its place
INPUT.bq = (el) => { S.f.bq = el.value; S.limit = 120; const t = listTruck(), box = $('build-list'); if (t && box) box.innerHTML = buildRows(t); };
// parts an earlier ECAT import put in your parts list: never sold, so safe to take back out
function ecatAdded() { const sold = partIndex().sold; return DB.all('part').filter((p) => /^ECAT list for /.test(p.f.src || '') && !sold.has(normPn(p.f.pn))); }
// entries on a truck's list that the reader would now refuse or doubt
function ecatJunk(t) { const sold = partIndex().sold, vin = normPn(t.f.vin); return (t.f.build || []).filter((b) => !sold.has(normPn(b.pn)) && (ecatNotPart(b.pn, vin) || /^\d{4}-\d{3}-[A-Z0-9]{2,4}$/.test(String(b.pn).toUpperCase()) || ECAT_CODE.test(String(b.pn).toUpperCase()) || !/[A-Za-z]{3}/.test(b.desc || ''))); }
// the X-Ray comes first on the page: looking up a part for this truck is the reason it is opened. Under it, where its numbers come from.
SECTIONS.truck.unshift((t) => {
  const build = t.f.build || [], added = build.length ? ecatAdded().length : 0, junk = build.length ? ecatJunk(t).length : 0;
  return xrTruckHead(t) + '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">ECAT list <span class="muted">' + build.length + '</span></h2>' + (ECAT_BUSY === t.id ? '<button class="btn sm quiet" data-a="ecat-peek">Show window</button><button class="btn sm quiet" data-a="ecat-stop">Stop</button><span class="muted small" id="ecat-step" style="flex:1 1 100%">' + esc(ECAT_STEP || 'Asking ECAT…') + '</span>' : (HOST && HOST.pc ? '<button class="btn sm go" data-a="ecat-get" data-id="' + t.id + '">' + ic('sync') + (build.length ? 'Get again from ECAT' : 'Get from ECAT') + '</button>' : '') + '<button class="btn sm" data-a="ecat-add" data-id="' + t.id + '">' + ic('plus') + 'Add from ECAT</button>') + '</div>' +
    (!build.length ? '<div class="muted small">Look this truck up in ECAT, print its parts list to a PDF and add it here. The app then knows what this truck takes, and search by truck finds it.</div>' :
      (ecatOld(t) ? '<div class="banner"><span class="grow">An earlier version of the reader made this list and took some notes for headings. They are tidied up below. For the list sorted by system, as in ECAT, add the same ECAT PDF again and tick Replace.</span><button class="btn sm" data-a="ecat-file" data-id="' + t.id + '">Add it again</button></div>' : '') +
      (added ? '<div class="banner"><span class="grow">' + added + (added === 1 ? ' part from an ECAT list is' : ' parts from ECAT lists are') + ' in your parts list and ' + (added === 1 ? 'has' : 'have') + ' never been sold.</span><button class="btn sm" data-a="ecat-unadd">Take them out of my parts</button></div>' : '') +
      (junk ? '<div class="banner"><span class="grow">' + junk + ' of these do not look like real part numbers (codes, dates, placeholders).</span><button class="btn sm" data-a="ecat-tidy" data-id="' + t.id + '">Remove those</button></div>' : '') +
      (ecatUnsorted(t) ? '<div class="banner"><span class="grow">This list was read before the app kept ECAT\'s section codes, so the X-Ray has to guess where some parts go. Get it from ECAT again, with Replace ticked, and more of them land in the right place.</span></div>' : '') +
      ecatSumLine(t) +
      (ecatTextFor(t.id) ? '<div class="bar"><span class="muted small grow">ECAT\'s text from the last read is kept on this device.</span><button class="btn sm quiet" data-a="ecat-text" data-id="' + t.id + '">Save ECAT\'s text</button></div>' : '') +
      '<div class="bar"><span class="muted small grow">These are the numbers behind the X-Ray, from ECAT' + (t.f.buildAt ? ', last on ' + niceDate(dstr(new Date(t.f.buildAt))) : '') + '.</span><button class="btn sm" data-a="xr-open" data-id="' + t.id + '" data-mode="list">See the list</button><button class="btn sm quiet" data-a="ecat-clear" data-id="' + t.id + '">Clear this list</button></div>') + '</section>';
});
Object.assign(ACT, {
  'ecat-tidy': (el) => { const t = DB.get(el.dataset.id); if (!t) return; const bad = new Set(ecatJunk(t).map((b) => normPn(b.pn))), before = t.f.build || []; DB.rawPut('truck', t.id, { build: before.filter((b) => !bad.has(normPn(b.pn))) }); render(); toast(bad.size + ' removed from this truck\'s list', () => { DB.rawPut('truck', t.id, { build: before }); render(); }); },
  'ecat-clear': (el) => { const t = DB.get(el.dataset.id); if (!t) return; const before = t.f.build || []; DB.rawPut('truck', t.id, { build: [] }); S.f.bq = ''; render(); toast('List cleared. Add it again from ECAT when you are ready.', () => { DB.rawPut('truck', t.id, { build: before }); render(); }); },
  'ecat-unadd': () => { const ps = ecatAdded(); sheet('Take ECAT parts out of your parts list', '<div>' + ps.length + ' parts were added to your parts list from ECAT lists and have never been on an invoice. Taking them out leaves them on their trucks, where each has its own Add button.</div><div class="muted small">Parts you have sold, and parts you added yourself, are not touched.</div>', { saveLabel: 'Take out ' + ps.length, onSave: () => { const ids = ps.map((p) => p.id); for (const id of ids) DB.rawDel(id); closeSheet(); render(); toast(ids.length + ' taken out of your parts', () => { for (const id of ids) DB.restore(id); render(); }); } }); },
});

// ---------- the engine maker's own catalogue, from the engine serial number ----------
// Which maker it is comes from what the Engine line says, and failing that from the shape of the serial itself (Cummins: eight digits; CAT: a three-character prefix then five digits).
// The serial is copied and the maker's site opens in your browser with your own sign-in; nothing here signs in or reads those sites.
const ENGINE_SITES = { cummins: { name: 'Cummins', site: 'Cummins parts catalogue', key: 'cumminsUrl', url: 'https://parts.cummins.com/' }, cat: { name: 'CAT', site: 'CAT SIS', key: 'catUrl', url: 'https://sis2.cat.com/#/detail?serialNumber={serial}&tab=parts' } };
function engineMaker(engine, esn) {
  const e = String(engine || '').toUpperCase(), s = String(esn || '').toUpperCase().replace(/[\s-]/g, '');
  if (/CUMMINS|\bIS[XBCLM]\b|\bISX\s?\d\d|\bX1[25]\b|\bN14\b|\bL9\b|\bB6\.7\b|\bQS[XBCLM]\b|\bM11\b|\bL10\b|SIGNATURE\s?600/.test(e)) return 'cummins';
  if (/CATERPILLAR|\bCAT\b|\bC-?(7|9|10|11|12|13|15|16|18)\b|\b3406[A-E]?\b|\b31[12]6[A-E]?\b|\b3176\b|ACERT/.test(e)) return 'cat';
  if (/PACCAR|\bMX-?1[13]\b|DETROIT|\bDD1[356]\b|SERIES\s?60|VOLVO|MACK|NAVISTAR|MAXXFORCE|\bPX-?[79]\b/.test(e)) return '';   // a maker named, and it is neither of these two
  if (/^\d{8}$/.test(s)) return 'cummins'; if (/^[A-Z0-9]{3}\d{5}$/.test(s) && /[A-Z]/.test(s.slice(0, 3))) return 'cat';
  return '';
}
const engineUrl = (maker, esn) => { const m = ENGINE_SITES[maker]; if (!m) return ''; const u = String(settings()[m.key] || '').trim() || m.url; return /\{serial\}/i.test(u) ? u.replace(/\{serial\}/ig, encodeURIComponent(esn)) : u; };
// the Engine line of a truck: the serial is the link
function engineLine(t) {
  const f = t.f, esn = String(f.esn || '').trim(), maker = engineMaker(f.engine, esn), m = ENGINE_SITES[maker]; if (!esn) return esc(f.engine || '');
  const link = (mk, label) => '<button class="lnk" data-a="engine-go" data-id="' + t.id + '" data-maker="' + mk + '" title="Copies the serial and opens ' + esc(ENGINE_SITES[mk].site) + '">' + label + '</button>';
  return (f.engine ? esc(f.engine) + '  •  ' : '') + (m ? link(maker, 'ESN ' + esc(esn)) + ' <span class="muted small">opens ' + esc(m.site) + '</span>' : 'ESN ' + esc(esn) + ' <span class="muted small">look it up at</span> ' + link('cummins', 'Cummins') + ' <span class="muted small">or</span> ' + link('cat', 'CAT'));
}
Object.assign(ACT, {
  'engine-go': (el) => { const t = DB.get(el.dataset.id), mk = el.dataset.maker, m = ENGINE_SITES[mk]; if (!t || !m || !t.f.esn) return; const esn = String(t.f.esn).trim(), u = engineUrl(mk, esn);
    if (!/^https:\/\//i.test(u)) return toast('The ' + m.name + ' address in Settings must start with https://');
    copyText(esn, 'Serial ' + esn + ' copied. ' + (/\{serial\}/i.test(String(settings()[m.key] || '')) ? 'Opening ' + m.site + '.' : 'Paste it into ' + m.site + '.')); window.open(u, '_blank', 'noopener'); },
});

// ---------- Engine parts: the Cummins option list for this engine, kept on the truck ----------
// On parts.cummins.com an engine serial opens a list of options (BB1922-11 Cylinder Block), and each option opens its parts (Ref No, part number, name).
// A copied page of either kind is read here. The app does not fetch the site by itself yet.
const ENG_OPT = /^([A-Z]{2,3}\d{3,6}-\d{2})\b[\s:,|-]*(.*)$/, ENG_PART = /^(?:Ref\s*No\.?\s*:?\s*(\w+)\s+)?(\d{6,8})(?:\s+(.*))?$/i, ENG_REF = /^Ref\s*No\.?\s*:?\s*(\w+)$/i;
function parseCummins(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean), opts = [], parts = [], seenO = new Map(), seenP = new Set(); let cur = '', ref = '', wantName = false, lastPart = null;
  const wordy = (l) => !!l && /[a-z]{3}/i.test(l) && !ENG_OPT.test(l) && !ENG_PART.test(l) && !ENG_REF.test(l) && !/^(option|filter by|ref no|part number|description|qty|quantity|dimensions|group|plant code|date|not available|notification|home|engine parts search)\b/i.test(l);
  for (let i = 0; i < lines.length; i++) { const l = lines[i]; let m;
    if ((m = l.match(ENG_OPT))) { let name = m[2].trim(); if (!name && wordy(lines[i + 1])) name = lines[++i]; cur = m[1]; if (!seenO.has(cur)) { const o = { opt: cur, name }; seenO.set(cur, o); opts.push(o); } else if (name && !seenO.get(cur).name) seenO.get(cur).name = name; continue; }
    // an option's own page names it as "Option Detail - BB1922-11" and "Option BB1922-11", with its name on a Description line below
    if ((m = l.match(/^Option(?:\s+Detail)?\s*[-:]?\s*([A-Z]{2,3}\d{3,6}-\d{2})$/i))) { cur = m[1].toUpperCase(); if (!seenO.has(cur)) { const o = { opt: cur, name: '' }; seenO.set(cur, o); opts.push(o); } wantName = true; continue; }
    if (wantName && (m = l.match(/^Description\s*:?\s*(.*)$/i))) { let name = m[1].trim(); if (!name && wordy(lines[i + 1])) name = lines[++i]; if (name && seenO.get(cur) && !seenO.get(cur).name) seenO.get(cur).name = name; wantName = false; continue; }
    if (lastPart && (m = l.match(/^Quantity\s*:?\s*(\d+)$/i))) { lastPart.qty = +m[1]; continue; }
    if (lastPart && !lastPart.dim && (m = l.match(/^Dimensions\s*:?\s*(.+)$/i))) { lastPart.dim = m[1].trim(); continue; }
    if ((m = l.match(ENG_REF))) { ref = m[1]; continue; }
    if ((m = l.match(ENG_PART))) { let desc = (m[3] || '').trim(); if (!desc && wordy(lines[i + 1])) desc = lines[++i]; const r = m[1] || ref; ref = '';
      if (!desc) continue;
      const k = cur + '|' + m[2]; if (seenP.has(k)) continue; seenP.add(k); lastPart = { pn: m[2], desc, ref: r || '', opt: cur }; wantName = false; parts.push(lastPart); continue; }
    ref = '';
  }
  return { opts, parts };
}
// CAT SIS: a group's page ("Group Part / 131-6660 CAMSHAFT GP") lists its parts as a reference number, the part number, the name, a size in brackets and the quantity,
// each on a line of its own when the page is copied. The group takes the place of a Cummins option.
const SIS_PN = /^\d{1,3}[A-Z]?-\d{4}$/, SIS_SKIP = /^(copy|alternate|tools|dropdown|rrp|m|all|add all rrp|add to cart|hydraulic information|price and availability|see more part information.*|part number.*|quantity|req'd)$/i;
function parseSIS(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean), opts = [], parts = [], seen = new Set(); let cur = '', from = 0;
  const gi = lines.findIndex((l) => /^group part$/i.test(l));
  for (let i = gi >= 0 ? gi + 1 : 0; i < Math.min(lines.length, (gi >= 0 ? gi : 0) + 6); i++) { const m = lines[i].match(/^(\d{1,3}[A-Z]?-\d{4})\s+(\S.*)$/); if (m && /[A-Za-z]{2}/.test(m[2]) && !/\d$/.test(m[2])) { cur = m[1]; opts.push({ opt: cur, name: m[2].trim() }); from = i + 1; break; } }
  if (gi >= 0 && !cur) from = gi + 1;
  const add = (pn, desc, ref, qty, dim) => { const k = cur + '|' + pn; if (!desc || seen.has(k) || pn === cur) return; seen.add(k); parts.push(Object.assign({ pn, desc, ref: ref || '', opt: cur }, qty ? { qty } : {}, dim ? { dim } : {})); };
  for (let i = from; i < lines.length; i++) { const l = lines[i]; let m;
    // one part on one line, as a printed page or a sheet gives it: "1 6V-5217 Bolt (M8X1.25X20-MM) 2"
    if ((m = l.match(/^(?:(\d{1,3}[A-Z]?)\s+)?(\d{1,3}[A-Z]?-\d{4})\s+(\S.*)$/)) && /[A-Za-z]{2}/.test(m[3])) { let rest = m[3].trim(), qty = 0, dim = ''; const q = rest.match(/\s(\d{1,4})$/); if (q) { qty = +q[1]; rest = rest.slice(0, q.index).trim(); } const d = rest.match(/\(([^)]*)\)/); if (d) { dim = d[1].trim(); rest = rest.replace(d[0], '').replace(/\s+/g, ' ').trim(); } add(m[2], rest, m[1], qty, dim); continue; }
    if (!SIS_PN.test(l)) continue;
    const ref = i > from && /^\d{1,3}[A-Z]?$/.test(lines[i - 1]) ? lines[i - 1] : ''; let name = '', dim = '', qty = 0;
    for (let j = i + 1; j < Math.min(lines.length, i + 12); j++) { const x = lines[j];
      if (SIS_PN.test(x) || /^add to cart$/i.test(x) || /^see more part information/i.test(x)) break;
      if (/^\d{1,4}$/.test(x)) { if (SIS_PN.test(lines[j + 1] || '')) break; if (name) qty = +x; continue; }
      if (SIS_SKIP.test(x)) continue;
      if (/^\(.*\)$/.test(x)) { if (!dim) dim = x.slice(1, -1).trim(); continue; }
      if (!name && /[A-Za-z]{2}/.test(x)) name = x; }
    add(l, name, ref, qty, dim);
  }
  return { opts, parts };
}
// kept once: an option is known by its number, a part by its number within its option
function fileEngine(truckId, parsed) {
  const t = DB.get(truckId); if (!t) return { opts: 0, parts: 0 }; const esn = String(t.f.esn || '').replace(/\D/g, '');
  const opts = (t.f.engOpts || []).slice(), at = new Map(opts.map((o, i) => [o.opt, i])), parts = (t.f.engParts || []).slice(), have = new Set(parts.map((p) => p.opt + '|' + p.pn)); let no = 0, np = 0;
  for (const o of parsed.opts) { if (at.has(o.opt)) { const i = at.get(o.opt); if (o.name && !opts[i].name) opts[i] = { opt: o.opt, name: o.name }; } else { at.set(o.opt, opts.length); opts.push({ opt: o.opt, name: o.name || '' }); no++; } }
  for (const p of parsed.parts) { if (esn && p.pn === esn) continue; const k = p.opt + '|' + p.pn; if (have.has(k)) continue; have.add(k); parts.push(Object.assign({ pn: p.pn, desc: p.desc, ref: p.ref, opt: p.opt }, p.qty ? { qty: p.qty } : {}, p.dim ? { dim: p.dim } : {})); np++; }
  if (no || np) DB.put('truck', t.id, { engOpts: opts, engParts: parts, engAt: Date.now() });
  return { opts: no, parts: np };
}
// The whole list in one go, where the app can ask: the hidden browser opens the public Cummins parts site and asks it for this one serial, the way the site's own page does.
// Only when you press the button, one engine at a time.
const ENG_BUSY = new Set();
async function cumminsFetch(esn) {
  const n = String(esn || '').replace(/\D/g, ''); if (n.length < 5) throw new Error('This truck has no engine serial number yet.');
  if (!(HOST && HOST.cummins)) throw new Error('Getting the list straight from Cummins works in the installed phone and PC apps. Here, paste the page instead.');
  const r = await HOST.cummins(n); let j = null; try { j = JSON.parse((r && r.text) || ''); } catch (_) {}
  if (!r || !r.status || !j) throw new Error('The Cummins site did not answer. Check the connection and try again.');
  if (j.status === 401 || j.status === 403) throw new Error('The Cummins site turned the app away just now. Try again in a minute, or paste the page instead.');
  if (j.status !== 200 || !Array.isArray(j.opts) || !j.opts.length) throw new Error(j.status === 200 || j.status === 404 || j.status === 400 ? 'Cummins has no option list for serial ' + n + '. Check the number.' : 'The Cummins site answered ' + j.status + (j.error ? ' (' + String(j.error).slice(0, 80) + ')' : '') + '.');
  const opts = [], parts = [];
  for (const o of j.opts) { const no = String((o && o.no) || '').trim().toUpperCase(); if (!no) continue; opts.push({ opt: no, name: String(o.name || '').trim() });
    for (const p of o.parts || []) { const pn = String((p && p[0]) || '').trim().toUpperCase(); if (pn) parts.push({ pn, desc: String(p[1] || '').trim(), ref: '', opt: no }); } }
  return { opts, parts, model: String(j.model || '').trim(), cpl: String(j.cpl || '').trim(), built: String(j.built || '').slice(0, 10) };
}
// ---------- CAT SIS in one press ----------
// SIS needs your own CAT sign-in, so it runs in a browser window of the app's own that you sign in to yourself, once; the app never sees the password.
// When you press Get from SIS, the app opens that engine's Parts tab there and does what you would do by hand: it opens the parts tree, reads the
// engine arrangement to learn which groups are on this engine, then opens those groups one at a time, with a pause between, and keeps each list.
// This function runs inside the SIS page, never in this app, so it uses nothing from here.
function sisWalker(esn) {
  if (window.__sisRun && window.__sisRun.on) return 'busy';
  const R = window.__sisRun = { on: true, stop: false, phase: 'tree', done: 0, total: 0, comps: 0, opened: 0, groups: [], head: '', built: '', err: '' };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const txt = (e) => (e ? e.textContent || '' : '').replace(/\s+/g, ' ').trim();
  const lab = (e) => e.querySelector(':scope > [slot=label]') || e.firstElementChild || e;
  const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (R.stop) return null; let v = null; try { v = fn(); } catch (e) {} if (v) return v; await sleep(200); } return null; };
  const kids = (e, lvl) => Array.from(e.querySelectorAll('[role=treeitem][aria-level="' + lvl + '"]'));
  const main = () => document.querySelector('main') || document.body;
  const asks = () => performance.getEntriesByType('resource').filter((x) => x.name.indexOf('/productstructure') > 0).length;
  const PN = /^\d{1,3}[A-Z]?-\d{4}$/;
  const sm = String(esn).toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^([A-Z0-9]{3})(\d+)$/), pre = sm ? sm[1] : '', num = sm ? +sm[2] : 0;
  // a group's serial range, as "2KS1-UP" or "2KS1367-64026": kept only when this engine's serial falls in it
  const fits = (eff) => { const x = String(eff || '').match(/^([A-Z0-9]{3})(\d+)-(\d+|UP)$/); if (!x || !pre) return true; return x[1] === pre && +x[2] <= num && (x[3] === 'UP' || num <= +x[3]); };
  const leafOf = (e) => { const l = lab(e), bits = Array.from(l.querySelectorAll('span')).filter((s) => !s.querySelector('span')).map(txt).filter(Boolean);
    if (bits.length >= 2 && PN.test(bits[0])) { const eff = /^[A-Z0-9]{3}\d+-(\d+|UP)$/.test(bits[bits.length - 1]) ? bits.pop() : ''; return { el: e, pn: bits[0], name: bits.slice(1).join(' '), eff }; }
    const x = txt(l).match(/^(\d{1,3}[A-Z]?-\d{4})\s*(.*?)\s*([A-Z0-9]{3}\d+-(?:\d+|UP))?$/); return x ? { el: e, pn: x[1], name: x[2].trim(), eff: x[3] || '' } : null; };
  const rowsNow = () => Array.from(main().querySelectorAll('cat-table cat-table-body > cat-table-row'));
  const sig = () => rowsNow().map((r) => txt(r.querySelector('[data-testid=part-number-link]'))).join(',');
  const headHas = (pn) => { const t = txt(main()), i = t.indexOf('Group Part'); return i >= 0 && t.slice(i, i + 140).indexOf(pn) >= 0; };
  const readRows = () => rowsNow().map((r) => {
    const cells = Array.from(r.querySelectorAll(':scope > cat-table-cell')), link = r.querySelector('[data-testid=part-number-link]'), pn = (txt(link).match(/\d{1,3}[A-Z]?-\d{4}/) || [''])[0];
    const nm = r.querySelector('[data-testid=part-details-part-table-name]'), ne = nm && nm.querySelector(':scope > span');
    const size = nm ? (Array.from(nm.querySelectorAll(':scope > div > span')).map(txt).find((s) => /^\(.*\)$/.test(s)) || '') : '';
    const ni = nm ? cells.findIndex((c) => c.contains(nm)) : 2, qty = cells.slice(ni + 1).map(txt).find((s) => /^\d{1,4}$/.test(s)) || '';
    const name = ne ? txt(ne) : txt(cells[ni] || cells[2]).replace(pn, '').replace(/\b(Copy|Recommended Rebuild Part|Metric Part)\b/g, '').replace(/\s+/g, ' ').trim();
    const ref = txt(cells[0]); return [/^\d{1,3}[A-Z]?$/.test(ref) ? ref : '', pn, name, size.replace(/^\(|\)$/g, ''), qty];
  }).filter((x) => x[1]);
  const open = async (lf) => { const before = sig(), t0 = Date.now(); lab(lf.el).click();
    if (!(await waitFor(() => headHas(lf.pn) && (sig() !== before || Date.now() - t0 > 4000), 15000))) return null;
    let last = sig(); for (let i = 0; i < 10; i++) { await sleep(400); const s = sig(); if (s === last && s) break; last = s; }
    return readRows(); };
  try { performance.setResourceTimingBufferSize(20000); } catch (e) {}
  (async () => {
    try {
      const tree = await waitFor(() => document.querySelector('nav [role=tree] [role=treeitem]') && document.querySelector('nav [role=tree]'), 25000);
      if (!tree) { R.err = 'notree'; return; }
      // the engine's name and build date, from the Product Configuration box
      const leavesTxt = Array.from(main().querySelectorAll('*')).filter((e) => !e.children.length).map(txt).filter(Boolean), si = leavesTxt.findIndex((s) => /Serial Number - /.test(s));
      if (si > 0) { R.head = leavesTxt[si - 1]; const b = leavesTxt.slice(si, si + 3).join(' ').match(/Build Date - (\d{1,2}\/\d{1,2}\/\d{4})/); if (b) R.built = b[1]; }
      const sys = kids(tree, 1), leaves = []; for (const s of sys) R.comps += kids(s, 2).length;
      for (const s of sys) { if (R.stop) return; if (s.getAttribute('aria-expanded') !== 'true') { lab(s).click(); await sleep(250); }
        for (const c of kids(s, 2)) { if (R.stop) return;
          if (!kids(c, 3).length) { const n0 = asks(); if (c.getAttribute('aria-expanded') !== 'true') lab(c).click(); await waitFor(() => kids(c, 3).length || asks() > n0, 8000); await sleep(250); }
          R.opened++;
          for (const e of c.querySelectorAll('[role=treeitem]')) { const lf = leafOf(e); if (lf && fits(lf.eff)) leaves.push(Object.assign(lf, { sys: txt(lab(s)) })); } } }
      R.phase = 'groups';
      const isArr = (l) => /Arrangement/i.test(l.sys), on = new Set(), seen = new Set();
      for (const a of leaves.filter(isArr)) { if (R.stop) return; if (seen.has(a.pn)) continue; seen.add(a.pn); const rows = await open(a); if (rows) { R.groups.push({ pn: a.pn, name: a.name, sys: a.sys, rows }); rows.forEach((x) => on.add(x[1])); } await sleep(700); }
      const todo = leaves.filter((l) => !isArr(l) && (!on.size || on.has(l.pn)) && !seen.has(l.pn) && seen.add(l.pn)).slice(0, 160);
      R.total = todo.length; R.done = 0;
      for (const lf of todo) { if (R.stop) return; const rows = await open(lf); R.groups.push({ pn: lf.pn, name: lf.name, sys: lf.sys, rows: rows || [] }); R.done++; await sleep(700); }
    } catch (e) { R.err = String((e && e.message) || e).slice(0, 200); } finally { R.on = false; R.phase = 'done'; }
  })();
  return 'started';
}

const SIS_DETAIL = (esn) => 'https://sis2.cat.com/#/detail?serialNumber=' + encodeURIComponent(esn) + '&tab=parts';
let SIS_STOP = false, ENG_STEP = '';
const sisHostOf = (u) => { try { return new URL(u).hostname.toLowerCase(); } catch (_) { return ''; } };
async function sisEval(js) { const r = await HOST.sis.eval(js); const a = (Array.isArray(r) ? r : [r]).filter((x) => x != null); return a.length ? a[0] : null; }
// mm/dd/yyyy as SIS writes it, to yyyy-mm-dd
const sisDate = (s) => { const b = String(s || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return b ? b[3] + '-' + b[1].padStart(2, '0') + '-' + b[2].padStart(2, '0') : ''; };
// what the walk kept, as the Engine parts section files it: each group in the place of a Cummins option, each row a part under it
function sisFiled(groups) {
  const opts = [], parts = [];
  for (const g of groups || []) { if (!g || !g.pn) continue; opts.push({ opt: g.pn, name: String(g.name || '').trim() });
    for (const r of g.rows || []) { const pn = String((r && r[1]) || '').trim(), desc = String(r[2] || '').trim(); if (pn && desc && pn !== g.pn) parts.push(Object.assign({ pn, desc, ref: String(r[0] || ''), opt: g.pn }, +r[4] ? { qty: +r[4] } : {}, r[3] ? { dim: String(r[3]) } : {})); } }
  return { opts, parts };
}
// the CAT login on the Logins page: one named CAT SIS, SIS, CAT or Caterpillar (never a PACCAR or ECAT one)
function catLogin() { const all = DB.all('login').filter((l) => l.f.username && l.f.password && !/paccar|ecat/i.test(l.f.name || '')); for (const re of [/\bcat\s*sis\b/i, /\bsis\b/i, /\bcat\b/i, /caterpillar/i]) { const l = all.find((x) => re.test(x.f.name || '')); if (l) return { user: String(l.f.username), pass: String(l.f.password), from: l.f.name }; } return null; }
// CAT's sign-in pages: which step is showing, the login typed in, a code typed in; each one does nothing off CAT's own https pages
const CATX = {
  STATE: function () { if (location.protocol !== 'https:' || !/(^|\.)cat\.com$/i.test(location.hostname)) return null; const ins = [...document.querySelectorAll('input')].filter(vis), pw = ins.find((e) => e.type === 'password'); const un = ins.find((e) => /^(email|text|)$/i.test(e.getAttribute('type') || '') && /user|login|e-?mail|signin|logon|identifier|account/i.test((e.name || '') + ' ' + (e.id || '') + ' ' + (e.getAttribute('autocomplete') || '') + ' ' + (e.placeholder || '') + ' ' + (e.getAttribute('aria-label') || ''))); if (pw) return 'password'; if (un) return 'user'; const t = document.body ? document.body.innerText : ''; return codeBox() && /verification code|one-time|security code|authenticator|enter (the|your) code|passcode/i.test(t) ? 'code' : 'other'; },
  FILL: function (user, pass) { if (location.protocol !== 'https:' || !/(^|\.)cat\.com$/i.test(location.hostname)) return false; const ins = [...document.querySelectorAll('input')].filter(vis), pw = ins.find((e) => e.type === 'password'); const un = ins.find((e) => /^(email|text|)$/i.test(e.getAttribute('type') || '') && /user|login|e-?mail|signin|logon|identifier|account/i.test((e.name || '') + ' ' + (e.id || '') + ' ' + (e.getAttribute('autocomplete') || '') + ' ' + (e.placeholder || '') + ' ' + (e.getAttribute('aria-label') || ''))); if (un) setv(un, user); if (pw) setv(pw, pass); if (!un && !pw) return false; const form = (pw || un).form || document; const isGo = (b) => /^(sign ?in|log ?in|next|continue|submit)$/i.test((b.innerText || b.value || '').trim()); const go = form.querySelector('#next, button[type=submit], input[type=submit]') || [...form.querySelectorAll('button, input[type=button], a, [role=button]')].filter(vis).find(isGo) || [...document.querySelectorAll('button, input[type=submit], input[type=button], [role=button]')].filter(vis).find(isGo); setTimeout(() => { if (go) go.click(); else if ((pw || un).form) { const f = (pw || un).form; if (f.requestSubmit) f.requestSubmit(); else f.submit(); } }, 300); return pw ? 'password' : 'user'; },
  CODE: function (code) { if (location.protocol !== 'https:' || !/(^|\.)cat\.com$/i.test(location.hostname)) return false; const box = codeBox(); if (!box) return false; box.focus(); setv(box, code); const go = [...document.querySelectorAll('button, input[type=submit], input[type=button], a, [role=button]')].filter(vis).find((b) => /^(verify|verify code|submit|continue|next|sign ?in)$/i.test((b.innerText || b.value || '').trim())); setTimeout(() => { if (go) go.click(); else if (box.form) { if (box.form.requestSubmit) box.form.requestSubmit(); else box.form.submit(); } }, 300); return true; },
};
async function sisIn(fn, args) { return sisEval('(() => { ' + PCX_SET + ' return (' + fn.toString() + ')(' + (args || []).map((a) => JSON.stringify(a)).join(',') + '); })()'); }
async function sisFetch(esn, say) {
  const s = HOST && HOST.sis; if (!s) throw new Error('Getting the list straight from CAT SIS works in the installed phone and PC apps. Here, open SIS and paste a group instead.');
  const n = String(esn || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-Z0-9]{3}\d{3,}$/.test(n)) throw new Error('"' + esn + '" does not look like a CAT serial number (three letters or digits, then numbers).');
  const nap = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = Date.now(); let shown = false, started = false, lastLoad = Date.now(), onDetail = 0, p = null, authAt = 0, codes = 0, codeAt = 0;
  const creds = catLogin(), typed = new Set(), show = (m) => { if (!shown) { s.show(true); shown = true; } say(m); };
  SIS_STOP = false; await s.load(SIS_DETAIL(n));
  try {
    // 1. wait for this engine's parts tree; if CAT wants a sign-in, show the window and wait for it
    while (!started) {
      if (SIS_STOP) throw new Error('Stopped.');
      if (Date.now() - t0 > 6 * 60000) throw new Error(shown ? 'SIS was not signed in within a few minutes. Press Get from SIS again when you are ready.' : 'SIS did not open this engine. Check the serial number and the connection.');
      await nap(1500); const info = await s.info(); if (info.loading) continue;
      if (sisHostOf(info.url) !== 'sis2.cat.com') {
        if (shown) continue;
        // CAT's sign-in: the CAT login from the Logins page is typed in, each step once per run, so a wrong password cannot lock the account
        const st = /(^|\.)cat\.com$/.test(sisHostOf(info.url)) ? await sisIn(CATX.STATE) : null;
        if (st === 'user' || st === 'password') {
          if (!creds) { show('Sign in to CAT in the window that opened. A login named CAT on the Logins page lets the app sign in by itself.'); continue; }
          if (!typed.has(st)) { typed.add(st); say('Signing in to CAT with the ' + creds.from + ' login'); await sisIn(CATX.FILL, [creds.user, creds.pass]); authAt = Date.now(); lastLoad = Date.now(); continue; }
          if (Date.now() - authAt > 15000) show('CAT did not take the ' + creds.from + ' login. Sign in in the window that opened, and check that login on the Logins page. The app carries on by itself once you are in.');
          continue; }
        if (st === 'code') {
          if (codeAt && Date.now() - codeAt < 12000) continue;
          if (codes < 2) { say('Waiting for your code for CAT'); const code = await askSiteCode('Code for CAT', (codes ? 'CAT did not take that code. ' : '') + 'CAT wants a verification code to sign in. Type the code CAT sent you, or the one from your authenticator app.', () => SIS_STOP); if (!code) throw new Error('Stopped.'); codes++; codeAt = Date.now(); say('Sending the code to CAT'); await sisIn(CATX.CODE, [code]); lastLoad = Date.now(); }
          else show('CAT did not take the codes. Finish signing in in the window that opened. The app carries on by itself after.');
          continue; }
        if (Date.now() - lastLoad > (st ? 20000 : 4000)) show('Sign in to CAT in the window that opened. The app carries on by itself once you are in.');
        continue; }
      const st = await sisEval("(function(){if(document.querySelector('nav [role=tree] [role=treeitem]'))return 'tree';return location.hash.indexOf('detail')>=0&&location.hash.indexOf(" + JSON.stringify(n) + ")>=0?'detail':'other';})()");
      if (st === 'tree') { const r = await sisEval('(' + sisWalker.toString() + ')(' + JSON.stringify(n) + ')'); if (r === 'started' || r === 'busy') { started = true; if (shown) { s.show(false); shown = false; } } continue; }
      if (st === 'other') { onDetail = 0; if (Date.now() - lastLoad > 8000) { await s.load(SIS_DETAIL(n)); lastLoad = Date.now(); } continue; }
      if (!onDetail) onDetail = Date.now();
      if (!shown && Date.now() - onDetail > 25000) { s.show(true); shown = true; say('SIS needs you in the window that opened (a sign-in or a question). The app carries on by itself after.'); }
    }
    // 2. let it work, one group at a time
    while (true) {
      await nap(2000);
      if (SIS_STOP) await sisEval('window.__sisRun&&(window.__sisRun.stop=true)');
      const j = await sisEval('(function(){var R=window.__sisRun;return R?JSON.stringify({on:R.on,phase:R.phase,done:R.done,total:R.total,opened:R.opened,comps:R.comps,err:R.err,head:R.head,built:R.built,n:R.groups.length}):""})()');
      try { p = JSON.parse(j || 'null'); } catch (_) { p = null; }
      if (!p) { if (Date.now() - t0 > 20 * 60000) throw new Error('Lost track of the SIS page.'); continue; }
      if (!p.on) break;
      say(p.phase === 'tree' ? 'Opening the parts tree, ' + p.opened + ' of ' + p.comps : p.total ? 'Reading group ' + Math.min(p.done + 1, p.total) + ' of ' + p.total : 'Reading the engine arrangement');
    }
    if (p.err === 'notree') throw new Error('SIS did not show a parts tree for ' + n + '. Check the serial number.');
    // 3. bring the lists back, a few groups at a time
    const groups = []; for (let i = 0; i < p.n; i += 12) { const j = await sisEval('JSON.stringify((window.__sisRun&&window.__sisRun.groups||[]).slice(' + i + ',' + (i + 12) + '))'); try { groups.push(...JSON.parse(j || '[]')); } catch (_) {} }
    return Object.assign(sisFiled(groups), { model: String(p.head || '').trim(), built: sisDate(p.built), stopped: SIS_STOP, err: p.err || '' });
  } finally { if (shown) { try { s.show(false); } catch (_) {} } }
}
const E_FOLD = { id: '', open: new Set() };
const redrawEngine = (id) => { const t = DB.get(id), box = $('engine-list'); if (t && box) box.innerHTML = engineRows(t); };
function engineRows(t) {
  const opts = t.f.engOpts || [], parts = t.f.engParts || [], q = (S.f.eq || '').trim(), words = q.toLowerCase().split(/\s+/).filter(Boolean), alts = words.length ? termAlts(q) : [], used = new Set(), ix = partIndex();
  const nameOf = new Map(opts.map((o) => [o.opt, o.name])), label = (opt) => (opt ? (nameOf.get(opt) || 'Option') + '  ' + opt : 'Other parts');
  const hit = (text) => { text = text.toLowerCase(); if (words.every((w) => text.includes(w))) return true; for (const a of alts) if (textHasWords(text, a.words)) { used.add(a); return true; } return false; };
  const rows = words.length ? parts.filter((p) => hit(p.pn + ' ' + p.desc + ' ' + (nameOf.get(p.opt) || '') + ' ' + p.opt)) : parts;
  const by = new Map(); for (const p of rows) { if (!by.has(p.opt)) by.set(p.opt, []); by.get(p.opt).push(p); }
  // like the parts on the truck: each group (a Cummins option, a CAT group) folds, closed to start; a search opens what matches
  if (E_FOLD.id !== t.id) { E_FOLD.id = t.id; E_FOLD.open = new Set(); }
  const groups = [...by].sort((a, b) => label(a[0]).localeCompare(label(b[0]))), folding = !words.length && groups.length > 1;
  let out = folding ? '<div class="group"><span>' + parts.length + ' parts, in ' + groups.length + ' groups</span><button class="btn sm quiet" data-a="egroup-all" data-id="' + t.id + '">' + (E_FOLD.open.size ? 'Close all' : 'Open all') + '</button></div>' : '', shown = 0; const cap = words.length ? 200 : 400;
  for (const [opt, list] of groups) { const isOpen = !folding || E_FOLD.open.has(opt);
    out += folding ? '<button class="group fold' + (isOpen ? ' open' : '') + '" data-a="egroup" data-id="' + t.id + '" data-g="' + esc(opt) + '" aria-expanded="' + isOpen + '"><span>' + esc(label(opt)) + '</span><span>' + list.length + '</span></button>' : '<div class="group"><span>' + esc(label(opt)) + '</span><span>' + list.length + '</span></div>';
    if (!isOpen) continue;
    for (const p of list) { if (shown >= cap) break; shown++; const mine = ix.byPn.get(normPn(p.pn));
      out += '<button class="row" data-a="eopen" data-id="' + t.id + '" data-pn="' + esc(p.pn) + '" data-opt="' + esc(p.opt) + '"><span class="grow"><div class="t">' + esc(p.pn) + '</div><div class="s">' + esc(p.desc + (p.dim ? '  •  ' + p.dim : '') + (p.qty ? '  •  Qty ' + p.qty : '') + (p.ref ? '  •  Ref ' + p.ref : '')) + '</div></span>' + (mine ? '<span class="r">' + pill('in my parts', 'steel') + '</span>' : '') + '</button>'; } }
  if (!folding && rows.length > shown) out += '<div class="muted small">' + (rows.length - shown) + ' more. Search to narrow it down.</div>';
  // options whose parts have not been brought in yet: named, so you can see what the engine has and which to open on the Cummins site
  const empty = opts.filter((o) => !parts.some((p) => p.opt === o.opt) && (!words.length || hit(o.opt + ' ' + o.name)));
  if (empty.length) out += '<div class="group"><span>Options with no parts brought in yet</span><span>' + empty.length + '</span></div><div class="muted small">' + empty.slice(0, 80).map((o) => esc((o.name || 'Option') + ' ' + o.opt)).join('  •  ') + (empty.length > 80 ? '  •  and ' + (empty.length - 80) + ' more' : '') + '</div>';
  if (!out) out = '<div class="muted small">' + (words.length ? 'Nothing on this engine matches that.' : '') + '</div>';
  return (words.length && typeof altsHint === 'function' ? altsHint(alts, used) : '') + out;
}
INPUT.eq = (el) => { S.f.eq = el.value; const t = listTruck(), box = $('engine-list'); if (t && box) box.innerHTML = engineRows(t); };
SECTIONS.truck.splice(1, 0, (t) => {
  const opts = t.f.engOpts || [], parts = t.f.engParts || [], mk = engineMaker(t.f.engine, t.f.esn), cat = mk === 'cat'; if (!opts.length && !parts.length && !String(t.f.esn || '').trim() && !mk) return '';
  return '<section class="col" style="gap:8px"><div class="bar"><h2 class="grow">Engine parts <span class="muted">' + parts.length + '</span></h2>' + (ENG_BUSY.has(t.id) ? '<span class="muted small" id="eng-step">' + esc(ENG_STEP || (cat ? 'Asking CAT SIS…' : 'Asking Cummins…')) + '</span>' + (cat ? '<button class="btn sm quiet" data-a="eng-stop">Stop</button>' : '') : (cat && HOST && HOST.sis && String(t.f.esn || '').trim() ? '<button class="btn sm go" data-a="eng-get" data-id="' + t.id + '">' + ic('sync') + (parts.length ? 'Get again' : 'Get from SIS') + '</button>' : '') + (cat && String(t.f.esn || '').trim() ? '<button class="btn sm" data-a="engine-go" data-id="' + t.id + '" data-maker="cat">' + ic('next') + 'Open SIS</button>' : '') + (!cat && HOST && HOST.cummins && String(t.f.esn || '').replace(/\D/g, '').length >= 5 ? '<button class="btn sm go" data-a="eng-get" data-id="' + t.id + '">' + ic('sync') + (parts.length ? 'Get again' : 'Get from Cummins') + '</button>' : '') + '<button class="btn sm" data-a="eng-add" data-id="' + t.id + '">' + ic('plus') + 'Paste</button>') + '</div>' +
    (t.f.engModel || t.f.engCpl ? '<div class="muted small">' + esc([t.f.engModel, t.f.engCpl ? 'CPL ' + t.f.engCpl : '', t.f.engBuilt ? 'built ' + t.f.engBuilt : ''].filter(Boolean).join('  •  ')) + '</div>' : '') +
    (!opts.length && !parts.length ? '<div class="muted small">' + (cat ? (HOST && HOST.sis ? 'Get from SIS opens this engine in CAT SIS, in a window of the app\'s own, and reads every group on it into this truck. ' + (catLogin() ? 'It signs in to CAT by itself with the ' + esc(catLogin().from) + ' login from the Logins page.' : 'Save your CAT login on the Logins page, named CAT, and it signs in by itself; otherwise sign in to CAT in that window the first time.') + ' It takes a few minutes; you can keep working.' : 'Open SIS on this serial, open a group (Camshaft GP, Water Pump GP and so on), select all and copy, then press Paste. Each group and its part numbers are kept on this truck.') : HOST && HOST.cummins ? 'Get from Cummins asks the Cummins parts site for this engine serial and keeps every option and part number on this truck.' : 'Look the engine up on the Cummins parts site by its serial number, copy the page and paste it here. The option list and each option\'s parts are kept on this truck.') + '</div>' :
      '<div class="bar"><span class="muted small grow">' + opts.length + (cat ? ' groups, ' : ' options, ') + parts.length + ' parts, from ' + (cat ? 'CAT SIS' : 'Cummins') + (t.f.engAt ? ', last on ' + niceDate(dstr(new Date(t.f.engAt))) : '') + '.</span><button class="btn sm quiet" data-a="eng-clear" data-id="' + t.id + '">Clear this list</button><button class="btn sm" data-a="xr-open" data-id="' + t.id + '" data-mode="elist">See the list</button></div>') + '</section>';
});
Object.assign(ACT, {
  'eng-get': async (el) => { const t = DB.get(el.dataset.id); if (!t || ENG_BUSY.size) return; const cat = engineMaker(t.f.engine, t.f.esn) === 'cat';
    // on the phone, SIS and PACCAR share the app's one site window, so only one of them works at a time
    if (cat && typeof _pcRunning !== 'undefined' && _pcRunning) return toast('A PACCAR lookup is using the app\'s site window. Try again when it finishes.');
    ENG_BUSY.add(t.id); ENG_STEP = ''; render(); toast((cat ? 'Asking CAT SIS for engine ' : 'Asking Cummins for engine ') + String(t.f.esn).trim() + '…');
    const say = (m) => { ENG_STEP = m; const e = $('eng-step'); if (e) e.textContent = m; };
    try { const got = cat ? await sisFetch(t.f.esn, say) : await cumminsFetch(t.f.esn), r = fileEngine(t.id, got), cur = DB.get(t.id), patch = {}; if (got.model && cur.f.engModel !== got.model) patch.engModel = got.model; if (got.cpl && cur.f.engCpl !== got.cpl) patch.engCpl = got.cpl; if (got.built && cur.f.engBuilt !== got.built) patch.engBuilt = got.built; if (got.model && !String(cur.f.engine || '').trim()) patch.engine = cat ? 'CAT ' + got.model.replace(/\s*(truck\s+)?engine$/i, '') : 'Cummins ' + got.model; if (Object.keys(patch).length) DB.put('truck', t.id, patch);
      ENG_BUSY.delete(t.id); ENG_STEP = ''; render(); const word = cat ? ' groups and ' : ' options and ';
      toast((got.stopped ? 'Stopped. ' : '') + (r.opts || r.parts ? got.opts.length + word + got.parts.length + ' parts on this engine' + (r.parts < got.parts.length ? ', ' + r.parts + ' new' : '') : 'Nothing new: this engine\'s list was already complete')); }
    catch (e) { ENG_BUSY.delete(t.id); ENG_STEP = ''; render(); toast(String((e && e.message) || e)); } },
  egroup: (el) => { const g = el.dataset.g; if (E_FOLD.open.has(g)) E_FOLD.open.delete(g); else E_FOLD.open.add(g); redrawEngine(el.dataset.id); },
  'egroup-all': (el) => { const t = DB.get(el.dataset.id); if (!t) return; if (E_FOLD.open.size) E_FOLD.open.clear(); else for (const p of t.f.engParts || []) E_FOLD.open.add(p.opt); redrawEngine(t.id); },
  'eng-stop': () => { SIS_STOP = true; toast('Stopping after this group. What was read so far is kept.'); },
  'eng-add': (el) => { const t = DB.get(el.dataset.id); if (!t) return; const cat = engineMaker(t.f.engine, t.f.esn) === 'cat'; sheet(cat ? 'Engine parts from CAT SIS' : 'Engine parts from Cummins', '<div class="muted">' + (cat ? '1. Open SIS on this engine and sign in if it asks. 2. Open a group in the Parts tab. 3. Select all, copy, and paste it here. Its part numbers are added under that group. Repeat for each group you want.' : '1. Open the Cummins parts site and enter the engine serial number. 2. On the option list, select all and copy. 3. Paste it here. Do the same on any option you open, and its part numbers are added under that option.') + '</div><div class="tiles">' + (String(t.f.esn || '').trim() ? '<button class="tile" data-a="engine-go" data-id="' + t.id + '" data-maker="' + (cat ? 'cat' : 'cummins') + '">' + ic('next') + (cat ? 'Copy the serial and open SIS' : 'Copy the serial and open Cummins') + '</button>' : '') + '<button class="tile" data-a="eng-paste" data-id="' + t.id + '">' + ic('copy') + 'Paste a copied page</button></div>'); },
  'eng-paste': (el) => sheet('Paste the copied page', '<label class="field"><span>The copied page</span><textarea name="text" style="min-height:40vh" placeholder="A Cummins option list or option, or a CAT SIS group with its parts"></textarea></label>', { big: true, saveLabel: 'Read it', onSave: (v) => { const a = parseCummins(v.text), b = parseSIS(v.text), p = b.parts.length > a.parts.length ? b : a; if (!p.opts.length && !p.parts.length) return 'No option, group or part numbers could be read from that'; const r = fileEngine(el.dataset.id, p); closeSheet(); render(); toast(r.opts || r.parts ? [r.opts ? r.opts + (r.opts === 1 ? ' option' : ' options') : '', r.parts ? r.parts + (r.parts === 1 ? ' part' : ' parts') : ''].filter(Boolean).join(' and ') + ' added to this engine' : 'All of that was already on this engine'); } }),
  'eng-clear': (el) => { const t = DB.get(el.dataset.id); if (!t) return; const o = t.f.engOpts || [], p = t.f.engParts || []; DB.put('truck', t.id, { engOpts: [], engParts: [] }); S.f.eq = ''; render(); toast('Engine parts cleared', () => { DB.put('truck', t.id, { engOpts: o, engParts: p }); render(); }); },
  // a part on the engine list that is not in your parts yet: opening it puts it there and reads Blaze for it
  eopen: (el) => { const t = DB.get(el.dataset.id), pn = el.dataset.pn; if (!t || !pn) return; let p = partIndex().byPn.get(normPn(pn));
    if (!p) { const b = (t.f.engParts || []).find((x) => x.pn === pn && x.opt === (el.dataset.opt || '')) || { pn, desc: '' }, o = (t.f.engOpts || []).find((x) => x.opt === b.opt); p = DB.put('part', null, { pn: b.pn, desc: b.desc, category: (o && o.name) || 'Engine', src: 'Cummins engine list for ' + titleOf(t) }); }
    openRec('part', p.id); try { if (typeof blazeReady === 'function' && blazeReady() && !p.f.bzId && ACT['blaze-one']) ACT['blaze-one']({ dataset: { id: p.id } }); } catch (_) {} },
});
