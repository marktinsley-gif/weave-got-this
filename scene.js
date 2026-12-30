// The home picture: agility equipment in coloured pencil, with the dogs standing in front.
(function (root) {
  const INK = '#3a3435', P = { red: ['#ee8a72', '#c23f2b'], blue: ['#8db4de', '#356099'], yellow: ['#f8d873', '#c99419'], wood: ['#e3bd8b', '#a87238'], white: ['#ffffff', '#b9b3ae'], dark: ['#6b5a48', '#2f261d'], grass: ['#dcebc6', '#86b35f'] };
  let seed = 7, uid = 0; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, j = n => (rnd() - .5) * n;
  const path = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
  // A shape filled the way a pencil fills it: a pale base, slanting strokes of uneven weight, and a drawn outline
  function shade(d, box, [base, line], { gap = 7, w = 3, tilt = .55, outline = 3, dark = .75 } = {}) {
    const id = 'sh' + uid++, [x, y, bw, bh] = box; let s = '';
    for (let k = x - bh * tilt; k < x + bw + 4; k += gap) { let a = 0; while (a < 1) { const b = Math.min(1, a + .3 + rnd() * .6), X = t => k + bh * tilt * (1 - t) + j(3); s += `<path d="M${X(a).toFixed(1)} ${(y + bh * a).toFixed(1)}L${X(b).toFixed(1)} ${(y + bh * b).toFixed(1)}" stroke-width="${(w * (.6 + rnd() * .7)).toFixed(1)}" opacity="${(dark * (.3 + rnd() * .6)).toFixed(2)}"/>`; a = b + .02; } }
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${base}"/><g clip-path="url(#${id})" stroke="${line}" stroke-linecap="round" fill="none">${s}</g>${outline ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${outline}" stroke-linejoin="round"/>` : ''}`;
  }
  const poly = (pts, c, o) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x = Math.min(...xs), y = Math.min(...ys); return shade(path(pts), [x, y, Math.max(...xs) - x, Math.max(...ys) - y], c, o); };
  const rect = (x, y, w, h, c, o) => poly([[x + j(1.5), y + j(1.5)], [x + w + j(1.5), y + j(1.5)], [x + w + j(1.5), y + h + j(1.5)], [x + j(1.5), y + h + j(1.5)]], c, o), at = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], fine = { gap: 5, w: 2.4 };
  // each piece stands on y = 0 with x = 0 at its left foot
  function aframe() { // the ramp the dog climbs faces you, the far ramp runs down behind it
    const A = [0, 0], B = [230, 22], C = [370, -300], D = [190, -318], E = [585, -26], quad = (t0, t1) => [mix(A, D, t0), mix(B, C, t0), mix(B, C, t1), mix(A, D, t1)];
    let s = poly([C, [378, -312], [600, -34], E], P.wood) + `<path d="M${mix(B, C, .45).join(' ')}L${mix(E, C, .45).join(' ')}" stroke="${INK}" stroke-width="5" stroke-dasharray="9 5" fill="none"/>`;
    s += poly(quad(0, .3), P.yellow) + poly(quad(.3, 1), P.blue);
    for (let t = .1; t < .97; t += .1) { const a = mix(A, D, t), b = mix(B, C, t), c = mix(B, C, t + .022), d = mix(A, D, t + .022); s += `<path d="${path([a, b, c, d])}" fill="#fff" stroke="${INK}" stroke-width="2"/>`; }
    return s + `<path d="M${D.join(' ')}L${C.join(' ')}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
  }
  function jump(w = 430) { // a winged jump, seen from the front
    const wing = (x, dir) => { let s = ''; const X = n => x + dir * n; s += poly([[X(0), -250], [X(14), -250], [X(14), 0], [X(0), 0]], P.white, fine) + poly([[X(96), -175], [X(110), -170], [X(110), 0], [X(96), 0]], P.white, fine);
      for (let i = 0; i < 5; i++) { const t = i / 4, y0 = -238 + 196 * t, y1 = -170 + 128 * t; s += poly([[X(14), y0], [X(96), y1], [X(96), y1 + 14], [X(14), y0 + 14]], i % 2 ? P.blue : P.yellow, fine); } return s + poly([[X(-22), -10], [X(132), -10], [X(132), 4], [X(-22), 4]], P.blue, fine); };
    const bar = y => { let s = rect(0, y, w, 17, P.white, fine); const n = 7, k = w / n; for (let i = 1; i < n; i += 2) s += rect(i * k, y, k, 17, P.red, fine); return s; };
    return wing(0, -1) + wing(w, 1) + bar(-168) + bar(-84);
  }
  function weaves(n = 6, gap = 62) { let s = rect(-26, -9, gap * (n - 1) + 52, 13, P.yellow, fine); for (let i = 0; i < n; i++) { const x = i * gap; s += rect(x - 7, -232, 14, 226, P.white, { ...fine, dark: .4 }); for (const y of [-218, -160, -102, -44]) s += rect(x - 7, y, 14, 28, i % 2 ? P.red : P.blue, { ...fine, outline: 2 }); } return s; }
  function tunnel() { // a fabric tunnel curving away to the right
    const body = 'M62 -172C190 -188 330 -196 430 -150C500 -116 504 -30 470 0H62Z'; let s = shade(body, [60, -196, 450, 200], P.yellow, { gap: 8, w: 4 });
    for (let i = 0; i < 7; i++) { const x = 112 + i * 54, top = -181 - Math.sin(i / 5 * 2) * 6 + (i > 4 ? (i - 4) * 17 : 0); s += `<path d="M${x} ${top}Q${x + 40} ${top / 2} ${x + 4} 0" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${x + 7} ${top + 4}Q${x + 47} ${top / 2} ${x + 11} -3" fill="none" stroke="#c99419" stroke-width="5" opacity=".6"/>`; }
    const oval = (rx, ry) => { const p = []; for (let i = 0; i < 40; i++) { const t = i / 20 * Math.PI; p.push([66 + rx * Math.cos(t), -86 + ry * Math.sin(t)]); } return p; };
    return s + poly(oval(66, 88), P.red, fine) + poly(oval(50, 71), P.dark, { gap: 5, w: 4 });
  }
  function grass(w, y, h) { const top = []; for (let x = -600; x <= w + 600; x += 40) top.push([x, y + Math.sin(x / 190) * 7 + j(4)]); return shade(path([...top, [w + 600, y + h], [-600, y + h]]), [-600, y - 12, w + 1200, h + 12], P.grass, { gap: 9, w: 4, outline: 0, dark: .7 }); }
  // a dog on its own feet: x is its middle, y the ground, h its height
  const SPAN = { cavapoo: 1, collie: 1.18, whippet: 1.18, lab: 1.2, golden: 1.2, springer: 1.1, poodle: 1.05, sheltie: .95, corgi: .84, jack: .84, dachs: .8, bernese: 1.2, dalmatian: 1.2, papillon: .82 };
  const dog = (k, x, y, h = 300) => { const H = h * (SPAN[k] || 1), W = H * .8; return `<image href="dogs/${k}.webp" x="${x - W / 2}" y="${y - H * .975}" width="${W}" height="${H}"/>`; };
  const rosette = (m, inner, x, y, h) => Art.rosette(m, inner).replace('<svg ', `<svg x="${x - h * .34}" y="${y}" width="${h * .68}" height="${h}" `);
  // a rosette pinned to a dog's chest
  const wear = (k, x, y, h, m, n) => { const H = h * (SPAN[k] || 1); return dog(k, x, y, h) + rosette(m, Art.count(n), x - H * .8 * .1, y - H * .6, H * .4); };
  const svg = (w, h, cls, label, s) => `<svg class="scene ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${label}">${s}</svg>`;
  const others = me => ['collie', 'jack', 'lab', 'corgi', 'whippet', 'poodle', 'cavapoo'].filter(k => k !== me);
  const METALS = ['gold', 'silver', 'bronze'];
  const SCENES = {
    invite(me) { return svg(1300, 560, 'wide', 'Your dog in front of an A-frame, a tunnel and weave poles', grass(1300, 370, 200) + at(20, 396, .82, tunnel()) + at(380, 402, 1.02, aframe()) + at(960, 396, .95, weaves(5)) + dog(me, 650, 556, 440)); },
    pack(me) { const [a, b, c, d, e, f] = others(me), L = 'Seven dogs in front of an A-frame, weave poles and a jump';
      return svg(1300, 560, 'wide', L, grass(1300, 360, 210) + at(70, 392, .95, weaves()) + at(420, 398, 1.04, aframe()) + at(960, 398, .78, jump(300)) + dog(c, 150, 490, 285) + dog(e, 365, 480, 290) + dog(a, 960, 482, 290) + dog(f, 1160, 492, 285) + dog(d, 500, 538, 265) + dog(b, 805, 538, 265) + dog(me, 655, 546, 320))
        + svg(520, 560, 'tall', L, grass(520, 330, 240) + at(26, 340, .62, weaves(4)) + at(130, 350, .84, aframe()) + dog(c, 82, 432, 205) + dog(e, 235, 415, 205) + dog(a, 420, 428, 205) + dog(f, 62, 540, 195) + dog(d, 185, 548, 190) + dog(b, 452, 545, 190) + dog(me, 320, 552, 232)); },
    jump(me, wins) { const L = 'Your dog in front of a jump, with three rosettes hanging from the bar';
      return svg(1300, 560, 'wide', L, grass(1300, 385, 190) + at(40, 408, .82, weaves(5)) + at(905, 410, .78, tunnel()) + at(400, 432, 1.26, jump(400)) + METALS.map((m, i) => rosette(m, Art.count(wins[i]), [474, 650, 826][i], 128, 212)).join('') + dog(me, 650, 552, 300) + dog('collie' === me ? 'lab' : 'collie', 260, 545, 270) + dog('jack' === me ? 'corgi' : 'jack', 1055, 545, 270))
        + svg(520, 560, 'tall', L, grass(520, 385, 185) + at(105, 402, 1.02, jump(304)) + METALS.map((m, i) => rosette(m, Art.count(wins[i]), [158, 260, 362][i], 118, 158)).join('') + dog(me, 260, 552, 272) + dog('collie' === me ? 'lab' : 'collie', 82, 545, 205) + dog('jack' === me ? 'corgi' : 'jack', 440, 545, 215)); },
    podium(me, top) { const [a, b] = others(me), [p1, p2, p3] = top || [[me, 1], [a, 2], [b, 3]], M = ['', 'gold', 'silver', 'bronze'], L = 'Three dogs with gold, silver and bronze rosettes in front of an A-frame, a tunnel and weave poles', three = (x, y, h) => wear(p2[0], x[0], y, h * .92, M[p2[1]], p2[1]) + wear(p3[0], x[2], y, h * .98, M[p3[1]], p3[1]) + wear(p1[0], x[1], y + 6, h * 1.1, M[p1[1]], p1[1]);
      return svg(1300, 560, 'wide', L, grass(1300, 370, 200) + at(20, 396, .82, tunnel()) + at(380, 402, 1.02, aframe()) + at(960, 396, .95, weaves(5)) + three([330, 650, 970], 540, 345))
        + svg(520, 560, 'tall', L, grass(520, 340, 230) + at(18, 356, .8, aframe()) + at(395, 352, .7, weaves(3, 52)) + three([108, 276, 440], 542, 246)); }
  };
  root.Scene = { draw: (name, me, wins) => { seed = 7; return SCENES[name](me, wins); } };
})(globalThis);
