// ===== desk.js — the PC as a PC: full-width tables you can sort, a split you can drag, a status bar, and a window title that follows you =====
// The four big lists open as a table across the whole window. Open a row and the screen splits: a compact list on the left,
// the record on the right. Close the record and the table is back.

const deskOk = () => isWide() && typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches;
const DESK = {
  customers: () => { const A = agg(), e = (c) => A.co.get(c.id) || {}; return { t: 'company', cols: [
    ['Customer', (c) => (c.f.name || '').toLowerCase(), (c) => '<b>' + esc(c.f.name || 'Unnamed') + '</b>', 'wide'],
    ['Town', (c) => (c.f.city || '').toLowerCase(), (c) => esc(c.f.city || '')],
    ['Health', (c) => e(c).health == null ? -1 : e(c).health, (c) => e(c).health != null ? pill(healthWord(e(c).health), healthTone(e(c).health)) : /prospect/i.test(c.f.type || '') ? pill('prospect') : ''],
    ['Last order', (c) => e(c).last || '', (c) => e(c).last ? esc(niceDate(e(c).last)) + ' <span class="muted">' + esc(relDay(e(c).last)) + '</span>' : '<span class="muted">none</span>'],
    ['Usual gap', (c) => e(c).cycle || 9999, (c) => e(c).cycle ? Math.round(e(c).cycle) + ' days' : '', 'n'],
    ['Invoices/yr', (c) => e(c).count12 || 0, (c) => e(c).count12 ? String(e(c).count12) : '', 'n'],
    ['Spend/yr', (c) => e(c).spend12 || 0, (c) => e(c).spend12 ? money(e(c).spend12) : '', 'n'],
    ['Phone', (c) => c.f.phone || '', (c) => esc(c.f.phone || '')]] }; },
  parts: () => { const ix = partIndex(), s = (p) => ix.sold.get(normPn(p.f.pn)) || [], on = (p) => { const r = priceRec(p.f.pn); return r && r.f.n && r.f.confirmed ? num(r.f.med) : 0; }; return { t: 'part', cols: [
    ['Part number', (p) => (p.f.pn || '').toLowerCase(), (p) => thumbOf(p.id) + '<b class="pn">' + esc(p.f.pn || '') + '</b>'],
    ['Description', (p) => (p.f.desc || '').toLowerCase(), (p) => esc(p.f.desc || ''), 'wide'],
    ['Brand', (p) => (p.f.brand || '').toLowerCase(), (p) => esc(p.f.brand || '')],
    ['Category', (p) => (p.f.category || '').toLowerCase(), (p) => p.f.category ? catDot(p.f.category) : ''],
    ['On hand', (p) => p.f.bzId ? num(p.f.bzOn) : -1, (p) => p.f.bzId ? '<span style="color:var(--' + (num(p.f.bzOn) > 0 ? 'ok' : 'bad') + ')">' + num(p.f.bzOn) + '</span>' : '', 'n'],
    ['Bin', (p) => String(p.f.bzBin || '').toLowerCase(), (p) => esc(p.f.bzBin || '')],
    ['Net', (p) => num(p.f.bzNet), (p) => num(p.f.bzNet) ? money(p.f.bzNet) : '', 'n'],
    ['Trade', (p) => num(p.f.bzTrade), (p) => num(p.f.bzTrade) ? money(p.f.bzTrade) : '', 'n'],
    ['GP', (p) => blazeGp(p.f), (p) => gpPill(blazeGp(p.f)), 'n'],
    ['Last sold', (p) => (s(p)[0] || {}).date || '', (p) => s(p)[0] && s(p)[0].date ? esc(niceDate(s(p)[0].date)) : ''],
    ['Times sold', (p) => s(p).length, (p) => s(p).length ? String(s(p).length) : '', 'n'],
    ['Last price', (p) => (s(p)[0] || {}).price || num(p.f.price) || 0, (p) => s(p)[0] && s(p)[0].price ? money(s(p)[0].price) : p.f.price ? money(p.f.price) + ' <span class="muted">list</span>' : '', 'n'],
    ['Online', on, (p) => on(p) ? money(on(p)) : '', 'n']] }; },
  invoices: () => { const byInv = DB.by('line', 'invoice'); return { t: 'invoice', cols: [
    ['Invoice', (i) => String(i.f.number || ''), (i) => '<b>' + esc(i.f.number || 'Invoice') + '</b>'],
    ['Customer', (i) => coName(i.f.company).toLowerCase(), (i) => esc(coName(i.f.company)), 'wide'],
    ['Date', (i) => i.f.date || '', (i) => esc(niceDate(i.f.date))],
    ['PO', (i) => i.f.po || '', (i) => esc(i.f.po || '')],
    ['Lines', (i) => (byInv.get(i.id) || []).length, (i) => String((byInv.get(i.id) || []).length || ''), 'n'],
    ['Total', (i) => num(i.f.total), (i) => money(i.f.total), 'n']] }; },
  quotes: () => ({ t: 'quote', cols: [
    ['Quote', (q) => String(q.f.title || ''), (q) => '<b>' + esc(q.f.title || 'Quote') + '</b>', 'wide'],
    ['Customer', (q) => coName(q.f.company).toLowerCase(), (q) => esc(coName(q.f.company))],
    ['Date', (q) => q.f.date || '', (q) => esc(niceDate(q.f.date))],
    ['Good until', (q) => q.f.expires || '', (q) => { const open = (q.f.status || 'Open') === 'Open', left = q.f.expires && open ? daysBetween(today(), q.f.expires.slice(0, 10)) : null; return esc(niceDate(q.f.expires)) + (left != null ? ' ' + pill(left < 0 ? 'expired' : left + 'd left', left < 0 ? 'bad' : left <= 5 ? 'warn' : 'steel') : ''); }],
    ['Status', (q) => q.f.status || 'Open', (q) => pill(q.f.status || 'Open', qTone(q.f.status))],
    ['Lines', (q) => (q.f.lines || []).length, (q) => String((q.f.lines || []).length || ''), 'n'],
    ['Total', (q) => num(q.f.total), (q) => money(q.f.total), 'n']] }),
};
// on a wide screen the parts table stays up with the picked part in a panel beside it
const deskKeep = () => deskOk() && !!DESK[S.tab] && !!S.sel && S.sel.t === TAB_TYPE[S.tab] && !S.stack.length && !S.selMode && !S.q && window.innerWidth >= 1000;
const KEEP_HIDE = new Set(['Brand', 'Category', 'Bin', 'Last sold', 'Times sold', 'Last price', 'Online', 'Health', 'Usual gap', 'Invoices/yr', 'Phone', 'PO', 'Lines', 'Good until']);   // columns that step aside while the panel is open
const deskFull = () => deskOk() && !!DESK[S.tab] && (!S.sel || deskKeep()) && !S.selMode && !S.q;
// the table for the screen's rows, in the order the screen gave unless a column heading was clicked
function deskTable(tab, rows) {
  if (!deskFull() || tab !== S.tab || !rows.length) return ''; const d = DESK[tab](), key = S.f['ts_' + tab] || '', ix = key ? Math.abs(+key) - 1 : -1, dir = key && +key < 0 ? -1 : 1;
  if (ix >= 0 && d.cols[ix]) { const v = d.cols[ix][1]; rows = rows.slice().sort((a, b) => { const x = v(a), y = v(b); return (x < y ? -1 : x > y ? 1 : 0) * dir; }); }
  const blank = new Set(d.cols.map((c, i) => i).filter((i) => i > 0 && i !== ix && rows.every((r) => d.cols[i][2](r) === '')));   // a column with nothing in any row (Blaze not set up yet, say) is left out
  const shown = rows.slice(0, S.limit), tw = S.f['tw_' + tab] || {}, ti = d.cols.findIndex((c) => c[0] === 'Total'), sum = ti >= 0 ? rows.reduce((s, r) => s + num(d.cols[ti][1](r)), 0) : 0;
  return '<div class="desk-wrap"><table class="desk"><thead><tr>' + d.cols.map(([h, , , cls], i) => blank.has(i) ? '' : '<th class="' + (cls || '') + (i === ix ? ' sorted' : '') + (KEEP_HIDE.has(h) ? ' opt' : h === 'Net' ? ' opt2' : '') + '"' + (tw[i] ? ' style="width:' + (+tw[i] || 0) + 'px"' : '') + '><i class="rz" data-rz="' + tab + ':' + i + '" title="Drag to resize. Double-click to reset."></i><button data-a="tsort" data-tab="' + tab + '" data-ix="' + (i + 1) + '" title="Sort by ' + esc(h.toLowerCase()) + '">' + esc(h) + (i === ix ? '<span aria-hidden="true">' + (dir > 0 ? ' ▲' : ' ▼') + '</span>' : '') + '</button></th>').join('') + '</tr></thead><tbody>' +
    shown.map((r) => '<tr' + (S.sel && S.sel.id === r.id ? ' class="on"' : '') + ' data-a="open" data-t="' + d.t + '" data-id="' + r.id + '" tabindex="0">' + d.cols.map(([h, , html, cls], i) => blank.has(i) ? '' : '<td class="' + (cls || '') + (KEEP_HIDE.has(h) ? ' opt' : h === 'Net' ? ' opt2' : '') + '">' + html(r) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' +
    (rows.length > shown.length ? '<button class="more" data-a="more">Show more (' + (rows.length - shown.length) + ' left)</button>' : '') + '<div class="muted small">' + rows.length + (rows.length === 1 ? ' row' : ' rows') + (ti >= 0 ? ', ' + money(sum) + ' in all' : '') + '. Click a heading to sort, a row to open it, or right-click a row for its menu.</div>';
}
Object.assign(ACT, {
  tsort: (el) => { const k = 'ts_' + el.dataset.tab, cur = S.f[k] || '', ix = el.dataset.ix; S.f[k] = cur === ix ? '-' + ix : cur === '-' + ix ? '' : ix; S.limit = 120; renderMain(); saveUi(); },
  'close-rec': () => { S.sel = null; S.stack = []; pushHist(); render(); },
});

// ---------- after each draw: the close button on a record, the status bar, the window title, the split ----------
function deskAfter() {
  if (typeof document === 'undefined') return; const r = S.sel && DB.get(S.sel.id);
  try { document.title = (r ? titleOf(r) + ' – ' : S.tab !== 'today' ? titleFor() + ' – ' : '') + 'CRM Offline'; } catch (_) {}
  document.documentElement.classList.toggle('desk', deskOk());
  if (!deskOk()) return;
  const head = document.querySelector('#detail .rec-head'); if (head && S.sel && !head.querySelector('[data-a=close-rec]')) head.insertAdjacentHTML('beforeend', '<button class="icon-btn" data-a="close-rec" aria-label="Close" title="Close (Esc)">' + ic('x') + '</button>');
  const w = $('work'); if (w && S.sel && DESK_SPLIT && !deskKeep()) w.style.gridTemplateColumns = DESK_SPLIT + 'px 6px minmax(0, 1fr)';
  if (deskKeep() && !SHEET && (!document.activeElement || document.activeElement === document.body)) { const tr = document.querySelector('table.desk tr.on'); if (tr) tr.focus({ preventScroll: true }); }
  let bar = $('status'); if (!bar) { bar = document.createElement('footer'); bar.id = 'status'; $('app').appendChild(bar); }
  const n = (t) => DB.all(t).length, [sc, st] = syncChip();
  bar.innerHTML = '<span>' + [n('company') + ' customers', n('part') + ' parts', n('invoice') + ' invoices', n('quote') + ' quotes'].join('</span><span>') + '</span><span class="grow"></span><span>Press ? for shortcuts</span><button data-a="sync" class="st-sync ' + sc + '">' + esc(st) + '</button><span>Build __BUILD__</span>';
}
let DESK_SPLIT = 0;
function wireDesk() {
  // drag the line between the list and the record; the width is remembered
  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest || !e.target.closest('#split')) return; e.preventDefault(); const w = $('work'), left = w.getBoundingClientRect().left;
    const move = (ev) => { DESK_SPLIT = Math.max(260, Math.min(ev.clientX - left, w.clientWidth - 320)); w.style.gridTemplateColumns = DESK_SPLIT + 'px 6px minmax(0, 1fr)'; };
    const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.body.classList.remove('dragging'); if (DISK) DISK.kvSet('split', DESK_SPLIT); };
    document.body.classList.add('dragging'); document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
  });
  document.addEventListener('dblclick', (e) => { if (e.target.closest && e.target.closest('#split')) { DESK_SPLIT = 0; const w = $('work'); if (w) w.style.gridTemplateColumns = ''; if (DISK) DISK.kvSet('split', 0); } });
  // Esc closes the record, but only when nothing else (a form, the camera, a search) was there for it to close first
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !SHEET && !S.q && S.sel && deskOk() && !(typeof CAM !== 'undefined' && CAM) && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) ACT['close-rec'](); }, true);
  document.addEventListener('keydown', (e) => {
    const tr = e.target.closest && e.target.closest('table.desk tr[data-a=open]'); if (!tr) return;
    const hop = (to) => { e.preventDefault(); to.focus(); if (deskKeep() && to.dataset.id) { S.sel = { t: to.dataset.t, id: to.dataset.id }; S.rtab = RTABS.get(to.dataset.id) || 'overview'; for (const x of to.parentNode.querySelectorAll('tr.on')) x.classList.remove('on'); to.classList.add('on'); renderDetail(); } };   // with the panel open the arrows walk the table and the panel follows
    if (e.key === 'Enter') { e.preventDefault(); tr.click(); } else if (e.key === 'ArrowDown' && tr.nextElementSibling) hop(tr.nextElementSibling); else if (e.key === 'ArrowUp' && tr.previousElementSibling) hop(tr.previousElementSibling);
  });
  if (typeof matchMedia !== 'undefined') matchMedia('(min-width: 900px)').addEventListener('change', () => render());
}
async function loadDesk() { try { DESK_SPLIT = +(await DISK.kvGet('split')) || 0; } catch (_) {} }
