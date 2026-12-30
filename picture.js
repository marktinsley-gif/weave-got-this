// Pictures to share: an invitation to a table, and the final standings with the winners wearing their rosettes.
(function (root) {
  const W = 1080, M = 56, INK = '#2f2b2c', SOFT = '#67605f', ROW = 112, SHOW = [175, 20, 950, 545]; // SHOW is the part of the home picture used
  const HEAD = 'Fraunces, Georgia, serif', BODY = '"Nunito Sans", system-ui, sans-serif', METALS = ['gold', 'silver', 'bronze'];
  const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Could not load a picture')); i.src = src; });
  const drawing = (svg, w, h) => { svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', w); svg.setAttribute('height', h); return load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))); };
  const parse = html => new DOMParser().parseFromString(html, 'text/html').querySelector('svg');
  const nth = n => n + (['', 'st', 'nd', 'rd'][n] || 'th');
  function fit(c, text, width) { if (c.measureText(text).width <= width) return text; const t = [...text]; while (t.length > 1 && c.measureText(t.join('') + '…').width > width) t.pop(); return t.join('').trimEnd() + '…'; }
  function wrap(c, text, width) { const out = ['']; for (const w of text.split(' ')) { const next = `${out[out.length - 1]} ${w}`.trim(); if (c.measureText(next).width > width && out[out.length - 1]) out.push(w); else out[out.length - 1] = next; } return out; }

  // A rosette with its place in the middle, h tall. The number is written here because a drawing can't use the page's fonts.
  async function rosette(c, n, x, y, h) {
    const k = h / 322, svg = parse(Art.rosette(METALS[n - 1], '')); c.drawImage(await drawing(svg, 220 * k * 2, h * 2), x - 110 * k, y, 220 * k, h);
    c.font = `650 ${74 * k}px ${HEAD}`; c.fillStyle = INK; c.textAlign = 'center'; c.fillText(n, x, y + 137 * k);
  }

  // A framed scene across the page: the drawing, then its dogs and rosettes one by one, in the order they stand. show is the part of the scene used, places the rosettes' numbers.
  async function scenery(c, html, show, top, h, places) {
    const svg = parse(html), parts = [...svg.children].filter(e => e.matches('image,svg')), num = (e, a) => +e.getAttribute(a), w = W - 2 * M, k = w / show[2];
    parts.forEach(e => e.remove()); svg.setAttribute('viewBox', show.join(' '));
    c.save(); c.beginPath(); c.roundRect(M, top, w, h, 22); c.clip(); c.drawImage(await drawing(svg, w, h), M, top, w, h);
    let i = 0; for (const e of parts) {
      const x = M + (num(e, 'x') - show[0]) * k, y = top + (num(e, 'y') - show[1]) * k, pw = num(e, 'width') * k, ph = num(e, 'height') * k;
      if (e.matches('image')) c.drawImage(await load(e.getAttribute('href')), x, y, pw, ph); else await rosette(c, places[i++], x + pw / 2, y, ph);
    }
    c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(M, top, w, h, 22); c.stroke();
  }
  const fonts = () => Promise.all([`650 80px ${HEAD}`, `400 28px ${BODY}`, `800 28px ${BODY}`].map(f => document.fonts.load(f).catch(() => {})));
  const jpeg = can => new Promise((ok, no) => can.toBlob(b => b ? ok(b) : no(new Error('No picture')), 'image/jpeg', .92));

  // An invitation to a table: host is { me, dog, kind }. The code and address are on the picture too, because some apps drop the message sent with it.
  async function invite(host, code, address, solo) {
    await fonts(); const can = document.createElement('canvas'), c = can.getContext('2d'); can.width = W; can.height = 1000;
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, 1000); c.textAlign = 'center'; c.fillStyle = SOFT; c.font = `650 44px ${HEAD}`; c.fillText('Weave Got This', W / 2, 82);
    let size = 104; const head = `Can you beat ${host.dog}?`; do c.font = `650 ${size -= 4}px ${HEAD}`; while (c.measureText(head).width > W - 2 * M); c.fillStyle = INK; c.fillText(head, W / 2, 192);
    const show = solo ? [170, 0, 960, 560] : SHOW, h = Math.round((W - 2 * M) * show[3] / show[2]); await scenery(c, Scene.draw(solo ? 'invite' : 'podium', host.kind), show, 236, h, [1, 2, 3].map(n => [2, 3, 1][n - 1]));
    c.fillStyle = INK; c.font = `800 42px ${BODY}`; c.fillText(`Join ${host.me}’s table: ${code}`, W / 2, 236 + h + 92); c.fillStyle = SOFT; c.font = `400 34px ${BODY}`; c.fillText(address, W / 2, 236 + h + 148);
    return jpeg(can);
  }

  // dogs, best first: [{ name, who, kind, col, n (place), pts, races: [places] }]; title: the winner, in words
  async function draw(dogs, title) {
    await fonts();
    const can = document.createElement('canvas'), c = can.getContext('2d'), HF = `650 78px ${HEAD}`; c.font = HF; const lines = wrap(c, title, W - 2 * M);
    const sceneTop = 118 + lines.length * 84, sceneH = Math.round((W - 2 * M) * SHOW[3] / SHOW[2]), top = sceneTop + sceneH + 72; can.width = W; can.height = top + dogs.length * ROW + 44;
    c.fillStyle = '#fff'; c.fillRect(0, 0, W, can.height); c.fillStyle = SOFT; c.textAlign = 'center'; c.font = `650 38px ${HEAD}`; c.fillText('Weave Got This', W / 2, 74);
    c.fillStyle = INK; c.font = HF; lines.forEach((t, i) => c.fillText(t, W / 2, 162 + i * 84));

    await scenery(c, Scene.draw('podium', dogs[0].kind, dogs.slice(0, 3).map(d => [d.kind, d.n])), SHOW, sceneTop, sceneH, [dogs[1], dogs[2], dogs[0]].map(d => d.n));

    // the table
    // long seasons get narrower columns, with plain numbers
    const races = dogs[0].races.length, right = W - M - 24, gap = Math.min(78, 390 / races), small = races > 5, col = r => right - 128 - (races - 1 - r) * gap; c.font = `400 26px ${BODY}`; c.fillStyle = SOFT; c.textAlign = 'center';
    for (let r = 0; r < races; r++) c.fillText(`${r ? '' : 'Race '}${r + 1}`, col(r) - (r ? 0 : 32), top - 20); c.textAlign = 'right'; c.fillText('Points', right, top - 20);
    for (const [j, d] of dogs.entries()) {
      const y = top + j * ROW, mid = y + (ROW - 10) / 2; c.beginPath(); c.roundRect(M, y, W - 2 * M, ROW - 10, 18); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = '#cfcac6'; c.lineWidth = 2; c.stroke();
      if (d.n < 4) await rosette(c, d.n, M + 52, y + 7, 88); else { c.font = `650 40px ${HEAD}`; c.fillStyle = INK; c.textAlign = 'center'; c.fillText(d.n, M + 52, mid + 14); }
      const head = await load(`heads/${d.kind}.webp`), R = 38, hx = M + 146; c.save(); c.beginPath(); c.arc(hx, mid, R, 0, 7); c.clip(); c.drawImage(head, hx - R, mid - R, 2 * R, 2 * R); c.restore(); c.beginPath(); c.arc(hx, mid, R, 0, 7); c.strokeStyle = d.col; c.lineWidth = 6; c.stroke();
      const x = hx + 58, room = col(0) - 40 - x; c.textAlign = 'left'; c.fillStyle = INK; c.font = `800 34px ${BODY}`; c.fillText(fit(c, d.name, room), x, d.who ? mid - 2 : mid + 12); if (d.who) { c.font = `400 27px ${BODY}`; c.fillStyle = SOFT; c.fillText(fit(c, d.who, room), x, mid + 34); }
      c.textAlign = 'center'; c.font = `400 28px ${BODY}`; c.fillStyle = SOFT; d.races.forEach((n, r) => c.fillText(small ? n : nth(n), col(r), mid + 10));
      c.textAlign = 'right'; c.font = `650 46px ${HEAD}`; c.fillStyle = INK; c.fillText(d.pts, right, mid + 15);
    }
    return jpeg(can);
  }

  // Shares the picture, or saves it where sharing pictures isn't possible. Resolves to 'shared', 'saved' or 'cancelled'.
  async function share(blob, text) {
    const file = new File([blob], 'weave-got-this-standings.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) try { await navigator.share({ files: [file], text }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancelled'; }
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: file.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'saved';
  }
  root.Picture = { draw, invite, share };
})(globalThis);
