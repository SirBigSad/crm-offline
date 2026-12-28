// ===== motion.js — movement, icons that fill when chosen, touch strength by how often you tap, and drawings for empty screens =====
// Every move here is small and switched off together: by the phone's own "reduce motion" setting, or by the Movement box under Settings, Look.
const still = () => { try { return LOOK.motion === false || !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (_) { return true; } };

// ---------- icons: thin lines at rest, filled when it is the tab you are on ----------
// .f is the solid shape, .k is detail cut back out of it in the bar's own colour
const IC_ON = {
  today: '<path d="M4 20V5"/><path class="f" d="M4 5h11l-2 4 2 4H4z"/>',
  truck: '<path class="f" d="M2 7h11v9H2zM13 10h4l3 3v3h-7z"/><circle class="f w" cx="6.5" cy="17.5" r="2.2"/><circle class="f w" cx="16.5" cy="17.5" r="2.2"/>',
  follow: '<circle class="f" cx="12" cy="12" r="8.5"/><path class="k" d="M12 7.5V12l3 2"/>',
  people: '<path class="f" d="M4 20v-9l8-6 8 6v9z"/><path class="k" d="M10 20v-5.5h4V20"/>',
  part: '<path class="f" d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path class="k" d="M4.6 7.8L12 12l7.4-4.2M12 12v8.4"/>',
  invoice: '<path class="f" d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path class="k" d="M9 8h6M9 12h6"/>',
  quote: '<path class="f" d="M6 3h9l4 4v14H6z"/><path class="k" d="M9 13h7M9 17h5"/>',
  note: '<path class="f" d="M5 4h14v11l-5 5H5z"/><path class="k" d="M14 19.5V15h4.5"/>',
  more: '<circle class="f" cx="5" cy="12" r="2"/><circle class="f" cx="12" cy="12" r="2"/><circle class="f" cx="19" cy="12" r="2"/>',
  book: '<path class="f" d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path class="k" d="M5.5 17a2.6 2.6 0 012.5-3h10.5"/>',
  tag: '<path class="f" d="M4 4h8l8 8-8 8-8-8z"/><circle class="k" cx="8.5" cy="8.5" r="1.1"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path class="b" d="M8.5 16v-5M12.5 16V8M16.5 16v-3"/>',
  key: '<circle class="f" cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
};
const icOn = (n) => '<svg class="i on" viewBox="0 0 24 24" aria-hidden="true">' + (IC_ON[n] || IC[n] || '') + '</svg>';

// ---------- drawings for a screen with nothing on it yet ----------
const ART = {
  truck: '<path d="M2 36h8M0 44h10M4 52h6"/><path d="M16 26h50v30H16z"/><path d="M66 36h18l12 12v8H66z"/><path d="M72 41h10l7 7H72z"/><circle class="h" cx="32" cy="58" r="7"/><circle class="h" cx="82" cy="58" r="7"/><path d="M8 68h104"/>',
  box: '<path d="M30 36l30-12 30 12v26L60 74 30 62z"/><path d="M30 36l30 12 30-12M60 48v26"/><path d="M30 36L19 26l30-11 11 9M90 36l11-10-30-11-11 9"/>',
  mail: '<path d="M38 32V10h44v22"/><path d="M46 18h28M46 25h18"/><path d="M22 32h76v40H22z"/><path d="M22 32l38 24 38-24"/>',
  sheet: '<path d="M34 8h32l14 14v50H34z"/><path d="M66 8v14h14"/><path d="M42 34h28M42 44h28M42 54h16"/><path class="h" d="M78 70l3-11 17-17 8 8-17 17z"/>',
  shop: '<path d="M20 22h80l6 14H14z"/><path d="M34 22l-3 14M47 22l-1 14M60 22v14M73 22l1 14M86 22l3 14"/><path d="M24 36v36h72V36"/><path d="M52 72V50h16v22"/><path d="M32 46h12v12H32zM76 46h12v12H76z"/>',
  done: '<path d="M36 14h48v60H36z"/><path class="h" d="M50 9h20v10H50z"/><path d="M47 46l9 9 17-19"/>',
  find: '<path d="M22 20h30M22 30h18M22 40h24"/><circle class="h" cx="66" cy="38" r="18"/><path d="M79 51l19 19"/>',
};
const ART_FOR = { stops: 'truck', parts: 'box', invoices: 'mail', quotes: 'sheet', notes: 'sheet', knowledge: 'sheet', deals: 'sheet', customers: 'shop', follow: 'done', cores: 'box' };
const artHtml = (n) => '<svg class="art" viewBox="0 0 120 80" aria-hidden="true">' + (ART[n] || ART.box) + '</svg>';
// only the one empty note that is the whole screen gets a drawing; small "nothing here yet" notes inside a record stay plain
function artEmpty() { try { const m = $('main'); if (!m) return; const all = m.querySelectorAll('.empty'); if (all.length !== 1 || m.querySelector('.row, table.desk')) return; const e = all[0]; if (e.querySelector('svg.art')) return; e.insertAdjacentHTML('afterbegin', artHtml(S.q ? 'find' : ART_FOR[S.tab] || 'box')); } catch (_) {} }

// ---------- movement ----------
const tabPos = (id) => { const i = PHONE_TABS.indexOf(id); return i >= 0 ? i : PHONE_TABS.length; };
// 1. going to another tab: the screen comes in from the side that tab sits on
function slideIn(dir) { const m = $('main'); if (!m) return; m.style.setProperty('--dx', (dir * 26) + 'px'); m.classList.remove('slide'); void m.offsetWidth; m.classList.add('slide'); }
// 2. numbers count up to where they now stand
const _numSeen = new Map();
function countUps() {
  const key = S.tab + '|' + (S.sel ? S.sel.id : '') + '|' + (S.f && S.f.tper || '');
  document.querySelectorAll('#main .hero .big, #detail .hero .big').forEach((el, i) => {
    const k = key + '|' + i, txt = el.textContent, was = _numSeen.get(k); _numSeen.set(k, txt); if (was === txt || still()) return;
    const m = /^(\D*)(\d[\d,]*)(\.\d+)?(.*)$/.exec(txt); if (!m) return; const to = parseFloat((m[2] + (m[3] || '')).replace(/,/g, '')), dec = m[3] ? m[3].length - 1 : 0; if (!(to >= 10)) return;
    const w = was && /^(\D*)(\d[\d,]*)(\.\d+)?/.exec(was), from = w ? parseFloat((w[2] + (w[3] || '')).replace(/,/g, '')) : 0, t0 = performance.now(), ms = 480;
    const step = (now) => { if (!el.isConnected) return; const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = p >= 1 ? txt : m[1] + (from + (to - from) * e).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[4]; if (p < 1) requestAnimationFrame(step); };
    el.textContent = m[1] + from.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + m[4]; requestAnimationFrame(step);
  });
}
// 3. a row that has just been filed, finished or deleted slides away and the list closes over it
const rowKey = (el) => { if (el.dataset.id) return el.dataset.id; const k = el.querySelector('[data-id]'); return k ? k.dataset.id : ''; };
const rowsIn = (m) => [...m.querySelectorAll('.list > .row')].filter((el) => !el.classList.contains('gone') && rowKey(el));
let _tapAt = 0;   // rows are only measured on a redraw that follows a tap, which is when one can have been filed or removed; typing and background redraws skip it
function rowsNow() { if (still() || isWide() || Date.now() - _tapAt > 1500) return null; const m = $('main'); if (!m) return null; const rows = rowsIn(m); if (!rows.length || rows.length > 300) return null; return { key: S.tab + '|' + S.q, rows: rows.map((el) => ({ el, id: rowKey(el), h: el.offsetHeight })) }; }
function rowsGone(b) {
  const m = $('main'); if (!m || b.key !== S.tab + '|' + S.q) return; const now = new Map(); rowsIn(m).forEach((el) => now.set(rowKey(el), el));
  const gone = b.rows.filter((r) => !now.has(r.id)); if (!gone.length || gone.length > 3 || now.size !== b.rows.length - gone.length) return;
  for (const g of gone) { let next = null; for (let i = b.rows.indexOf(g) + 1; i < b.rows.length && !next; i++) next = now.get(b.rows[i].id) || null; let prev = null; for (let i = b.rows.indexOf(g) - 1; i >= 0 && !prev; i--) prev = now.get(b.rows[i].id) || null;
    const host = next ? next.parentNode : prev ? prev.parentNode : null; if (!host) continue; const el = g.el; for (const n of [el, ...el.querySelectorAll('[data-id], [data-a]')]) { n.removeAttribute('data-id'); n.removeAttribute('data-a'); } el.classList.remove('on', 'flash'); el.classList.add('gone'); el.setAttribute('aria-hidden', 'true'); el.style.height = g.h + 'px'; el.style.transform = '';
    if (next) host.insertBefore(el, next); else host.appendChild(el); const done = () => { if (el.parentNode) el.parentNode.removeChild(el); }; el.addEventListener('animationend', done); setTimeout(done, 600); }
}
// 4. a form that closes slides back down; if it closed because you saved, its button shows a tick on the way out
let _saveAt = 0;
function sheetGhost() { const el = $('sheet'), box = el && !el.hidden && el.querySelector('.sheet'); if (!box || still() || isWide()) return null; const g = el.cloneNode(true); g.id = 'sheet-ghost'; g.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id')); g.querySelectorAll('[data-a]').forEach((n) => n.removeAttribute('data-a')); g.setAttribute('aria-hidden', 'true'); return g; }
function ghostOut(g) { const saved = Date.now() - _saveAt < 500, b = saved && g.querySelector('.btn.go'); if (b) { b.innerHTML = ic('check'); b.classList.add('done'); g.classList.add('saved'); } document.body.appendChild(g); setTimeout(() => { if (g.parentNode) g.parentNode.removeChild(g); }, saved ? 420 : 260); }

function loadMotion() {
  if (typeof document === 'undefined') return;
  const go0 = go; go = function (tab) { const from = tabPos(S.tab), was = S.tab; go0(tab); try { if (was !== S.tab && !still() && !isWide()) slideIn(tabPos(S.tab) >= from ? 1 : -1); } catch (_) {} };
  const render0 = render; render = function () { let b = null; try { b = rowsNow(); } catch (_) {} const r = render0.apply(this, arguments); try { if (b) rowsGone(b); } catch (_) {} try { countUps(); } catch (_) {} artEmpty(); return r; };
  const close0 = closeSheet; closeSheet = function () { let g = null; try { g = sheetGhost(); } catch (_) {} const r = close0.apply(this, arguments); try { if (g && !SHEET) ghostOut(g); } catch (_) {} return r; };
  document.addEventListener('click', (e) => { _tapAt = Date.now(); if (e.target.closest && e.target.closest('[data-a=sheet-save]')) _saveAt = Date.now(); }, true);
  if (typeof AFTER_MAIN !== 'undefined') AFTER_MAIN.push(artEmpty);
  try { countUps(); artEmpty(); } catch (_) {}
}
