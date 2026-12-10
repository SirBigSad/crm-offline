// ===== pc.js — the PC: keyboard shortcuts, forms that dock at the side so the list stays in view, and a clear drop target =====
const KEYS = [['/', 'Search'], ['N', 'Add something'], ['L', 'Log a visit or call'], ['Q', 'New quote'], ['S', 'Add a stop'], ['E', 'Edit what is open'], ['1 to 9', 'Jump to a screen, in the order of the side bar'], ['Up, Down', 'Move through the list'], ['Ctrl+K', 'Jump to any screen, tool or record'], ['Ctrl+P', 'Print what is on screen'], ['Ctrl+Enter', 'Save the open form'], ['Esc', 'Close the form or clear the search'], ['?', 'Show this list']];
function keysSheet() { sheet('Keyboard shortcuts', '<dl class="kv keys">' + KEYS.map(([k, what]) => '<dt><kbd>' + esc(k) + '</kbd></dt><dd>' + esc(what) + '</dd>').join('') + '</dl><div class="muted small">Right-click any row for its quick menu. Drop invoice PDFs anywhere on the window to import them.</div>'); }
ACT.keys = () => keysSheet();
function wirePc() {
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && SHEET && SHEET.onSave) { e.preventDefault(); ACT['sheet-save'](); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.isContentEditable || (typeof CAM !== 'undefined' && CAM)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, co = S.sel && S.sel.t === 'company' ? S.sel.id : '';
    if (SHEET) return;
    if (k === '?') { e.preventDefault(); keysSheet(); }
    else if (k === 'n') { e.preventDefault(); ACT.add(); }
    else if (k === 'l') { e.preventDefault(); logSheet({ company: co }); }
    else if (k === 'q') { e.preventDefault(); quoteSheet(null, { company: co }); }
    else if (k === 's') { e.preventDefault(); stopSheet(co); }
    else if (k === 'e' && S.sel) { const b = document.querySelector('#detail .rec-head [data-a^=edit]'); if (b) { e.preventDefault(); b.click(); } }
    else if (/^[1-9]$/.test(k) && TABS[+k - 1]) { e.preventDefault(); go(TABS[+k - 1][0]); }
  });
  // dropping files: show where they will land
  let depth = 0; const veil = () => { let v = $('drop'); if (!v) { v = document.createElement('div'); v.id = 'drop'; v.innerHTML = '<div>Drop invoice PDFs to import them</div>'; v.hidden = true; document.body.appendChild(v); } return v; };
  const files = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  document.addEventListener('dragenter', (e) => { if (files(e)) { depth++; veil().hidden = false; } });
  document.addEventListener('dragleave', (e) => { if (files(e) && --depth <= 0) { depth = 0; veil().hidden = true; } });
  document.addEventListener('drop', () => { depth = 0; veil().hidden = true; });
}
