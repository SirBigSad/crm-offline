// ===== notion.js — getting knowledge out of Notion the short way: one tap with a kept token, a pasted page, or a Notion export =====
let NOTION_TOKEN = '';
// the token is kept on this device only, next to the sync settings; it is never part of what syncs
async function loadNotion() { try { NOTION_TOKEN = (await DISK.kvGet('notionToken')) || ''; } catch (_) {} }
const canNotion = () => !!(HOST && HOST.http);

async function notionRun(token, textOnly, keep) {
  sheet('Reading from Notion', '<div class="muted">' + (textOnly ? 'Looking for knowledge pages that are new or changed.' : 'Reading everything.') + ' Keep the app open.</div><div id="notion-prog" class="muted"></div>');
  let seen = {}; try { seen = (await DISK.kvGet('notionSeen')) || {}; } catch (_) {}
  try {
    const rep = await importFromNotion(token, HOST.http, (m) => { const p = $('notion-prog'); if (p) p.textContent = m; }, { textOnly, seen });
    if (keep) { NOTION_TOKEN = token; await DISK.kvSet('notionToken', token); }
    await DISK.kvSet('notionSeen', seen); closeSheet(); importDone(rep);
  } catch (e) {
    try { await DISK.kvSet('notionSeen', seen); } catch (_) {}
    const bad = /did not accept/i.test(String(e && e.message)); if (bad && NOTION_TOKEN === token) { NOTION_TOKEN = ''; await DISK.kvSet('notionToken', ''); }
    closeSheet(); if (bad) notionAsk(textOnly, 'Notion did not accept that token. Paste it again.'); else toast((e && e.message) || 'Could not read from Notion');
  }
}
function notionAsk(textOnly, why) {
  sheet('Read from Notion', (why ? '<div class="banner bad">' + esc(why) + '</div>' : '') + '<div class="muted">Paste the same Notion token the old app uses.</div>' + field({ k: 'token', label: 'Notion token', type: 'password' }, '') +
    '<label class="field"><span>What to bring in</span><select name="what" id="f-what"><option value="text"' + (textOnly ? ' selected' : '') + '>Industry Knowledge, deals and other small lists, with their page text</option><option value="all"' + (textOnly ? '' : ' selected') + '>Everything</option></select></label>' +
    '<label class="bar"><input type="checkbox" name="keep" checked> Keep the token on this device, so next time is one tap</label>' +
    '<div class="muted small">A kept token stays on this device only. It is never synced, and you can forget it from the Knowledge screen. Importing again is safe: nothing is doubled, and anything you have edited here is kept.</div>',
    { saveLabel: 'Start', onSave: (v) => { if (!v.token.trim()) return 'Paste the token'; notionRun(v.token.trim(), v.what === 'text', !!v.keep); } });
}

// ---------- a Notion export (the zip Notion makes, or the .md files inside it) ----------
async function unzip(buf, depth) {
  const u = new Uint8Array(buf), dv = new DataView(u.buffer, u.byteOffset, u.byteLength), out = [], td = new TextDecoder();
  let e = u.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('That is not a zip file.');
  const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true);
  if (n === 0xffff || p === 0xffffffff) throw new Error('That export is too big to open here. Unzip it first, then pick the files inside the knowledge folder.');
  for (let i = 0; i < n && p + 46 <= u.length; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    const name = td.decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + xl + cl;
    if (!/\.(md|markdown|txt|zip)$/i.test(name) || /^__MACOSX/.test(name)) continue;
    const start = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true), raw = u.subarray(start, start + csize);
    let data;
    if (method === 0) data = raw;
    else if (method === 8) data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    else continue;
    if (/\.zip$/i.test(name)) { if ((depth || 0) < 2) out.push(...await unzip(data, (depth || 0) + 1)); }
    else out.push({ path: name, text: td.decode(data) });
  }
  return out;
}
// one exported page: the title is its first heading, the rest is the text; Notion's page id rides at the end of the file name
function mdPage(path, text) {
  const file = String(path || '').split('/').pop().replace(/\.(md|markdown|txt)$/i, ''), hm = /^(.*?)[ _-]?([0-9a-f]{32})$/i.exec(file);
  const lines = String(text || '').replace(/^﻿/, '').replace(/\r/g, '').split('\n'); let name = (hm ? hm[1] : file).trim();
  while (lines.length && !lines[0].trim()) lines.shift();
  const h = /^#\s+(.+)$/.exec(lines[0] || ''); if (h) { name = h[1].trim(); lines.shift(); }
  return { id: hm ? nid(hm[2].toLowerCase()) : '', name, notes: lines.join('\n').replace(/\n{3,}/g, '\n\n').trim(), path: String(path || '') };
}
// an export of the whole workspace holds every customer and invoice too; only the knowledge folder is wanted when there is one
function exportPages(files) {
  const know = files.filter((f) => /knowledge/i.test(f.path));
  return (know.length ? know : files).map((f) => mdPage(f.path, f.text)).filter((p) => p.name);
}
// what bringing these pages in would do: new, fill (you have the title but no text), same, or yours (your text is different, left alone unless you say so)
function knowPlan(pages) {
  const byName = new Map(); for (const m of DB.all('misc')) if (/knowledge/i.test(m.f.db || '')) byName.set(String(m.f.name || '').trim().toLowerCase(), m);
  const flat = (s) => String(s || '').replace(/\s+/g, ' ').trim(), seen = new Set();
  return pages.filter((p) => { const k = p.id || p.name.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }).map((p) => {
    const byId = p.id ? DB.get(p.id) : null, r = (byId && byId.t === 'misc' ? byId : null) || byName.get(p.name.trim().toLowerCase()) || null, have = r ? flat(r.f.notes) : '';
    return { p, r, what: !r ? 'new' : !flat(p.notes) || have === flat(p.notes) ? 'same' : !have ? 'fill' : 'yours' };
  });
}
function fileKnow(plan, replace) {
  let n = 0; const db = dbNameFor(/knowledge/i, 'Industry Knowledge');
  for (const x of plan) {
    if (x.what === 'new') { const st = Clock.at(1000, 'notion'); if (x.p.id) DB.merge({ id: x.p.id, t: 'misc', f: { db, name: x.p.name, notes: x.p.notes }, m: { db: st, name: st, notes: st } }, true); else DB.put('misc', null, { db, name: x.p.name, notes: x.p.notes }); n++; }
    else if (x.what === 'fill' || (x.what === 'yours' && replace)) { DB.put('misc', x.r.id, { notes: x.p.notes }); n++; }
  }
  return n;
}
function knowReview(pages, from) {
  const plan = knowPlan(pages), c = (w) => plan.filter((x) => x.what === w).length, todo = c('new') + c('fill');
  if (!plan.length) return sheet('Nothing to bring in', '<div class="muted">No pages were found in ' + esc(from) + '. In Notion, export as <b>Markdown and CSV</b>, then pick the zip it gives you.</div>');
  const tone = { new: 'ok', fill: 'ok', same: '', yours: 'steel' }, word = { new: 'new', fill: 'adds the text', same: 'already here', yours: 'yours is different' };
  sheet('Knowledge from ' + from, '<div class="muted">' + [c('new') && c('new') + ' new', c('fill') && c('fill') + ' that get their text', c('same') && c('same') + ' already here', c('yours') && c('yours') + ' where your text is different'].filter(Boolean).join(', ') + '.</div>' +
    (c('yours') ? '<label class="bar"><input type="checkbox" name="replace"> Replace my text on those ' + c('yours') + ' with the Notion text</label>' : '') +
    '<div class="list">' + plan.slice(0, 60).map((x) => '<div class="row"><span class="grow"><div class="t">' + esc(x.p.name) + '</div><div class="s">' + esc(x.p.notes.replace(/\s+/g, ' ').slice(0, 90)) + '</div></span>' + pill(word[x.what], tone[x.what]) + '</div>').join('') + (plan.length > 60 ? '<div class="muted small" style="padding:8px 14px">and ' + (plan.length - 60) + ' more</div>' : '') + '</div>',
    { big: true, saveLabel: todo ? 'Bring in ' + todo : 'Bring in', onSave: (v) => { const n = fileKnow(plan, !!v.replace); closeSheet(); if (typeof autoLinkSoon === 'function') autoLinkSoon(300); DB.flush(); S.tab = 'knowledge'; render(); syncSoon(500); toast(n ? n + (n === 1 ? ' page brought in' : ' pages brought in') : 'Nothing needed changing'); } });
}
PICK.notion = { accept: '.zip,.md,.markdown,.txt,application/zip,text/markdown,text/plain', multiple: true, got: async (files) => {
  sheet('Reading the export', '<div class="muted">Opening ' + (files.length === 1 ? files[0].name : files.length + ' files') + '.</div>'); const all = [];
  for (const f of files) { if (/\.zip$/i.test(f.name) || /zip/.test(f.type || '')) all.push(...await unzip(await f.arrayBuffer(), 0)); else all.push({ path: f.name, text: await f.text() }); }
  knowReview(exportPages(all), files.length === 1 ? files[0].name : files.length + ' files');
} };

Object.assign(ACT, {
  notion: (el) => notionAsk(el && el.dataset.what === 'text' ? true : DB.all('company').some((c) => !Store.isSample(c.id))),
  'know-notion': () => sheet('Get knowledge from Notion', '<div class="tiles">' +
    (canNotion() ? '<button class="tile" data-a="know-read">' + ic('next') + (NOTION_TOKEN ? 'Check Notion now' : 'Read it from Notion') + '</button>' : '') +
    '<button class="tile" data-a="know-paste">' + ic('copy') + 'Paste a page</button><button class="tile" data-a="pick" data-kind="notion">' + ic('invoice') + 'Pick a Notion export</button></div>' +
    '<div class="muted small">' + (canNotion() ? (NOTION_TOKEN ? '<b>Check Notion now</b> reads only the pages that are new or changed since last time. ' : '<b>Read it from Notion</b> asks for the token once and can keep it on this device, so after that it is one tap. ') : '') +
    '<b>Paste a page</b> needs no token: copy the page in Notion and paste it here. <b>Pick a Notion export</b> takes the zip from Notion\'s Export, as Markdown and CSV.</div>' +
    (NOTION_TOKEN ? '<div class="row-btns"><button class="btn quiet" data-a="know-forget">Forget the Notion token on this device</button></div>' : '')),
  'know-read': () => { if (NOTION_TOKEN) notionRun(NOTION_TOKEN, true, true); else notionAsk(true); },
  'know-forget': async () => { NOTION_TOKEN = ''; await DISK.kvSet('notionToken', ''); closeSheet(); toast('Token forgotten on this device'); },
  'know-paste': () => sheet('Paste a page from Notion', field({ k: 'name', label: 'Title', ph: 'Leave empty to use the first line' }, '') + '<label class="field"><span>The page</span><textarea name="notes" style="min-height:40vh" placeholder="In Notion: select all, copy, then paste here"></textarea></label>', { big: true, onSave: (v) => {
    const lines = v.notes.replace(/\r/g, '').split('\n'); let name = v.name.trim();
    if (!name) { while (lines.length && !lines[0].trim()) lines.shift(); name = (lines.shift() || '').replace(/^#+\s*/, '').trim(); }
    const notes = lines.join('\n').trim(); if (!name) return 'Paste the page first';
    const x = knowPlan([{ id: '', name, notes }])[0]; let r = x.r;
    if (!r) r = DB.put('misc', null, { db: dbNameFor(/knowledge/i, 'Industry Knowledge'), name, notes }); else if (notes) DB.put('misc', r.id, { notes });
    closeSheet(); S.tab = 'knowledge'; S.sel = { t: 'misc', id: r.id }; render(); syncSoon(500); toast(x.r ? 'Updated the page you already had' : 'Page added'); } }),
});
