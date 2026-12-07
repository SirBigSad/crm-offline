// loads the app's logic files into one scope for tests
const fs = require('fs'), path = require('path'), vm = require('vm');
module.exports = function load(extra) {
  const src = ['core', 'model', 'import', 'demo', 'pdfin', 'photos', 'links', 'prices'].map((f) => fs.readFileSync(path.join(__dirname, '../src', f + '.js'), 'utf8')).join('\n');
  const stub = {}; const ctx = vm.createContext({ CHANGE: stub, INPUT: stub, ACT: stub, TOOL: stub, TOOL_GROUPS: [[0, []], [0, []], [0, []], [0, []]], TOOL_BY_ID: stub, document: { addEventListener() {} }, window: {}, atob, URL, SECTIONS: { part: [] }, SCREENS: {}, console, setTimeout, clearTimeout, TextEncoder, btoa, require, globalThis: {}, crypto: require('crypto').webcrypto, Date, Math, JSON });
  ctx.globalThis.crypto = ctx.crypto;
  vm.runInContext('let HOST = null; const photosOf = () => [];' + src.replace('const photosOf =', 'const _photosOf =') + '\n;globalThis.X = { Store, MemDisk, Sync, MemTransport, GitHubTransport, Clock, loadDemo, clearDemo, tidyDemo, settings, importOldMeta, needsYou, agg, bestOrder, pathMiles, optimizeDay, stopsOn, moveStop, addStop, importFiles, importNotionDb, mapPage, dbKind, searchAll, followUps, lastPrice, followSuper, backupJson, mergeCompanies, parseInvoiceText, layoutText, planPdf, filePlan, undoBatch, importBatches, scanMatches, syncChunks, findMentions, mentionIndex, autoLink, undoAutoLink, autoLinked, boughtWith, findOffers, listingKind, priceSummary, productLinks, findDeals, looksBlocked, searchLinks, productInfo, lookupPart, lookupQueue, priceVerdict, priceRec, partIndex, setHost: (h) => { HOST = h; }, flyerLinks, truckDue, coresOwed, dupGroups, csvOf, today, shiftDate, setDB: (d) => { DB = d; }, setNow: (f) => { NOW = f; } };' + (extra || ''), ctx);
  return ctx.globalThis.X;
};
