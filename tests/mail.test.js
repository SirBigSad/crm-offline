// Invoices and quotes from email: a stand-in Gmail, the PC's own connection code, and the page's reading of what comes back
const assert = require('assert'), net = require('net'), fs = require('fs'), path = require('path');
const { makeWire } = require('../desktop/imapwire.js');
const X = require('./load.js')("var toast = function (m) { (globalThis.__toasts = globalThis.__toasts || []).push(String(m)); }; var render = function () {}; var esc = function (s) { return String(s); };");
const pdf = fs.readFileSync(path.join(__dirname, 'fixtures', 'invoice-KP180001.pdf'));
const wrap = (b) => b.toString('base64').replace(/(.{76})/g, '$1\r\n');
const q = (s) => '"' + String(s).replace(/[\\"]/g, '\\$&') + '"';
const text = '("TEXT" "PLAIN" ("CHARSET" "UTF-8") NIL NIL "7BIT" 12 1 NIL NIL NIL)';
const att = (name, body, how) => '("APPLICATION" "PDF" ("NAME" ' + q(name) + ') NIL NIL "BASE64" ' + body.length + ' NIL ("ATTACHMENT" ' + (how === 'noname' ? 'NIL' : '("FILENAME" ' + q(name) + ')') + ') NIL)';
const big = Buffer.concat([pdf, Buffer.alloc(900000, 0x20)]);      // large enough to need more than one piece
const msgs = [
  { uid: 5, parts: [['Parts_Invoice_KP176150.pdf', wrap(pdf)]] },
  { uid: 6, parts: [['Parts_Invoice_QUOTATION.pdf', wrap(big)], ['logo.png', wrap(Buffer.from('not a pdf'))]] },
  { uid: 7, parts: [['Statement.pdf', wrap(pdf)]] },
  { uid: 8, parts: [['kp-notes.docx', wrap(Buffer.from('words'))]] },
  { uid: 9, parts: [['=?UTF-8?B?' + Buffer.from('KP176151.pdf').toString('base64') + '?=', wrap(pdf), 'noname']] },
  { uid: 10, parts: [['KP176199.pdf', wrap(Buffer.from('this is not a PDF at all'))]] },
];
const imapDate = (ms) => { const d = new Date(ms); return String(d.getUTCDate()).padStart(2, '0') + '-' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()] + '-' + d.getUTCFullYear() + ' 09:00:00 +0000'; }, recent = imapDate(Date.now() - 86400000);
const seen = { cmds: [], logins: 0 };
const server = net.createServer((s) => {
  s.write('* OK Gimap ready\r\n'); let buf = '';
  s.on('data', (d) => { buf += d.toString('latin1'); let i; while ((i = buf.indexOf('\r\n')) >= 0) { const line = buf.slice(0, i); buf = buf.slice(i + 2); const sp = line.indexOf(' '), tag = line.slice(0, sp), cmd = line.slice(sp + 1); seen.cmds.push(cmd.replace(/^LOGIN .*/, 'LOGIN …')); let m;
    if (/^LOGIN /.test(cmd)) { seen.logins++; s.write(/"me@gmail.com" "abcdabcdabcdabcd"$/.test(cmd) ? tag + ' OK ok\r\n' : tag + ' NO [AUTHENTICATIONFAILED] Invalid credentials (Failure)\r\n'); }
    else if (/^LIST /.test(cmd)) s.write('* LIST (\\HasNoChildren) "/" "INBOX"\r\n* LIST (\\All \\HasNoChildren) "/" "[Gmail]/All Mail"\r\n' + tag + ' OK done\r\n');
    else if (/^EXAMINE "\[Gmail\]\/All Mail"$/.test(cmd)) s.write('* 6 EXISTS\r\n' + tag + ' OK [READ-ONLY] done\r\n');
    else if ((m = /^UID SEARCH (?:UID (\d+):\* )?X-GM-RAW "has:attachment filename:pdf( newer_than:45d)?"$/.exec(cmd))) { const from = +(m[1] || 0), hit = msgs.filter((x) => x.uid >= from).map((x) => x.uid); s.write('* SEARCH ' + (hit.length ? hit : [msgs[msgs.length - 1].uid]).join(' ') + '\r\n' + tag + ' OK done\r\n'); }   // like the real thing, n:* always gives back at least the newest
    else if ((m = /^UID FETCH ([\d,]+) \(UID X-GM-MSGID INTERNALDATE BODYSTRUCTURE\)$/.exec(cmd))) { for (const u of m[1].split(',')) { const x = msgs.find((y) => y.uid === +u); if (x) s.write('* ' + x.uid + ' FETCH (UID ' + x.uid + ' X-GM-MSGID 17' + x.uid + '000 INTERNALDATE "' + (x.date || recent) + '" BODYSTRUCTURE (' + text + x.parts.map((p) => att(p[0], p[1], p[2])).join('') + ' "MIXED" ("BOUNDARY" "b") NIL NIL))\r\n'); } s.write(tag + ' OK done\r\n'); }
    else if ((m = /^UID FETCH (\d+) \(BODY\.PEEK\[(\d+)\]<(\d+)\.(\d+)>\)$/.exec(cmd))) { const x = msgs.find((y) => y.uid === +m[1]), body = x.parts[+m[2] - 2][1].substr(+m[3], +m[4]); s.write('* ' + x.uid + ' FETCH (UID ' + x.uid + ' BODY[' + m[2] + ']<' + m[3] + '> {' + body.length + '}\r\n' + body + ')\r\n' + tag + ' OK done\r\n'); }
    else s.write(tag + ' BAD unknown: ' + cmd + '\r\n'); } });
  s.on('error', () => {});
});
(async () => {
  await new Promise((r) => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
  X.setHost({ imap: makeWire(() => net.connect(port, '127.0.0.1')) });
  // the wrong password is refused in plain words, and nothing is listed
  X.__eval("MAIL.user = 'me@gmail.com'; MAIL.pass = 'wrong'");
  assert.equal(await X.__eval('mailCheck(false)'), 0); assert.match(X.__eval('MAIL_ST.err'), /did not accept that address and app password/); assert.equal(X.__eval('MAIL_ST.wait.length'), 0);
  // the right one (typed with spaces, as Google shows it) finds the three real matches and nothing else
  X.__eval("MAIL.pass = 'abcd abcd abcd abcd'");
  assert.equal(await X.__eval('mailCheck(false)'), 4);
  assert.deepEqual(X.__eval('MAIL_ST.wait.map((w) => w.name)'), ['Parts_Invoice_KP176150.pdf', 'Parts_Invoice_QUOTATION.pdf', 'KP176151.pdf', 'KP176199.pdf']);
  assert.equal(X.__eval('MAIL_ST.last'), 10); assert.match(X.__eval('mailBanner()'), /From email: 3 invoices and 1 quote not in the app yet/);
  // looking again lists nothing twice
  assert.equal(await X.__eval('mailCheck(true)'), 0); assert.equal(X.__eval('MAIL_ST.wait.length'), 4);
  // review fetches each one whole, in pieces where it is large, and hands only real PDFs to the reader
  X.__eval('importPdfs = async function (files) { globalThis.__files = files.map(function (f) { return { name: f.name, mail: f.mail, bytes: Array.from(new Uint8Array(f.buf)) }; }); }');
  await X.__eval('mailReview()'); const got = X.__eval('globalThis.__files');
  assert.deepEqual(got.map((f) => f.name), ['KP176151.pdf', 'Parts_Invoice_QUOTATION.pdf', 'Parts_Invoice_KP176150.pdf'], 'newest first');
  assert.ok(Buffer.from(got[0].bytes).equals(pdf), 'the invoice arrives byte for byte'); assert.ok(Buffer.from(got[1].bytes).equals(big), 'a large attachment arrives whole'); assert.ok(Buffer.from(got[2].bytes).equals(pdf));
  assert.ok(seen.cmds.filter((c) => /BODY\.PEEK\[3\]|BODY\.PEEK\[2\]<600000/.test(c)).length >= 1, 'the large one came in more than one piece'); assert.ok(!seen.cmds.some((c) => /logo|BODY\.PEEK\[3\]/.test(c)), 'the picture beside the quote was never fetched');
  assert.equal(X.__eval('MAIL_ST.wait.length'), 3, 'looked at but not filed: still waiting, only the one that was no PDF is gone');
  X.__eval('mailFiled(globalThis.__files.map(function (f) { return f.mail; }))'); assert.equal(X.__eval('MAIL_ST.wait.length'), 0);
  assert.equal(await X.__eval('mailCheck(true)'), 0, 'what was filed is not offered again'); assert.equal(await X.__eval('mailCheck(true, 14)'), 0, 'nor when asked to go back over two weeks');
  // the mailbox was only ever read: opened with EXAMINE, bodies only peeked at, and no command that changes mail
  assert.ok(seen.cmds.some((c) => /^EXAMINE/.test(c))); assert.ok(!seen.cmds.some((c) => /^(SELECT|STORE|UID STORE|UID MOVE|UID COPY|EXPUNGE|APPEND|DELETE|CREATE)/.test(c) || (/BODY\[/.test(c) && !/BODY\.PEEK\[/.test(c))));
  // a new arrival later is found by itself
  msgs.push({ uid: 11, parts: [['KP176160.pdf', wrap(pdf)]] });
  assert.equal(await X.__eval('mailCheck(true)'), 1); assert.deepEqual(X.__eval('MAIL_ST.wait.map((w) => w.name)'), ['KP176160.pdf']);
  // a device that looked under an older rule goes back over its mail once, and does not offer again what was already reviewed
  X.__eval('MAIL_ST.v = 2; MAIL_ST.wait = []'); assert.equal(X.__eval('mailRule()'), true); assert.equal(X.__eval('MAIL_ST.last'), 0); assert.equal(X.__eval('mailRule()'), false);
  await X.__eval('mailCheck(true)'); assert.deepEqual(X.__eval('MAIL_ST.wait.map((w) => w.name)'), ['Parts_Invoice_KP176150.pdf', 'KP176151.pdf', 'KP176199.pdf', 'KP176160.pdf'], 'invoices the app does not hold come back, the quote already dealt with does not');
  // an invoice the app already holds is not offered, and neither is a quote from more than two weeks back
  { const d = new X.Store('m', new X.MemDisk()); X.setDB(d); d.put('invoice', null, { number: 'KP176170', total: 5 });
    msgs.push({ uid: 12, parts: [['Parts_Invoice_KP176170.pdf', wrap(pdf)]] }, { uid: 13, date: imapDate(Date.now() - 30 * 86400000), parts: [['Parts_Invoice_QUOTATION.pdf', wrap(pdf)]] }, { uid: 14, parts: [['Parts_Invoice_KP176171.pdf', wrap(pdf)]] });
    X.__eval('MAIL_ST.wait = []'); assert.equal(await X.__eval('mailCheck(true)'), 1); assert.deepEqual(X.__eval('MAIL_ST.wait.map((w) => w.name)'), ['Parts_Invoice_KP176171.pdf']);
    d.put('invoice', null, { number: 'KP176171', total: 5 }); assert.equal(X.__eval('mailPrune()'), 1, 'filed another way since: it drops off the waiting list'); assert.equal(X.__eval('mailBanner()'), ''); }
  // names: only those that start with KP or Quote and are PDFs
  for (const [n, want] of [['Parts_Invoice_KP176161.pdf', true], ['Parts_Invoice_QUOTATION.pdf', true], ['parts invoice kp176161.PDF', true], ['KP176150.pdf', true], ['kp176150.PDF', true], ['Quote 1.pdf', true], ['QUOTE-9.pdf', true], ['Re KP176150.pdf', true], ['Statement.pdf', false], ['Backup plan.pdf', false], ['KP176150.xlsx', false], ['kp-notes.pdf', false], ['Skpd88812.pdf', false], ['', false]]) assert.equal(X.__eval('mailWanted(' + JSON.stringify(n) + ')'), want, n);
  server.close(); X.__eval('HOST.imap.close()');
  console.log('  ok email: sign-in, read-only search, only KP and Quote PDFs listed once, fetched whole and handed to the PDF reader');
  console.log('all passed'); process.exit(0);
})().catch((e) => { console.error('FAILED', e); process.exit(1); });
