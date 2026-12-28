// ===== demo.js — made-up sample records so the app can be tried before real data goes in =====
// Every sample record id starts with "demo-", so "Clear sample data" removes exactly these.

function loadDemo() {
  let seed = 20261207; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const st = Clock.at(1000, 'demo'), t0 = today();
  const add = (t, key, f) => { const m = {}; for (const k in f) m[k] = st; DB.merge({ id: 'demo-' + t + '-' + key, t, f, m }); return 'demo-' + t + '-' + key; };
  const cos = [
    ['Hartke Hauling', 'Customer', '410 S Wayne St', 'Fremont', 'IN', '260-555-0114', 41.7262, -84.9330, 14, 1900, 'Dock 2, ring the bell'],
    ['Lakeland Aggregates', 'Customer', '2250 N 200 W', 'Angola', 'IN', '260-555-0127', 41.6660, -85.0380, 9, 3100, 'Scale house first'],
    ['Tri-State Reefer Service', 'Customer', '1105 W Maumee St', 'Angola', 'IN', '260-555-0139', 41.6345, -85.0170, 21, 850, ''],
    ['Pokagon Excavating', 'Customer', '5460 N State Rd 127', 'Fremont', 'IN', '260-555-0152', 41.7090, -85.0240, 30, 1400, ''],
    ['Dekalb Grain Transport', 'Customer', '1820 S Grandstaff Dr', 'Auburn', 'IN', '260-555-0166', 41.3490, -85.0480, 12, 2600, 'Gate code 4471'],
    ['Bontrager Livestock Lines', 'Customer', '3075 N State Rd 9', 'LaGrange', 'IN', '260-555-0171', 41.6770, -85.4190, 45, 700, ''],
    ['Fayette Fleet Repair', 'Customer', '1120 W Main St', 'Fayette', 'OH', '419-555-0183', 41.6720, -84.3350, 18, 1200, 'Back door, ask for Dale'],
    ['Archbold Ag Equipment', 'Customer', '905 S Defiance St', 'Archbold', 'OH', '419-555-0195', 41.5120, -84.3070, 25, 2200, ''],
    ['Coldwater Ready Mix', 'Customer', '388 Race St', 'Coldwater', 'MI', '517-555-0102', 41.9330, -85.0010, 16, 1750, ''],
    ['Sturgis Tank Lines', 'Customer', '70300 S Centerville Rd', 'Sturgis', 'MI', '269-555-0119', 41.7830, -85.4290, 60, 4200, ''],
    ['Butler Mill Supply', 'Customer', '201 E Main St', 'Butler', 'IN', '260-555-0148', 41.4290, -84.8710, 35, 600, ''],
    ['Noble County Highway Dept', 'Customer', '1118 E Main St', 'Albion', 'IN', '260-555-0160', 41.3960, -85.4100, 28, 1500, 'Parts window closes 3:30'],
    ['Wolcottville Sand & Gravel', 'Prospect', '6600 S State Rd 9', 'Wolcottville', 'IN', '260-555-0177', 41.5240, -85.3660, 0, 0, ''],
    ['Northeast Indiana Regional Solid Waste Management District (Transfer Station)', 'Prospect', '2320 W 800 S', 'Ashley', 'IN', '260-555-0190', 41.5270, -85.0650, 0, 0, ''],
    ['Hamilton Lake Marine Hauling', 'Prospect', '3900 E Bellefontaine Rd', 'Hamilton', 'IN', '260-555-0188', 41.5330, -84.9120, 0, 0, ''],
  ];
  const parts = [
    ['K093-1215', 'Air dryer cartridge, spin-on', 'Bendix', 'Air system', 64.5], ['PF7930', 'Fuel filter, primary', 'Fleetguard', 'Filters', 38.2],
    ['LF14000NN', 'Oil filter, MX-13', 'Fleetguard', 'Filters', 52.9], ['P621730', 'Air filter, primary', 'Donaldson', 'Filters', 118.0],
    ['Q21-1077-3-103', 'Mud flap hanger, spring loaded', 'Paccar', 'Body', 74.0], ['S64-1250-150', 'Headlamp assembly, LH T680', 'Paccar', 'Lighting', 412.0],
    ['4720', 'Brake shoe kit, 16.5x7', 'TRP', 'Brakes', 46.75], ['3030Q', 'Brake drum, 16.5x7 balanced', 'TRP', 'Brakes', 139.0],
    ['R955320', 'Slack adjuster, automatic 5.5in', 'Meritor', 'Brakes', 88.4], ['HDX1228', 'Hub seal, drive axle', 'Stemco', 'Wheel end', 41.3],
    ['EC-60-K', 'ABS controller, reman', 'Bendix', 'Electrical', 690.0], ['D27-1016-0750', 'Coolant hose, upper', 'Paccar', 'Cooling', 96.2],
    ['FA1778', 'Belt tensioner, MX-13', 'Paccar', 'Engine', 210.0], ['1080A', '5th wheel grease, 10 tube case', 'TRP', 'Shop supplies', 58.0],
    ['A22-6100', 'DEF pump module, reman', 'Paccar', 'Aftertreatment', 1485.0], ['2871879', 'DEF filter kit', 'Fleetguard', 'Aftertreatment', 44.6],
    ['WW-22-HD', 'Wiper blade, 22in heavy duty', 'TRP', 'Body', 14.9], ['LED-4RND-R', 'Stop/tail lamp, 4in round LED', 'TRP', 'Lighting', 19.5],
    ['K301-8244', 'Shock absorber, cab', 'Paccar', 'Suspension', 132.0], ['90557205', 'Air spring, drive axle', 'Firestone', 'Suspension', 164.0],
    ['GLAD-RED', 'Gladhand, service (red)', 'TRP', 'Air system', 9.8], ['BAT-31-950', 'Battery, group 31 950 CCA', 'TRP', 'Electrical', 189.0],
  ];
  parts.forEach(([pn, desc, brand, category, price], i) => add('part', i, { pn, desc, brand, category, price, tags: [] }));
  DB.merge({ id: 'demo-part-3', t: 'part', f: { aka: 'P621730 outer' }, m: { aka: st } });
  DB.merge({ id: 'demo-part-6', t: 'part', f: { superTo: '4720Q', notes: 'Use 4720Q when ordering new stock.' }, m: { superTo: st, notes: st } });
  add('part', 'long', { pn: '000220', desc: 'Snap-on lug nut cover for 33mm hex flange nuts, M22 x 1.5 thread application (light duty trucks), from the Flange Nut Covers table of the wheel accessory products catalog, Edition C; also the lug nut cover included in the medium-duty hub cover kits', brand: 'Alcoa (Howmet) Wheel and Transportation Products', category: 'Hardware and wheel-end accessories', price: 3.1, tags: [] });
  add('part', 'q', { pn: '4720Q', desc: 'Brake shoe kit, 16.5x7 quiet', brand: 'TRP', category: 'Brakes', price: 49.5, tags: [] });
  const ids = cos.map(([name, type, address, city, state, phone, lat, lng, , , dock], i) => add('company', i, { name, type, address, city, state, phone, lat, lng, dock, tags: [], account: type === 'Customer' ? String(40110 + i * 37) : '' }));
  const people = ['Dale Rupp', 'Tina Vance', 'Marcus Hall', 'Jo Stuckey', 'Rick Emery', 'Lena Yoder', 'Sam Bly', 'Carl Mott', 'Deb Nagel', 'Ty Kessler', 'Ann Fry', 'Gus Lantz'];
  people.forEach((name, i) => add('contact', i, { name, role: pick(['Shop foreman', 'Parts buyer', 'Owner', 'Fleet manager']), phone: cos[i][5].slice(0, 9) + String(200 + i * 7), company: ids[i] }));
  let invN = 0, lineN = 0;
  cos.forEach(([, , , , , , , , cycle, avg], ci) => {
    if (!cycle) return;
    const quiet = ci === 5 ? 130 : ci === 9 ? 70 : ci === 3 ? 52 : Math.floor(rnd() * cycle * 0.8);   // a few gone quiet on purpose
    for (let d = quiet; d < 300; d += Math.max(4, Math.round(cycle * (0.7 + rnd() * 0.6)))) {
      const date = shiftDate(t0, -d), id = add('invoice', invN, { number: 'P' + (718400 - invN * 13), company: ids[ci], date, total: 0, truck: ci === 0 ? 'demo-truck-' + (invN % 2) : '' });
      let total = 0; const nl = 1 + Math.floor(rnd() * 4);
      for (let k = 0; k < nl; k++) {
        const p = parts[(ci * 3 + Math.floor(rnd() * 7) + k) % parts.length], qty = 1 + Math.floor(rnd() * (p[4] < 60 ? 6 : 2));
        const price = Math.round(p[4] * (0.94 + rnd() * 0.12) * (avg > 2000 ? 0.95 : 1) * 100) / 100;
        add('line', lineN++, { invoice: id, company: ids[ci], pn: p[0], desc: p[1], qty, price, total: Math.round(qty * price * 100) / 100, date });
        total += qty * price;
      }
      DB.merge({ id, t: 'invoice', f: { total: Math.round(total * 100) / 100 }, m: { total: Clock.at(1001, 'demo') } });
      invN++;
    }
  });
  const q = (key, ci, daysAgo, status, lines, extra) => add('quote', key, Object.assign({ title: 'Q-' + shiftDate(t0, -daysAgo).slice(2).replace(/-/g, '') + ' ' + cos[ci][0], company: ids[ci], date: shiftDate(t0, -daysAgo), expires: shiftDate(t0, 30 - daysAgo), status, lines, total: Math.round(lines.reduce((s, l) => s + l.qty * l.price, 0) * 100) / 100 }, extra || {}));
  const ln = (i, qty, off) => ({ pn: parts[i][0], desc: parts[i][1], qty, price: Math.round(parts[i][4] * (off || 1) * 100) / 100 });
  q(0, 4, 6, 'Open', [ln(14, 1), ln(15, 2)]); q(1, 1, 27, 'Open', [ln(6, 8, 0.95), ln(7, 4, 0.95), ln(8, 4)]);
  q(2, 12, 9, 'Open', [ln(21, 4, 0.96), ln(3, 2)]); q(3, 7, 40, 'Won', [ln(5, 1)]); q(4, 9, 55, 'Lost', [ln(10, 1)], { lostReason: 'Went with a used unit' });
  const act = (key, ci, daysAgo, type, text, follow, done) => add('activity', key, { type, company: ids[ci], date: shiftDate(t0, -daysAgo), text, followUp: follow == null ? '' : shiftDate(t0, follow), done: !!done });
  act(0, 4, 6, 'Call', 'Quoted DEF pump and filter kits. Rick wants to check the reman warranty first.', 0);
  act(1, 9, 12, 'Visit', 'Dropped off the brake flyer. New shop foreman starts this month.', -3);
  act(2, 0, 2, 'Visit', 'Delivered filters. Asked about headlamp pricing for two T680s.', 2);
  act(3, 12, 9, 'Visit', 'First visit. Runs 9 trucks, buys batteries and filters from a competitor now.', 5);
  act(4, 1, 20, 'Call', 'Brake job on trailers planned for the slow season.', -1);
  act(5, 6, 3, 'Note', 'Dale prefers texts before 7 AM.', null);
  act(6, 2, 15, 'Call', 'Checked on the cab shocks order.', -9, true);
  [[0, 'done', 1], [2, 'done', 2], [1, '', 3], [8, '', 4], [3, '', 5]].forEach(([ci, status, order], i) => add('stop', i, { date: t0, company: ids[ci], name: cos[ci][0], status, order, driver: '', note: i === 2 ? '2 pallets, brake drums' : '' }));
  [[4, 1], [10, 2], [11, 3]].forEach(([ci, order], i) => add('stop', 't' + i, { date: shiftDate(t0, 1), company: ids[ci], name: cos[ci][0], status: '', order, driver: '', note: '' }));
  add('core', 0, { desc: 'DEF pump core', pn: 'A22-6100', company: ids[4], direction: 'Owed by Customer', status: 'Open', amount: 350, opened: shiftDate(t0, -20), due: shiftDate(t0, 10) });
  add('core', 1, { desc: 'ABS controller core', pn: 'EC-60-K', company: ids[9], direction: 'Owed by Customer', status: 'Open', amount: 150, opened: shiftDate(t0, -58), due: shiftDate(t0, -28) });
  add('core', 2, { desc: 'Brake shoe cores (8)', pn: '4720', company: ids[1], direction: 'Owed by Customer', status: 'Credited/Closed', amount: 96, opened: shiftDate(t0, -80), due: '' });
  [[0, '1XKYD49X5NJ481207', '114', 'Kenworth', 'T680', 2022], [0, '1XKYD49X9LJ402355', '109', 'Kenworth', 'T680', 2020], [1, '1NKZX4TX0KJ236781', '31', 'Kenworth', 'T880', 2019], [4, '1XKWD40X1JJ199420', '7', 'Kenworth', 'W900', 2018, 'Cummins ISX15'], [9, '1XPBD49X3PD852116', '212', 'Peterbilt', '579', 2023]].forEach(([ci, vin, unit, make, model, year, engine], i) => add('truck', i, Object.assign({ company: ids[ci], vin, unit, make, model, year }, engine ? { engine, build: demoBuild(), buildAt: Date.now() - 9 * 864e5 } : {})));
  add('note', 0, { text: 'Ask Lakeland about the trailer brake job timing', pinned: true, done: false, date: t0, at: Date.now() - 3600e3, company: ids[1] });
  add('note', 1, { text: 'Order more 4in LED lamps for the van stock', pinned: false, done: false, date: t0, at: Date.now() - 7200e3 });
  add('note', 2, { text: 'Send Hartke the T680 headlamp price', pinned: false, done: true, date: shiftDate(t0, -1), at: Date.now() - 90000e3, company: ids[0] });
  DB.merge({ id: 'settings', t: 'setting', f: { demo: true }, m: { demo: st } });
}
// a short made-up ECAT list, so the X-Ray has numbers to show. SMPL marks them as not real.
const demoBuild = () => { const S = { 'AIR BRAKE PIPING': 'DRYER ASSY, AIR|CARTRIDGE, AIR DRYER|VALVE, RELAY|GOVERNOR, AIR|BRACKET, VALVE MOUNTING', 'REAR AXLE AND SUSPENSION': 'DRUM, BRAKE*4|SHOE, BRAKE*8|ADJUSTER, SLACK AUTO*4|SEAL, HUB REAR*4|SPRING, AIR*4|SHOCK ABSORBER*4|VALVE, HEIGHT CONTROL', RADIATOR: 'RADIATOR ASSY|HOSE, RADIATOR UPPER|HOSE, RADIATOR LOWER|COOLER, CHARGE AIR|TANK, SURGE', 'ELECTRICAL SYSTEM': 'ALTERNATOR|STARTER|BATTERY, GROUP 31*4|HARNESS, FRAME TAIL', LAMPS: 'HEADLAMP ASSY LH|HEADLAMP ASSY RH|LAMP, MARKER*5', 'FUEL TANKS': 'TANK, FUEL|STRAP, FUEL TANK*4|CAP, FUEL TANK*2', 'EXHAUST SYSTEM': 'STACK, EXHAUST*2|CLAMP, EXHAUST*4', DRIVELINES: 'JOINT, UNIVERSAL*3|BEARING, CENTER', ENGINES: 'LUBRICATING OIL FILTER|WATER PUMP|THERMOSTAT*2|TURBOCHARGER|FUEL INJECTOR*6|BELT, FAN', 'CAB COMPONENTS': 'MIRROR ASSY LH|BLADE, WIPER*2|WINDSHIELD LH|DECAL, FUSE PANEL' }; let n = 1000; return Object.keys(S).flatMap((sys) => S[sys].split('|').map((x) => { const [desc, q] = x.split('*'); return { pn: 'SMPL-' + ++n, desc, qty: +q || 1, group: sys, sys }; })); };
function clearDemo() { DB.purge((r) => r.id.startsWith('demo-')); setSetting({ demo: false }); }
function hasDemo() { return !!settings().demo; }
// Sample records never sync. Once real data is here (imported, or arrived from the other device), they go.
function tidyDemo() {
  const anySample = DB.snapshot().some((r) => Store.isSample(r.id)); if (!anySample) return false;
  const real = DB.all('company').some((c) => !Store.isSample(c.id));
  if (!settings().demo || real) { DB.purge((r) => Store.isSample(r.id)); if (settings().demo) setSetting({ demo: false }); return true; }
  return false;
}
