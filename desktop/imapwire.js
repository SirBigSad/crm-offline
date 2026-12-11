// A very small IMAP connection for the PC: open it, send one command, get back everything the server said in reply.
// It knows nothing about mail; the page does the understanding. Replies come back as text with one character per byte.
function makeWire(connect) {
  const MAX = 24 * 1024 * 1024;
  let sock = null, buf = Buffer.alloc(0), seq = 0, want = null, scan = 0, lineStart = 0;
  const fail = (err) => { const w = want; want = null; close(); if (w) w.reject(err); };
  function close() { try { if (sock) sock.destroy(); } catch (_) {} sock = null; buf = Buffer.alloc(0); scan = 0; lineStart = 0; }
  // One reply line, including any {n} blocks of raw bytes that are part of it. Returns its end, or -1 if more is still to come.
  function logicalEnd(from) {
    let pos = Math.max(scan, from);
    for (;;) {
      const e = buf.indexOf('\r\n', pos); if (e < 0) { scan = Math.max(from, buf.length - 1); return -1; }
      let n = -1; if (e > from && buf[e - 1] === 0x7d) { let i = e - 2, d = 0; while (i >= from && buf[i] >= 0x30 && buf[i] <= 0x39) { i--; d++; } if (d > 0 && d <= 9 && i >= from && buf[i] === 0x7b) n = parseInt(buf.toString('latin1', i + 1, e - 1), 10); }
      if (n < 0) { scan = 0; return e + 2; }
      if (n > MAX) throw new Error('The reply was too large.');
      if (buf.length < e + 2 + n) { scan = e; return -1; }     // the literal has not all arrived; look again from this line break
      pos = e + 2 + n;
    }
  }
  function pump() {
    if (!want) return;
    try {
      for (;;) {
        const end = logicalEnd(lineStart); if (end < 0) { if (buf.length > MAX) throw new Error('The reply was too large.'); return; }
        const isLast = !want.tag || buf.toString('latin1', lineStart, Math.min(end, lineStart + want.tag.length + 1)) === want.tag + ' ';
        lineStart = end;
        if (isLast) { const out = buf.toString('latin1', 0, end), w = want; buf = buf.subarray(end); lineStart = 0; scan = 0; want = null; clearTimeout(w.timer); return w.resolve(out); }
      }
    } catch (e) { fail(e); }
  }
  const wait = (tag) => new Promise((resolve, reject) => { want = { tag, resolve, reject, timer: setTimeout(() => fail(new Error('The mail server took too long to answer.')), 90000) }; pump(); });
  return {
    open() { close(); seq = 0; return new Promise((resolve, reject) => { let done = false; const s = connect(); sock = s;
      s.on('data', (d) => { buf = buf.length ? Buffer.concat([buf, d]) : d; pump(); });
      s.on('error', (e) => { if (!done) { done = true; reject(e); } fail(e); });
      s.on('close', () => { if (sock === s) fail(new Error('The mail server closed the connection.')); });
      wait('').then((g) => { done = true; resolve(g); }, (e) => { if (!done) { done = true; reject(e); } }); }); },
    exec(command) { if (!sock) return Promise.reject(new Error('Not connected.')); if (want) return Promise.reject(new Error('Busy.')); if (/[\r\n]/.test(command)) return Promise.reject(new Error('Bad command.')); const tag = 'A' + (++seq); sock.write(tag + ' ' + command + '\r\n', 'latin1'); return wait(tag); },
    close,
  };
}
module.exports = { makeWire };
