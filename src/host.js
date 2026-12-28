// ===== host.js — the few things only the installed app can do (the page asks, the phone or PC answers) =====
// On the PC the app's own preload script provides window.CRMHost. On the phone this wraps the Android side.
if (typeof window !== 'undefined' && window.Android && !window.CRMHost) {
  const waiting = {}; let n = 0;
  window.__httpDone = (id, status, text) => { const done = waiting[id]; delete waiting[id]; if (!done) return; let json = null; try { json = JSON.parse(text); } catch (_) {} done({ status, json, text }); };
  const imapCall = (op, arg) => new Promise((res, rej) => { const id = 'm' + (++n); waiting[id] = (r) => (r.status === 200 ? res(r.text) : rej(new Error(r.text || 'The mail connection failed.'))); window.Android.imap(id, op, arg); });
  window.__imapDone = (id, status, text) => { const done = waiting[id]; delete waiting[id]; if (done) done({ status, text }); };
  window.__saveDone = (ok) => toast(ok ? 'Saved' : 'Not saved');
  window.__scanDone = (id, res) => { const done = waiting['s' + id]; delete waiting['s' + id]; if (done) done(res || { codes: [], text: '', lines: [] }); };
  window.CRMHost = {
    // web requests the page itself is not allowed to make (Notion)
    http: (url, o) => new Promise((res) => { const id = String(++n); waiting[id] = res; window.Android.http(id, (o && o.method) || 'GET', url, JSON.stringify((o && o.headers) || {}), (o && o.body) || ''); }),
    saveFile: (name, text) => { window.Android.saveFile(name, /\.csv$/.test(name) ? 'text/csv' : /\.txt$/.test(name) ? 'text/plain' : /\.ics$/.test(name) ? 'text/calendar' : 'application/json', text); },
    copy: (text) => { window.Android.copyText(text); return true; },
    haptic: window.Android.haptic ? (kind) => { try { window.Android.haptic(String(kind)); } catch (_) {} } : null,
    fontScale: window.Android.fontScale ? () => { try { return parseFloat(window.Android.fontScale()) || 1; } catch (_) { return 1; } } : null,
    bars: window.Android.bars ? (theme) => { window.Android.bars(theme === 'light'); } : null,
    // stops and follow-ups in a calendar of the app's own on this phone; an empty text removes it
    calendar: window.Android.calendar ? (text, ask) => new Promise((res) => { const id = String(++n); waiting[id] = res; window.Android.calendar(id, String(text), !!ask); }) : null,
    print: (title) => { window.Android.printPage(title); },
    // read a public web page (price checks, competitor specials); only https, only reading
    web: (url) => new Promise((res) => { const id = String(++n); waiting[id] = res; window.Android.fetchPage(id, url); }),
    // open a page in a browser kept out of sight and hand back what it shows, for shops that refuse the quick way
    browse: window.Android.browse ? (url) => new Promise((res) => { const id = String(++n); waiting[id] = res; window.Android.browse(id, url); }) : null,
    // one engine's option list and part numbers from the public Cummins parts catalogue, by serial
    cummins: window.Android.cummins ? (esn) => new Promise((res) => { const id = String(++n); waiting[id] = res; window.Android.cummins(id, String(esn)); }) : null,
    // keep a long lookup run going, with a notification, when the app is not in front
    background: window.Android.background ? (on, text) => { window.Android.background(!!on, String(text || '')); } : null,
    sleep: window.Android.sleep ? (ms) => new Promise((res) => { const id = String(++n); waiting[id] = res; window.Android.sleep(id, Math.round(ms)); }) : null,
    // the same for a file (a PDF flyer): the answer's text is the file in base64
    webBytes: (url) => new Promise((res) => { const id = String(++n); waiting[id] = res; window.Android.fetchBytes(id, url); }),
    // the phone's own reader: barcodes, and printed text with where each line sits in the picture
    // PACCAR Parts in a browser of its own inside the app: load a page, run a step in it, read what it shows, bring it into view
    // Gmail, one command at a time; the phone side only ever connects to imap.gmail.com
    imap: window.Android.imap ? { open: () => imapCall('open', ''), exec: (c) => imapCall('exec', c), close: () => { try { window.Android.imap('0', 'close', ''); } catch (_) {} } } : null,
    // CAT SIS shares the PACCAR window on the phone (one browser there); the phone side only runs steps while it shows sis2.cat.com
    sis: window.Android.sisLoad ? {
      load: (url) => { window.Android.sisLoad(url); return Promise.resolve(true); },
      eval: (js) => new Promise((res) => { const id = String(++n); waiting[id] = (r) => res([r && r.status === 200 ? r.json : null]); window.Android.sisEval(id, js); }),
      info: () => new Promise((res) => { const id = String(++n); waiting[id] = (r) => res((r && r.json) || {}); window.Android.pcInfo(id); }),
      show: (on) => { window.Android.pcShow(!!on); },
    } : null,
    // parts sites (Automann, Fleetguard) share that window too; the phone side only loads those sites and runs steps on them
    site: window.Android.siteLoad ? {
      load: (url) => { window.Android.siteLoad(url); return Promise.resolve(true); },
      eval: (js) => new Promise((res) => { const id = String(++n); waiting[id] = (r) => res([r && r.status === 200 ? r.json : null]); window.Android.siteEval(id, js); }),
      info: () => new Promise((res) => { const id = String(++n); waiting[id] = (r) => res((r && r.json) || {}); window.Android.pcInfo(id); }),
      show: (on) => { window.Android.pcShow(!!on); },
    } : null,
    pc: window.Android.pcEval ? {
      load: (url) => { window.Android.pcLoad(url); return Promise.resolve(true); },
      eval: (js) => new Promise((res) => { const id = String(++n); waiting[id] = (r) => res([r && r.status === 200 ? r.json : null]); window.Android.pcEval(id, js); }),
      info: () => new Promise((res) => { const id = String(++n); waiting[id] = (r) => res((r && r.json) || {}); window.Android.pcInfo(id); }),
      show: (on) => { window.Android.pcShow(!!on); },
      creds: (u, p) => { window.Android.pcCreds(String(u || ''), String(p || '')); },
    } : null,
    scan: (jpegBase64, wantText) => new Promise((res) => { const id = String(++n); waiting['s' + id] = res; window.Android.scan(id, jpegBase64, !!wantText); }),
  };
}
