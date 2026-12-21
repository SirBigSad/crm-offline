// ===== ui.js — the frame around every screen: navigation, search, forms, sync status =====

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const IC = {
  today: '<path d="M4 20V5m0 0h11l-2 4 2 4H4"/>', truck: '<path d="M2 7h11v9H2zM13 10h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
  follow: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', people: '<path d="M4 20v-9l8-6 8 6v9M9 20v-6h6v6"/>', part: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>',
  invoice: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', quote: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>', note: '<path d="M5 4h14v11l-5 5H5zM14 20v-5h5"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>', plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  back: '<path d="M14 6l-6 6 6 6"/>', next: '<path d="M10 6l6 6-6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
  nav: '<path d="M12 3l7 18-7-4-7 4z"/>', phone: '<path d="M6 3h4l1.5 5-2.5 1.5a11 11 0 005.5 5.5L16 12.5l5 1.5v4a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z"/>', pin: '<path d="M9 3h6l-1 6 3 3H7l3-3zM12 12v9"/>',
  grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.6"/>', map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>', list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>', core: '<path d="M4 12a8 8 0 0113.7-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.7 5.7L4 15.5M4 20v-4.5h4.5"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>', call: '<path d="M6 3h4l1.5 5-2.5 1.5a11 11 0 005.5 5.5L16 12.5l5 1.5v4a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', image: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M4 16l5-5 4 4 3-3 4 4"/><circle cx="15.5" cy="9.5" r="1.2"/>',
  book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>', tag: '<path d="M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01" /><circle cx="8.5" cy="8.5" r="1.2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V4H4v12h4"/>', log: '<path d="M4 5h16v11H9l-5 4z"/>',
};
const ic = (n) => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>';

const TABS = [['today', 'Today', 'today'], ['stops', 'Stops', 'truck'], ['follow', 'Follow-ups', 'follow'], ['customers', 'Customers', 'people'], ['parts', 'Parts', 'part'], ['invoices', 'Invoices', 'invoice'], ['quotes', 'Quotes', 'quote'], ['notes', 'Notes', 'note'], ['knowledge', 'Knowledge', 'book'], ['deals', 'Competitor deals', 'tag'], ['insights', 'Insights', 'chart'], ['cores', 'Cores', 'core'], ['logins', 'Logins', 'key'], ['other', 'Other lists', 'list'], ['settings', 'Settings', 'gear']];
const PHONE_TABS = ['today', 'stops', 'customers', 'ADD', 'parts', 'more'];
// one colour and one icon per kind of record, the same everywhere
const KIND = { stop: ['k-stop', 'truck'], company: ['k-company', 'people'], contact: ['k-company', 'phone'], part: ['k-part', 'part'], invoice: ['k-invoice', 'invoice'], line: ['k-invoice', 'invoice'], quote: ['k-quote', 'quote'], activity: ['k-follow', 'log'], follow: ['k-follow', 'follow'], note: ['k-note', 'note'], core: ['k-core', 'core'], truck: ['k-core', 'truck'], login: ['k-ins', 'key'], misc: ['k-ins', 'list'], ins: ['k-ins', 'chart'] };
const TAB_KIND = { stops: 'stop', follow: 'follow', customers: 'company', parts: 'part', invoices: 'invoice', quotes: 'quote', notes: 'note', knowledge: 'note', deals: 'quote', cores: 'core', insights: 'ins' };
const kico = (kind, icon) => { const k = KIND[kind] || ['', 'list']; return '<span class="kico ' + k[0] + '">' + ic(icon || k[1]) + '</span>'; };
const CAT_K = ['k-company', 'k-part', 'k-invoice', 'k-quote', 'k-follow', 'k-note', 'k-core', 'k-stop'];
function catDot(name) { if (!name) return ''; let h = 0; for (const c of String(name).toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return '<span class="cat"><span class="dot8 ' + CAT_K[h % CAT_K.length] + '"></span>' + esc(name) + '</span>'; }
const TAB_TYPE = { customers: 'company', parts: 'part', invoices: 'invoice', quotes: 'quote' };
const S = { tab: 'today', sel: null, stack: [], q: '', date: '', limit: 120, f: {}, stopsView: 'list', month: '', rtab: 'overview', tool: '', scm: '', selMode: '', picked: new Set() };
const SECTIONS = {}, AFTER_MAIN = [];   // extra blocks on record pages, and steps to run after a list is drawn
let HOST = null, SY = null, DISK = null, SYNC_CFG = null, syncNote = '';
const $ = (id) => document.getElementById(id);
const isWide = () => window.matchMedia('(min-width: 900px)').matches;

// ---------- navigation ----------
function go(tab) { const same = tab === S.tab && !S.sel && !S.tool; rememberPlace(); S.tool = ''; S.selMode = ''; S.searching = false; S.recents = false; S.tab = tab; S.sel = null; S.stack = []; S.q = ''; S.limit = 120; pushHist(); render(); const m = $('main'); if (m) m.scrollTop = 0; if (!same) restorePlace(); saveUi(); }   // tapping the tab you are on goes to the top; coming back to a tab returns to where you were
function openRec(t, id, keep) { if (S.sel && keep !== false) S.stack.push(S.sel); if (!S.sel || S.sel.id !== id) { S.rtab = RTABS.get(id) || 'overview'; S.f.hist = ''; } S.sel = { t, id }; noteRecent(t, id); pushHist(); render(); const d = $('detail'); if (d) d.scrollTop = 0; }
function back() { if (CAM) { closeCamera(); return true; } if (SHEET) return closeSheet(); if (S.sel) { const left = S.sel.id; S.sel = S.stack.pop() || null; render(); if (!S.sel) flashRow(left); return true; } if (S.q) { S.q = ''; render(); return true; } if (S.tool) { S.tool = ''; render(); return true; } if (S.tab !== 'today') { go('today'); return true; } return false; }
function saveText(name, text) { if (HOST && HOST.saveFile) { Promise.resolve(HOST.saveFile(name, text)).then((ok) => { if (ok !== undefined) toast(ok ? 'Saved ' + name : 'Not saved'); }); return true; } return false; }
// Picking files: the phone's picker covers the app, and when the app comes back the screen refreshes.
// The input that receives the files therefore lives outside every screen and is never redrawn.
const PICK = {
  pdf: { accept: 'application/pdf,.pdf', multiple: true, got: async (files) => { const out = []; for (const f of files) out.push({ name: f.name, buf: await f.arrayBuffer() }); await importPdfs(out); } },
  data: { accept: '.json,application/json', multiple: true, got: async (files) => { const out = []; for (const f of files) out.push({ name: f.name, text: await f.text() }); bigStart(); let rep; try { rep = importFiles(out); } finally { var u = bigEnd(); } importDone(rep, u); } },
  photo: { accept: 'image/*', multiple: true, got: async (files, d) => { let n = 0; for (const f of files) { const url = URL.createObjectURL(f); try { await addPhoto(d.t, d.id, await loadImage(url)); n++; } finally { URL.revokeObjectURL(url); } } if (n) { render(); toast(n === 1 ? 'Photo added' : n + ' photos added'); syncSoon(); } } },
};
function pickFiles(kind, data) {
  const k = PICK[kind]; let inp = $('picker'); if (inp) inp.remove();
  inp = document.createElement('input'); inp.type = 'file'; inp.id = 'picker'; inp.hidden = true; inp.accept = k.accept; inp.multiple = !!k.multiple; document.body.appendChild(inp);
  inp.addEventListener('change', async () => { const files = [...inp.files]; inp.value = ''; if (!files.length) return; try { await k.got(files, data || {}); } catch (e) { oops(e, 'Could not read ' + (files.length === 1 ? files[0].name : 'those files')); } });
  inp.click();
}
// Nothing fails silently: any error is shown, and the last few are kept for Settings > Copy error log.
const ERRORS = [];
function oops(e, what) { const msg = String((e && e.message) || e || 'Unknown error'); ERRORS.push(new Date().toISOString().slice(0, 19) + ' ' + (what ? what + ': ' : '') + msg + (e && e.stack ? '\n' + String(e.stack).split('\n').slice(0, 4).join('\n') : '')); if (ERRORS.length > 30) ERRORS.shift(); try { toast((what ? what + '. ' : 'Something went wrong. ') + msg); } catch (_) {} }
if (typeof window !== 'undefined') { window.addEventListener('error', (e) => oops(e.error || e.message)); window.addEventListener('unhandledrejection', (e) => oops(e.reason)); }
function pushHist() { try { history.pushState({ n: Date.now() }, ''); } catch (_) {} }
window.addEventListener('popstate', () => { if (!back()) { try { history.back(); } catch (_) {} } else pushHist(); });

// ---------- frame ----------
function counts() { const due = followUps().filter((x) => x.late >= 0).length; return { follow: due, stops: stopsOn(today()).filter((s) => !s.f.status).length }; }
function syncChip() {
  const n = DB.pending() + (SY ? SY.blobOut.length : 0);
  const small = !isWide();          // the phone's header is short on room: the chip says the least it can, and a tap explains the rest
  if (SY && SY.busy) return ['busy', small ? 'Syncing' : syncNote || 'Syncing'];
  if (!SY) return ['', small ? 'Sync off' : n ? 'This device only' : 'Sync is off'];
  if (SY.error) return ['bad', small ? 'Sync problem' : n ? n + ' waiting to send' : 'Sync problem'];
  if (n) return ['wait', n + ' to send'];
  return ['ok', small ? 'Synced' : 'Synced ' + ago(SY.lastOk)];
}
function titleFor() { if (S.q) return 'Search'; const t = TABS.find((x) => x[0] === S.tab); return t ? t[1] : 'More'; }
function render() {
  applyTabs();
  const c = counts(), [sc, st] = syncChip(), solo = !TAB_TYPE[S.tab] || !!S.q || deskFull();
  const main = $('main'), keep = main && main.dataset.key === S.tab + '|' + S.q ? main.scrollTop : 0;
  const act = document.activeElement, refocus = act && act.id === 'q';
  const navBtn = ([id, label, icon]) => '<button class="nav ' + ((KIND[TAB_KIND[id]] || [''])[0]) + (S.tab === id && !S.q ? ' on' : '') + '" data-a="go" data-tab="' + id + '">' + (S.tab === id && !S.q && typeof icOn === 'function' ? icOn(icon) : ic(icon)) + '<span>' + label + '</span>' + (c[id] ? '<span class="count">' + c[id] + '</span>' : '') + '</button>';
  const s = settings();
  $('app').innerHTML =
    '<nav id="rail"><div class="brand"><div>CRM Offline<small>' + esc(s.shop) + '</small></div></div>' + TABS.slice(0, -1).map(navBtn).join('') + '<div class="rail-gap"></div>' + navBtn(TABS[TABS.length - 1]) + '</nav>' +
    '<header id="top" class="' + (S.searching ? 'searching' : '') + (S.sel ? ' in-rec' : '') + '">' +
      (S.sel && !isWide() ? '<button class="icon-btn back" data-a="back" aria-label="Back">' + ic('back') + '</button>' : '') +
      '<h1 class="narrow-only grow">' + esc(S.sel && !isWide() ? TYPE_LABEL[S.sel.t] || '' : titleFor()) + '</h1>' +
      (isWide() ? searchBox() : '') +
      '<button class="icon-btn narrow-only" data-a="search" aria-label="Search">' + ic(S.searching ? 'x' : 'search') + '</button>' +
      '<button class="icon-btn" data-a="scan" aria-label="Scan with the camera" title="Scan a label, barcode or VIN">' + ic('cam') + '</button>' +
      '<span class="grow wide-only"></span><button class="btn go wide-only" data-a="add">' + ic('plus') + 'Add</button>' +
      '<button class="sync ' + sc + '" data-a="sync" title="Sync status">' + esc(st) + '</button></header><div id="jobs"' + (JOBS.size ? '' : ' hidden') + '>' + jobsHtml() + '</div>' +
    '<div id="work" class="' + (solo && !S.sel ? 'solo' : '') + (S.sel ? ' has-detail' : '') + (typeof deskKeep === 'function' && deskKeep() ? ' keep' : '') + '"><main id="main" data-key="' + esc(S.tab + '|' + S.q) + '"></main>' + (solo && !S.sel ? '' : (S.sel && deskOk() ? '<div id="split" title="Drag to resize. Double-click to reset."></div>' : '') + '<aside id="detail"></aside>') + '</div>' +
    dockHtml() + (typeof orbitOn === 'function' && orbitOn() ? '<nav id="tabs" class="orbit">' + orbitTabs(c) + '</nav>' : '<nav id="tabs">' + PHONE_TABS.map((id) => { if (id === 'ADD') return '<button class="tab add" data-a="add" aria-label="Add"><span>' + ic('plus') + '</span></button>'; const t = id === 'more' ? ['more', 'More', 'more'] : TABS.find((x) => x[0] === id); const on = id === 'more' ? !PHONE_TABS.includes(S.tab) : S.tab === id; return '<button class="tab' + (on ? ' on' : '') + '" data-a="go" data-tab="' + id + '">' + (on && typeof icOn === 'function' ? icOn(t[2]) : ic(t[2])) + t[1] + (c[id] ? '<span class="count">' + c[id] + '</span>' : '') + '</button>'; }).join('') + '</nav>');
  renderMain(); renderDetail(); deskAfter(); comfortAfter();
  if (keep) $('main').scrollTop = keep;
  if (refocus) { const q = $('q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
}
function renderMain() { const el = $('main'); if (!el) return; el.innerHTML = '<div class="col' + (S.q ? ' q-on' : '') + '">' + (hasDemo() && S.tab !== 'settings' ? '<div class="banner">These are made-up sample records.<button class="btn sm" data-a="go" data-tab="settings">Bring in my data</button></div>' : '') + (S.q ? screenSearch() : (S.recents || (S.searching && !isWide()) ? recentHtml() : '') + (SCREENS[S.tab] || SCREENS.more)()) + '</div>'; for (const fn of AFTER_MAIN) fn(); }
function renderDetail() {
  const el = $('detail'); if (!el) return;
  const r = S.sel && (S.sel.t === 'day' ? true : DB.get(S.sel.id));
  el.innerHTML = '<div class="col">' + (r && DETAIL[S.sel.t] ? DETAIL[S.sel.t](r) + (SECTIONS[S.sel.t] || []).map((fn) => fn(r)).join('') : '<div class="empty">' + (S.sel ? 'This record was deleted.' : 'Pick something from the list to see it here.') + '</div>') + '</div>';
  foldSections(); deskAfter(); comfortAfter(); lookAfter(); finishAfter();
}
let _rq = 0; function renderSoon() { if (_rq) return; _rq = requestAnimationFrame(() => { _rq = 0; const a = document.activeElement; if (a && a.closest && a.closest('#main') && /INPUT|TEXTAREA/.test(a.tagName)) { if (!a.value && a.id) { render(); const again = $(a.id); if (again) again.focus(); } else renderDetail(); return; } render(); }); }   // never redraw under someone who is typing

// ---------- small builders ----------
const pill = (text, tone) => '<span class="pill ' + (tone || '') + '">' + esc(text) + '</span>';
function row(t, id, title, sub, right, extra) { if (extra === true) extra = kico(t); return '<button class="row' + (S.sel && S.sel.id === id ? ' on' : '') + '" data-a="open" data-t="' + t + '" data-id="' + esc(id) + '">' + (extra || '') + '<span class="grow"><div class="t" title="' + esc(title) + '">' + esc(title) + '</div>' + (sub ? '<div class="s">' + esc(sub) + '</div>' : '') + '</span>' + (right ? '<span class="r">' + right + '</span>' : '') + '</button>'; }
function listOf(rows, emptyText, total) { if (!rows.length) return '<div class="list"><div class="empty">' + emptyText + '</div></div>'; return '<div class="list">' + rows.join('') + (total > rows.length ? '<button class="more-btn" data-a="more">Show more (' + (total - rows.length) + ' left)</button>' : '') + '</div>'; }
const chip = (key, val, label) => '<button class="chip' + ((S.f[key] || '') === val ? ' on' : '') + '" data-a="filter" data-k="' + key + '" data-v="' + esc(val) + '">' + esc(label) + '</button>';
const kv = (pairs) => { const p = pairs.filter(([, v]) => v !== '' && v != null && !(Array.isArray(v) && !v.length)); return p.length ? '<dl class="kv">' + p.map(([k, v, html]) => '<dt>' + esc(k) + '</dt><dd>' + (html ? v : esc(Array.isArray(v) ? v.join(', ') : v)) + '</dd>').join('') + '</dl>' : ''; };
const fact = (big, label, a, tone) => '<' + (typeof a === 'number' ? 'button data-a="drill" data-ix="' + a + '" title="See what is behind this number"' : a ? 'button data-a="' + a + '"' : 'div') + ' class="fact' + (typeof a === 'number' ? ' drill' : '') + '"><b class="' + (tone || '') + '">' + esc(big) + '</b><span>' + esc(label) + '</span></' + (a ? 'button' : 'div') + '>';
const ext = (url, html, cls) => '<a class="' + (cls || 'btn') + '" target="_blank" rel="noopener" href="' + esc(url) + '">' + html + '</a>';

// ---------- toast with undo ----------
let _toastT = 0, _undo = null;
const RTABS = new Map();      // the tab last open on each record, so coming back to a customer shows what you left
let _toastAt = 0, _toastMsg = '';
function toast(msg, undo) { if (typeof buzz === 'function') buzz(msg); let el = $('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } undo = undo || autoUndo();
  // a second notice arriving while an Undo is still on offer sits under it instead of replacing it, so the Undo is not lost
  const keep = !undo && _undo && !el.hidden && Date.now() - _toastAt < 5000 && _toastMsg && _toastMsg !== msg;
  if (keep) { el.innerHTML = '<span>' + esc(_toastMsg) + '<br><small>' + esc(msg) + '</small></span><button data-a="undo">Undo</button>'; clearTimeout(_toastT); _toastT = setTimeout(() => { el.hidden = true; }, 6000); return; }
  _undo = undo || null; _toastAt = Date.now(); _toastMsg = msg; el.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button data-a="undo">Undo</button>' : ''); el.hidden = false; clearTimeout(_toastT); _toastT = setTimeout(() => { el.hidden = true; }, undo ? 6000 : 3500); }

// ---------- sheets (forms) ----------
let SHEET = null;
function sheet(title, body, o) {
  o = o || {}; SHEET = o; let el = $('sheet'); if (!el) { el = document.createElement('div'); el.id = 'sheet'; document.body.appendChild(el); }
  el.hidden = false;
  el.innerHTML = '<div class="sheet' + (o.big ? ' big' : '') + '" role="dialog" aria-label="' + esc(title) + '"><header><h2>' + esc(title) + '</h2><button class="icon-btn" data-a="sheet-close" aria-label="Close">' + ic('x') + '</button></header><div class="body"><div class="form" id="sheet-body">' + body + '</div>' + (o.onDelete ? '<div class="sheet-del"><button class="btn quiet" data-a="sheet-delete">' + ic('trash') + 'Delete this</button></div>' : '') + '</div>' +
    (o.onSave || o.onDelete ? '<footer><button class="btn" data-a="sheet-close">Cancel</button>' + (o.extraBtn || '') + (o.onSave ? '<button class="btn go" data-a="sheet-save">' + esc(o.saveLabel || 'Save') + '</button>' : '') + '</footer>' : '') + '</div>';
  const first = el.querySelector('[autofocus], .body input:not([type=hidden]), .body textarea'); if (first && isWide()) first.focus();
  if (typeof sheetOpened === 'function') sheetOpened(title);
}
function closeSheet() { if (typeof keepDraft === 'function') keepDraft(); const el = $('sheet'); if (el) { el.hidden = true; el.innerHTML = ''; } SHEET = null; return true; }
function vals() { const o = {}; document.querySelectorAll('#sheet [name]').forEach((e) => { o[e.name] = e.type === 'checkbox' ? e.checked : e.value; }); return o; }
function field(f, v) {
  const id = 'f-' + f.k, val = v == null ? '' : v;
  let inp;
  if (f.type === 'textarea') inp = '<textarea id="' + id + '" name="' + f.k + '">' + esc(val) + '</textarea>';
  else if (f.type === 'select') inp = '<select id="' + id + '" name="' + f.k + '">' + f.options.map((o) => '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + (val && !f.options.includes(val) ? '<option selected>' + esc(val) + '</option>' : '') + '</select>';
  else if (f.type === 'company') return coField(val, f.label);
  else inp = '<input id="' + id + '" name="' + f.k + '" type="' + (f.type || 'text') + '"' + (f.type === 'number' ? ' step="any" inputmode="decimal"' : '') + ' value="' + esc(val) + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + ' autocomplete="off">';
  return '<label class="field"><span>' + esc(f.label) + '</span>' + inp + '</label>';
}
function coField(id, label) { return '<label class="field typeahead"><span>' + esc(label || 'Customer') + '</span><input id="f-co" name="companyName" value="' + esc(coName(id)) + '" data-i="co" autocomplete="off" placeholder="Start typing a name"><input type="hidden" name="company" value="' + esc(id || '') + '"><div class="opts" id="co-opts" hidden></div></label>'; }
// a name typed but not picked from the list: exactly one customer whose name holds it is that customer; several is a question
function coPartial(v) { const name = (v.companyName || '').trim().toLowerCase(); if (name.length < 3) return []; const cur = v.company && DB.get(v.company); if (cur && (cur.f.name || '').toLowerCase() === name) return []; const all = DB.all('company'); if (all.some((c) => (c.f.name || '').toLowerCase() === name)) return []; return all.filter((c) => (c.f.name || '').toLowerCase().includes(name)); }
function coCheck(v) { const some = coPartial(v); return some.length > 1 ? 'More than one customer has \u201c' + (v.companyName || '').trim() + '\u201d in the name. Pick one from the list.' : ''; }
function resolveCompany(v) {
  const name = (v.companyName || '').trim(); if (!name) return '';
  const cur = v.company && DB.get(v.company); if (cur && cur.f.name === name) return cur.id;
  const hit = DB.all('company').find((c) => (c.f.name || '').toLowerCase() === name.toLowerCase()); if (hit) return hit.id;
  { const some = coPartial(v); if (some.length === 1) { toast('Filed under ' + some[0].f.name); return some[0].id; } }
  const c = DB.put('company', null, { name, type: 'Prospect' }); toast('Added ' + name + ' as a new prospect'); return c.id;
}
const FORMS = {
  company: { label: 'customer', fields: [{ k: 'name', label: 'Name' }, { k: 'type', label: 'Type', type: 'select', options: ['Customer', 'Prospect', 'Vendor', 'Other'] }, { k: 'phone', label: 'Phone', type: 'tel' }, { k: 'email', label: 'Email', type: 'email' }, { k: 'address', label: 'Street address' }, { k: 'city', label: 'City' }, { k: 'state', label: 'State' }, { k: 'zip', label: 'ZIP' }, { k: 'account', label: 'Account number' }, { k: 'dock', label: 'Gate or dock note', ph: 'Dock 2, gate code, who to ask for' }, { k: 'notes', label: 'Notes', type: 'textarea' }] },
  contact: { label: 'contact', fields: [{ k: 'name', label: 'Name' }, { k: 'company', type: 'company' }, { k: 'role', label: 'Role' }, { k: 'phone', label: 'Phone', type: 'tel' }, { k: 'email', label: 'Email', type: 'email' }] },
  part: { label: 'part', fields: [{ k: 'pn', label: 'Part number' }, { k: 'desc', label: 'What it is' }, { k: 'brand', label: 'Brand' }, { k: 'category', label: 'Category' }, { k: 'price', label: 'List price', type: 'number' }, { k: 'cost', label: 'Your cost (optional, for margin on quotes)', type: 'number' }, { k: 'aka', label: 'Also known as' }, { k: 'superTo', label: 'Replaced by part number' }, { k: 'notes', label: 'Notes', type: 'textarea' }] },
  truck: { label: 'truck', fields: [{ k: 'company', type: 'company' }, { k: 'unit', label: 'Unit number' }, { k: 'vin', label: 'VIN' }, { k: 'year', label: 'Year', type: 'number' }, { k: 'make', label: 'Make' }, { k: 'model', label: 'Model' }, { k: 'engine', label: 'Engine' }, { k: 'esn', label: 'Engine serial number (ESN)' }, { k: 'notes', label: 'Notes', type: 'textarea' }] },
  core: { label: 'core', fields: [{ k: 'company', type: 'company' }, { k: 'desc', label: 'What is owed' }, { k: 'pn', label: 'Part number' }, { k: 'amount', label: 'Core value', type: 'number' }, { k: 'due', label: 'Due back', type: 'date' }, { k: 'status', label: 'Status', type: 'select', options: ['Open', 'Returned'] }] },
  login: { label: 'login', fields: [{ k: 'name', label: 'Site or system' }, { k: 'username', label: 'User name' }, { k: 'password', label: 'Password' }] },
};
function editRec(t, id, preset) {
  const F = FORMS[t], r = id ? DB.get(id) : null, f = Object.assign({}, preset || {}, r ? r.f : {}); if (t === 'truck') f.vin = vin8(f.vin);
  sheet((r ? 'Edit ' : 'New ') + F.label, F.fields.map((x) => field(x, f[x.k])).join(''), {
    onSave: (v) => {
      if (F.fields.some((x) => x.type === 'company')) { const ce = coCheck(v); if (ce) return ce; }
      const out = {}; for (const x of F.fields) { if (x.type === 'company') out.company = resolveCompany(v); else out[x.k] = x.type === 'number' ? (v[x.k] === '' ? '' : num(v[x.k])) : v[x.k]; }
      // a truck's VIN field shows its last eight; left as it was, the full VIN behind it is kept
      if (t === 'truck' && r && normPn(out.vin) && normPn(out.vin) === normPn(vin8(r.f.vin))) out.vin = r.f.vin;
      const key = F.fields[0].type === 'company' ? F.fields[1].k : F.fields[0].k;
      if (!String(out[key] || '').trim()) return F.fields.find((x) => x.k === key).label + ' is needed';
      if (t === 'core' && !r) { out.direction = 'Owed by Customer'; out.opened = today(); }
      if (t === 'company' && r && addrOf({ f: out }) !== addrOf(r)) { out.lat = ''; out.lng = ''; }
      const rec = DB.put(t, id, out); closeSheet(); if (!id && DETAIL[t]) openRec(t, rec.id); else render(); toast(id ? 'Saved' : 'Added');
      // a truck with a VIN that has never been read gets its year, make, model and engine filled in by itself
      if (t === 'truck' && out.vin && (!r || r.f.vin !== out.vin || !r.f.vinAt) && typeof fillTruck === 'function' && canFetch() && vinOk(out.vin) !== false) fillTruck(rec.id).then((d) => { if (d) { render(); toast('VIN read: ' + [d.year, d.make, d.model].filter(Boolean).join(' ')); } }).catch(() => {});
    },
    onDelete: r ? () => { DB.del(id); closeSheet(); if (S.sel && S.sel.id === id) S.sel = S.stack.pop() || null; render(); toast('Deleted', () => { DB.restore(id); render(); }); } : null,
  });
}

// Log a visit, call or note, with an optional follow-up date.
function logSheet(preset) {
  preset = preset || {}; const r = preset.id ? DB.get(preset.id) : null, f = r ? r.f : preset;
  const quick = [['Tomorrow', 1], ['3 days', 3], ['1 week', 7], ['2 weeks', 14]];
  sheet(r ? 'Edit log' : 'Log it', '<div class="seg" id="log-type">' + ['Visit', 'Call', 'Note', 'Task'].map((x) => '<button type="button" class="' + ((f.type || 'Visit') === x ? 'on' : '') + '" data-a="seg" data-v="' + x + '">' + x + '</button>').join('') + '</div><input type="hidden" name="type" value="' + esc(f.type || 'Visit') + '">' +
    coField(f.company) + field({ k: 'text', label: 'What happened', type: 'textarea' }, f.text) +
    '<div class="field"><span>Follow up</span><div class="chips">' + quick.map(([l, n]) => '<button type="button" class="chip" data-a="fu" data-n="' + n + '">' + l + '</button>').join('') + '</div><input name="followUp" id="f-followUp" type="date" value="' + esc((f.followUp || '').slice(0, 10)) + '" class="inp" aria-label="Follow-up date"></div>' +
    (r ? '<label class="bar"><input type="checkbox" name="done"' + (f.done ? ' checked' : '') + '> Follow-up is done</label>' : ''), {
    onSave: (v) => {
      if (!v.text.trim() && !v.companyName.trim()) return 'Write what happened, or pick a customer'; { const ce = coCheck(v); if (ce) return ce; }
      const out = { type: v.type, company: resolveCompany(v), text: v.text, followUp: v.followUp }; let auto = false;
      if (r) out.done = v.done; else { out.date = today(); out.done = false; }
      // you overruled an automatic link: it stays your way
      if (r && r.f.autoCo && out.company !== r.f.company) { out.autoCo = false; if (!out.company) out.noAuto = true; }
      // "call back Thursday" in the text sets the follow-up when you did not pick a date
      if (!r && !out.followUp) { out.followUp = remindFromText(out.text); auto = !!out.followUp; }
      const rec = DB.put('activity', r ? r.id : null, out); closeSheet(); render();
      if (auto) toast('Logged. Follow-up ' + relDay(out.followUp) + ', from what you wrote', () => { DB.put('activity', rec.id, { followUp: '' }); render(); }); else toast(r ? 'Saved' : v.followUp ? 'Logged. Follow-up ' + relDay(v.followUp) : 'Logged');
    },
    onDelete: r ? () => { DB.del(r.id); closeSheet(); render(); toast('Deleted', () => { DB.restore(r.id); render(); }); } : null,
  });
}

// Quote and invoice share one line editor. Typing a part number fills in what it is and what they paid last time.
function linesHtml() {
  const L = SHEET.lines; setTimeout(qlHero, 0);
  return L.map((l, i) => '<div class="qline"><input data-i="ql" data-ix="' + i + '" data-k="pn" value="' + esc(l.pn) + '" placeholder="Part number" aria-label="Part number" autocapitalize="characters"><input class="d" data-i="ql" data-ix="' + i + '" data-k="desc" value="' + esc(l.desc) + '" placeholder="Description" aria-label="Description"><input data-i="ql" data-ix="' + i + '" data-k="qty" value="' + esc(l.qty) + '" inputmode="decimal" aria-label="Quantity" placeholder="Qty"><input data-i="ql" data-ix="' + i + '" data-k="price" value="' + esc(l.price) + '" inputmode="decimal" aria-label="Unit price" placeholder="Price"><button type="button" class="icon-btn" style="width:36px" data-a="ql-del" data-ix="' + i + '" aria-label="Remove line">' + ic('x') + '</button><div class="qtools"><button type="button" class="btn sm narrow-only" data-a="ql-step" data-ix="' + i + '" data-d="-1" aria-label="One fewer">\u2212 1</button><button type="button" class="btn sm narrow-only" data-a="ql-step" data-ix="' + i + '" data-d="1" aria-label="One more">+ 1</button><span class="qmeta">' + qlMetaHtml(l) + '</span><span class="grow"></span>' + (L.length > 1 ? '<button type="button" class="btn sm quiet" data-a="ql-move" data-ix="' + i + '" data-d="-1" aria-label="Move this line up"' + (i ? '' : ' disabled') + '>\u2191</button><button type="button" class="btn sm quiet" data-a="ql-move" data-ix="' + i + '" data-d="1" aria-label="Move this line down"' + (i < L.length - 1 ? '' : ' disabled') + '>\u2193</button>' : '') + '</div>' + (l.hint ? '<div class="hint">' + esc(l.hint) + '</div>' : '') + (l.also && l.also.length ? '<div class="hint also"><span>Usually bought with</span>' + l.also.map((b) => '<button type="button" class="chip" data-a="ql-also" data-pn="' + esc(b.pn) + '" title="' + esc(b.desc) + '">' + ic('plus') + esc(b.pn) + '</button>').join('') + '</div>' : '') + '</div>').join('') +
    '<div class="bar"><button type="button" class="btn sm" data-a="ql-add">' + ic('plus') + 'Add a line</button><span class="tgp"><input class="inp" id="ql-tgp" inputmode="decimal" placeholder="GP %" aria-label="The GP you want, as a percent"><button type="button" class="btn sm" data-a="ql-tgp">Set GP</button></span><span class="grow"></span><span class="muted small" id="ql-gp">' + esc(quoteGpText()) + '</span><b class="num" style="font-size:22px" id="ql-total">' + money(linesTotal()) + '</b></div>';
}
const linesTotal = () => SHEET.lines.reduce((s, l) => s + (num(l.qty) || (l.pn || l.desc ? 1 : 0)) * num(l.price), 0);
function fillLine(i) {
  const l = SHEET.lines[i], co = resolveQuiet(); if (!l.pn.trim()) return;
  const wasAuto = l._auto != null && String(l._auto) === String(l.price), blank = wasAuto || l.price === '' || l.price == null; if (wasAuto) l.price = '';   // a price the app filled in may be replaced by a better one; a typed price never is
  const p = partIndex().byPn.get(normPn(l.pn)), sup = followSuper(l.pn), lp = lastPrice(l.pn, co), hints = [];
  if (p) l.pn = p.f.pn;
  if (p && !l.desc) l.desc = p.f.desc || '';
  if (sup) hints.push(l.pn.trim() + ' was replaced by ' + sup.f.pn);
  if (p) blazeLineHints(l, p, co, hints);
  if (lp.mine) { if (l.price === '' || l.price == null) l.price = lp.mine.price; hints.push('They paid ' + money(lp.mine.price) + ' on ' + niceDate(lp.mine.date)); }
  else if (lp.any) { if (l.price === '' || l.price == null) l.price = lp.any.price; hints.push('Last sold at ' + money(lp.any.price) + ' to ' + (coName(lp.any.company) || 'another customer')); }
  else if (p && p.f.price && (l.price === '' || l.price == null)) { l.price = p.f.price; hints.push('List price'); }
  if (p && p.f.price && num(l.price) && Math.abs(num(p.f.price) - num(l.price)) > 0.005) hints.push('Your list price ' + money(p.f.price));
  const online = priceRec(l.pn); if (online && online.f.n && online.f.confirmed) hints.push('Online middle price ' + money(online.f.med));
  if (p && num(p.f.cost) > 0 && num(l.price) > 0) hints.push('GP ' + Math.round((1 - num(p.f.cost) / num(l.price)) * 100) + '% on your cost of ' + money(p.f.cost));
  if (p) blazeLineGp(l, p, hints);
  if (blank && l.price !== '' && l.price != null) l._auto = l.price;
  l.hint = hints.join('. ');
  const have = new Set(SHEET.lines.map((x) => normPn(x.pn))); l.also = boughtWith(l.pn).filter((b) => !have.has(b.k)).slice(0, 3).map((b) => { const bp = partIndex().byPn.get(b.k); return { pn: bp ? bp.f.pn : b.k, desc: (bp && bp.f.desc) || '' }; });
}
function resolveQuiet() { const v = vals(); const cur = v.company && DB.get(v.company); if (cur) return cur.id; const hit = DB.all('company').find((c) => (c.f.name || '').toLowerCase() === (v.companyName || '').trim().toLowerCase()); return hit ? hit.id : ''; }
// Q-yymmdd and the customer; a second quote for them the same day gets -2, then -3
function quoteTitle(date, company) { const base = 'Q-' + String(date || today()).slice(2, 10).replace(/-/g, '') + ' ' + coName(company), have = new Set(DB.all('quote').map((q) => q.f.title)); let t = base, n = 1; while (have.has(t)) t = base + '-' + (++n); return t; }
function quoteSheet(id, preset) {
  const r = id ? DB.get(id) : null, f = r ? r.f : (preset || {});
  sheet(r ? 'Edit quote' : 'New quote', coField(f.company) + '<div id="ql-hero"></div><div class="field"><span>Lines</span><div class="form" id="ql" style="gap:8px"></div></div><div class="two">' + field({ k: 'date', label: 'Quoted on', type: 'date' }, (f.date || today()).slice(0, 10)) + field({ k: 'expires', label: 'Good until', type: 'date' }, (f.expires || shiftDate(today(), num(settings().quoteDays) || 30)).slice(0, 10)) + '</div>' + field({ k: 'notes', label: 'Notes', type: 'textarea' }, f.notes), {
    big: true, extraBtn: '<button class="btn" data-a="quote-send">Save and send</button>', lines: (f.lines && f.lines.length ? f.lines : [{}]).map((l) => ({ pn: l.pn || '', desc: l.desc || '', qty: l.qty == null ? 1 : l.qty, price: l.price == null ? '' : l.price })),
    onSave: (v) => {
      const send = QSEND, lines = SHEET.lines.filter((l) => l.pn.trim() || l.desc.trim()).map((l) => ({ pn: l.pn.trim(), desc: l.desc.trim(), qty: num(l.qty) || 1, price: num(l.price) }));
      if (!v.companyName.trim()) return 'Pick the customer this quote is for'; if (!lines.length) return 'Add at least one line'; { const ce = coCheck(v); if (ce) return ce; }
      const was = r && Array.isArray(f.lines) && f.lines.length ? Math.round((num(f.total) - f.lines.reduce((s, l) => s + (num(l.qty) || 1) * num(l.price), 0)) * 100) / 100 : 0;   // tax and freight on a quote read from a PDF stay
      const company = resolveCompany(v), total = Math.round((lines.reduce((s, l) => s + l.qty * l.price, 0) + (was > 0 ? was : 0)) * 100) / 100;
      const rec = DB.put('quote', id, { company, date: v.date, expires: v.expires, lines, total, notes: v.notes, title: r && r.f.title ? r.f.title : quoteTitle(v.date, company), status: r ? r.f.status || 'Open' : 'Open' });
      closeSheet(); S.tab = 'quotes'; S.stack = []; S.sel = { t: 'quote', id: rec.id }; render(); toast('Quote saved'); if (send) sendSheet(rec.id);
    },
    onDelete: r ? () => { DB.del(id); closeSheet(); S.sel = null; render(); toast('Quote deleted', () => { DB.restore(id); render(); }); } : null,
  });
  $('ql').innerHTML = linesHtml();
}
function invoiceSheet(id, preset) {
  const r = id ? DB.get(id) : null, f = r ? r.f : (preset || {}), old = id ? (DB.by('line', 'invoice').get(id) || []) : [];
  // what the total holds beyond its lines (tax, freight, read from the PDF's Please Pay) stays when the lines are added up again
  const extra = old.length ? Math.round((num(f.total) - old.reduce((s, l) => s + (l.f.total != null && l.f.total !== '' ? num(l.f.total) : (num(l.f.qty) || 1) * num(l.f.price)), 0)) * 100) / 100 : 0;
  sheet(r ? 'Edit invoice' : 'New invoice', '<div class="two">' + field({ k: 'number', label: 'Invoice number' }, f.number) + field({ k: 'date', label: 'Date', type: 'date' }, (f.date || today()).slice(0, 10)) + '</div>' + coField(f.company) + '<div class="field"><span>Lines</span><div class="form" id="ql" style="gap:8px"></div></div>' + (r && (num(f.total) < 0 || f.creditOf) ? field({ k: 'creditOf', label: 'Credit on invoice number', ph: 'KP180001' }, f.creditOf || '') : '') + field({ k: 'total', label: 'Invoice total (leave empty to add up the lines' + (extra ? ' and keep ' + money(extra) + ' tax and freight' : '') + ')', type: 'number' }, old.length ? '' : f.total), {
    big: true, lines: (old.length ? old.map((l) => ({ id: l.id, pn: l.f.pn || '', desc: l.f.desc || '', qty: l.f.qty == null ? 1 : l.f.qty, price: l.f.price == null ? '' : l.f.price })) : [{ pn: '', desc: '', qty: 1, price: '' }]),
    onSave: (v) => {
      if (!v.number.trim()) return 'Invoice number is needed'; { const ce = coCheck(v); if (ce) return ce; }
      const lines = SHEET.lines.filter((l) => l.pn.trim() || l.desc.trim()), company = resolveCompany(v);
      const sum = Math.round(lines.reduce((s, l) => s + (num(l.qty) || 1) * num(l.price), 0) * 100) / 100;
      const rec = DB.put('invoice', id, Object.assign(v.creditOf != null ? { creditOf: v.creditOf.trim() } : {}, { number: v.number, date: v.date, company, total: v.total !== '' ? num(v.total) : Math.round((sum + extra) * 100) / 100 }));
      const keepIds = new Set(lines.map((l) => l.id).filter(Boolean)); for (const l of old) if (!keepIds.has(l.id)) DB.del(l.id);
      for (const l of lines) { const qty = num(l.qty) || 1, price = num(l.price); DB.put('line', l.id || null, { invoice: rec.id, company, pn: l.pn.trim(), desc: l.desc.trim(), qty, price, total: Math.round(qty * price * 100) / 100, date: v.date }); }
      closeSheet(); S.tab = 'invoices'; S.month = ymOf(v.date); S.stack = []; S.sel = { t: 'invoice', id: rec.id }; render(); toast('Invoice saved');
    },
    onDelete: r ? () => { DB.del(id); for (const l of old) DB.del(l.id); closeSheet(); S.sel = null; render(); toast('Invoice deleted', () => { DB.restore(id); for (const l of old) DB.restore(l.id); render(); }); } : null,
  });
  $('ql').innerHTML = linesHtml();
}
function addSheet() {
  // the customer comes from whatever is open (the customer itself, or their truck, quote or invoice), and the kind of thing this screen is about is offered first
  const cur = S.sel && S.sel.id ? DB.get(S.sel.id) : null, co = S.sel && S.sel.t === 'company' ? S.sel.id : cur && cur.f.company && DB.get(cur.f.company) ? cur.f.company : '';
  const lead = { parts: 'part', quotes: 'quote', invoices: 'invoice', customers: co ? 'log' : 'company', stops: 'stop', notes: 'noteq', follow: 'log' }[S.tab];
  let T = [['log', 'Visit or call', 'log'], ['stop', 'Stop', 'truck'], ['noteq', 'Note', 'note'], ['quote', 'Quote', 'quote'], ['invoice', 'Invoice', 'invoice'], ['company', 'Customer', 'people'], ['part', 'Part', 'part'], ['contact', 'Contact', 'phone'], ['truck', 'Truck', 'truck']];
  if (lead) T = T.filter((x) => x[0] === lead).concat(T.filter((x) => x[0] !== lead));
  sheet('Add', '<div class="tiles">' + T.map(([k, l, i]) => '<button class="tile" data-a="new" data-k="' + k + '" data-co="' + esc(co) + '">' + ic(i) + l + '</button>').join('') + pdfPick('tile', ic('invoice') + 'Invoice PDFs') + '<button class="tile" data-a="scan">' + ic('cam') + 'Scan</button></div>');
}
function stopSheet(co, date) {
  sheet('Add a stop', coField(co) + field({ k: 'date', label: 'Day', type: 'date' }, date || S.date || today()) + field({ k: 'note', label: 'Note', ph: 'What is going, pallets, who signs' }, ''), { saveLabel: 'Add stop', onSave: (v) => { if (!v.companyName.trim()) return 'Pick a customer'; { const ce = coCheck(v); if (ce) return ce; } const id = resolveCompany(v); addStop(v.date, id, { note: v.note }); closeSheet(); render(); toast('Stop added for ' + relDay(v.date)); } });
}
async function copyText(text, okMsg) { if (HOST && HOST.copy && HOST.copy(text)) return toast(okMsg || 'Copied'); try { await navigator.clipboard.writeText(text); toast(okMsg || 'Copied'); } catch (_) { sheet('Copy this', '<textarea class="inp" style="min-height:240px" readonly>' + esc(text) + '</textarea>'); const ta = document.querySelector('#sheet textarea'); ta.focus(); ta.select(); } }

// ---------- sync wiring ----------
async function setupSync() {
  SYNC_CFG = (await DISK.kvGet('syncCfg')) || null; SY = null;
  if (SYNC_CFG && SYNC_CFG.repo && SYNC_CFG.token) { SY = new Sync(DB, new GitHubTransport(SYNC_CFG.repo, SYNC_CFG.token), DISK); SY.metered = () => { try { const c = navigator.connection; return !!(c && (c.type === 'cellular' || c.saveData)); } catch (_) { return false; } }; await SY.init(); await flushBlobWait(); }
}
let _syncT = 0, _syncTried = 0;
const longRun = () => { try { return (typeof RUN !== 'undefined' && RUN.on && RUN.total > 20) || (typeof PCRUN !== 'undefined' && PCRUN.on && PCRUN.total > 20); } catch (_) { return false; } };
function syncSoon(ms) { if (!SY) return; clearTimeout(_syncT); _syncT = setTimeout(syncNow, ms == null ? 3000 : ms); }
async function syncNow(loud) {
  if (!SY) { if (loud) { go('settings'); toast('Set up sync to share between phone and PC'); } return; }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) { if (loud) toast('No connection. Changes are saved here and will send later.'); return; }
  // while a long run of lookups is going, every part it touches is a change: send those in batches a few minutes apart, not one after another
  // Any sync the app starts by itself keeps a short distance from the one before, whether that one worked or not, so a failing sync is never tried over and over in a tight loop.
  if (!loud) { const gap = longRun() ? 5 * 60000 : 20000, since = Date.now() - _syncTried; if (since < gap) { clearTimeout(_syncT); _syncT = setTimeout(syncNow, gap - since + 500); return; } }
  _syncTried = Date.now();
  const p = SY.run((m) => { syncNote = m; paintChip(); }); paintChip();
  const r = await p; syncNote = ''; paintChip(); if (typeof syncRetry === 'function') syncRetry(r, loud);
  if (r.ok && r.got) { tidyDemo(); autoLinkSoon(300); renderSoon(); }
  if (loud) toast(r.ok ? (r.got || r.sent ? 'Synced. ' + r.sent + ' sent, ' + r.got + ' received.' : 'Everything is up to date') : r.error);
  return r;
}
let _syncJobT = 0;
function paintChip() { if (typeof syncLivePaint === 'function') syncLivePaint(); const el = document.querySelector('.sync'); if (!el) return; const [c, t] = syncChip(); el.className = 'sync ' + c; el.textContent = t; if (SY && SY.busy) { if (!_syncJobT) _syncJobT = setTimeout(() => { if (SY && SY.busy) job('sync', syncNote || 'Syncing'); }, 2500); else if (JOBS.has('sync')) job('sync', syncNote || 'Syncing'); } else { clearTimeout(_syncJobT); _syncJobT = 0; if (JOBS.has('sync')) job('sync', ''); } }
