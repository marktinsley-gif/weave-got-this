// Connections between devices. One device hosts a table; each friend's device connects straight to it.
// Built on PeerJS (WebRTC). PeerJS's free public server only introduces the devices, so no account or key is needed.
// The host sends each friend their own messages, so nobody's device is ever sent another player's hand.
// For local tests, ?peerserver=host:port points at a private PeerJS server.
(function (root) {
  const PREFIX = 'weave-got-this-table-', ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', LENGTH = 5;
  const BEAT = 4000;     // both sides say "still here" this often, because a page that dies suddenly sends no goodbye
  const MISSED = 3;      // a friend who misses more than this many of the host's beats connects again
  const SILENT = 15;     // a friend silent for this many beats (a minute) counts as gone. Counted in beats, so a host that sleeps loses nobody.
  function options() {
    const at = new URLSearchParams(location.search).get('peerserver'); if (!at) return { debug: 0 };
    const [host, port] = at.split(':'); return { debug: 0, host, port: +port || 9000, path: '/', secure: location.protocol === 'https:' };
  }
  const makeCode = () => [...crypto.getRandomValues(new Uint32Array(LENGTH))].map(n => ALPHABET[n % ALPHABET.length]).join('');
  const cleanCode = t => { const c = String(t ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === LENGTH && [...c].every(x => ALPHABET.includes(x)) ? c : null; };
  const opened = peer => new Promise((ok, no) => {
    const fail = (why, type) => { clearTimeout(timer); no(Object.assign(new Error(why), { type })); }, timer = setTimeout(() => fail('Timed out', 'network'), 15000);
    peer.once('open', () => { clearTimeout(timer); ok(); }); peer.once('error', e => fail(e?.message || 'Could not connect', e?.type));
  });
  // Losing the introduction server keeps the friends already connected. Get it back for new ones.
  const stayKnown = peer => { peer.on('disconnected', () => setTimeout(() => !peer.destroyed && peer.reconnect(), 2000)); };

  // on: { message(pid, msg), gone(pid) }
  async function host(code, on) {
    const peer = new root.Peer(PREFIX + code.toLowerCase(), options());
    try { await opened(peer); } catch (e) { peer.destroy(); throw e; }
    const conns = new Map(), quiet = new Map();
    const drop = pid => { const c = conns.get(pid); if (!c) return; conns.delete(pid); quiet.delete(pid); c.close(); on.gone(pid); };
    const beat = setInterval(() => {
      for (const [pid, c] of [...conns]) { if (c.open) c.send({ t: 'beat' }); const n = (quiet.get(pid) || 0) + 1; quiet.set(pid, n); if (n > SILENT) drop(pid); }
    }, BEAT);
    stayKnown(peer); peer.on('error', e => console.warn('Connection problem:', e?.type));
    peer.on('connection', c => {
      c.on('open', () => { const old = conns.get(c.peer); conns.set(c.peer, c); quiet.set(c.peer, 0); if (old && old !== c) old.close(); });
      c.on('data', m => { if (conns.get(c.peer) !== c || !m || typeof m !== 'object') return; quiet.set(c.peer, 0); if (m.t !== 'beat') on.message(c.peer, m); });
      const gone = () => { if (conns.get(c.peer) === c) { conns.delete(c.peer); quiet.delete(c.peer); on.gone(c.peer); } };
      c.on('close', gone); c.on('error', gone);
    });
    return { send(pid, m) { const c = conns.get(pid); if (c && c.open) c.send(m); }, close() { clearInterval(beat); setTimeout(() => peer.destroy(), 300); } }; // a moment for last words to go
  }

  // on: { open(), message(msg), lost() }. Keeps trying until close(), as the host may be reloading.
  async function join(code, on) {
    const peer = new root.Peer(options()); try { await opened(peer); } catch (e) { peer.destroy(); throw e; }
    let conn = null, retry = null, missed = null, closed = false;
    const connect = () => {
      if (closed) return; clearTimeout(retry); missed = null;
      const old = conn, c = conn = peer.connect(PREFIX + code.toLowerCase(), { reliable: true }); if (old) old.close();
      retry = setTimeout(connect, 12000); if (!c) return; // a host that has just vanished may never answer
      c.on('open', () => { if (conn === c) { clearTimeout(retry); missed = 0; on.open(); } });
      c.on('data', m => { if (conn !== c || !m || typeof m !== 'object') return; missed = 0; if (m.t === 'beat') { if (c.open) c.send({ t: 'beat' }); } else on.message(m); });
      c.on('close', () => { if (conn !== c || closed) return; clearTimeout(retry); on.lost(); retry = setTimeout(connect, 2000); });
    };
    const watch = setInterval(() => { if (missed !== null && ++missed > MISSED) { on.lost(); connect(); } }, BEAT);
    stayKnown(peer);
    peer.on('error', e => { if (e?.type === 'peer-unavailable') { on.lost('nohost'); clearTimeout(retry); retry = setTimeout(connect, 3000); } else console.warn('Connection problem:', e?.type); });
    connect();
    return { send(m) { if (conn && conn.open) { conn.send(m); return true; } return false; }, close() { closed = true; clearTimeout(retry); clearInterval(watch); peer.destroy(); } };
  }
  root.Net = { host, join, makeCode, cleanCode };
})(globalThis);
