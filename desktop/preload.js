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
  // tell the PC a long lookup run is going, so closing the window tucks the app beside the clock instead of ending it
  background: (on, text) => { ipcRenderer.send('background', !!on, String(text || '')); },
  webBytes: (url) => ipcRenderer.invoke('web', url, true),
  copy: (text) => { clipboard.writeText(String(text)); return true; },
  // open PACCAR Parts in its own window, where the user signs in themselves and hands a page back with Read this page
  paccar: () => { ipcRenderer.send('paccar-open'); },
  // look one part up in that window from start to finish and hand back the text of the answer
  paccarLookup: (pn, creds) => ipcRenderer.invoke('paccar-lookup', pn, creds || null),
};
