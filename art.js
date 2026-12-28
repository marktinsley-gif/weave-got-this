// Drawings for the Sketchbook style: ability icons, card pictures and rosettes. All pencil outlines with light hatching.
(function (root) {
  const INK = '#3a3435';
  // One shape each, so they can be told apart without colour: bolt, winding path round two poles, moon, heart
  const ICONS = {
    S: ['Speed', '<path d="M14.500 1L4 13.500H10.800L8.500 23L20 9.500H13Z" fill="currentColor"/>'],
    N: ['Nimble', '<path d="M2 15.500C4.500 2 10 2 12 12S19.500 22 22 8.500" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round"/><circle cx="7.200" cy="18.500" r="3" fill="currentColor"/><circle cx="16.800" cy="5.500" r="3" fill="currentColor"/>'],
    C: ['Calm', '<path d="M15.500 1.500A11 11 0 1 0 22.800 15.800A9 9 0 0 1 15.500 1.500Z" fill="currentColor"/>'],
    B: ['Bond', '<path d="M12 22C-6 11 2-1 12 6C22-1 30 11 12 22Z" fill="currentColor"/>'] };
  const icon = k => `<svg class="i ${k}" viewBox="0 0 24 24" role="img" aria-label="${ICONS[k][0]}">${ICONS[k][1]}</svg>`;

  // ---- pictures for the cards you buy ----
  const o = `stroke="${INK}" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"`, hatch = (d, c = INK, w = 1.4, op = .35) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>`;
  const ground = '<ellipse cx="50" cy="90" rx="42" ry="5" fill="#dcebc9"/>';
  const pole = (x, c = '#4a7bb5') => `<rect x="${x - 4}" y="14" width="8" height="75" rx="3.500" fill="#fff" ${o}/><path d="M${x - 3} 24h6v11h-6zM${x - 3} 48h6v11h-6zM${x - 3} 71h6v10h-6z" fill="${c}"/>`;
  const PICS = {
    jump: `${ground}<path d="M12 90V30M88 90V30" ${o} stroke-width="3"/><path d="M4 34H20V88H4ZM80 34H96V88H80Z" fill="#fff" ${o}/><path d="M4 46H20M4 58H20M4 70H20M80 46H96M80 58H96M80 70H96" ${o} stroke-width="1.600"/><rect x="18" y="44" width="64" height="9" rx="3" fill="#e2684f" ${o}/><path d="M32 45h12v7H32zM58 45h12v7H58z" fill="#fff"/><rect x="18" y="66" width="64" height="7" rx="3" fill="#fff" ${o}/>${hatch('M22 51l4-5M46 51l4-5M52 51l4-5M72 51l4-5')}`,
    poles: `${ground}${pole(20)}${pole(50)}${pole(80)}<path d="M2 80Q20 98 35 78T65 78T98 76" fill="none" stroke="#7fae5e" stroke-width="3.500" stroke-dasharray="1 7" stroke-linecap="round"/>`,
    bed: `<ellipse cx="50" cy="88" rx="44" ry="6" fill="#dcebc9"/><path d="M6 58Q50 34 94 58V76Q90 90 50 90T6 76Z" fill="#8fb0d6" ${o}/><ellipse cx="50" cy="60" rx="36" ry="13" fill="#eef4fb" ${o}/>${hatch('M14 72l7 12M26 77l5 11M40 79l3 10M56 79l1 10M70 78l-1 10M83 74l-3 11', '#3a69a0', 2, .6)}<path d="M36 61q6 -5 12 0t12 0" fill="none" stroke="#8fb0d6" stroke-width="2.500" stroke-linecap="round"/>`,
    bone: `<ellipse cx="50" cy="82" rx="36" ry="5" fill="#dcebc9"/><g transform="rotate(-24 50 50)"><path d="M26 41C14 26-1 44 13 50C-1 56 14 74 26 59H74C86 74 101 56 87 50C101 44 86 26 74 41Z" fill="#f0cf95" ${o}/>${hatch('M30 55l8-9M40 55l8-9M50 55l8-9M60 55l8-9M12 60l6-5M84 60l5-5', '#b3823a', 2, .6)}</g>`,
    tunnel: `<ellipse cx="52" cy="88" rx="46" ry="6" fill="#dcebc9"/><path d="M26 28H76Q96 30 96 58T76 87H26Z" fill="#f0c04f" ${o}/><path d="M44 28q14 28 0 59M60 28q14 28 0 59M76 28q12 28 0 59" fill="none" ${o}/><ellipse cx="26" cy="57.500" rx="19" ry="29.500" fill="#fff" ${o}/><ellipse cx="26" cy="58" rx="13.500" ry="23.500" fill="#5b4a35"/>${hatch('M52 40l5 7M54 52l5 7M68 40l5 7M70 52l5 7M84 42l4 7', '#a8731a', 2, .6)}`,
    ball: `<ellipse cx="50" cy="88" rx="30" ry="5" fill="#dcebc9"/><circle cx="50" cy="52" r="34" fill="#d6e05a" ${o}/><path d="M24 30Q46 50 26 76M76 29Q54 50 75 76" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${hatch('M44 80l8-10M56 80l8-10M46 66l8-10M58 64l6-8', '#8c9727', 2, .7)}`,
    whistle: `<ellipse cx="46" cy="90" rx="34" ry="5" fill="#dcebc9"/><path d="M58 24Q70 2 88 12T80 36" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M58 24Q70 2 88 12T80 36" fill="none" stroke="#cf5f83" stroke-width="3.600" stroke-linecap="round"/><path d="M36 30H94V50H68Q70 86 38 86 8 84 10 56 13 32 36 30Z" fill="#c5ccd4" ${o}/><path d="M56 30h14v11H62z" fill="${INK}"/><circle cx="39" cy="58" r="14" fill="#fff" ${o}/><circle cx="42" cy="62" r="6.500" fill="#e2684f" ${o}/>${hatch('M16 68l6-7M20 76l5-6M52 80l8-9M78 46l7-10M86 46l5-8', '#5d6771', 2, .6)}`,
    bowl: `<ellipse cx="50" cy="88" rx="44" ry="5" fill="#dcebc9"/><path d="M20 50Q24 30 34 38 38 24 48 34 58 22 64 35 76 28 80 50Z" fill="#c98f52" ${o}/><path d="M16 48H84L94 86H6Z" fill="#e2684f" ${o}/><ellipse cx="50" cy="49" rx="34" ry="6" fill="#b9793e" ${o}/><path d="M39 66c-7-6-13 3-7 6-6 4 1 12 7 5H61c6 7 13-1 7-5 6-3 0-12-7-6Z" fill="#fff"/>${hatch('M14 80l6-9M22 81l6-9M76 80l6-9M84 80l4-7', '#8e2f1a', 2, .5)}`,
    duck: `<ellipse cx="50" cy="90" rx="36" ry="5" fill="#dcebc9"/><path d="M10 58Q22 62 34 54C20 34 34 10 54 12C74 14 80 36 68 50C90 54 92 88 58 89H38C16 88 8 76 10 58Z" fill="#f7cf4d" ${o}/><path d="M74 30Q92 28 94 36Q86 44 73 41Z" fill="#e8783c" ${o}/><circle cx="60" cy="27" r="3.600" fill="${INK}"/><path d="M34 66Q48 84 64 66" fill="none" ${o}/>${hatch('M22 80l7-8M32 84l6-7M44 85l5-6M66 82l8-10M40 30l5-8M40 42l6-8', '#b98521', 2, .6)}`,
    hoop: `<ellipse cx="50" cy="92" rx="40" ry="4.500" fill="#dcebc9"/><path d="M8 92V8H92V92" fill="none" ${o} stroke-width="4"/><path d="M50 8V20" ${o}/><circle cx="50" cy="48" r="28" fill="none" stroke="${INK}" stroke-width="15"/><circle cx="50" cy="48" r="28" fill="none" stroke="#e2684f" stroke-width="10.500"/><circle cx="50" cy="48" r="28" fill="none" stroke="#fff" stroke-width="10.500" stroke-dasharray="14.660 14.660"/>`,
    cup: `<ellipse cx="50" cy="92" rx="32" ry="4.500" fill="#dcebc9"/><path d="M26 22H8Q8 48 32 48M74 22H92Q92 48 68 48" fill="none" ${o} stroke-width="4"/><path d="M24 12H76Q78 58 50 62Q22 58 24 12Z" fill="#f0c04f" ${o}/><path d="M45 62h10v14H45z" fill="#e0a93a" ${o}/><path d="M32 76H68V90H32Z" fill="#7a5a3c" ${o}/><path d="M50 22l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#fff"/>${hatch('M28 24l6-8M30 36l6-9M68 30l5-9M66 46l6-10', '#a8731a', 2, .6)}` };
  const pic = k => `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${PICS[k]}</svg>`;

  // ---- rosettes ----
  const METAL = { gold: ['#f3cf62', '#dfae35', '#fae9ae', '#8a6212'], silver: ['#dde1e6', '#b9c0c9', '#f3f5f7', '#5d6771'], bronze: ['#dfa273', '#c17f4c', '#f3d3b8', '#74411b'] };
  let uid = 0;
  // inner is drawn in a circle of radius 60 around 0,0; the whole rosette is 220 wide and 330 tall
  function rosette(metal, inner, cls = '') {
    const [a, b, pale, dark] = METAL[metal], N = 26, id = 'ro' + uid++;
    const ring = (n, r, w, c1, c2) => { let s = ''; for (let i = 0; i < n; i++) { const half = Math.PI / n, x = Math.sin(half) * r, y = -Math.cos(half) * r; s += `<g transform="rotate(${360 / n * i})"><path d="M0 0L${-x} ${y}Q0 ${-r - w} ${x} ${y}Z" fill="${i % 2 ? c1 : c2}" stroke="${dark}" stroke-width="1.300" stroke-linejoin="round"/><path d="M${-x * .25} ${y * .97}L${-x * .18} ${y * .74}M${x * .3} ${y * .95}L${x * .2} ${y * .78}" stroke="${dark}" stroke-width="1.100" stroke-linecap="round" opacity=".45"/></g>`; } return s; };
    const tail = (s, c) => `<g transform="rotate(${s * 13})"><path d="M-23 70V206L0 188L23 206V70Z" fill="${c}" stroke="${dark}" stroke-width="1.600" stroke-linejoin="round"/><path d="M-13 70V196M13 70V196" stroke="${pale}" stroke-width="5"/><path d="M-20 112l9-10M-20 128l9-10M-20 144l9-10M11 112l9-10M11 128l9-10M11 144l9-10M11 160l9-10M-20 160l9-10M-6 118l11-12M-6 134l11-12" stroke="${dark}" stroke-width="1.200" stroke-linecap="round" opacity=".4"/></g>`;
    return `<svg class="rosette ${metal} ${cls}" viewBox="-110 -112 220 322" aria-hidden="true">${tail(1, b)}${tail(-1, a)}${ring(N, 98, 14, a, b)}${ring(22, 77, 11, pale, '#fff')}<circle r="66" fill="${b}" stroke="${dark}" stroke-width="1.500"/><circle r="60" fill="#fff" stroke="${dark}" stroke-width="1.200"/><clipPath id="${id}"><circle r="59"/></clipPath>${inner.replaceAll('CLIP', id)}</svg>`;
  }
  const face = k => `<circle r="59" class="k-${k} tint"/><image href="heads/${k}.webp" x="-66" y="-62" width="134" height="134" clip-path="url(#CLIP)"/>`;
  const count = n => `<text text-anchor="middle" y="25" font-size="74" font-weight="650">${n}</text>`;
  root.Art = { ICONS, icon, pic, rosette, face, count };
})(globalThis);
