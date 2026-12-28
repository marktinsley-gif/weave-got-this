// The rules of the game. No drawing in here, so the same file runs the page and the test simulations.
(function (root) {
  // Mark's rules: 3 cards a go, draw 1 per card, extras add Excited cards, choose discards, decks carry over, what each icon is about.
  // Everything else here is a guess to be changed freely.
  // contact: the A-frame needs a card this slow or slower to come down
  const NUMBERS = {
    hand: 5, minPlay: 3, jump: 3, contact: 2, tunnelRun: 2, tunnelExcited: 1,
    out: 3,           // this many refusals disqualifies the dog; 0 = never
    bends: 'on',      // a card of the wrong side loses a space going round a bend
    speedBoost: 1,    // each Speed icon adds this to the next card you play
    flyRun: 3,        // extra spaces a Speed card runs after clearing a jump
    calmTrash: 1,     // Excited cards each Calm icon removes, from your hand first, then your discard pile
    nimblePoles: 1,   // extra poles each Nimble icon passes
    market: 8,        // cards on sale
    buying: 'on',
  };
  const POINTS = [10, 7, 5, 3, 2, 1];
  // Card codes: side, speed, icons. S speed, C calm, N nimble, B bond. X is an Excited card. The breeds are listed in this order; the Cavapoo stays last.
  const DOGS = {
    jack: { name: 'Jack Russell', short: 'Jack', icon: 'SN', deck: 'L1B L2N L2S L3S L4N L4S R2C R2N R2B R3S R3N R4' },
    collie: { name: 'Border Collie', short: 'Collie', icon: 'SB', deck: 'L1B L2B L2 L3S L4S L4 R1C R3B R2N R3S R3 R5S' },
    whippet: { name: 'Whippet', short: 'Whippet', icon: 'SC', deck: 'L1C L2 L2C L3S L4S L4S R1N R2C R2B R3S R3 R5' },
    poodle: { name: 'Miniature Poodle', short: 'Poodle', icon: 'NB', deck: 'L1B L2N L2B L3N L3 L4 R1C R2N R2B R3N R3S R4' },
    corgi: { name: 'Corgi', short: 'Corgi', icon: 'NC', deck: 'L1C L2N L2C L3N L3 L4 R1B R2N R2C R3N R3B R3' },
    lab: { name: 'Labrador', short: 'Lab', icon: 'CB', deck: 'L1C L2B L2C L2 L3N L2 R1B R1C R2B R3 R3S R3' },
    springer: { name: 'Springer Spaniel', short: 'Springer', icon: 'SN', deck: 'L2N L3N L3S L4S L4B R2N R3B R4 R4S R5 X X' },
    dachs: { name: 'Dachshund', short: 'Dachshund', icon: 'NB', deck: 'L1N L2NB L2 L3N L3 L2N R1NC R2N R2B R3NB R2N R4N' },
    golden: { name: 'Golden Retriever', short: 'Golden', icon: 'BC', deck: 'L1B L2B L2B L2 L3 L3 R1B R2B R2C R3 R3N R2' },
    sheltie: { name: 'Shetland Sheepdog', short: 'Sheltie', icon: 'SN', deck: 'L1C L2N L2B L3S L3N L3 R1B R2C R2N R3 R3S R4' },
    bernese: { name: 'Bernese Mountain Dog', short: 'Bernese', icon: 'CB', deck: 'L1C L1C L2 L3 L2 L2B R1C R2C R2B R3 R2C R2' },
    dalmatian: { name: 'Dalmatian', short: 'Dalmatian', icon: 'BN', deck: 'L2B L2N L4B L4 L5 L3 R2B R2N R4 R5 R3C R4' },
    papillon: { name: 'Papillon', short: 'Papillon', icon: 'NB', deck: 'L1B L2N L2S L3 R1C R2N R2B R3 R2' },
    cavapoo: { name: 'Cavapoo', short: 'Cavapoo', icon: 'SB', deck: 'L1B L2N L2B L3S L4S L3 R1 R2N R3B R3S R4S R3' },
  };
  // Always on sale for 1 Bond each, left or right, and never run out: one plain card for each trait
  const STANDARD = ['3S', '2N', '2C', '2B'];
  // The main market: price in Bond, speed and icons, then a name and an effect for the special ones. One left and one right of each.
  const SHOP = [
    [2, '3SB'], [2, '3CB'], [2, '4N'], [2, '2BB'], [2, '3CN'], [2, '5S'],
    [3, '4SC'], [3, '4NB'], [3, '4CC'], [3, '3BBS'],
    [4, '5SN'], [4, '4CBB'], [5, '5SSC'], [5, '5CNB'],
    [2, '2', 'Pocket treat', 'treat'], [2, '2', 'Big leap', 'leap'], [3, '3', 'Clever dog', 'clever'], [3, '2', 'Squeaky toy', 'toy'],
    [4, '3', 'Weave master', 'weave'], [5, '5', 'Zoomies', 'zoom'],
    [5, '5SCNB', 'Best in show'], [6, '5', 'Clean round', 'clean'], [7, '6SSNBB', 'Champion'],
  ];
  const TOY = 3; // most Excited cards one Squeaky toy removes
  const FX = {
    treat: 'Your next 3 extra cards this go add no Excited card.',
    leap: 'Clears any jump, then runs on 4 spaces.',
    clever: 'Hold 2 extra cards until this go ends.',
    toy: `Removes up to ${TOY} Excited cards for good, from your hand first, then your discard pile.`,
    weave: 'Passes up to 4 weave poles, from either side.',
    zoom: 'Every later card this go gets +1 speed.',
    clean: 'Clears the whole of any obstacle in front of the dog, then runs on 3 spaces.',
  };
  // Every course. In a track, numbers are spaces of open ground. At most 79 spaces from start to finish, so the whole course fits on a phone's screen.
  // Saved seasons and tables of friends name a course by its place in this list: add new ones at the end, and never move or remove one.
  // wacky: an extreme course, whose lean to a trait is strong.
  // leans: the trait a course helps a little. More jumps help Speed; weaves, tunnels and seesaws help Nimble; open ground, tunnels and A-frames help Calm;
  // slow courses with many goes, and so more buying, help Bond. Tests of every set are in the balance folder.
  const COURSES = [
    { name: 'Village Green', track: [5, 'jump', 4, 'jump', 4, 'tunnel', 5, 'weaves', 4, 'jump', 3, 'aframe', 4, 'jump', 6, 'jump', 4, 'jump', 4] },
    { name: 'Club Night', track: [4, 'jump', 3, 'tunnel', 4, 'jump', 3, 'weaves', 4, 'seesaw', 4, 'jump', 3, 'aframe', 4, 'jump', 2, 'jump', 4, 'tunnel', 3, 'jump', 6, 'jump', 3] },
    { name: 'County Show', track: [4, 'jump', 2, 'jump', 3, 'aframe', 3, 'tunnel', 3, 'weaves12', 3, 'jump', 2, 'seesaw', 3, 'jump', 2, 'jump', 5, 'tunnel', 3, 'jump', 2, 'aframe', 3, 'jump', 2, 'jump', 3] },
    { name: 'Championship Final', track: [3, 'jump', 1, 'jump', 2, 'seesaw', 2, 'weaves', 3, 'tunnel', 2, 'jump', 2, 'aframe', 2, 'jump', 1, 'jump', 4, 'weaves12', 2, 'jump', 2, 'tunnel', 2, 'seesaw', 2, 'jump', 1, 'aframe', 2, 'jump', 1, 'jump', 5, 'jump', 3] },
    { name: 'Mill Lane', track: [4, 'jump', 5, 'tunnel', 4, 'jump', 4, 'weaves', 3, 'aframe', 5, 'jump', 3, 'jump', 5, 'jump', 2, 'seesaw', 6] },
    { name: 'Riverside', track: [5, 'jump', 3, 'jump', 4, 'aframe', 4, 'tunnel', 3, 'jump', 4, 'seesaw', 3, 'jump', 4, 'weaves', 4, 'jump', 3, 'jump', 5, 'tunnel', 4, 'jump', 3] },
    { name: 'Castle Grounds', track: [3, 'jump', 3, 'tunnel', 3, 'jump', 2, 'jump', 4, 'weaves12', 4, 'aframe', 3, 'jump', 3, 'tunnel', 3, 'seesaw', 3, 'jump', 2, 'jump', 4, 'aframe', 3, 'jump', 3] },
    { name: 'Winter Gala', track: [4, 'jump', 2, 'jump', 2, 'aframe', 3, 'weaves12', 2, 'jump', 3, 'seesaw', 2, 'jump', 1, 'jump', 3, 'tunnel', 3, 'jump', 2, 'weaves', 3, 'aframe', 2, 'jump', 2, 'tunnel', 2, 'jump', 1, 'jump', 4, 'jump', 2] },
    { name: 'Long Meadow', leans: 'S', track: [5, 'jump', 4, 'jump', 3, 'jump', 5, 'tunnel', 4, 'jump', 4, 'weaves', 4, 'jump', 3, 'jump', 5, 'jump', 4, 'jump', 5] },
    { name: 'Hurdle Hill', leans: 'S', track: [4, 'jump', 2, 'jump', 3, 'jump', 4, 'weaves', 3, 'jump', 2, 'jump', 4, 'tunnel', 4, 'jump', 3, 'jump', 5, 'aframe', 4, 'jump', 2, 'jump', 3, 'jump', 5, 'jump', 4] },
    { name: 'Twist and Turn', leans: 'N', track: [4, 'jump', 4, 'weaves', 3, 'tunnel', 4, 'seesaw', 4, 'jump', 4, 'weaves', 3, 'tunnel', 5, 'jump', 3, 'seesaw', 5] },
    { name: 'Pole Position', leans: 'N', track: [3, 'weaves', 3, 'jump', 3, 'seesaw', 3, 'tunnel', 4, 'weaves12', 3, 'jump', 3, 'aframe', 3, 'weaves', 4, 'tunnel', 3, 'jump', 3, 'seesaw', 5, 'jump', 3] },
    { name: 'Rabbit Run', leans: 'C', track: [6, 'tunnel', 5, 'jump', 4, 'aframe', 6, 'jump', 4, 'tunnel', 5, 'weaves', 5, 'jump', 5, 'aframe', 3, 'jump', 5] },
    { name: 'Cool Heads', leans: 'C', track: [5, 'tunnel', 4, 'aframe', 3, 'jump', 4, 'tunnel', 5, 'weaves', 4, 'jump', 3, 'jump', 3, 'tunnel', 6, 'aframe', 4, 'seesaw', 4, 'jump', 3, 'jump', 5, 'jump', 4] },
    { name: 'Side by Side', leans: 'B', track: [4, 'aframe', 4, 'jump', 4, 'seesaw', 5, 'weaves', 4, 'aframe', 3, 'jump', 5, 'seesaw', 4, 'aframe', 5] },
    { name: 'The Long Haul', leans: 'B', track: [3, 'seesaw', 4, 'aframe', 3, 'weaves', 4, 'jump', 3, 'aframe', 4, 'tunnel', 4, 'seesaw', 3, 'weaves12', 3, 'aframe', 4, 'jump', 3, 'seesaw', 4] },
    { name: 'Down the Burrow', leans: 'C', wacky: true, track: [4, 'tunnel', 2, 'tunnel', 3, 'tunnel', 2, 'tunnel', 2, 'tunnel', 4, 'tunnel', 2, 'tunnel', 2, 'tunnel', 3, 'tunnel', 2, 'tunnel', 2, 'tunnel', 5, 'tunnel', 2, 'tunnel', 2, 'tunnel', 2, 'tunnel', 4] },
    { name: 'Jump, Jump, Jump', leans: 'S', track: [5, 'jump', 4, 'jump', 3, 'jump', 4, 'jump', 3, 'jump', 3, 'jump', 2, 'jump', 4, 'jump', 3, 'jump', 2, 'jump', 3, 'jump', 2, 'jump', 2, 'jump', 3, 'jump', 1, 'jump', 1, 'jump', 4] },
    { name: 'Nothing but Weaves', leans: 'N', wacky: true, track: [4, 'weaves', 4, 'weaves12', 4, 'weaves24', 3, 'weaves', 3] },
    { name: 'Mountain Range', leans: 'C', wacky: true, track: [4, 'aframe', 3, 'aframe', 2, 'aframe', 3, 'aframe', 2, 'aframe', 3, 'aframe', 2, 'aframe', 3, 'aframe', 2, 'aframe', 2, 'aframe', 3, 'aframe', 2, 'aframe', 4] },
    { name: 'Seesaw Sunday', leans: 'N', wacky: true, track: [4, 'seesaw', 5, 'seesaw', 4, 'seesaw', 3, 'seesaw', 5, 'seesaw', 4, 'seesaw', 2, 'seesaw', 4] },
    { name: 'Sting in the Tail', leans: 'S', wacky: true, track: [48, 'jump', 2, 'jump', 1, 'jump', 1, 'tunnel', 2, 'jump', 2, 'jump', 1, 'jump', 1, 'jump', 2] },
    { name: 'No Time to Breathe', wacky: true, track: [3, 'jump', 'tunnel', 'jump', 'weaves', 'jump', 'seesaw', 'jump', 'aframe', 'jump', 'tunnel', 'jump', 'jump', 'weaves12', 'jump', 'seesaw', 'jump', 'jump', 'aframe', 'jump', 'tunnel', 'jump', 'jump', 'weaves', 'jump', 'seesaw', 'jump', 'jump', 'aframe', 'jump', 'jump', 'tunnel', 'jump', 'seesaw', 'jump', 'jump', 'aframe', 'jump', 'tunnel', 'jump', 'jump', 3] },
  ];
  // Ready-made seasons, each course longer than the one before
  const SETS = [
    { key: 'classic', name: 'Classic', about: 'A balanced season. Best for your first.', plan: [0, 1, 2, 3] },
    { key: 'tour', name: 'Grand tour', about: 'Also balanced, on four different courses.', plan: [4, 5, 6, 7] },
    { key: 'speed', name: 'Speed', leans: 'S', about: 'More jumps, with one race of nothing else, so Speed helps more.', plan: [0, 17, 2, 9] },
    { key: 'nimble', name: 'Nimble', leans: 'N', about: 'More weaves and seesaws, so Nimble helps a little more.', plan: [10, 5, 2, 11] },
    { key: 'calm', name: 'Calm', leans: 'C', about: 'Tunnels and open ground, so Calm helps a little more.', plan: [12, 1, 6, 13] },
    { key: 'bond', name: 'Bond', leans: 'B', about: 'Slower courses with more time to buy cards, so Bond helps a little more.', plan: [14, 5, 15, 3] },
    { key: 'wacky', name: 'Wacky', about: 'All jumps, all weaves, one long run, then no gaps at all.', plan: [17, 18, 21, 22] },
  ];
  const MOST_RACES = 8;
  // A season's courses that came from a saved game or another device, checked. Null if they make no sense.
  const cleanPlan = p => Array.isArray(p) && p.length >= 1 && p.length <= MOST_RACES && p.every(c => Number.isInteger(c) && c >= 0 && c < COURSES.length) ? [...p] : null;
  const setOf = plan => SETS.find(s => s.plan.join() === plan.join()) || null;
  const COLS = 9;
  function build(course) {
    const c = [{ t: 'start' }];
    for (const p of course) {
      if (typeof p === 'number') for (let i = 0; i < p; i++) c.push({ t: 'ground' });
      else if (p.startsWith('weaves')) for (let i = 1, n = +p.slice(6) || 6; i <= n; i++) c.push({ t: 'pole', n: i, of: n });
      else if (p === 'aframe') c.push({ t: 'up' }, { t: 'down' });
      else c.push({ t: p });
    }
    c.push({ t: 'finish' });
    // The track turns at the end of each row on the board: right, then left, and so on
    c.forEach((x, i) => { if (i && i % COLS === 0 && x.t === 'ground') x.bend = (i / COLS) % 2 ? 'R' : 'L'; });
    return c;
  }
  const CELLS = COURSES.map(c => build(c.track));
  // Different courses at random, the shortest first so that the season builds up
  const randomPlan = (n, rnd) => shuffle(COURSES.map((_, i) => i), rnd).slice(0, n).sort((a, b) => CELLS[a].length - CELLS[b].length);
  const cells = d => CELLS[d.course], END = d => CELLS[d.course].length - 1;

  function shuffle(a, rnd) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const card = (code, id) => code === 'X' ? { id, v: 0, x: 1 } : { id, side: code[0], v: +code[1], icons: code.slice(2) };
  const has = (c, i) => { let n = 0; if (c.icons) for (const x of c.icons) if (x === i) n++; return n; };
  // Scores out of 99, worked out from the starting deck, so they always match how the dog plays. DOGS[breed].stats
  for (const k in DOGS) {
    const c = DOGS[k].deck.split(' ').map((x, i) => card(x, i)), n = i => c.reduce((t, x) => t + has(x, i), 0);
    const average = c.reduce((t, x) => t + x.v, 0) / c.length, score = x => Math.max(1, Math.min(99, Math.round(x)));
    DOGS[k].stats = {
      speed: score(30 + (average - 2) * 40 + n('S') * 8),                                  // running and jumping: average speed, and Speed icons
      nimble: score(25 + n('N') * 17), calm: score(25 + n('C') * 17 - c.filter(x => x.x).length * 8), bond: score(25 + n('B') * 17), // icons, less 8 Calm for each Excited card
    };
  }
  function newDog(N, rnd, kind, course, deck) {
    deck = deck ? deck.map((c, i) => ({ ...c, id: i + 1 })) : DOGS[kind].deck.split(' ').map((c, i) => card(c, i + 1));
    const d = { kind, course, pos: 0, side: null, boost: 0, zoom: 0, free: 0, extra: 0, bond: 0, draw: shuffle(deck, rnd), discard: [], hand: [], refusals: 0, turns: 0, n: 0, last: 0, bought: 0, out: false, nextId: 1 + Math.max(...deck.map(c => c.id)) };
    refill(d, N, rnd); return d;
  }
  const allCards = d => [...d.draw, ...d.discard, ...d.hand];
  function drawOne(d, rnd) {
    if (!d.draw.length) { if (!d.discard.length) return null; d.draw = shuffle(d.discard, rnd); d.discard = []; }
    return d.draw.pop();
  }
  function refill(d, N, rnd) { while (d.hand.length < N.hand + (d.extra || 0)) { const c = drawOne(d, rnd); if (!c) break; d.hand.push(c); } }
  const done = d => d.out || d.pos >= END(d);

  // Where one card takes the dog, or null if it doesn't fit. at = {course, pos, side, boost}
  function step(at, c, N) {
    const C = cells(at), end = C.length - 1;
    if (c.x || at.pos >= end) return null;
    const ob = i => i < end && C[i].t !== 'ground';
    const nimble = has(c, 'N'), boost = has(c, 'S') * N.speedBoost, zoom = (at.zoom || 0) + (c.fx === 'zoom' ? 1 : 0), v = c.v + at.boost + (at.zoom || 0), next = C[at.pos + 1].t;
    let wide = false;
    const run = (pos, n) => {
      while (n > 0 && pos < end && !ob(pos + 1)) {
        pos++; n--;
        if (N.bends === 'on' && C[pos].bend && C[pos].bend !== c.side && !nimble) { n--; wide = true; }
      }
      return pos;
    };
    const out = (pos, side, did, excited) => ({ course: at.course, pos, side, boost, zoom, did, wide, excited: excited || 0 });
    if (c.fx === 'clean' && ob(at.pos + 1)) {
      let pos = at.pos + 1; const t = C[pos].t;
      if (t === 'jump' || t === 'tunnel') pos++;
      if (t === 'up') pos++;
      if (t === 'pole') while (C[pos + 1].t === 'pole' && C[pos + 1].n > 1) pos++;
      return out(run(pos, 3), null, 'clean');
    }
    if (next === 'jump' && c.fx === 'leap') return out(run(at.pos + 2, 4), null, 'jump');
    if (next === 'jump') return v >= N.jump ? out(run(at.pos + 2, has(c, 'S') ? N.flyRun : 0), null, 'jump') : null;
    if (next === 'tunnel') return out(run(at.pos + 2, N.tunnelRun), null, 'tunnel', nimble ? 0 : N.tunnelExcited);
    if (next === 'pole') {
      if (C[at.pos + 1].n > 1 && at.side === c.side && !nimble && c.fx !== 'weave') return null;
      let pos = at.pos + 1, k = c.fx === 'weave' ? 3 : nimble * N.nimblePoles;
      while (k-- > 0 && C[pos + 1].t === 'pole' && C[pos + 1].n > 1) pos++;
      return out(pos, c.side, 'pole');
    }
    if (next === 'up') return out(at.pos + 1, null, 'up');
    if (next === 'down') return v <= N.contact || nimble ? out(at.pos + 1, null, 'down') : null;
    if (next === 'seesaw') return { ...out(at.pos + 1, null, 'seesaw'), wait: !nimble };
    return out(run(at.pos, v), null, 'run');
  }
  const fits = (d, c, N) => !d.wait && step(d, c, N) !== null;
  const stuck = (d, N) => !done(d) && !d.wait && !d.hand.some(c => fits(d, c, N));
  function playCard(d, c, N, rnd) {
    const s = step(d, c, N), at = d.hand.indexOf(c);
    d.pos = s.pos; d.side = s.side; d.boost = s.boost; d.zoom = s.zoom; d.wait = !!s.wait; d.n++; d.bond += has(c, 'B');
    d.hand.splice(at, 1);
    // Calm: Excited cards leave the deck for good
    let trashed = 0;
    for (let k = c.fx === 'toy' ? TOY : has(c, 'C') * N.calmTrash; k > 0; k--) {
      const pile = d.hand.some(x => x.x) ? d.hand : d.discard, i = pile.findIndex(x => x.x);
      if (i < 0) break; pile.splice(i, 1); trashed++;
    }
    d.discard.push(c);
    let excited = s.excited;
    if (d.n > N.minPlay) d.free ? d.free-- : excited++;
    if (c.fx === 'treat') d.free += 3;
    if (c.fx === 'clever') d.extra += 2;
    for (let i = 0; i < excited; i++) d.discard.push({ id: d.nextId++, v: 0, x: 1 });
    const old = new Set(d.hand); refill(d, N, rnd);
    const drew = d.hand.filter(x => !old.has(x)).map(x => x.id);
    if (done(d)) endTurn(d, N, rnd);
    return { did: s.did, wait: d.wait, wide: s.wide, excited, trashed, drew };
  }
  const canStop = (d, N) => d.wait || d.n >= N.minPlay; // getting on a seesaw ends the go
  // drop: the cards chosen for discarding. Bond played this go becomes credit to spend in the market.
  function endTurn(d, N, rnd, drop = []) {
    d.turns++; d.last = d.n; d.n = 0; d.wait = false; d.boost = d.zoom = d.free = d.extra = 0; d.credit = d.bond; d.got = 0; d.bond = 0;
    d.hand = d.hand.filter(c => !drop.includes(c)); d.discard.push(...drop);
    // Back down to a normal hand if a Clever dog card allowed extra cards
    while (d.hand.length > N.hand) { let w = d.hand.findIndex(c => c.x); if (w < 0) w = d.hand.reduce((b, c, i) => c.v < d.hand[b].v ? i : b, 0); d.discard.push(...d.hand.splice(w, 1)); }
    refill(d, N, rnd);
  }
  // A refusal: the dog stays put, the go ends without buying, Excited cards in hand leave the deck, the rest are discarded.
  function refuse(d, N, rnd) {
    const removed = d.hand.filter(c => c.x).length;
    d.discard.push(...d.hand.filter(c => !c.x)); d.hand = []; d.side = null; d.wait = false; d.boost = d.zoom = d.free = d.extra = 0; d.bond = 0; d.credit = 0;
    d.refusals++; d.turns++; d.last = d.n; d.n = 0; refill(d, N, rnd);
    if (N.out && d.refusals >= N.out) d.out = true;
    return { removed };
  }
  // Disqualified dogs come last (furthest along first), then fewest refusals, fewest turns, fewest cards in the last turn
  function compare(a, b) {
    if (a.out || b.out) return a.out - b.out || b.pos - a.pos;
    return a.refusals - b.refusals || a.turns - b.turns || a.last - b.last;
  }

  // ---- market ----
  function newMarket(N, rnd) {
    const deck = []; let id = 10001;
    for (const [cost, code, name, fx] of SHOP) for (const side of 'LR') deck.push({ ...card(side + code, id++), cost, ...(name && { name }), ...(fx && { fx }) });
    const m = { deck: shuffle(deck, rnd), row: [], old: [], sold: false }; stock(m, N, rnd); return m;
  }
  function stock(m, N, rnd) {
    while (m.row.length < N.market) {
      if (!m.deck.length) { if (!m.old.length) break; m.deck = shuffle(m.old, rnd); m.old = []; }
      m.row.push(m.deck.pop());
    }
  }
  const STANDARDS = STANDARD.flatMap((code, i) => [...'LR'].map((side, j) => ({ ...card(side + code, 1 + i * 2 + j), cost: 1 })));
  // Each round the dogs take their goes one at a time, the one furthest behind first, then the one with fewest points
  const order = (dogs, pts, rnd) => dogs.map((d, i) => ({ i, d, r: rnd() })).filter(x => !done(x.d)).sort((a, b) => a.d.pos - b.d.pos || pts[a.i] - pts[b.i] || a.r - b.r).map(x => x.i);
  // After a round in which nobody bought from the main market, its oldest card is replaced. Standard cards don't count.
  function endRound(m, N, rnd) { if (!m.sold && m.row.length) { const gone = m.row.shift(); stock(m, N, rnd); m.old.push(gone); stock(m, N, rnd); } m.sold = false; }
  // After a go, d.credit is the Bond left to spend and d.got counts the cards bought so far. Buy as many as you can afford.
  const affordable = (d, m) => [...STANDARDS, ...m.row].filter(c => c.cost <= d.credit);
  // The main market is refilled at once, so the new card can be bought next.
  function buy(d, m, c, N, rnd) {
    const at = m.row.indexOf(c); if (at >= 0) { m.row.splice(at, 1); m.sold = true; stock(m, N, rnd); }
    d.discard.push({ ...c, id: d.nextId++ }); d.credit -= c.cost; d.got = (d.got || 0) + 1; d.bought++;
  }
  function closeShop(d) { d.credit = 0; d.got = 0; } // Bond you don't spend is lost

  // ---- computer player ----
  const STYLE = { jack: { push: 3.5, bond: 1 }, collie: { push: 3.3, bond: 1 }, whippet: { push: 3, bond: 1 }, poodle: { push: 3.3, bond: 1 }, corgi: { push: 3.1, bond: 1 }, lab: { push: 3, bond: 1 }, springer: { push: 3.5, bond: 1 }, dachs: { push: 3.1, bond: 1 }, golden: { push: 3, bond: 1 }, sheltie: { push: 3.3, bond: 1 }, bernese: { push: 3, bond: 1 }, dalmatian: { push: 3.3, bond: 1 }, papillon: { push: 3.5, bond: 1 }, cavapoo: { push: 3.5, bond: 1 } };
  const styleOf = d => d.style || STYLE[d.kind];
  // What having b Bond to spend seems worth. Even 1 always buys something.
  const spend = (b, m) => m && b ? 1 + b * 1.2 : 0;
  const HELPS = { treat: 4, leap: 0, clever: 2, toy: 0, weave: 0, zoom: 3, clean: 0 };
  function rhythm(cards, side) {
    let l = 0, r = 0, n = 0; for (const c of cards) if (!c.x) has(c, 'N') ? n++ : c.side === 'L' ? l++ : r++;
    const from = (a, b) => a > b ? 2 * b + 1 : 2 * a;
    return 2 * n + (side === 'L' ? from(r, l) : side === 'R' ? from(l, r) : Math.max(from(l, r), from(r, l)));
  }
  const ahead = (d, pos) => { const C = cells(d); let i = pos + 1; while (i < C.length - 1 && C[i].t === 'ground') i++; return i; };
  const SUM = {}; // rough worth of standing on each space
  for (let k = 0; k < CELLS.length; k++) { let s = 0; SUM[k] = CELLS[k].map((c, i) => i ? s += c.t === 'ground' ? 1 : c.t === 'finish' ? 10 : 2.5 : 0); }
  function worth(at, hand, N) {
    const C = cells(at), end = C.length - 1; let v = SUM[at.course][at.pos];
    if (at.pos >= end) return v;
    const i = ahead(at, at.pos), t = C[i].t;
    if (i < end) {
      const gap = i - at.pos - 1, near = gap === 0 ? 1 : gap <= 3 ? 0.7 : 0.3; let ready = 1;
      if (t === 'jump') ready = hand.some(c => c.v >= N.jump) ? 1 : 0;
      if (t === 'down') ready = hand.some(c => !c.x && (c.v <= N.contact || has(c, 'N'))) ? 1 : 0;
      if (t === 'pole') ready = Math.min(N.minPlay, rhythm(hand, at.side)) / N.minPlay;
      v += near * (ready - 1) * 10;
    }
    return v;
  }
  function options(d, N, m) {
    if (d.wait) return [{ stop: true, w: 0 }];
    const st = styleOf(d), need = Math.max(0, N.minPlay - d.n), deep = Math.max(need, 1) + 1, best = new Map();
    const junk = d.hand.filter(c => c.x).length + d.discard.filter(c => c.x).length, credit = b => N.buying === 'on' ? spend(b, m) * st.bond : 0;
    const note = (k, o) => { if (!best.has(k) || best.get(k).w < o.w) best.set(k, o); };
    (function go(first, len, at, rest, ex, calm, bond, free, help) {
      if (len || !need) {
        const w = worth(at, rest, N) - ex * st.push + Math.min(calm, junk + ex) * st.push * 0.8 + credit(bond) + (at.wait ? 0 : help) - (at.pos >= END(d) || at.wait ? 0 : Math.max(0, need - len) * 4);
        first ? note(first.id, { card: first, w }) : note('stop', { stop: true, w });
      }
      if (len >= deep || at.pos >= END(d) || at.wait) return;
      const seen = new Set();
      for (const c of rest) {
        if (c.x) continue; const k = c.side + c.v + c.icons + (c.fx || ''); if (seen.has(k)) continue; seen.add(k);
        const s = step(at, c, N), over = d.n + len + 1 > N.minPlay; if (!s) continue;
        go(first || c, len + 1, s, rest.filter(o => o !== c), ex + (over && !free ? 1 : 0) + s.excited, calm + (c.fx === 'toy' ? TOY : has(c, 'C') * N.calmTrash), bond + has(c, 'B'), free - (over && free ? 1 : 0) + (c.fx === 'treat' ? 3 : 0), help + (HELPS[c.fx] || 0));
      }
    })(null, 0, d, d.hand, 0, 0, d.bond, d.free, 0);
    const o = [...best.values()].sort((a, b) => b.w - a.w);
    return o.length ? o : [{ refuse: true, w: 0 }];
  }
  function pickDrop(d, N) {
    const C = cells(d), i = ahead(d, d.pos), gap = i - d.pos - 1, good = d.hand.filter(c => !c.x), drop = d.hand.filter(c => c.x), junk = d.draw.some(c => c.x);
    if (C[i].t === 'pole' && gap <= 3) {
      const l = good.filter(c => c.side === 'L' && !has(c, 'N')), r = good.filter(c => c.side === 'R' && !has(c, 'N')), most = Math.min(l.length, r.length) + 1;
      drop.push(...l.slice(most), ...r.slice(most));
    } else drop.push(...good.filter(c => c.v + (c.icons || c.fx ? 0.8 : 0) + (c.fx ? 2 : 0) < (junk ? 1.5 : 2.5) && !(C[i].t === 'down')));
    return drop;
  }
  function takeTurn(d, N, rnd, m, each) {
    const t = d.turns;
    while (d.turns === t) {
      const o = options(d, N, m)[0];
      if (o.refuse) { const r = refuse(d, N, rnd); each && each({ refuse: true, ...r }); }
      else if (o.stop) endTurn(d, N, rnd, pickDrop(d, N));
      else { const r = playCard(d, o.card, N, rnd); each && each({ card: o.card, pos: d.pos, ...r }); }
    }
  }
  // Likes its own icons a little more, and higher speeds
  const junkIn = d => allCards(d).filter(x => x.x).length;
  const VALUE = { treat: () => 2.8, leap: () => 2.5, clever: () => 2.2, toy: d => Math.min(TOY, junkIn(d)) * (junkIn(d) > 4 ? 1.9 : 1.1), weave: () => 3, zoom: () => 2.8, clean: () => 5 };
  const liking = (d, c) => { let t = c.v + (c.fx ? VALUE[c.fx](d) : 0); for (const i of c.icons) t += 1.1 + (DOGS[d.kind].icon.includes(i) ? 0.5 : 0) + (i === 'C' && junkIn(d) > 4 ? 0.8 : 0); return t; };
  // How much one more standard card of a trait helps: less for each one already in the deck, and Calm more when there are Excited cards about
  const need = (d, i) => 0.9 + (DOGS[d.kind].icon.includes(i) ? 0.3 : 0) + (i === 'C' ? Math.min(1.5, junkIn(d) * 0.15) : 0) - 0.22 * allCards(d).reduce((t, c) => t + has(c, i), 0);
  // The best set of special cards the dog can afford together, with the rest of its Bond spent on standard ones. Returns the next card to buy.
  function pickBuy(d, m) {
    const like = c => ({ c, w: liking(d, c) - 3.5 }), can = m.row.filter(c => c.cost <= d.credit).map(like).filter(x => x.w > 0);
    const lefts = allCards(d).reduce((t, c) => t + (c.x ? 0 : c.side === 'L' ? 1 : -1), 0), side = lefts > 0 ? 'R' : 'L'; // keep the two sides even
    const plain = STANDARDS.filter(c => c.side === side).map(c => ({ c, w: need(d, c.icons) })).reduce((a, b) => b.w > a.w ? b : a), each = Math.max(0, plain.w); let best = { w: 0, set: [] };
    (function go(i, left, w, set) {
      if (w + Math.min(left, 2) * each > best.w) best = { w: w + Math.min(left, 2) * each, set };
      for (; i < can.length; i++) if (can[i].c.cost <= left) go(i + 1, left - can[i].c.cost, w + can[i].w, [...set, can[i]]);
    })(0, d.credit, 0, []);
    return best.set.length ? best.set.reduce((a, b) => b.w > a.w ? b : a).c : d.credit > 0 && each ? plain.c : null;
  }
  // A computer dog's whole visit to the market
  function shop(d, m, N, rnd) {
    const bought = []; let c;
    while ((c = pickBuy(d, m))) { buy(d, m, c, N, rnd); bought.push(c); }
    closeShop(d); return { bought };
  }
  root.Agility = { NUMBERS, POINTS, DOGS, SHOP, COURSES, SETS, MOST_RACES, cleanPlan, setOf, randomPlan, CELLS, COLS, STYLE, END, card, has, newDog, allCards, step, fits, stuck, playCard, canStop, endTurn, refuse, done, compare, newMarket, stock, order, endRound, STANDARDS, affordable, buy, closeShop, shop, FX, liking, options, takeTurn, pickBuy };
})(typeof globalThis !== 'undefined' ? globalThis : this);
