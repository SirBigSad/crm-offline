// ===== polish.js — the 2.0 pass over what was already there =====

// ---------- lookups stop asking shops that never answer ----------
// Each shop's score is kept. One that has refused several times and never answered once is skipped in the automatic runs;
// a check you start yourself on a part still asks everyone, and one answer puts a shop back in.
let SHOP_SCORE = {};
function shopSeen(name, state) { if (!name) return; const s = SHOP_SCORE[name] || (SHOP_SCORE[name] = { ok: 0, bad: 0 }); s.at = Date.now(); if (state === 'blocked' || state === 'no answer') s.bad++; else { s.ok++; s.bad = 0; if (state === 'found') s.hit = (s.hit || 0) + 1; } if (typeof DISK !== 'undefined' && DISK) DISK.kvSet('shopScore', SHOP_SCORE); }
const shopDead = (name) => { const s = SHOP_SCORE[name]; return !!s && s.ok === 0 && s.bad >= 4 && Date.now() - num(s.at) < 7 * 864e5; };     // a shop that never answers is left alone for a week, then given another try

// ---------- one screen for everything the web filled in ----------
const FILLED_LABEL = { desc: 'What it is', brand: 'Brand', category: 'Category' };
function webFilledParts() { return DB.all('part').filter((p) => (p.f.webFilled || []).length || photosOf(p.id).some((ph) => ph.f.auto && !ph.f.kept)).sort((a, b) => num(b.f.researched) - num(a.f.researched)); }
TOOL.webreview = () => {
  const rows = webFilledParts();
  return '<div class="muted small">Descriptions, brands, categories and pictures the app found on shop pages for parts that had none. Keep what is right, clear what is not. Nothing you typed yourself is ever listed here.</div>' +
    (rows.length > 1 ? '<div class="row-btns"><button class="btn" data-a="web-keep-all">Keep all ' + rows.length + '</button></div>' : '') +
    listOf(rows.slice(0, S.limit).map((p) => { const auto = photosOf(p.id).filter((ph) => ph.f.auto && !ph.f.kept), w = p.f.webFilled || [];
      return '<div class="row" style="align-items:flex-start">' + (auto[0] ? '<img loading="lazy" decoding="async" src="' + esc(auto[0].f.thumb) + '" alt="" style="width:56px;height:56px;object-fit:cover;border-radius:6px;flex:none">' : kico('part')) + '<span class="grow"><button class="t pn" data-a="open" data-t="part" data-id="' + p.id + '" style="text-align:left">' + esc(p.f.pn) + '</button>' + w.map((k) => '<div class="s wrap"><span class="muted">' + (FILLED_LABEL[k] || k) + ':</span> ' + esc(String(p.f[k] || '')) + '</div>').join('') + (auto.length ? '<div class="s">' + (w.length ? 'and a picture' : 'A picture') + (auto[0].f.from ? ' from ' + esc(auto[0].f.from) : '') + '</div>' : '') + '</span><span class="quick" style="flex-direction:column"><button class="btn sm ink" data-a="web-keep" data-id="' + p.id + '">Keep</button><button class="btn sm" data-a="web-clear" data-id="' + p.id + '">Clear</button></span></div>'; }), 'Nothing to review. When a lookup fills in a blank part, it shows here.', rows.length);
};
TOOL_GROUPS[2][1].splice(2, 0, ['webreview', 'Review what the web filled in', 'Keep or clear the descriptions, brands and pictures lookups added', 'part', 'check']); TOOL_BY_ID.webreview = TOOL_GROUPS[2][1][2];
function webKeep(id) { const p = DB.get(id); if (!p) return; if ((p.f.webFilled || []).length) DB.put('part', id, { webFilled: [] }); for (const ph of photosOf(id)) if (ph.f.auto && !ph.f.kept) DB.put('photo', ph.id, { kept: true }); }
function webClear(id) { const p = DB.get(id); if (!p) return; const blank = { webFilled: [], noAutoPhoto: true }; for (const k of p.f.webFilled || []) blank[k] = ''; DB.put('part', id, blank); for (const ph of photosOf(id)) if (ph.f.auto && !ph.f.kept) { DB.del(ph.id); try { DISK.blobDel(ph.id); } catch (_) {} } }
Object.assign(ACT, {
  'web-keep': (el) => { webKeep(el.dataset.id); renderMain(); toast('Kept'); },
  'web-clear': (el) => { webClear(el.dataset.id); render(); toast('Cleared'); },
  'web-keep-all': () => { const rows = webFilledParts(); for (const p of rows) webKeep(p.id); renderMain(); toast('Kept ' + rows.length); },
  'photo-wrong': (el) => { const ph = DB.get(el.dataset.id); if (!ph) return; DB.put('part', ph.f.owner || ph.f.ownerId || el.dataset.owner, { noAutoPhoto: true }); const n = ph.f.auto ? dropStockPhotos([ph]) : 0; if (!n) { DB.del(ph.id); try { DISK.blobDel(ph.id); } catch (_) {} } closeSheet(); render(); toast(n > 1 ? 'Picture removed from ' + n + ' parts. It will not be used again.' : 'Picture removed. Lookups will not add one to this part again.'); },
  'photo-zoom': (el) => { const box = el.closest('.zoom'); if (!box) return; const on = box.classList.toggle('in'); if (on) { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = (box.scrollHeight - box.clientHeight) / 2; } },
});

// ---------- "likely due" on a truck: not needed, or not now ----------
function dueSkipped(t, pn) { const v = (t.f.dueSkip || {})[normPn(pn)]; return !!v && (v === 'never' || v > today()); }
Object.assign(ACT, {
  'due-skip': (el) => { const t = DB.get(el.dataset.id); if (!t) return; const m = Object.assign({}, t.f.dueSkip || {}); m[normPn(el.dataset.pn)] = el.dataset.v === 'never' ? 'never' : shiftDate(today(), 30); DB.put('truck', t.id, { dueSkip: m }); render(); toast(el.dataset.v === 'never' ? 'It will not be suggested for this truck again' : 'Put off for 30 days'); },
  'due-menu': (el) => { sheet(el.dataset.pn, '<div class="muted">Stop suggesting this part for this truck?</div><div class="tiles"><button class="tile" data-a="due-skip" data-id="' + el.dataset.id + '" data-pn="' + esc(el.dataset.pn) + '" data-v="later">' + ic('next') + 'Not for 30 days</button><button class="tile" data-a="due-skip" data-id="' + el.dataset.id + '" data-pn="' + esc(el.dataset.pn) + '" data-v="never">' + ic('x') + 'Not for this truck</button></div>'); },
});

// ---------- a smart link that is wrong: say so once ----------
ACT['link-not'] = (el) => { const src = DB.get(el.dataset.src); if (!src) return; DB.put(src.t, src.id, { noLink: [...new Set((src.f.noLink || []).concat(el.dataset.id))] }); render(); toast('Unlinked. It will not be linked again.'); };

// ---------- search that forgives a slipped key ----------
function near(a, b) {           // true when two words differ by one letter, one missing letter, or two swapped
  if (a === b) return true; const la = a.length, lb = b.length; if (Math.abs(la - lb) > 1 || Math.min(la, lb) < 4) return false; let i = 0; while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
let _fzRev = -1, _fz = null;
function fuzzySearch(q, limit) {
  const words = String(q || '').toLowerCase().split(/\s+/).filter((w) => w.length >= 4); if (!words.length) return [];
  const fzKey = DB.revOf('company', 'part', 'contact'); if (_fzRev !== fzKey) { _fz = []; for (const t of ['company', 'part', 'contact']) for (const r of DB.all(t)) { const text = (t === 'part' ? (r.f.desc || '') + ' ' + (r.f.brand || '') : (r.f.name || '') + ' ' + (r.f.city || '')).toLowerCase(), ws = text.match(/[a-z0-9]{4,}/g); if (ws) _fz.push({ r, ws: [...new Set(ws)] }); } _fzRev = fzKey; }
  const out = []; for (const e of _fz) { if (words.every((w) => e.ws.some((x) => near(w, x.length > w.length + 1 ? x.slice(0, w.length) : x)))) { out.push(e.r); if (out.length >= (limit || 20)) break; } }
  return out;
}

async function loadPolish() { try { SHOP_SCORE = (await DISK.kvGet('shopScore')) || {}; NO_PROD = (await DISK.kvGet('shopNoProd')) || {}; PN_FAM = (await DISK.kvGet('pnFam2')) || {}; SHOP_BAN = ((await DISK.kvGet('shopBan')) || []).filter((x) => typeof x === 'string'); SFX_USER = (await DISK.kvGet('sfxUser')) || {}; LEARNED_SHOPS = ((await DISK.kvGet('shopsLearned')) || []).filter((x) => Array.isArray(x) && /^[a-z0-9.-]+$/i.test(String(x[1] || ''))); } catch (_) {} }
