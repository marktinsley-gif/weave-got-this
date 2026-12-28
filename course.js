// Lays out and draws the course in the Sketchbook style. Colours and type for the rest of the game are in game.css.
// Every layout keeps the same spaces in the same order, with a bend at every ninth space.
(function (root) {
  const RUN = 9, T = Math.PI;
  const LOOKS = {
    sketch: { name: 'Sketchbook', line: '#4a4545', ow: 3, a: '#d2553f', b: '#4a7bb5', tube: '#eab84a', dark: '#5a4526', rib: '#b98521', wood: '#d9a86a', wood2: '#c08c4c', touch: '#f2cf5b', post: '#fff', plate: '#fff', plateInk: '#2f2b2c', L: '#7d4a94', R: '#1f7a86' }
  };
  // ---- layouts: each returns a dense centre line, cut into pieces that end at the bends ----
  function pieces(look, runs) {
    const out = []; let p = [];
    if (look === 'colour') { // up and down the ring in columns
      const W = 104, top = 118, bot = 700, r = W / 2;
      for (let k = 0; k < runs; k++) { const down = k % 2 === 0, x = 62 + k * W, y0 = down ? top : bot, y1 = down ? bot : top;
        for (let t = 0; t <= 60; t++) p.push([x, y0 + (y1 - y0) * t / 60]);
        for (let t = 1; t <= 30; t++) { const a = T * t / 30; p.push([x + r - r * Math.cos(a), y1 + (down ? 1 : -1) * r * Math.sin(a)]); if (t === 15) { out.push(p); p = [p[p.length - 1]]; } } }
      return [out, w => [124 + (runs - 1) * W, 800]];
    }
    // rows: gentle waves in the sketchbook, sweeping arcs in the show ring
    const R = 104, r = R / 2, xl = 108, xr = 792, top = look === 'show' ? 84 : 100;
    const lift = x => { const u = (x - xl) / (xr - xl); return look === 'show' ? 54 * Math.sin(T * u) : 13 * Math.sin(T * 2 * u); };
    for (let k = 0; k < runs; k++) { const right = k % 2 === 0, y = top + k * R, a0 = right ? xl : xr, a1 = right ? xr : xl;
      for (let t = 0; t <= 60; t++) { const x = a0 + (a1 - a0) * t / 60; p.push([x, y + lift(x)]); }
      for (let t = 1; t <= 30; t++) { const a = T * t / 30; p.push([a1 + (right ? 1 : -1) * r * Math.sin(a), y + r - r * Math.cos(a)]); if (t === 15) { out.push(p); p = [p[p.length - 1]]; } } }
    return [out, () => [900, top + (runs - 1) * R + (look === 'show' ? 104 : 114)]];
  }
  const cache = {};
  function layout(look, n) { // n spaces, evenly spread between bends
    const key = look + n; if (cache[key]) return cache[key];
    const runs = Math.ceil(n / RUN), [ps, size] = pieces(look, runs), at = [], path = [], dist = []; let k = 0, base = 0; const add = pts => pts.forEach(p => { const l = path[path.length - 1]; dist.push(l ? dist[dist.length - 1] + Math.hypot(p[0] - l[0], p[1] - l[1]) : 0); path.push(p); });
    for (const q of ps) {
      const d = [0]; for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
      const L = d[d.length - 1]; let j = 1;
      for (let s = 0; s < RUN && at.length < n; s++) { const w = L * s / RUN; while (d[j] < w) j++; const f = (w - d[j - 1]) / (d[j] - d[j - 1] || 1), [x0, y0] = q[j - 1], [x1, y1] = q[j]; at.push({ d: base + w, x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f, a: Math.atan2(y1 - y0, x1 - x0) * 180 / T }); if (at.length === n) { k = w; add(q.filter((_, i) => d[i] <= k)); add([[at[n - 1].x, at[n - 1].y]]); } }
      if (at.length === n) break; add(q); base += L;
    }
    const [w, h] = size(); return cache[key] = { at, path, dist, w, h };
  }
  // ---- obstacles, seen from above and turned to face along the course ----
  function obstacle(t, P, len = 100) {
    const o = P.line === 'none' ? '' : `stroke="${P.line}" stroke-width="${P.ow}" stroke-linejoin="round"`;
    if (t === 'jump') return `<g>${[-1, 1].map(s => `<rect x="-19" y="${s * 47 - 6}" width="38" height="12" rx="4" fill="${P.post}" ${o}/>`).join('')}<rect x="-6" y="-44" width="12" height="88" fill="${P.bar || '#fff'}" ${o}/><path d="M0-40V-26M0 26V40" stroke="${P.bar2 || P.a}" stroke-width="${P.ow ? 8 : 12}"/></g>`;
    if (t === 'tunnel') return `<g><rect x="-47" y="-31" width="94" height="62" rx="26" fill="${P.tube}" ${o}/><path d="M-20-30Q-12 0-20 30M2-30Q10 0 2 30M24-30Q32 0 24 30" fill="none" stroke="${P.rib}" stroke-width="5"/><path d="M-28-22H26" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/><ellipse cx="-38" rx="11" ry="27" fill="${P.dark}" ${o}/></g>`;
    if (t === 'aframe') { const h = len / 2; return `<g><rect x="-30" y="-33" width="${h + 30}" height="66" fill="${P.wood}" ${o}/><rect x="${h}" y="-33" width="${h + 30}" height="66" fill="${P.wood2}" ${o}/><rect x="-30" y="-33" width="26" height="66" fill="${P.touch}" ${o}/><rect x="${len + 4}" y="-33" width="26" height="66" fill="${P.touch}" ${o}/><path d="${[.25, .6].map(f => `M${h * f + 4}-26V26M${len - h * f - 4}-26V26`).join('')}" stroke="#fff" stroke-width="4" opacity=".6"/><path d="M${h}-37V37" stroke="${P.line === 'none' ? '#fff' : P.line}" stroke-width="7" stroke-linecap="round"/></g>`; }
    if (t === 'seesaw') return `<g><path d="M-9-34H9V34H-9Z" fill="${P.post}" ${o}/><rect x="-48" y="-16" width="96" height="32" rx="4" fill="${P.a}" ${o}/><rect x="-48" y="-16" width="24" height="32" rx="4" fill="${P.touch}" ${o}/><rect x="24" y="-16" width="24" height="32" rx="4" fill="${P.touch}" ${o}/><circle r="6" fill="#fff" ${o}/></g>`;
    if (t === 'pole') return `<g><ellipse cx="5" cy="26" rx="15" ry="6" fill="#0002"/><path d="M0 24V-40" stroke="${P.pole || (P.line === 'none' ? '#fff' : P.line)}" stroke-width="${P.line === 'none' ? 15 : 17}" stroke-linecap="round"/><path d="M0 24V-40" stroke="${P.pole || '#fff'}" stroke-width="12" stroke-linecap="round"/><path d="M0 15V2M0-13V-26" stroke="${P.pole2 || P.b}" stroke-width="12"/></g>`;
    return '';
  }
  function board(look, C, N, dogs, mine = 0) {
    const P = LOOKS[look], { at, path, w, h } = layout(look, C.length), sk = look === 'sketch', sh = look === 'show';
    const d = 'M' + path.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L'); let s = '';
    const pill = (t, x, y) => { const pw = 26 + t.length * 17; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="${-pw / 2}" y="-20" width="${pw}" height="40" rx="20" fill="${P.plate}" ${sk ? `stroke="${P.line}" stroke-width="2.5"` : ''}/><text text-anchor="middle" y="11" font-size="32" font-weight="700" fill="${P.plateInk}">${t}</text></g>`; };
    if (sk) s += `<defs><pattern id="hatch" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 3.500H13M0 10H13" stroke="#b5d096" stroke-width="2.200" opacity=".75"/></pattern></defs><path d="${d}" fill="none" stroke="#e9f3da" stroke-width="94" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="url(#hatch)" stroke-width="94" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`;
    else if (sh) { for (let i = 0; i < w; i += 150) s += `<rect x="${i}" width="75" height="${h}" fill="#fff" opacity=".055"/>`; s += `<rect x="13" y="13" width="${w - 26}" height="${h - 26}" rx="44" fill="none" stroke="#fff" stroke-width="4"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" opacity=".55"/>`; }
    else s += `<path d="${d}" fill="none" stroke="#3d9b63" stroke-width="76" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 7)"/><path d="${d}" fill="none" stroke="#fff" stroke-width="76" stroke-linecap="round" stroke-linejoin="round"/>`;
    const late = [];
    C.forEach((c, i) => {
      const { x, y, a } = at[i], g = (t, rot = 1, k = 1) => s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})${rot ? ` rotate(${a.toFixed(1)})` : ''}${k < 1 ? ` scale(${k})` : ''}">${t}</g>`;
      if (c.t === 'ground') { if (c.bend && N.bends === 'on') { const q = P[c.bend]; g(`<circle r="29" fill="${q}" stroke="#fff" stroke-width="5"/><text text-anchor="middle" y="13" font-size="37" font-weight="700" fill="#fff">${c.bend}</text>`, 0); }
        else g(sk ? '<circle r="12" fill="#fff" stroke="#7d8f68" stroke-width="3.500"/>' : sh ? '<circle r="15" fill="#fff"/>' : '<circle r="16" fill="#cfe9d3"/>'); }
      if (c.t === 'start' || c.t === 'finish') { g(`<rect x="-7" y="-50" width="14" height="100" fill="#fff" ${sk ? `stroke="${P.line}" stroke-width="3"` : ''}/><path d="M0-50V50" stroke="${c.t === 'start' ? P.b : look === 'colour' ? P.plate : P.plateInk}" stroke-width="14" stroke-dasharray="12.500 12.500"/>`);
        const fw = c.t === 'start' ? 92 : 108, up = look === 'colour' ? (Math.abs(a) > 45 ? -74 : -68) : c.t === 'finish' ? 72 : -74, lx = look === 'colour' ? x : Math.max(fw / 2 + 10, Math.min(w - fw / 2 - 10, x)); late.push(`<g transform="translate(${lx} ${look === 'colour' && c.t === 'finish' && a > 0 ? y + 76 : Math.max(26, y + up)})"><rect x="${-fw / 2}" y="-21" width="${fw}" height="42" rx="${sh ? 4 : 21}" fill="${c.t === 'start' ? P.b : P.a}"/><text text-anchor="middle" y="11" font-size="31" font-weight="700" fill="#fff">${c.t === 'start' ? 'Start' : 'Finish'}</text></g>`); }
      if (c.t === 'up') { const q = at[i + 1], len = Math.hypot(q.x - x, q.y - y), r = Math.atan2(q.y - y, q.x - x) * 180 / T; s += `<g transform="translate(${x} ${y}) rotate(${r}) scale(1 .9)">${obstacle('aframe', P, len)}</g>`; late.push(pill('≤' + N.contact, q.x, q.y)); }
      if (['jump', 'tunnel', 'seesaw'].includes(c.t)) g(c.t === 'seesaw' && dogs ? `<g id="see${i}">${obstacle(c.t, P)}</g>` : obstacle(c.t, P), 1, .86);
      if (c.t === 'pole') g(obstacle('pole', P), 0, .92);
      if (c.t === 'jump') late.push(pill(N.jump + '+', x, y));
    });
    s += late.join('');
    const still = `<svg class="land" viewBox="0 0 ${w} ${h}" role="img" aria-label="The course">${s}</svg>`;
    if (!dogs) return still;
    // the racers: each dog's own face in a coloured ring, yours last so it is on top
    return `<div class="ring" style="--wide:${(w / h).toFixed(3)}">${still}<svg class="racers" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><clipPath id="face"><circle r="36"/></clipPath></defs>${[...dogs.keys()].sort((a, b) => (a === mine) - (b === mine)).map(i => `<g id="dog${i}" class="dog">${i !== mine ? '' : '<circle r="50" fill="#fff"/>'}<circle r="${i !== mine ? 41 : 45}" fill="${dogs[i].col}"/><circle r="36" fill="${i !== mine ? '#fff' : '#fff3c4'}"/><image href="heads/${dogs[i].kind}.webp" x="-41" y="-38" width="82" height="82" clip-path="url(#face)"/></g>`).join('')}<g id="front"></g></svg></div>`;
  }
  // The next few spaces, straightened out and larger, counted from your dog
  function ahead(look, C, N, d, col, n = 5) {
    const P = LOOKS[look], W = 104, sk = look === 'sketch'; let s = `<path d="M50 52H${50 + n * W + 60}" stroke="${look === 'show' ? '#ffffff90' : '#fff'}" stroke-width="${look === 'show' ? 5 : 26}"/>`, late = '';
    for (let i = 1; i <= n + 1; i++) {
      const c = C[d.pos + i]; if (!c) break; const x = 50 + i * W, g = t => s += `<g transform="translate(${x} 52)">${t}</g>`, tag = t => late += `<g transform="translate(${x} 52)"><rect x="-32" y="-21" width="64" height="42" rx="21" fill="${P.plate}" ${sk ? `stroke="${P.line}" stroke-width="2.5"` : ''}/><text text-anchor="middle" y="12" font-size="34" font-weight="700" fill="${P.plateInk}">${t}</text></g>`;
      if (c.t === 'ground') g(c.bend && N.bends === 'on' ? `<circle r="31" fill="${P[c.bend]}" stroke="#fff" stroke-width="5"/><text text-anchor="middle" y="13" font-size="38" font-weight="700" fill="#fff">${c.bend}</text>` : `<circle r="17" fill="${sk ? '#fff' : look === 'show' ? '#fff' : '#cfe9d3'}" ${sk ? 'stroke="#7d8f68" stroke-width="4"' : ''}/>`);
      if (['jump', 'tunnel', 'seesaw'].includes(c.t)) g(`<g transform="scale(.9)">${obstacle(c.t, P)}</g>`);
      if (c.t === 'jump') tag(N.jump + '+'); if (c.t === 'pole') g(obstacle('pole', P)); if (c.t === 'up') g(obstacle('aframe', P, W)); if (c.t === 'down') { if (i === 1) g(`<g transform="translate(${-W} 0)">${obstacle('aframe', P, W)}</g>`); tag('≤' + N.contact); }
      if (c.t === 'finish') g(`<rect x="-7" y="-50" width="14" height="100" fill="#fff"/><path d="M0-50V50" stroke="${look === 'colour' ? P.plate : P.plateInk}" stroke-width="14" stroke-dasharray="12.500 12.500"/>`);
      if (i <= n) late += `<text x="${x}" y="129" text-anchor="middle" font-size="25" font-weight="700" class="count">${i}</text>`;
    }
    return `<svg viewBox="0 0 ${50 + n * W + 46} 138" role="img" aria-label="The next ${n} spaces">${s}${late}<g transform="translate(50 52)"><circle r="48" fill="${col}"/><circle r="41" fill="#fff3c4"/><clipPath id="face2"><circle r="41"/></clipPath><image href="heads/${d.kind}.webp" x="-46" y="-43" width="92" height="92" clip-path="url(#face2)"/></g></svg>`;
  }
  // The point t spaces along the course, following the path round the bends
  function point(look, n, t) {
    const L = layout(look, n), i = Math.min(n - 2, Math.floor(t)), f = t - i, want = L.at[i].d + (L.at[i + 1].d - L.at[i].d) * f, D = L.dist; let lo = 0, hi = D.length - 1;
    while (hi - lo > 1) { const m = lo + hi >> 1; D[m] <= want ? lo = m : hi = m; }
    const k = (want - D[lo]) / (D[hi] - D[lo] || 1), [x0, y0] = L.path[lo], [x1, y1] = L.path[hi]; return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
  }
  const pole = (look, [x, y]) => `<g transform="translate(${x} ${y}) scale(.92)">${obstacle('pole', LOOKS[look])}</g>`;
  root.Looks = { point, pole, ahead, LOOKS, layout, obstacle, board };
})(globalThis);
