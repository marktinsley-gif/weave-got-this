// The order of play: whose go it is, who is buying, and when a race ends. No drawing in here.
// One device holds the whole game (S). Every player, that device's own included, sees only view(S, seat), which hides the other hands.
(function (root) {
  const A = root.Agility, R = Math.random, KEEP = 40, MOST = 800, LAID = 2; // raise LAID whenever the courses change
  // seats: [{ me, dog, kind, bot }], one for each dog in the race. online: dogs may run while someone else is buying.
  // plan: the season's courses in order, as places in Agility.COURSES
  function newSeason(seats, N, online, plan) {
    const S = { v: 6, laid: LAID, id: Math.floor(R() * 1e9), online: !!online, plan: A.cleanPlan(plan) || [...A.SETS[0].plan], N: { ...N }, seats, pts: seats.map(() => 0), history: [], dogs: null, seq: 0 };
    startRace(S, 0); return S;
  }
  const lastRace = S => S.race === S.plan.length - 1, seasonOver = S => S.over && lastRace(S);
  function startRace(S, n) {
    S.dogs = S.seats.map((s, i) => A.newDog(S.N, R, s.kind, S.plan[n], S.dogs && A.allCards(S.dogs[i])));
    Object.assign(S, { race: n, market: A.newMarket(S.N, R), over: false, rank: null, queue: [], round: 0, shopq: [], ev: [], log: [], go: null, tape: S.seats.map(() => [[]]) });
    run(S);
  }
  const selling = S => S.N.buying === 'on', auto = (S, i) => S.seats[i].bot || S.seats[i].away;
  const code = c => (c.name ? c.name + ' ' : '') + c.side + c.v + c.icons; // for the log
  function entry(S, i) { if (!S.go || S.go.i !== i) { S.go = { i, cards: [], ex: 0, calm: 0, end: '', got: [], fresh: [] }; S.log.push(S.go); if (S.log.length > 14) S.log.shift(); } return S.go; }
  function event(S, e) { S.ev.push({ n: ++S.seq, ...e }); if (S.ev.length > MOST) S.ev.shift(); } // old moves are dropped in run(), never in the middle of a choice's results: a page would miss a dog's move, such as its run to the finish
  // The whole race, for watching it again: for each dog a list of goes, each a list of the spaces its cards took it to, or -1 for a refusal
  function tape(S, i, x) { if (S.tape) S.tape[i][S.tape[i].length - 1].push(x); }
  function played(S, i, c, from, r) {
    const g = entry(S, i), d = S.dogs[i]; g.cards.push(code(c)); g.ex += r.excited; g.calm += r.trashed; g.fresh = r.drew;
    event(S, { i, from, to: d.pos, x: r.excited, c: r.trashed, w: !!r.wide }); tape(S, i, d.pos);
  }
  function refused(S, i, r) { const g = entry(S, i); g.end = S.dogs[i].out ? 'out' : 'refused'; g.gone = r.removed; event(S, { i, no: true }); tape(S, i, -1); }
  // A go is over: the next dog can run, and this one joins the line to buy
  function finishGo(S, i) {
    const d = S.dogs[i]; entry(S, i); S.queue.shift(); S.go = null; if (S.tape) S.tape[i].push([]);
    if (selling(S) && d.credit > 0 && !(lastRace(S) && A.done(d))) S.shopq.push(i); else A.closeShop(d); // nothing to buy for after your last race
  }
  const lastEntry = (S, i) => S.log.findLast(g => g.i === i);
  function bought(S, i, c) { const g = lastEntry(S, i); if (g) g.got.push(code(c)); }
  function leaveShop(S, i) { A.closeShop(S.dogs[i]); S.shopq.shift(); }
  // Plays every computer dog's part until a person has to choose something
  function run(S) {
    S.ev = S.ev.slice(-KEEP);
    while (!S.over) {
      if (S.shopq.length) {
        const i = S.shopq[0];
        if (i === 'end') { A.endRound(S.market, S.N, R); S.shopq.shift(); continue; }
        if (auto(S, i)) { for (const c of A.shop(S.dogs[i], S.market, S.N, R).bought) bought(S, i, c); S.shopq.shift(); continue; }
        if (!A.affordable(S.dogs[i], S.market).length) { leaveShop(S, i); continue; }
        if (!S.online) return;
      }
      if (!S.queue.length) {
        if (S.dogs.every(A.done)) { if (!S.shopq.length) finish(S); return; }
        if (S.round++) S.shopq.push('end'); // the market changes once everyone from the old round has bought
        S.queue = A.order(S.dogs, S.pts, R); continue;
      }
      const i = S.queue[0], d = S.dogs[i];
      if (S.shopq.includes(i) || !auto(S, i)) return;
      let from = d.pos;
      A.takeTurn(d, S.N, R, selling(S) ? S.market : null, r => { if (r.refuse) refused(S, i, r); else { played(S, i, r.card, from, r); from = r.pos; } });
      finishGo(S, i);
    }
  }
  // A saved season. If the courses have changed since, the spaces in it no longer match: start that race again with the same decks, and drop the replay of a finished one.
  function resume(S) {
    S.plan = A.cleanPlan(S.plan) || [...A.SETS[0].plan]; // seasons saved before there was a choice of courses
    if (S.laid !== LAID) { S.laid = LAID; if (S.over) S.tape = null; else return startRace(S, S.race); }
    for (const d of S.dogs) if (!d.n) d.wait = false; // seasons saved when a refusal on a seesaw left it untipped: a dog only waits in the go it got on
    run(S);
  }
  function finish(S) {
    S.rank = S.dogs.map(d => 1 + S.dogs.filter(o => A.compare(o, d) < 0).length);
    S.rank.forEach((p, i) => S.pts[i] += S.dogs[i].out ? 0 : A.POINTS[p - 1]);
    S.history.push(S.rank); S.over = true;
  }
  const running = (S, i) => !S.over && S.queue[0] === i && !S.shopq.includes(i);
  // The count of games played (count.js). S.counted: 1 once its start has been counted, 2 once its end has, so that going back to a saved season counts nothing twice.
  function countStart(S) { const people = S.seats.filter(s => !s.bot).length, n = S.plan.length; S.counted = 1; root.Count.start(people, S.seats.length - people, n + (n === 1 ? '-race' : '-races')); }
  function countEnd(S) { if (S && S.counted === 1 && seasonOver(S)) { S.counted = 2; root.Count.end(); } }
  // What a player asks to do. Every request is checked here, so a wrong one changes nothing. Returns true if it was done.
  function act(S, i, a) {
    if (!S || !a || typeof a !== 'object' || !S.dogs[i] || S.over) return false;
    const d = S.dogs[i], N = S.N;
    if (a.t === 'buy' || a.t === 'leave') {
      if (S.shopq[0] !== i) return false;
      if (a.t === 'leave') leaveShop(S, i);
      else { const c = A.affordable(d, S.market).find(c => c.id === a.id); if (!c) return false; A.buy(d, S.market, c, N, R); bought(S, i, c); }
    } else {
      if (!running(S, i)) return false;
      if (a.t === 'play') {
        const c = d.hand.find(c => c.id === a.id); if (!c || !A.fits(d, c, N)) return false;
        const from = d.pos; played(S, i, c, from, A.playCard(d, c, N, R)); if (A.done(d)) finishGo(S, i);
      } else if (a.t === 'refuse') { refused(S, i, A.refuse(d, N, R)); finishGo(S, i); }
      else if (a.t === 'stop') {
        const drop = Array.isArray(a.drop) ? d.hand.filter(c => a.drop.includes(c.id)) : [];
        if (!A.canStop(d, N) || d.hand.length - drop.length > N.hand) return false;
        A.endTurn(d, N, R, drop); finishGo(S, i);
      } else return false;
    }
    run(S); return true;
  }
  function next(S) { if (!S.over || lastRace(S)) return false; startRace(S, S.race + 1); return true; }
  // The computer runs a dog while its player is away
  function setAway(S, i, away) { if (!S.seats[i] || S.seats[i].bot || !!S.seats[i].away === away) return false; S.seats[i].away = away; if (away) run(S); return true; }

  // ---- what one player may see ----
  const byId = (a, b) => a.id - b.id;
  function view(S, me) {
    const blank = d => A.allCards(d).filter(c => c.x).map(() => ({ x: 1 })); // others: only how many Excited cards they have
    const dogs = S.dogs.map((d, i) => i === me ? { ...d, draw: [...d.draw].sort(byId) } : { ...d, hand: [], draw: [], discard: blank(d) }); // not even your own draw pile's order
    const log = S.log.map(g => ({ ...g, fresh: g.i === me ? g.fresh : [] })), go = S.go && S.log.includes(S.go) ? log[S.log.indexOf(S.go)] : null;
    return JSON.parse(JSON.stringify({ ...S, me, dogs, log, go, tape: S.over && S.tape ? S.tape.map(d => d.filter(g => g.length)) : null, seats: S.seats.map(({ me, dog, kind, bot, away }) => ({ me, dog, kind, bot: !!bot, away: !!away })),
      market: { row: S.market.row }, names: { me: S.seats[me].me, dog: S.seats[me].dog }, kinds: S.seats.map(s => s.kind), places: S.history.map(r => r[me]) }));
  }
  // A view that came from another device, rebuilt from checked values, because parts of it are written into the page. Null if it makes no sense.
  function cleanView(v) {
    try {
      const int = (x, a = 0, b = 1e9) => { if (!Number.isInteger(x) || x < a || x > b) throw 0; return x; }, opt = (x, a, b) => x == null ? 0 : int(x, a, b);
      const list = (a, f, max = 200) => { if (!Array.isArray(a) || a.length > max) throw 0; return a.map(f); }, known = (k, o) => { if (!Object.hasOwn(o, k)) throw 0; return k; };
      const named = new Map(A.SHOP.filter(c => c[2]).map(c => [c[2], c[3]]));
      const card = c => { if (c.x) return { id: opt(c.id), v: 0, x: 1 }; if (!/^[LR]$/.test(c.side) || !/^[SNCB]{0,5}$/.test(c.icons)) throw 0; const o = { id: int(c.id), side: c.side, v: int(c.v, 0, 9), icons: c.icons }; if (c.cost) o.cost = int(c.cost, 1, 9); if (c.name) { if (!named.has(c.name)) throw 0; o.name = c.name; if (named.get(c.name)) o.fx = named.get(c.name); } return o; };
      const said = t => { const s = String(t).slice(0, 40), m = /^(?:(.+) )?[LR]\d[SNCB]{0,5}$/.exec(s); if (!m || (m[1] && !named.has(m[1]))) throw 0; return s; };
      const n = list(v.seats, s => s, 6).length, seat = x => int(x, 0, n - 1), plan = A.cleanPlan(v.plan); if (!plan) throw 0;
      const race = int(v.race, 0, plan.length - 1), course = plan[race], end = A.CELLS[course].length - 1, N = {};
      for (const k in A.NUMBERS) N[k] = typeof A.NUMBERS[k] === 'number' ? int(v.N[k], 0, 20) : v.N[k] === 'off' ? 'off' : 'on';
      if (n < 2) throw 0; const me = seat(v.me);
      const dog = d => ({ kind: known(d.kind, A.DOGS), course, pos: int(d.pos, 0, end), side: d.side === 'L' || d.side === 'R' ? d.side : null, wait: !!d.wait, out: !!d.out, ...Object.fromEntries(['boost', 'zoom', 'free', 'extra', 'bond', 'credit', 'got', 'refusals', 'turns', 'n', 'last', 'bought'].map(k => [k, opt(d[k], 0, 9999)])), hand: list(d.hand, card), draw: list(d.draw, card), discard: list(d.discard, card) });
      const entry = g => ({ i: seat(g.i), cards: list(g.cards, said), ex: int(g.ex), calm: int(g.calm), end: ['out', 'refused'].includes(g.end) ? g.end : '', gone: opt(g.gone), got: list(g.got, said), fresh: list(g.fresh, x => int(x)) });
      const seats = v.seats.map(s => ({ me: cleanName(s.me, 14) || 'Friend', dog: cleanName(s.dog, 12) || 'Dog', kind: known(s.kind, A.DOGS), bot: !!s.bot, away: !!s.away }));
      const ranks = r => list(r, x => int(x, 1, n), 6), o = { v: 6, id: int(v.id), online: true, plan, N, seats, me, race, over: !!v.over, round: int(v.round), seq: int(v.seq), pts: list(v.pts, x => int(x, 0, 99), 6), rank: v.rank ? ranks(v.rank) : null, history: list(v.history, ranks, plan.length),
        dogs: list(v.dogs, dog, 6), market: { row: list(v.market.row, card, 12) }, queue: list(v.queue, seat, 6), shopq: list(v.shopq, x => x === 'end' ? x : seat(x), 12), log: list(v.log, entry, 20), go: v.go ? entry(v.go) : null,
        ev: list(v.ev, e => e.no ? { n: int(e.n), i: seat(e.i), no: true } : { n: int(e.n), i: seat(e.i), from: int(e.from, 0, end), to: int(e.to, 0, end), x: int(e.x), c: int(e.c), w: !!e.w }, MOST),
        tape: v.over && v.tape ? list(v.tape, d => list(d, g => list(g, x => int(x, -1, end))), 6) : null };
      if (o.dogs.length !== n || (o.tape && o.tape.length !== n) || o.pts.length !== n || (o.over && !(o.rank && o.rank.length === n)) || o.history.some(r => r.length !== n)) throw 0;
      return { ...o, names: { me: seats[me].me, dog: seats[me].dog }, kinds: seats.map(s => s.kind), places: o.history.map(r => r[me]) };
    } catch (e) { return null; }
  }
  function cleanName(t, max) { return typeof t === 'string' ? t.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, '').trim().slice(0, max) : ''; }
  // The computer dogs that fill the empty places, each a breed nobody has, with a name nobody has
  const NAMES = ['Bess', 'Fly', 'Moss', 'Tig', 'Zip', 'Jess', 'Nell', 'Kip', 'Gyp', 'Roy', 'Meg'];
  function fill(people, total = 6) {
    const used = people.map(p => p.kind), rest = Object.keys(A.DOGS).filter(k => !used.includes(k)), taken = people.map(p => p.dog.toLowerCase());
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    const names = NAMES.filter(n => !taken.includes(n.toLowerCase()));
    return [...people.map(({ me, dog, kind }) => ({ me, dog, kind, bot: false })), ...rest.slice(0, total - people.length).map((kind, i) => ({ me: '', dog: names[i], kind, bot: true }))];
  }
  root.Flow = { newSeason, lastRace, seasonOver, resume, act, next, setAway, view, cleanView, cleanName, fill, running, countStart, countEnd };
})(typeof globalThis !== 'undefined' ? globalThis : this);
