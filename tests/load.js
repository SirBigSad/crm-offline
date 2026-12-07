// loads the app's logic files into one scope for tests
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function load(extra) {
  const src = ['core', 'model', 'import', 'demo'].map((f) => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n');
  const ctx = vm.createContext({ console, setTimeout, clearTimeout, TextEncoder, btoa, require, globalThis: {}, crypto: require('crypto').webcrypto, Date, Math, JSON });
  ctx.globalThis.crypto = ctx.crypto;
  vm.runInContext(src + '\n;globalThis.X = { Store, MemDisk, Sync, MemTransport, GitHubTransport, Clock, loadDemo, clearDemo, tidyDemo, settings, importOldMeta, needsYou, agg, bestOrder, pathMiles, optimizeDay, stopsOn, moveStop, addStop, importFiles, importNotionDb, mapPage, dbKind, searchAll, followUps, lastPrice, followSuper, backupJson, mergeCompanies, dupGroups, csvOf, today, shiftDate, setDB: (d) => { DB = d; }, setNow: (f) => { NOW = f; } };' + (extra || ''), ctx);
  return ctx.globalThis.X;
};
