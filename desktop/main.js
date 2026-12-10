// CRM Offline for PC: one window showing the same page as the phone app.
const { app, BrowserWindow, ipcMain, dialog, shell, Menu, Tray } = require('electron');
const fs = require('fs'), path = require('path');
const SMOKE = process.argv.includes('--smoke');
const cfgFile = () => path.join(app.getPath('userData'), 'window.json');
const readCfg = () => { try { return JSON.parse(fs.readFileSync(cfgFile(), 'utf8')); } catch (e) { return {}; } };
const writeCfg = (c) => { try { fs.writeFileSync(cfgFile(), JSON.stringify(c)); } catch (e) {} };
let win = null, cfg = {};

if (SMOKE) app.setPath('userData', path.join(app.getPath('temp'), 'crm-offline-smoke-' + Date.now()));
else if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (win) { win.show(); if (win.isMinimized()) win.restore(); win.focus(); } });

// Only these two services are reachable through the PC side; everything else the page does itself.
const ALLOWED = ['https://api.notion.com/'];
ipcMain.handle('http', async (e, url, opts) => {
  if (!ALLOWED.some((a) => String(url).startsWith(a)) && !/^https:\/\/[a-z0-9-]+\.databridge\.solutions\/api\//i.test(String(url))) return { status: 0, json: null, text: 'That address is not allowed.' };
  try {
    const res = await fetch(url, { method: opts.method || 'GET', headers: opts.headers || {}, body: opts.body || undefined, signal: AbortSignal.timeout(30000) });
    const text = await res.text(); let json = null; try { json = JSON.parse(text); } catch (err) {}
    return { status: res.status, json, text };
  } catch (err) { return { status: 0, json: null, text: String(err && err.message || err) }; }
});
// Price checks and competitor specials: fetch a public page the way a browser would. Reading only, https only, never a local address.
const WEB_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
ipcMain.handle('web', async (e, url, bytes) => {
  try {
    const u = new URL(String(url)); if (u.protocol !== 'https:' || /^(localhost|\d+\.\d+\.\d+\.\d+|\[.*\])$/.test(u.hostname) || !u.hostname.includes('.')) return { status: 0, text: '' };
    const res = await fetch(u, { headers: { 'User-Agent': WEB_UA, 'Accept-Language': 'en-US,en;q=0.9', Accept: bytes ? 'application/pdf,*/*;q=0.8' : 'text/html,application/xhtml+xml,*/*;q=0.8' }, redirect: 'follow', signal: AbortSignal.timeout(25000) });
    if (bytes) { const buf = Buffer.from(await res.arrayBuffer()); return buf.length > 15000000 ? { status: 0, text: '' } : { status: res.status, text: buf.toString('base64') }; }
    const text = (await res.text()).slice(0, 3000000); return { status: res.status, text };
  } catch (err) { return { status: 0, text: '' }; }
});
// Some shops only answer a real browser. This opens the page in a window that is never shown, lets its scripts run,
// and hands back what the page ended up showing. It is a separate, locked-down browser: no access to the app or the PC,
// no downloads, no pop-ups, no permissions, https only. One page at a time.
const okUrl = (url) => { try { const u = new URL(String(url)); return u.protocol === 'https:' && u.hostname.includes('.') && !/^(localhost|\d+\.\d+\.\d+\.\d+|\[.*\])$/.test(u.hostname) ? u : null; } catch (err) { return null; } };
let scout = null, scoutLine = Promise.resolve();
function scoutWindow() {
  if (scout && !scout.isDestroyed()) return scout;
  scout = new BrowserWindow({ show: false, width: 1280, height: 900, webPreferences: { partition: 'persist:lookup', sandbox: true, contextIsolation: true, nodeIntegration: false, images: false, backgroundThrottling: false } });
  const wc = scout.webContents; wc.setUserAgent(WEB_UA); wc.setAudioMuted(true);
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.session.setPermissionRequestHandler((w, perm, cb) => cb(false));
  wc.session.on('will-download', (e) => e.preventDefault());
  const guard = (e, to) => { if (!okUrl(to)) e.preventDefault(); }; wc.on('will-navigate', guard); wc.on('will-redirect', guard);
  return scout;
}
function browseOnce(url) {
  return new Promise((resolve) => {
    const u = okUrl(url); if (!u) return resolve({ status: 0, text: '' });
    const wc = scoutWindow().webContents; let done = false, status = 200, waited = false;
    const onNav = (e, to, code) => { if (code) status = code; };
    const onFail = (e, code, desc, to, isMain) => { if (isMain && code !== -3) { status = 0; finish(); } };
    const finish = async () => {
      if (done) return; done = true; clearTimeout(kill); wc.removeListener('did-navigate', onNav); wc.removeListener('did-fail-load', onFail); wc.removeListener('did-finish-load', onLoad);
      let text = ''; try { text = await wc.executeJavaScript('document.documentElement.outerHTML', true); } catch (err) {}
      try { wc.stop(); } catch (err) {}
      resolve({ status: text ? status : 0, text: String(text || '').slice(0, 3000000) });
    };
    const settle = async () => {
      if (done) return; let top = ''; try { top = await wc.executeJavaScript('document.title + " " + (document.body ? document.body.innerText.slice(0, 400) : "")', true); } catch (err) {}
      if (!waited && /just a moment|checking your browser|verify you are human|verifying you are human/i.test(top)) { waited = true; setTimeout(settle, 7000); } else finish();   // a "checking your browser" page usually lets a real browser through after a few seconds
    };
    const onLoad = () => setTimeout(settle, 2500);
    const kill = setTimeout(finish, 28000);
    wc.on('did-navigate', onNav); wc.on('did-fail-load', onFail); wc.on('did-finish-load', onLoad);
    wc.loadURL(u.toString()).catch(() => {});
  });
}
ipcMain.handle('browse', (e, url) => { const p = scoutLine.then(() => browseOnce(url)); scoutLine = p.catch(() => {}); return p; });
// A long lookup run keeps going when the window is closed: the app sits beside the clock until it is opened or quit.
let tray = null, running = false, quitting = false;
const showWin = () => { if (win) { win.show(); win.focus(); } };
function trayOn(text) {
  if (!tray) { tray = new Tray(path.join(__dirname, 'icon.png')); tray.on('click', showWin); tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Open CRM Offline', click: showWin }, { label: 'Stop and quit', click: () => { quitting = true; app.quit(); } }])); }
  tray.setToolTip(('CRM Offline. ' + (text || '')).slice(0, 120));
}
ipcMain.on('background', (e, on, text) => { running = on; if (tray) { if (on || (win && !win.isVisible())) trayOn(on ? text : 'Lookups finished. Click to open.'); else { tray.destroy(); tray = null; } } });
// Blaze set-up: a separate, visible window where the user signs in to their dealer system themselves.
// "Describe this page" copies the page's layout (labels, boxes, tables) with names and numbers blanked, nothing else.
let blaze = null, blazeCalls = [];
const BLAZE_HOST = /(^|\.)databridge\.solutions$/i;
const DESCRIBE = `(() => {
  const mask = (t) => String(t || '').replace(/\\s+/g, ' ').trim().slice(0, 60).replace(/[A-Za-z]/g, 'A').replace(/[0-9]/g, '9');
  const keep = (t) => String(t || '').replace(/\\s+/g, ' ').trim().slice(0, 40).replace(/[0-9]{3,}/g, '999');
  const path = (el) => { const out = []; for (let e = el, i = 0; e && e.nodeType === 1 && i < 4; e = e.parentElement, i++) out.unshift(e.tagName.toLowerCase() + (e.id ? '#' + e.id.replace(/[0-9]{3,}/g, '9') : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\\s+/).slice(0, 2).join('.') : '')); return out.join('>'); };
  const labelFor = (el) => { let t = el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('title') || ''; if (!t && el.id) { const l = document.querySelector('label[for="' + CSS.escape(el.id) + '"]'); if (l) t = l.textContent; } if (!t) { const l = el.closest('label'); if (l) t = l.textContent; } return keep(t); };
  const u = new URL(location.href), r = { page: u.origin + u.pathname.replace(/[0-9]{3,}/g, '999'), query: [...u.searchParams.keys()], hash: u.hash ? u.hash.replace(/[0-9]{3,}/g, '999').slice(0, 60) : '', title: keep(document.title) };
  r.made_with = ['Blazor', 'DotNet', 'angular', 'ng', 'React', 'Vue', 'jQuery', 'Ext', 'kendo', 'DevExpress', 'Telerik', 'Terminal'].filter((k) => { try { return k in window; } catch (e) { return false; } });
  r.scripts = [...document.scripts].map((x) => x.src ? x.src.split('/').pop().split('?')[0].slice(0, 40) : '').filter(Boolean).slice(0, 25);
  r.frames = [...document.querySelectorAll('iframe,frame')].map((f) => { try { const x = new URL(f.src); return x.origin + x.pathname.replace(/[0-9]{3,}/g, '999'); } catch (e) { return 'no address'; } });
  r.canvases = [...document.querySelectorAll('canvas')].map((c) => c.width + 'x' + c.height);
  r.custom_tags = [...new Set([...document.querySelectorAll('*')].map((e) => e.tagName.toLowerCase()).filter((t) => t.includes('-')))].slice(0, 30);
  r.boxes = [...document.querySelectorAll('input,select,textarea')].filter((e) => e.type !== 'hidden').slice(0, 80).map((e) => ({ kind: e.tagName.toLowerCase() + (e.type ? ':' + e.type : ''), name: keep(e.name), id: keep(e.id), label: labelFor(e), at: path(e), filled: e.type === 'password' ? 'hidden' : mask(e.value), options: e.tagName === 'SELECT' ? e.options.length : undefined }));
  r.buttons = [...document.querySelectorAll('button,[role=button],input[type=submit],a[href]')].slice(0, 80).map((e) => ({ text: e.closest('td,li,[role=row],[role=option],[role=listitem]') ? mask(e.textContent) : keep(e.textContent || e.value), at: path(e) })).filter((b) => b.text);
  r.tables = [...document.querySelectorAll('table,[role=grid],[role=table]')].slice(0, 12).map((t) => { const rows = t.querySelectorAll('tr,[role=row]'), first = [...rows].find((x) => x.querySelector('td,[role=gridcell],[role=cell]')); return { at: path(t), rows: rows.length, headings: [...t.querySelectorAll('th,[role=columnheader]')].slice(0, 30).map((h) => keep(h.textContent)), first_row_shapes: first ? [...first.querySelectorAll('td,[role=gridcell],[role=cell]')].slice(0, 30).map((c) => mask(c.textContent)) : [] }; });
  const LABEL = 'label,th,legend,h1,h2,h3,h4,h5,dt,button,[role=tab],[role=columnheader],[role=menuitem]';
  const w = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT), text = []; let n;
  while ((n = w.nextNode()) && text.length < 450) { const t = n.nodeValue.replace(/\\s+/g, ' ').trim(), el = n.parentElement; if (!t || !el || /^(script|style|noscript)$/i.test(el.tagName)) continue; const isLabel = (el.closest(LABEL) || /:$/.test(t)) && !el.closest('td,li,[role=row],[role=option],[role=listitem],select'); text.push((isLabel ? 'label ' + JSON.stringify(keep(t)) : 'value ' + JSON.stringify(mask(t))) + '  ' + path(el)); }
  r.text = text;
  return r;
})()`;
function blazeOpen() {
  const { clipboard } = require('electron');
  let url = ''; try { const u = new URL(String(clipboard.readText() || '').trim()); if (u.protocol === 'https:' && BLAZE_HOST.test(u.hostname)) url = u.toString(); } catch (e) {}
  if (!url && cfg.blazeUrl) url = cfg.blazeUrl;
  if (!url) { dialog.showMessageBox(win, { type: 'info', message: 'Copy the Blaze address first', detail: 'Open Blaze in your browser, copy the address from the address bar, then choose Help, Blaze set-up again.' }); return; }
  cfg.blazeUrl = url; writeCfg(cfg);
  if (blaze && !blaze.isDestroyed()) { blaze.show(); blaze.focus(); return; }
  blaze = new BrowserWindow({ width: 1280, height: 900, title: 'Blaze set-up', icon: path.join(__dirname, 'icon.png'), webPreferences: { partition: 'persist:blaze', sandbox: true, contextIsolation: true, nodeIntegration: false } });
  blazeCalls = [];
  blaze.webContents.session.webRequest.onCompleted((d) => {
    if (!/^(xhr|fetch|webSocket|other)$/i.test(d.resourceType) && d.resourceType !== 'mainFrame' && d.resourceType !== 'subFrame') return;
    try { const u = new URL(d.url); blazeCalls.push(d.method + ' ' + d.statusCode + ' ' + d.resourceType + ' ' + u.origin + u.pathname.replace(/[0-9]{3,}/g, '999').replace(/[0-9a-f]{8}-[0-9a-f-]{27}/gi, 'ID') + (u.search ? ' ?' + [...u.searchParams.keys()].join(',') : '')); if (blazeCalls.length > 60) blazeCalls.shift(); } catch (e) {}
  });
  // What the page asks Blaze and the shape of each answer: field names kept, every value blanked.
  const shape = (v, hide, d) => {
    d = d || 0; if (v === null) return null;
    if (Array.isArray(v)) return d > 6 ? '[...]' : { list_of: v.length, first: v.slice(0, 2).map((x) => shape(x, hide, d + 1)) };
    if (typeof v === 'object') { if (d > 6) return '{...}'; const o = {}; Object.keys(v).slice(0, 120).forEach((k) => { o[k.replace(/[0-9]{3,}/g, '999')] = shape(v[k], hide, d + 1); }); return o; }
    if (hide) return typeof v;
    if (typeof v === 'string' && /^(true|false|null)$/.test(v)) return v;
    if (typeof v === 'string' && /^\s*[{\[]/.test(v) && d < 6) { try { return { text_holding: shape(JSON.parse(v), hide, d + 1) }; } catch (e) {} }
    if (typeof v === 'string' && /[\n\u00fd\u00fe\u00fc]/.test(v)) return { lines: v.split('\n').slice(0, 120).map((l, i) => i + ': ' + l.slice(0, 300).replace(/[A-Za-z]/g, 'A').replace(/[0-9]/g, '9')) };
    if (typeof v === 'string') return v.slice(0, 40).replace(/[A-Za-z]/g, 'A').replace(/[0-9]/g, '9') + (v.length > 40 ? '...' : '');
    if (typeof v === 'number') return String(v).replace(/[0-9]/g, '9');
    return v;
  };
  const tryShape = (t, hide) => { try { return shape(JSON.parse(t), hide); } catch (e) { return t ? 'not JSON, ' + String(t).length + ' characters' : ''; } };
  const blazeAsk = new Map(), blazeShapes = [];
  try {
    const dbg = blaze.webContents.debugger; dbg.attach('1.3'); dbg.sendCommand('Network.enable');
    dbg.on('message', async (e, method, pr) => {
      try {
        if (method === 'Network.requestWillBeSent') {
          const u = new URL(pr.request.url); if (!BLAZE_HOST.test(u.hostname) || !u.pathname.startsWith('/api/')) return;
          const hide = /auth|login|password|token/i.test(u.pathname), q = {}; u.searchParams.forEach((v, k) => { q[k] = hide ? 'hidden' : k !== 'q' && /^([0-9]{1,4}|[a-z]{1,8})$/.test(v) ? v : shape(v); });
          const az = Object.keys(pr.request.headers || {}).find((h) => /^authorization$/i.test(h)), azv = az ? String(pr.request.headers[az]) : ''; blazeAsk.set(pr.requestId, { sign: az ? (azv.includes(' ') ? 'word "' + azv.split(' ')[0].slice(0, 12) + '" then the token' : 'the token alone') : undefined, call: pr.request.method + ' ' + u.pathname.replace(/[0-9]{3,}/g, '999'), query: q, headers: Object.keys(pr.request.headers || {}).filter((h) => !/^(accept|user-agent|referer|sec-|origin|content-length|accept-)/i.test(h)), sent: pr.request.postData ? tryShape(pr.request.postData, hide) : undefined, hide });
        } else if (method === 'Network.loadingFinished' && blazeAsk.has(pr.requestId)) {
          const a = blazeAsk.get(pr.requestId); blazeAsk.delete(pr.requestId);
          let body = ''; try { const r = await dbg.sendCommand('Network.getResponseBody', { requestId: pr.requestId }); body = r.base64Encoded ? '' : r.body; } catch (err) {}
          a.answer = tryShape(body, a.hide); delete a.hide;
          const at = blazeShapes.findIndex((x) => x.call === a.call); if (at >= 0) blazeShapes.splice(at, 1);
          blazeShapes.push(a); if (blazeShapes.length > 40) blazeShapes.shift();
        }
      } catch (err) {}
    });
  } catch (e) {}
  blaze.setMenu(Menu.buildFromTemplate([
    { label: 'Describe this page', click: async () => {
      const out = { calls: blazeCalls.slice(), asked: blazeShapes.slice(), frames: [] };
      for (const f of blaze.webContents.mainFrame.framesInSubtree) { try { out.frames.push(await f.executeJavaScript(DESCRIBE, true)); } catch (e) { out.frames.push({ could_not_read: String(e && e.message || e).slice(0, 80) }); } }
      const text = 'BLAZE PAGE LAYOUT (names and numbers blanked)\n' + JSON.stringify(out, null, 1);
      clipboard.writeText(text.slice(0, 400000));
      dialog.showMessageBox(blaze, { type: 'info', message: 'Copied', detail: 'The layout of this page is on the clipboard: labels, boxes and tables, with names and numbers replaced by A and 9. Paste it into a text editor to look it over, then paste it to Claude.' });
    } },
    { label: 'Back', click: () => { if (blaze.webContents.canGoBack()) blaze.webContents.goBack(); } },
    { label: 'Reload', click: () => blaze.webContents.reload() },
    { label: 'Sign out and forget', click: async () => { await blaze.webContents.session.clearStorageData(); blaze.close(); } },
  ]));
  blaze.webContents.setWindowOpenHandler(({ url: to }) => { try { if (BLAZE_HOST.test(new URL(to).hostname)) return { action: 'allow' }; } catch (e) {} return { action: 'deny' }; });
  blaze.on('closed', () => { blaze = null; });
  blaze.loadURL(url).catch(() => {});
}
// PACCAR Parts: a separate, visible window with its own sign-in. The app does nothing in it by itself; "Read this page" hands the
// text now on screen to the app, which files it on the part.
let paccar = null;
const PACCAR_HOST = /(^|\.)paccar\.(net|com)$/i;
function paccarOpen(hidden) {
  if (paccar && !paccar.isDestroyed()) { if (!hidden) { paccar.show(); paccar.focus(); } return; }
  paccar = new BrowserWindow({ width: 1280, height: 900, show: !hidden, title: 'PACCAR Parts', icon: path.join(__dirname, 'icon.png'), webPreferences: { partition: 'persist:paccar', sandbox: true, contextIsolation: true, nodeIntegration: false } });
  paccar.setMenu(Menu.buildFromTemplate([
    { label: 'Read this page into CRM', click: async () => {
      let text = ''; for (const f of paccar.webContents.mainFrame.framesInSubtree) { try { text += '\n' + await f.executeJavaScript('document.body ? document.body.innerText : ""', true); } catch (e) {} }
      if (!/PRICE AND AVAILABILITY INQUIRY|PDC\s+AVAILABILITY|ADDITIONAL DESCRIPTION/i.test(text)) { dialog.showMessageBox(paccar, { type: 'info', message: 'Not a price and availability page', detail: 'Look a part up first, then choose Read this page into CRM. The Exception page can be read too.' }); return; }
      if (win && !win.isDestroyed()) { win.webContents.executeJavaScript('window.__textIn && window.__textIn(' + JSON.stringify(text.slice(0, 200000)) + ')').catch(() => {}); win.show(); win.focus(); }
    } },
    { label: 'Paste part number', click: () => paccar.webContents.paste() },
    { label: 'Describe this page (copy for Claude)', click: async () => { const { clipboard } = require('electron'), out = { frames: [] }; for (const f of paccar.webContents.mainFrame.framesInSubtree) { try { out.frames.push(await f.executeJavaScript(DESCRIBE, true)); } catch (e) { out.frames.push({ could_not_read: String(e && e.message || e).slice(0, 80) }); } } clipboard.writeText(('PACCAR PAGE LAYOUT (names and numbers blanked)\n' + JSON.stringify(out, null, 1)).slice(0, 400000)); dialog.showMessageBox(paccar, { type: 'info', message: 'Copied', detail: 'The layout of this page is on the clipboard, with names and numbers replaced by A and 9. Look it over, then paste it to Claude.' }); } },
    { label: 'Back', click: () => { if (paccar.webContents.canGoBack()) paccar.webContents.goBack(); } },
    { label: 'Reload', click: () => paccar.webContents.reload() },
    { label: 'Sign out and forget', click: async () => { await paccar.webContents.session.clearStorageData(); paccar.destroy(); } },
  ]));
  const inside = (to) => { try { const u = new URL(to); return u.protocol === 'https:' && PACCAR_HOST.test(u.hostname); } catch (e) { return false; } };
  paccar.webContents.setWindowOpenHandler(({ url: to }) => inside(to) ? { action: 'allow' } : { action: 'deny' });
  paccar.webContents.on('will-navigate', (e, to) => { if (!inside(to)) e.preventDefault(); });
  paccar.on('close', (e) => { if (!quitting && win && !win.isDestroyed()) { e.preventDefault(); paccar.hide(); } });   // closing only hides it, so the sign-in and the page stay ready for the next lookup
  paccar.on('closed', () => { paccar = null; });
  paccar.loadURL('https://pol.lob.paccar.net/presto/presto').catch(() => {});
}
ipcMain.on('paccar-open', () => paccarOpen());
// One part looked up from start to finish in that window: sign in if the page asks (with the login the user saved in the app),
// type the number, read the answer, open Exception for the "use instead" note, and come back. One part per request, on demand.
const PC_STATE = function () { const vis = (e) => !!(e && e.offsetParent !== null && !e.disabled), t = document.body ? document.body.innerText : ''; return { login: [...document.querySelectorAll('input[type=password]')].some(vis), inquiry: /PRICE AND AVAILABILITY INQUIRY/i.test(t), note: /ADDITIONAL DESCRIPTION/i.test(t) && !/PDC\s+AVAILABILITY/i.test(t), text: t.slice(0, 150000) }; };
const PC_SET = 'const setv = (el, v) => { const d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value"); d.set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }; const vis = (e) => !!(e && e.offsetParent !== null && !e.disabled);';
const PC_LOGIN = function (user, pass) { const pw = [...document.querySelectorAll('input[type=password]')].find(vis); if (!pw) return false; const form = pw.form || document; const un = form.querySelector('#userNameInput, input[type=email], input[name*=user i], input[name*=login i], input[type=text]'); if (un && vis(un)) setv(un, user); setv(pw, pass); const go = form.querySelector('#submitButton, button[type=submit], input[type=submit]') || [...form.querySelectorAll('button, input[type=button], span[role=button], a')].find((b) => /^(sign in|log ?in|submit|next)$/i.test((b.innerText || b.value || '').trim())); if (go) go.click(); else if (pw.form) pw.form.submit(); return true; };
const PC_ASK = function (pn) { const inputs = [...document.querySelectorAll('input[type=text], input:not([type])')].filter(vis); if (!inputs.length || !/PRICE AND AVAILABILITY INQUIRY/i.test(document.body.innerText)) return ''; const near = (el) => { let n = el; for (let i = 0; i < 4 && n; i++) { n = n.parentElement; if (n && /Part Number/i.test(n.innerText || '') && (n.innerText || '').length < 400) return true; } return false; }; const box = inputs.find(near) || inputs[0]; box.focus(); setv(box, pn); const form = box.form || document; const isGo = (b) => /^submit$/i.test((b.innerText || b.value || '').trim()); const btns = [...form.querySelectorAll('button, input[type=submit], input[type=button], a')].filter(vis); const go = btns.find(isGo) || [...document.querySelectorAll('button, input[type=submit], input[type=button], a')].filter(vis).find(isGo); if (go) { go.click(); return 'clicked'; } box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 13, bubbles: true })); if (box.form) { box.form.submit(); return 'submitted'; } return 'typed'; };
const PC_CLICK = function (label) { const want = String(label).toLowerCase(); const b = [...document.querySelectorAll('button, input[type=button], input[type=submit], a, [role=button]')].filter(vis).find((x) => (x.innerText || x.value || '').replace(/\s+/g, ' ').trim().toLowerCase() === want); if (!b) return false; b.click(); return true; };
let pcBusy = Promise.resolve();
async function paccarLookup(pn, creds) {
  paccarOpen(true); const wc = paccar.webContents, nap = (ms) => new Promise((r) => setTimeout(r, ms));
  const inFrames = async (fn, args) => { const out = []; for (const f of wc.mainFrame.framesInSubtree) { try { out.push(await f.executeJavaScript('(() => { ' + PC_SET + ' return (' + fn.toString() + ')(' + (args || []).map((a) => JSON.stringify(a)).join(',') + '); })()', true)); } catch (e) {} } return out; };
  const state = async () => { const all = await inFrames(PC_STATE); return { login: all.some((x) => x && x.login), inquiry: all.some((x) => x && x.inquiry), note: all.some((x) => x && x.note), text: all.map((x) => (x && x.text) || '').join('\n') }; };
  const show = (step, text) => { paccar.show(); paccar.focus(); return { ok: false, step, text: text || '' }; };
  const flat = (x) => String(x || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
  let s, loginAt = 0, reloaded = false; const t0 = Date.now();
  for (;;) {
    s = await state();
    if (s.inquiry && !s.login) break;
    if (s.login) { if (!creds || !creds.user || !creds.pass) return show('Sign in to PACCAR in the window that opened, then press Look up in PACCAR again. Saving a PACCAR login in the app lets it sign in by itself.'); if (!loginAt) { await inFrames(PC_LOGIN, [creds.user, creds.pass]); loginAt = Date.now(); } else if (Date.now() - loginAt > 15000) return show('PACCAR did not take the saved sign-in, or it is asking for something more. Finish signing in in the window, then try again.'); }
    else if (s.note) { await inFrames(PC_CLICK, ['PREVIOUS']); await nap(1200); }
    else if (!reloaded && !wc.isLoading() && Date.now() - t0 > 12000) { reloaded = true; wc.loadURL('https://pol.lob.paccar.net/presto/presto').catch(() => {}); }
    if (Date.now() - t0 > 60000) return show('The price and availability page did not come up. Open it in the window, then press Look up in PACCAR again.');
    await nap(700);
  }
  const asked = (await inFrames(PC_ASK, [pn])).find(Boolean); if (!asked) return show('The part number box was not found on the page. Use Describe this page in the window\'s menu and send it to Claude.');
  await nap(1200); let text = ''; const t1 = Date.now();
  for (;;) { s = await state(); if (!wc.isLoading() && s.inquiry && flat(s.text).includes(flat(pn)) && /VMRS|PDC\s+AVAILABILITY/i.test(s.text)) { text = s.text; break; } if (Date.now() - t1 > 25000) return { ok: false, step: 'PACCAR did not show ' + pn + '. It may not know that number.', text: s.text }; await nap(500); }
  // the Exception page holds the "use instead" note; not every part has one
  let note = '';
  if ((await inFrames(PC_CLICK, ['Exception'])).some(Boolean)) {
    const t2 = Date.now(); for (;;) { await nap(500); s = await state(); if (s.note) { note = s.text; break; } if (Date.now() - t2 > 10000) break; }
    if (note) { if (!(await inFrames(PC_CLICK, ['PREVIOUS'])).some(Boolean) && wc.canGoBack()) wc.goBack(); const t3 = Date.now(); for (;;) { await nap(500); s = await state(); if (s.inquiry || Date.now() - t3 > 10000) break; } }
  }
  return { ok: true, text, note };
}
ipcMain.handle('paccar-lookup', (e, pn, creds) => { const run = pcBusy.then(() => paccarLookup(String(pn || '').trim(), creds || null)).catch((err) => ({ ok: false, step: String(err && err.message || err) })); pcBusy = run.then(() => {}, () => {}); return run; });
ipcMain.handle('save-file', async (e, name, text) => {
  const ext = (path.extname(name) || '.json').slice(1);
  const r = await dialog.showSaveDialog(win, { title: 'Save', defaultPath: path.join(cfg.saveDir || app.getPath('documents'), name), filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
  if (r.canceled || !r.filePath) return false;
  try { fs.writeFileSync(r.filePath, text, 'utf8'); cfg.saveDir = path.dirname(r.filePath); writeCfg(cfg); return true; } catch (err) { return false; }
});

const back = () => { if (win) win.webContents.executeJavaScript('window.__back&&window.__back()', true).catch(() => {}); };
function create() {
  cfg = readCfg(); const b = cfg.bounds || {};
  win = new BrowserWindow({ width: b.width || 1360, height: b.height || 880, x: b.x, y: b.y, minWidth: 380, minHeight: 560, show: false, title: 'CRM Offline', autoHideMenuBar: false, icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: false, sandbox: false, nodeIntegration: false, spellcheck: true, backgroundThrottling: false } });
  // a menu bar, so every screen and action can be found by looking: each item asks the page to do what its own buttons do
  const act = (a, v) => () => { if (win && !win.isDestroyed()) win.webContents.executeJavaScript('window.__act && window.__act(' + JSON.stringify(a) + ',' + JSON.stringify(v || '') + ')').catch(() => {}); };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: 'File', submenu: [{ label: 'Add something', accelerator: 'CmdOrCtrl+N', click: act('add') }, { label: 'Log a visit or call', click: act('log') }, { label: 'New quote', click: act('quote') }, { label: 'Add a stop', click: act('stop') }, { type: 'separator' }, { label: 'Print what is on screen', accelerator: 'CmdOrCtrl+P', click: act('print-view') }, { label: 'Save a backup file', click: act('backup') }, { type: 'separator' }, { role: 'quit', label: 'Quit' }] },
    { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }] },
    { label: 'Go', submenu: [{ label: 'Jump to\u2026', accelerator: 'CmdOrCtrl+K', click: act('jump') }, { type: 'separator' }].concat(['today', 'stops', 'follow', 'customers', 'parts', 'invoices', 'quotes', 'notes', 'knowledge', 'deals', 'insights', 'cores', 'settings'].map((t) => ({ label: ({ follow: 'Follow-ups', deals: 'Competitor deals' })[t] || t[0].toUpperCase() + t.slice(1), click: act('go', t) }))) },
    { label: 'View', submenu: [{ label: 'Bigger text', accelerator: 'CmdOrCtrl+=', click: act('look-step', '1') }, { label: 'Smaller text', accelerator: 'CmdOrCtrl+-', click: act('look-step', '-1') }, { label: 'Normal text size', accelerator: 'CmdOrCtrl+0', click: act('look-step', '0') }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Full screen' }] },
    { label: 'Sync', submenu: [{ label: 'Sync now', click: act('sync-now') }, { label: 'Sync details', click: act('sync-sheet') }] },
    { label: 'Help', submenu: [{ label: 'Everything this app can do', click: act('guide') }, { label: 'Keyboard shortcuts', click: act('keys') }, { label: 'What\u2019s new', click: act('whats-new') }, { label: 'Health check', click: act('tool', 'devhealth') }, { type: 'separator' }, { label: 'Blaze set-up\u2026', click: () => blazeOpen() }, { label: 'PACCAR Parts\u2026', click: () => paccarOpen() }] },
  ]));
  if (!SMOKE) win.once('ready-to-show', () => { if (cfg.maximized) win.maximize(); win.show(); });
  win.webContents.on('context-menu', (e, p) => {
    const items = [];
    (p.dictionarySuggestions || []).slice(0, 5).forEach((w) => items.push({ label: w, click: () => win.webContents.replaceMisspelling(w) }));
    if (p.misspelledWord) items.push({ type: 'separator' });
    if (p.isEditable) items.push({ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' });
    else if (p.selectionText && p.selectionText.trim()) items.push({ role: 'copy' }, { role: 'selectAll' });
    if (items.length) Menu.buildFromTemplate(items).popup({ window: win });
  });
  // links that leave the app (Google Maps, phone numbers) open in the PC's own browser or phone app
  const outside = (url) => { if (/^(https?|tel|mailto):/i.test(url)) shell.openExternal(url); };
  win.webContents.setWindowOpenHandler(({ url }) => { outside(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!/^file:/i.test(url)) { e.preventDefault(); outside(url); } });
  win.on('app-command', (e, cmd) => { if (cmd === 'browser-backward') back(); });
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return; const c = k.control || k.meta, wc = win.webContents;
    if (k.alt && k.key === 'ArrowLeft') { e.preventDefault(); back(); }
    else if (c && (k.key === '=' || k.key === '+')) { e.preventDefault(); wc.setZoomLevel(Math.min(4, wc.getZoomLevel() + 0.5)); }
    else if (c && k.key === '-') { e.preventDefault(); wc.setZoomLevel(Math.max(-2, wc.getZoomLevel() - 0.5)); }
    else if (c && k.key === '0') { e.preventDefault(); wc.setZoomLevel(0); }
    else if (k.key === 'F11') { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
    else if (c && k.shift && k.key.toLowerCase() === 'i' && !app.isPackaged) wc.toggleDevTools();
  });
  win.on('closed', () => { if (scout && !scout.isDestroyed()) scout.destroy(); if (blaze && !blaze.isDestroyed()) blaze.destroy(); if (paccar && !paccar.isDestroyed()) paccar.destroy(); });
  win.on('close', (e) => { if (SMOKE) return; if (running && !quitting) { e.preventDefault(); trayOn('Looking up parts. Click to open.'); win.hide(); return; } cfg.maximized = win.isMaximized(); if (!win.isMaximized() && !win.isFullScreen()) cfg.bounds = win.getBounds(); writeCfg(cfg); });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
  if (SMOKE) smoke();
}
// --smoke: open the real window, use it a little, and exit 0 only if it all worked. The build runs this.
function smoke() {
  const errors = []; const fail = (m) => { console.error('SMOKE FAILED: ' + m); app.exit(1); };
  win.webContents.on('console-message', (e, level, msg) => { if (level >= 3) errors.push(msg); });
  let core = false; setTimeout(() => { if (!core) fail('timed out'); }, 60000); setTimeout(() => { console.log('PROBE: ran out of time'); app.exit(core ? 0 : 1); }, 540000);
  win.webContents.once('did-finish-load', async () => {
    try {
      const js = (code) => win.webContents.executeJavaScript(code, true), wait = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let i = 0; i < 50 && !(await js('!!document.querySelector(".ticket")')); i++) await wait(200);
      if (!(await js('!!document.querySelector(".ticket")'))) return fail('the Today screen never appeared');
      if (!(await js('typeof window.CRMHost.http === "function" && typeof window.CRMHost.saveFile === "function"'))) return fail('the PC bridge is missing');
      await js('document.querySelector("#rail [data-tab=customers]").click()'); await wait(200);
      const n = await js('document.querySelectorAll("#list :is(.row, tbody tr)").length'); if (n < 5) return fail('customers list shows ' + n + ' rows');
      await js('document.querySelector("#list :is(.row, tbody tr)").click()'); await wait(200);
      if (!(await js('!!document.querySelector("#detail .rtabs")'))) return fail('customer page did not open');
      const blocked = await js('window.CRMHost.http("https://example.com/").then(function (r) { return r.status; })'); if (blocked !== 0) return fail('an address outside the allowed list was fetched');
      const pdf = fs.readFileSync(path.join(__dirname, '..', 'tests', 'fixtures', 'invoice-KP180001.pdf')).toString('base64');
      const read = await js('window.__pdfCheck("' + pdf + '").catch(function (e) { return "error: " + (e && e.message || e); })');
      if (read !== 'KP180001|LAKELAND AGGREGATES|4|2585.66') return fail('the PDF reader gave: ' + read);
      const bar = fs.readFileSync(path.join(__dirname, '..', 'tests', 'fixtures', 'barcode-K093-1215.png')).toString('base64');
      const code = await js('window.__scanCheck("' + bar + '").catch(function (e) { return "error: " + (e && e.message || e); })');
      if (code !== 'K093-1215') return fail('the barcode reader gave: ' + code);
      const fam = await js('document.fonts.ready.then(function () { return document.fonts.check("600 20px \\"Barlow Condensed\\""); })');
      console.log('SMOKE OK: ' + n + ' customers listed, a sample invoice PDF and a sample barcode read correctly, own typeface loaded: ' + fam);
      if (errors.length) return fail('page errors: ' + errors.join(' | '));
      core = true;
      // Not part of pass or fail: try the real web from the build machine and print what came back, so the build log shows
      // whether live shops answer. A build machine is turned away more often than a home or shop connection.
      try {
        const page = await js('window.CRMHost.browse("https://example.com/").then(function (r) { return r.status + " " + /Example Domain/.test(r.text); })'); console.log('PROBE hidden browser on example.com: ' + page);
        console.log('PROBE recalls: ' + await js('window.__recallCheck("KENWORTH", "T680", 2022).catch(function (e) { return "error: " + (e && e.message || e); })'));
        console.log('PROBE VIN: ' + await js('window.__vinCheck("1XKYD49X5NJ481207").catch(function (e) { return "error: " + (e && e.message || e); })'));
        for (const [pn, deep] of [['K301-270', false], ['K066-296', false], ['K301-295-3', false], ['LF14000NN', false], ['5679573CUM', false]]) console.log('PROBE ' + pn + ': ' + await js('window.__lookupCheck("' + pn + '", ' + deep + ').catch(function (e) { return "error: " + (e && e.message || e); })'));
        for (const [m, t] of [['Kenworth T680', 'cabin air filter'], ['Freightliner Cascadia', 'brake chamber'], ['Peterbilt 579', 'headlight assembly'], ['Volvo VNL', 'oil filter']]) console.log('PROBE ' + m + ' ' + t + ': ' + await js('window.__discoverCheck("' + m + '", "' + t + '").catch(function (e) { return "error: " + (e && e.message || e); })'));
        console.log('PROBE shops:\n' + await js('window.__shopProbe(' + JSON.stringify(['klmperformance.com', 'www.dieseloilfilters.com', 'allprodiesel.net', 'www.dieselpartsdirect.com', 'www.iowa80.com', 'www.dieselpowerproducts.com']) + ', "LF14000NN").catch(function (e) { return "error: " + (e && e.message || e); })'));
      } catch (err) { console.log('PROBE error: ' + (err && err.message || err)); }
      app.exit(0);
    } catch (err) { fail(String(err && err.message || err)); }
  });
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
