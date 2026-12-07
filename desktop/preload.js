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
  webBytes: (url) => ipcRenderer.invoke('web', url, true),
  copy: (text) => { clipboard.writeText(String(text)); return true; },
};
