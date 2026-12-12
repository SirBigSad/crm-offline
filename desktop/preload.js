// What the page may ask the PC to do. Kept small on purpose.
const { ipcRenderer, clipboard } = require('electron');
window.CRMHost = {
  // web requests the page itself is not allowed to make (Notion)
  http: (url, opts) => ipcRenderer.invoke('http', url, opts || {}),
  // asks where to save, then writes the file; true if it was written
  saveFile: (name, text) => ipcRenderer.invoke('save-file', name, text),
  // read a public web page (price checks, competitor specials); only https, only reading
  web: (url) => ipcRenderer.invoke('web', url),
  // open a page in a hidden browser window and hand back what it shows, for shops that refuse the quick way
  browse: (url) => ipcRenderer.invoke('browse', url),
  // one engine's option list and part numbers from the public Cummins parts catalogue, by serial
  cummins: (esn) => ipcRenderer.invoke('cummins', esn),
  // tell the PC a long lookup run is going, so closing the window tucks the app beside the clock instead of ending it
  background: (on, text) => { ipcRenderer.send('background', !!on, String(text || '')); },
  webBytes: (url) => ipcRenderer.invoke('web', url, true),
  copy: (text) => { clipboard.writeText(String(text)); return true; },
  // open PACCAR Parts in its own window, where the user signs in themselves and hands a page back with Read this page
  paccar: () => { ipcRenderer.send('paccar-open'); },
  // the same PACCAR window, worked a step at a time: load a page, run a step in every frame, read what it shows, bring it into view
  // CAT SIS in a window of its own, signed in by the user: load one engine's page, run a reading step in it, show it for a sign-in
  // parts sites (Automann, Fleetguard) in a window of their own: load a page, run a reading step, show it for a sign-in
  site: {
    load: (url) => ipcRenderer.invoke('site-load', url),
    eval: (js) => ipcRenderer.invoke('site-eval', js),
    info: () => ipcRenderer.invoke('site-info'),
    show: (on) => { ipcRenderer.send('site-show', !!on); },
  },
  sis: {
    load: (url) => ipcRenderer.invoke('sis-load', url),
    eval: (js) => ipcRenderer.invoke('sis-eval', js),
    info: () => ipcRenderer.invoke('sis-info'),
    show: (on) => { ipcRenderer.send('sis-show', !!on); },
  },
  pc: {
    load: (url) => ipcRenderer.invoke('pc-load', url),
    eval: (js) => ipcRenderer.invoke('pc-eval', js),
    info: () => ipcRenderer.invoke('pc-info'),
    show: (on) => { ipcRenderer.send('pc-show', !!on); },
    creds: (u, p) => { ipcRenderer.send('pc-creds', String(u || ''), String(p || '')); },
  },
  // Gmail, one command at a time; the PC side only ever connects to imap.gmail.com
  imap: {
    open: () => ipcRenderer.invoke('imap', 'open', '').then((r) => { if (!r.ok) throw new Error(r.text); return r.text; }),
    exec: (c) => ipcRenderer.invoke('imap', 'exec', String(c)).then((r) => { if (!r.ok) throw new Error(r.text); return r.text; }),
    close: () => { ipcRenderer.invoke('imap', 'close', ''); },
  },
};
