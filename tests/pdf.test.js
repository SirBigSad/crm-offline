// Invoice PDFs: the text reader, the layout step, and what gets filed.
const assert = require('assert'), fs = require('fs'), path = require('path'); const X = require('./load')();
let n = 0; const ok = (name) => console.log('  ok ' + (++n) + ' ' + name);
(async () => {
  // 1 the same shapes the original app's reader was checked against
  let inv = X.parseInvoiceText(['Invoice # KP175676', 'Sold To:', 'TEST CUSTOMER', 'Customer Order Number', '7777', 'LOC Part # Description Ord Ship Unit Price Extension', 'MS1A1 5679573CUM BREATHER,CRANKCASE 1 1 45.00 45.00', '**   30   Day   Return   Policy,   including   cores.', '**   Prices   listed   are   valid   for   current   month   only   due   to', 'market   fluctuations   and   supplier   costs.', 'THANK   YOU   FOR   YOUR   BUSINESS,   HAVE   A   NICE   DAY.', 'Sub Total 45.00', 'Please Pay 45.00'].join('\n'));
  assert.equal(inv.number, 'KP175676'); assert.equal(inv.customer, 'TEST CUSTOMER'); assert.equal(inv.lines.length, 1); assert.equal(inv.lines[0].desc, 'BREATHER,CRANKCASE'); assert.equal(inv.pleasePay, 45);
  inv = X.parseInvoiceText(['Invoice # KP179999', 'Sold To:', 'TEST CUSTOMER', 'Customer Order Number', '1234', 'LOC Part # Description Ord Ship Unit Price Extension', 'BAY01E Z9206002 CONDENSER ASSY (UNPAINTED 1 1 694.97 694.97', '2', 'MS4A2 F37-1022-200 DRYER-RECEIVER W/DYE W/O 1 1 111.60 111.60', 'PACCAR GENUINE AIR SPRINGS - CAB AND SEAT', 'Sub Total 806.57', 'Please Pay 806.57'].join('\n'));
  assert.equal(inv.lines.length, 2); assert.equal(inv.lines[0].desc, 'CONDENSER ASSY (UNPAINTED'); assert.equal(inv.lines[1].desc, 'DRYER-RECEIVER W/DYE W/O PACCAR GENUINE AIR SPRINGS - CAB AND SEAT'); assert.equal(inv.lines[1].loc, 'MS4A2');
  ok('footer small print is dropped, wrapped descriptions join');
  // an invoice made from a quote names that quote: it is still an invoice, and a file named for a KP number is that invoice even when no invoice number is read
  { const body = ['Sold To:', 'TEST CUSTOMER', 'Quote Number 0140', 'LOC Part # Description Ord Ship Unit Price Extension', 'MS1A1 5679573CUM BREATHER,CRANKCASE 1 1 45.00 45.00', 'Please Pay 45.00'];
    let a = X.parseInvoiceText(['Invoice # KP175602'].concat(body).join('\n')); assert.equal(a.kind, 'INVOICE'); assert.equal(a.number, 'KP175602');
    a = X.parseInvoiceText(body.join('\n')); assert.equal(a.kind, 'QUOTE'); assert.equal(a.number, '0140');
    X.setDB(new X.Store('k', new X.MemDisk())); const pl = X.planPdf(a, 'Parts_Invoice_KP175602.pdf'); assert.equal(pl.kind, 'INVOICE'); assert.equal(pl.number, 'KP175602');
    assert.equal(X.planPdf(X.parseInvoiceText(body.join('\n')), 'Parts_Invoice_QUOTATION.pdf').kind, 'QUOTE'); ok('an invoice that mentions a quote stays an invoice'); }
  // 2 layout: pieces far apart on the page stay far apart in the text, rows come out top to bottom
  const txt = X.layoutText([{ s: 'Ship To:', x: 280, y: 700, w: 43 }, { s: 'Sold To:', x: 36, y: 700, w: 43 }, { s: 'ACME', x: 36, y: 688, w: 21.6 }, { s: 'ACME', x: 280, y: 688, w: 21.6 }, { s: 'Invoice #: KP1', x: 36, y: 720, w: 75.6 }]).split('\n');
  assert.match(txt[0], /Invoice #: KP1/); assert.match(txt[1], /Sold To:\s{10,}Ship To:/); assert.match(txt[2], /ACME\s{10,}ACME/); ok('text layout keeps columns apart');
  // 3 real PDF files through the same reader the app uses (only where a PDF library is on this machine)
  let lib = null; try { lib = await import('/opt/npm-tools/node_modules/pdfjs-dist/legacy/build/pdf.mjs'); } catch (_) { try { lib = require('pdfjs-dist/legacy/build/pdf.js'); } catch (_2) {} }
  const read = async (file) => { const doc = await lib.getDocument({ data: new Uint8Array(fs.readFileSync(path.join(__dirname, 'fixtures', file))), verbosity: 0 }).promise; let out = []; for (let p = 1; p <= doc.numPages; p++) { const tc = await (await doc.getPage(p)).getTextContent(); out.push(X.layoutText(tc.items.filter((i) => i.str !== undefined).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width || 0 })))); } return out.join('\n'); };
  const fallback = { inv: ['Invoice #: KP180001', 'Date: 12/03/26', 'Sold To:                                     Ship To:', 'LAKELAND AGGREGATES                          LAKELAND AGGREGATES', 'Customer Acct Number      Customer Order Number     Salesman      Tax ID', '40147                     PO7781                    PEDRO         35-1234567', 'LOC     Part #            Description                     Ord   Ship    Unit Price    Extension', 'MS1A1   3030Q             BRAKE DRUM 16.5X7 BALANCED       4     4          139.00       556.00', 'BAY02   A22-6100          DEF PUMP MODULE REMAN            1     1        1,485.00     1,485.00', '                          INCLUDES GASKET KIT', '        A22-6100#         CORE CHARGE DEF PUMP             1     1          350.00       350.00', 'MS4A2   ZZ-NEW-77         CLAMP-HOSE 3IN                   6     6            4.25        25.50', '** 30 Day Return Policy, including cores.', 'Sub Total 2,416.50', 'Freight 0.00', 'Sales Tax 169.16', 'Please Pay 2,585.66'].join('\n'),
    cr: ['Invoice #: KP180044', 'Date: 12/05/26', 'CREDIT ON INVOICE KP180001', 'Sold To:                                     Ship To:', 'LAKELAND AGGREGATES                          LAKELAND AGGREGATES', 'Customer Acct Number      Customer Order Number', '40147                     PO7781', 'LOC     Part #            Description                     Ord   Ship    Unit Price    Extension', '        A22-6100#         CORE CHARGE DEF PUMP            -1    -1          350.00       350.00-', 'Sub Total 350.00-', 'Sales Tax 24.50-', 'Please Pay 374.50-'].join('\n') };
  const invText = lib ? await read('invoice-KP180001.pdf') : fallback.inv, crText = lib ? await read('credit-KP180044.pdf') : fallback.cr;
  inv = X.parseInvoiceText(invText);
  assert.equal(inv.kind, 'INVOICE'); assert.equal(inv.number, 'KP180001'); assert.equal(inv.customer, 'LAKELAND AGGREGATES'); assert.equal(inv.acct, '40147'); assert.equal(inv.po, 'PO7781'); assert.equal(inv.date, '2026-12-03');
  assert.deepEqual(inv.lines.map((l) => [l.loc, l.part, l.ship, l.unit, l.ext, l.core]), [['MS1A1', '3030Q', 4, 139, 556, false], ['BAY02', 'A22-6100', 1, 1485, 1485, false], ['', 'A22-6100#', 1, 350, 350, true], ['MS4A2', 'ZZ-NEW-77', 6, 4.25, 25.5, false]]);
  assert.equal(inv.lines[1].desc, 'DEF PUMP MODULE REMAN INCLUDES GASKET KIT'); assert.equal(inv.subTotal, 2416.5); assert.equal(inv.tax, 169.16); assert.equal(inv.pleasePay, 2585.66);
  const cr = X.parseInvoiceText(crText); assert.equal(cr.kind, 'CREDIT'); assert.equal(cr.lines[0].ext, -350); assert.equal(cr.pleasePay, -374.5); assert.equal(cr.creditOf, 'KP180001'); assert.equal(inv.creditOf, '');
  ok((lib ? 'two PDF files read end to end' : 'invoice and credit text (no PDF library on this machine)') + ': header, lines, totals');
  // 4 the plan, and what filing it makes
  const db = new X.Store('pc', new X.MemDisk()); X.setDB(db); X.loadDemo();
  const lake = db.all('company').find((c) => c.f.name === 'Lakeland Aggregates'), invCount = db.all('invoice').length;
  const plan = X.planPdf(inv, 'invoice-KP180001.pdf');
  assert.equal(plan.company, lake.id, 'matched by account number'); assert.equal(plan.total, 2585.66); assert.deepEqual(plan.problems, []); assert.equal(plan.dup, false); assert.equal(plan.include, true);
  assert.deepEqual(plan.lines.map((l) => l.known), [true, true, true, false]); assert.ok(Math.abs(plan.lines[0].off) < 0.1);
  const r = X.filePlan(plan, 'b1');
  assert.equal(db.all('invoice').length, invCount + 1); const made = db.all('invoice').find((i) => i.f.number === 'KP180001'); assert.equal(made.f.company, lake.id); assert.equal(made.f.total, 2585.66); assert.equal(made.f.date, '2026-12-03');
  assert.equal((db.by('line', 'invoice').get(made.id) || []).length, 4); assert.ok(db.all('part').some((p) => p.f.pn === 'ZZ-NEW-77' && p.f.check)); assert.ok(!db.all('part').some((p) => p.f.pn === 'A22-6100#'), 'a core charge does not become its own part'); assert.equal(X.importBatches()[0].n, 1);
  assert.ok(!X.lastPrice('A22-6100', lake.id).mine || X.lastPrice('A22-6100', lake.id).mine.price !== 350, 'core charges stay out of price history'); assert.equal(X.lastPrice('A22-6100', lake.id).mine.price, 1485);
  const owed = X.coresOwed(lake.id).filter((c) => c.f.pn === 'A22-6100#'); assert.equal(owed.length, 1); assert.equal(owed[0].f.amount, 350);
  assert.equal(X.planPdf(inv, 'again.pdf').dup, true); assert.equal(X.planPdf(inv, 'again.pdf').include, false);
  // the credit memo closes that core and files as a negative invoice
  const cplan = X.planPdf(cr, 'credit.pdf'); assert.equal(cplan.kind, 'CREDIT'); assert.equal(cplan.total, -374.5); X.filePlan(cplan, 'b2'); assert.equal(db.all('invoice').find((x) => x.f.number === 'KP180044').f.creditOf, 'KP180001', 'the credit memo is filed with the invoice it credits');
  assert.equal(X.coresOwed(lake.id).filter((c) => c.f.pn === 'A22-6100#').length, 0);
  X.undoBatch('b2'); assert.equal(X.coresOwed(lake.id).filter((c) => c.f.pn === 'A22-6100#').length, 1, 'taking the credit back reopens the core');
  // a core coming back with nothing open for it is still kept, as a returned core, and undo takes it away again
  { const open = X.coresOwed(lake.id).find((c) => c.f.pn === 'A22-6100#'); db.put('core', open.id, { status: 'Returned' }); const before = db.all('core').length;
    X.filePlan(X.planPdf(cr, 'credit.pdf'), 'b3'); const back = db.all('core').filter((c) => c.f.batch === 'b3'); assert.equal(back.length, 1); assert.equal(back[0].f.status, 'Returned'); assert.equal(back[0].f.amount, 350); assert.equal(back[0].f.pn, 'A22-6100'); assert.equal(X.coresOwed(lake.id).length, 0);
    X.undoBatch('b3'); assert.equal(db.all('core').length, before); db.put('core', open.id, { status: 'Open' }); }
  // undo of the first import removes exactly what it made
  X.undoBatch('b1'); assert.equal(db.all('invoice').filter((i) => i.f.number === 'KP180001').length, 0); assert.ok(!db.all('part').some((p) => p.f.pn === 'ZZ-NEW-77'));
  // an unknown customer becomes a new one; a wrong total is called out
  const odd = X.planPdf(X.parseInvoiceText(invText.replace(/LAKELAND AGGREGATES/g, 'BRAND NEW HAULING').replace('40147', '99001').replace('2,585.66', '2,600.00')), 'x.pdf');
  assert.equal(odd.company, ''); assert.equal(odd.companyName, 'BRAND NEW HAULING'); assert.equal(odd.problems.length, 1); X.filePlan(odd, 'b3'); assert.ok(db.all('company').some((c) => c.f.name === 'BRAND NEW HAULING' && c.f.account === '99001'));
  // the customer was corrected by hand once: the app remembers the PDF's name for them
  const hartke = db.all('company').find((c) => c.f.name === 'Hartke Hauling'), odd2 = X.planPdf(X.parseInvoiceText(invText.replace(/LAKELAND AGGREGATES/g, 'HARTKE HLG DBA H&H').replace('40147', '').replace('KP180001', 'KP180002')), 'y.pdf');
  assert.equal(odd2.company, ''); odd2.company = hartke.id; odd2.companyName = hartke.f.name; X.filePlan(odd2, 'b4');
  assert.equal(X.planPdf(X.parseInvoiceText(invText.replace(/LAKELAND AGGREGATES/g, 'HARTKE HLG DBA H&H').replace('40147', '').replace('KP180001', 'KP180003')), 'z.pdf').company, hartke.id);
  // an open quote for the same parts is offered as won; unticked lines are left out; a stop is added; undo puts it all back
  const q = db.put('quote', null, { title: 'Q-test', company: lake.id, status: 'Open', date: '2026-12-01', total: 2041, lines: [{ pn: '3030Q', qty: 4, price: 139 }, { pn: 'A22-6100', qty: 1, price: 1485 }] });
  const p5 = X.planPdf(inv, 'again.pdf'); assert.equal(p5.won, q.id); p5.lines[3].on = false; const stopsBefore = X.stopsOn('2031-03-03').length;
  X.filePlan(p5, 'b5', { stopDay: '2031-03-03' }); const inv5 = db.all('invoice').find((i) => i.f.batch === 'b5');
  assert.equal(db.get(q.id).f.status, 'Won'); assert.equal(db.by('line', 'invoice').get(inv5.id).length, 3); assert.equal(inv5.f.total, 2560.16); assert.equal(X.stopsOn('2031-03-03').length, stopsBefore + 1); assert.match(X.stopsOn('2031-03-03').pop().f.note, /Invoice KP180001, 3 lines/);
  X.undoBatch('b5'); assert.equal(db.get(q.id).f.status, 'Open'); assert.equal(X.stopsOn('2031-03-03').length, stopsBefore); assert.ok(!db.all('invoice').some((i) => i.f.batch === 'b5'));
  ok('plan matches the customer, flags new parts and bad totals; filing opens and closes cores; undo removes it');
  // what you correct on one import is applied on the next: a fixed part number, and a line left out twice in a row
  { const p1 = X.planPdf(inv, 'learn1.pdf'), wrong = p1.lines[0].pn; assert.ok(!p1.lines[0].fixed); p1.lines[0].pn = 'FIXED-001'; p1.lines[1].on = false; X.learnPdf(p1);
    const p2 = X.planPdf(inv, 'learn2.pdf'); assert.deepEqual([p2.lines[0].pn, p2.lines[0].orig, p2.lines[0].fixed], ['FIXED-001', wrong, true]); assert.notEqual(p2.lines[1].on, false);          // left out once: not yet a habit
    p2.lines[1].on = false; X.learnPdf(p2); const p3 = X.planPdf(inv, 'learn3.pdf'); assert.equal(p3.lines[1].on, false); assert.equal(p3.lines[1].skipped, true); assert.equal(p3.lines[0].pn, 'FIXED-001');
    p3.lines[1].on = true; p3.lines[0].pn = wrong; X.learnPdf(p3); const p4 = X.planPdf(inv, 'learn4.pdf'); assert.notEqual(p4.lines[1].on, false); assert.equal(p4.lines[0].pn, wrong); assert.ok(!p4.lines[0].fixed); }
  ok('import remembers a corrected part number and a line you keep leaving out, and forgets them when you change your mind');
  console.log('all ' + n + ' passed');
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
