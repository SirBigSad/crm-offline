// ===== quick.js — faster to use: swipe a row, press and hold for a menu, recently opened, remembered places, undo everywhere =====

// ---------- undo for every save, delete and merge ----------
// While an action runs, every change it makes is noted. If the action finishes with a plain message, the message gets Undo.
const JOURNAL = []; let ACT_DEPTH = 0;
function journal(db) {
  const put = db.put.bind(db), del = db.del.bind(db);
  db.put = (t, id, fields) => { const had = id ? db.get(id) : null, before = had ? Object.fromEntries(Object.keys(fields || {}).map((k) => [k, had.f[k] === undefined ? '' : had.f[k]])) : null, rec = put(t, id, fields); if (ACT_DEPTH && rec) JOURNAL.push(before ? { how: 'edit', t, id: rec.id, before } : { how: 'new', id: rec.id }); return rec; };
  db.del = (id) => { const had = db.get(id), out = del(id); if (ACT_DEPTH && had) JOURNAL.push({ how: 'del', id }); return out; };
  db.rawPut = put; db.rawDel = del;
}
function undoOf(entries) { return () => { for (const e of entries.slice().reverse()) { try { if (e.how === 'new') DB.rawDel(e.id); else if (e.how === 'del') DB.restore(e.id); else DB.rawPut(e.t, e.id, e.before); } catch (_) {} } if (S.sel && !DB.get(S.sel.id)) S.sel = S.stack.pop() || null; applyTabs(); render(); }; }
function watchActions() { for (const table of [ACT, CHANGE]) for (const k of Object.keys(table)) { const fn = table[k]; if (k === 'undo') continue; table[k] = function () { let mine = null; if (!ACT_DEPTH) { JOURNAL.length = 0; if (!DB.jr) { DB.journalStart(); mine = DB.jr; } } ACT_DEPTH++; try { return fn.apply(this, arguments); } finally { ACT_DEPTH--; if (mine && DB.jr === mine) DB.journalEnd(); } }; } }
const UNDO_SKIP = new Set(['price', 'photo', 'modelpart']);   // things the app looked up itself are not "your change"
function autoUndo() { const mine = JOURNAL.filter((e) => { const r = DB.raw ? DB.raw(e.id) : DB.get(e.id); return !(r && UNDO_SKIP.has(r.t)); }); if (ACT_DEPTH && mine.length > 400 && DB.jr) return bigUndo(DB.jr); return ACT_DEPTH && mine.length ? undoOf(mine) : null; }
// Imports and other big changes run past the end of a tap, so they note everything themselves: bigStart() before, bigEnd() after.
// The undo puts every record back the way it was, and takes away the ones the import made.
function bigUndo(j) { return () => { const n = DB.undoJournal(j); if (S.sel && !DB.get(S.sel.id)) S.sel = S.stack.pop() || null; render(); syncSoon(500); toast(n === 1 ? '1 record put back' : n.toLocaleString() + ' records put back'); }; }
function bigStart() { DB.journalStart(); }
function bigEnd() { const j = DB.journalEnd(); return j && j.size ? bigUndo(j) : null; }

// ---------- recently opened ----------
let RECENT = [];
function noteRecent(t, id) { if (t === 'day' || !id) return; RECENT = [{ t, id }].concat(RECENT.filter((r) => r.id !== id)).slice(0, 10); if (DISK) DISK.kvSet('recent', RECENT); }
let RECENT_Q = [], PIN_TOOLS = [];
const pinnedTools = () => { const t = PIN_TOOLS.map((id) => TOOL_BY_ID[id]).filter(Boolean); return t.length ? '<div class="chips" style="margin-bottom:10px">' + t.map((x) => '<button class="chip" data-a="jump-go" data-v="tool:' + x[0] + '">' + ic('chart') + esc(x[1]) + '</button>').join('') + '</div>' : ''; };
ACT['tool-pin'] = (el) => { const id = el.dataset.v; PIN_TOOLS = PIN_TOOLS.includes(id) ? PIN_TOOLS.filter((x) => x !== id) : PIN_TOOLS.concat([id]).slice(-6); if (DISK) DISK.kvSet('pinTools', PIN_TOOLS); renderMain(); toast(PIN_TOOLS.includes(id) ? 'Pinned. It now opens from Today.' : 'Unpinned'); };
// the last few searches that led somewhere, offered again when the search box is empty
function rememberSearch(q) { q = String(q || '').trim(); if (q.length < 2) return; RECENT_Q = [q].concat(RECENT_Q.filter((x) => x.toLowerCase() !== q.toLowerCase())).slice(0, 8); if (DISK) DISK.kvSet('recentQ', RECENT_Q); }
const recentQHtml = () => RECENT_Q.length ? '<div class="chips">' + RECENT_Q.map((q) => '<button class="chip" data-a="q-set" data-v="' + esc(q) + '">' + ic('search') + esc(q) + '</button>').join('') + '</div>' : '';
ACT['q-set'] = (el) => { S.q = el.dataset.v; S.sel = null; S.stack = []; S.limit = 120; render(); const i = $('q'); if (i) i.value = S.q; };
function recentHtml() { const rows = RECENT.map((x) => DB.get(x.id)).filter(Boolean).slice(0, 8); return favHtml() + recentQHtml() + (rows.length ? '<section class="col" style="gap:8px"><h2>Recently opened</h2><div class="list">' + rows.map((r) => row(r.t, r.id, titleOf(r), subOf(r), '<span class="muted small">' + (TYPE_LABEL[r.t] || r.t) + '</span>', kico(r.t))).join('') + '</div></section>' : '<div class="list"><div class="empty">Type a name, a part number, an invoice number or a VIN. What you open will be listed here for next time.</div></div>'); }

// ---------- each screen remembers where you were ----------
const SCROLL = {}; let _uiT = 0;
function rememberPlace() { const m = $('main'); if (m && !S.q) SCROLL[S.tab + '|' + (S.tool || '')] = m.scrollTop; }
function restorePlace() { const m = $('main'), y = SCROLL[S.tab + '|' + (S.tool || '')]; if (m && y) m.scrollTop = y; }
function saveUi() { clearTimeout(_uiT); _uiT = setTimeout(() => { if (DISK) DISK.kvSet('ui', { at: Date.now(), tab: S.tab, f: S.f, month: S.month, stopsView: S.stopsView }); }, 250); }
async function loadUi() { try { RECENT = (await DISK.kvGet('recent')) || []; RECENT_Q = ((await DISK.kvGet('recentQ')) || []).filter((x) => typeof x === 'string'); PIN_TOOLS = ((await DISK.kvGet('pinTools')) || []).filter((x) => typeof x === 'string'); const u = await DISK.kvGet('ui'); if (!u) return; if (u.f) Object.assign(S.f, u.f, { hist: '' }); if (u.stopsView) S.stopsView = u.stopsView; if (u.month) S.month = u.month; if (u.tab && Date.now() - u.at < 20 * 60000 && TABS.some((t) => t[0] === u.tab)) S.tab = u.tab; } catch (_) {} }   // back within 20 minutes: same screen; later: Today

// ---------- press and hold (or right-click) a row for its quick menu ----------
function quickItems(r) {
  const f = r.f, tel = (p) => String(p || '').replace(/[^0-9+]/g, ''), b = (a, icon, label, extra) => '<button class="tile" data-a="' + a + '" ' + (extra || '') + '>' + ic(icon) + label + '</button>', link = (href, icon, label) => '<a class="tile" href="' + esc(href) + '"' + (/^tel:/.test(href) ? '' : ' target="_blank" rel="noopener"') + ' data-a="sheet-close-soon">' + ic(icon) + label + '</a>';
  if (r.t === 'company') { const addr = addrOf(r); return b('new', 'log', 'Log a visit or call', 'data-k="log" data-co="' + r.id + '"') + b('new', 'truck', 'Add a stop', 'data-k="stop" data-co="' + r.id + '"') + b('new', 'quote', 'Quote', 'data-k="quote" data-co="' + r.id + '"') + b('brief', 'note', 'Before you go', 'data-id="' + r.id + '"') + (f.phone ? link('tel:' + tel(f.phone), 'phone', 'Call') : '') + (addr ? link(mapsUrl([f.name, addr].join(', ')), 'nav', 'Navigate') : ''); }
  if (r.t === 'part') return b('qm-quote-part', 'quote', 'Quote this part', 'data-pn="' + esc(f.pn) + '"') + b('copy', 'copy', 'Copy number', 'data-text="' + esc(f.pn) + '"') + (canFetch() ? b('qm-price', 'chart', 'Check price', 'data-id="' + r.id + '"') : '');
  if (r.t === 'invoice') return (f.company && DB.get(f.company) ? b('qm-open', 'people', 'Open the customer', 'data-t="company" data-id="' + f.company + '"') + b('new', 'quote', 'Quote this customer', 'data-k="quote" data-co="' + f.company + '"') : '') + b('copy', 'copy', 'Copy number', 'data-text="' + esc(f.number || '') + '"');
  if (r.t === 'quote') return ((f.status || 'Open') === 'Open' ? b('q-status', 'check', 'Mark won', 'data-id="' + r.id + '" data-v="Won"') + b('q-lost', 'x', 'Mark lost', 'data-id="' + r.id + '"') : b('q-status', 'back', 'Reopen', 'data-id="' + r.id + '" data-v="Open"')) + b('q-copy', 'copy', 'Copy as text', 'data-id="' + r.id + '"') + (f.company && DB.get(f.company) ? b('qm-open', 'people', 'Open the customer', 'data-t="company" data-id="' + f.company + '"') : '');
  if (r.t === 'truck') return (f.company && DB.get(f.company) ? b('qm-open', 'people', 'Open the customer', 'data-t="company" data-id="' + f.company + '"') : '') + (f.vin ? b('copy', 'copy', 'Copy the VIN', 'data-text="' + esc(vin8(f.vin)) + '"') : '');
  return '';
}
function quickMenu(t, id) { const r = DB.get(id); if (!r) return false; const items = quickItems(r); if (!items) return false; sheet(titleOf(r), peekHtml(r) + '<div class="tiles">' + items + '<button class="tile" data-a="qm-open" data-t="' + r.t + '" data-id="' + r.id + '">' + ic('next') + 'Open</button></div>'); return true; }
Object.assign(ACT, {
  'qm-open': (el) => { closeSheet(); openRec(el.dataset.t, el.dataset.id); },
  'qm-quote-part': (el) => { closeSheet(); const co = S.sel && S.sel.t === 'company' ? S.sel.id : ''; quoteSheet(null, { company: co, lines: [{ pn: el.dataset.pn, qty: 1 }] }); for (let i = 0; i < SHEET.lines.length; i++) fillLine(i); $('ql').innerHTML = linesHtml(); qlSum(); },
  'qm-price': (el) => { closeSheet(); openRec('part', el.dataset.id); const btn = document.querySelector('#detail [data-a=price-check]'); if (btn) btn.click(); },
  'sheet-close-soon': () => { setTimeout(closeSheet, 50); },
  'swipe-log': (el) => logSheet({ company: el.dataset.id }),
  'swipe-stop': (el) => stopSheet(el.dataset.id),
});

// ---------- swipe a row: right for the usual thing, left for the other ----------
// What a swipe does depends on the row: a customer (log / add a stop), a follow-up (done / tomorrow), a stop (delivered / brief).
function swipeOf(rowEl) {
  if (rowEl.matches('.stop')) return { id: rowEl.dataset.stop, r: ['stop-toggle', 'Delivered'], l: ['stop-brief', 'Before you go'] };
  const fu = rowEl.querySelector('[data-a=fu-done]'); if (fu) return { id: fu.dataset.id, r: ['fu-done', 'Done'], l: ['fu-snooze', 'Tomorrow'] };
  if (rowEl.dataset.a === 'open' && rowEl.dataset.t === 'company') return { id: rowEl.dataset.id, r: ['swipe-log', 'Log'], l: ['swipe-stop', 'Add stop'] };
  if (rowEl.dataset.a === 'open' && rowEl.dataset.t === 'part') return { id: rowEl.dataset.id, r: ['swipe-quote', 'Quote'], l: ['swipe-copy', 'Copy number'] };
  if (rowEl.dataset.a === 'open' && rowEl.dataset.t === 'invoice') return { id: rowEl.dataset.id, r: ['inv-requote', 'Quote again'], l: ['swipe-copy-no', 'Copy number'] };
  if (rowEl.dataset.a === 'open' && rowEl.dataset.t === 'quote') return { id: rowEl.dataset.id, r: ['q-send', 'Send'], l: ['q-dup', 'Duplicate'] };
  const need = rowEl.querySelector('[data-a=need][data-t=company]'); if (need) return { id: need.dataset.id, r: ['swipe-log', 'Log'], l: ['swipe-stop', 'Add stop'] };
  return null;
}
function wireQuick() {
  let hold = 0, held = false, sw = null;
  const rowAt = (target) => { const el = target.closest && target.closest('#main .row, #detail .row, #main table.desk tbody tr'); return el && !target.closest('.grip, input, select, textarea, a') ? el : null; };
  const openable = (rowEl) => rowEl.dataset.a === 'open' ? rowEl : rowEl.querySelector('[data-a=open][data-id]');
  document.addEventListener('pointerdown', (e) => {
    held = false; clearTimeout(hold); const rowEl = rowAt(e.target); if (!rowEl || S.selMode) return; const o = openable(rowEl), x0 = e.clientX, y0 = e.clientY;
    if (o && e.pointerType !== 'mouse') hold = setTimeout(() => { if (sw && sw.live) return; held = quickMenu(o.dataset.t, o.dataset.id); if (held && navigator.vibrate) { try { navigator.vibrate(12); } catch (_) {} } }, 520);
    const what = e.pointerType === 'touch' ? swipeOf(rowEl) : null; sw = what ? { el: rowEl, what, x0, y0, live: false, dx: 0 } : null;
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (!sw) { if (hold && (Math.abs(e.movementX) > 6 || Math.abs(e.movementY) > 6)) clearTimeout(hold); return; }
    const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0; if (!sw.live) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; clearTimeout(hold); return; } if (Math.abs(dx) < 14) return; sw.live = true; clearTimeout(hold); sw.el.classList.add('swiping'); }
    sw.dx = Math.max(-140, Math.min(140, dx)); sw.el.style.transform = 'translateX(' + sw.dx + 'px)'; sw.el.dataset.sw = sw.dx > 0 ? sw.what.r[1] : sw.what.l[1]; sw.el.classList.toggle('sw-right', sw.dx > 0); const over = Math.abs(sw.dx) > 84; if (over && !sw.over && typeof feel === 'function') feel('firm'); sw.over = over; sw.el.classList.toggle('sw-go', over);
  }, true);
  const end = () => { clearTimeout(hold); if (!sw) return; const s = sw; sw = null; if (!s.live) return; s.el.style.transform = ''; s.el.classList.remove('swiping', 'sw-right', 'sw-go'); delete s.el.dataset.sw; held = true; setTimeout(() => { held = false; }, 350); if (Math.abs(s.dx) > 84) { if (typeof buzz === 'function') buzz(); const a = s.dx > 0 ? s.what.r[0] : s.what.l[0]; if (ACT[a]) ACT[a]({ dataset: { id: s.what.id } }); } };
  document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
  document.addEventListener('click', (e) => { if (held) { held = false; e.stopPropagation(); e.preventDefault(); } }, true);   // the tap that ends a hold or a swipe is not a tap
  document.addEventListener('contextmenu', (e) => { const rowEl = rowAt(e.target), o = rowEl && openable(rowEl); if (o && quickMenu(o.dataset.t, o.dataset.id)) e.preventDefault(); });
  // the search box shows what you opened lately until you type
  document.addEventListener('focusin', (e) => { if (e.target.id === 'q' && !S.q && !S.recents) { S.recents = true; if (!S.sel || isWide()) renderMain(); } });
  document.addEventListener('focusout', (e) => { if (e.target.id === 'q') setTimeout(() => { if (S.recents && document.activeElement && document.activeElement.id !== 'q') { S.recents = false; if (!S.q) renderMain(); } }, 250); });
}
