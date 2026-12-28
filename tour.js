// The tour for first-time players: short tips that appear during a real race, each the first time it matters.
// A tip stays until its moment has passed or the player taps "Got it". Nothing waits for it and nobody else at a table
// sees it. This device remembers which tips it has shown. The words are here; the rules in full are in rules.js.
(function (root) {
  const A = root.Agility, KEY = 'dog-agility-four-dogs-tour', SIDE = { L: 'left', R: 'right' };
  const word = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'][n] || n;
  const tag = k => `<span class="ic ${k}">${Art.icon(k)} ${Art.ICONS[k][0]}</span>`;
  const KIND = { jump: 'jump', tunnel: 'tunnel', pole: 'weaves', up: 'aframe', down: 'aframe', seesaw: 'seesaw' };
  const CALLED = { jump: 'the jump', tunnel: 'the tunnel', weaves: 'the weaves', aframe: 'the A-frame', seesaw: 'the seesaw' };

  // What is in front of the dog: the next obstacle, how many open spaces come first, and any bend among them
  function look(d) {
    const C = A.CELLS[d.course]; let i = d.pos + 1, bend = ''; while (C[i] && C[i].t === 'ground') { bend = bend || C[i].bend || ''; i++; }
    const t = C[i] ? C[i].t : ''; return { t, ob: KIND[t] || '', gap: i - d.pos - 1, bend };
  }
  const soon = (id, x) => x.play && x.ob === id && x.gap <= 3, title = (x, name) => x.gap ? `${name} coming up` : name;
  // In order of importance: [name, does it matter now?, heading, words, once]. A tip marked once goes after the next card.
  const TIPS = [
    ['shop', x => x.shop, x => `You have ${x.d.credit} Bond to spend`, () => 'The cards that are always for sale cost 1 each. Special cards cost more and do more. What you buy goes into your discard pile, so you’ll draw it after your next shuffle. Bond you don’t spend is lost.'],
    ['drop', x => x.drop, () => 'Tidy your hand', x => `Tap any cards you don’t want, and you’ll draw new ones. ${x.d.hand.some(c => c.x) ? 'Your Excited cards are already marked. ' : ''}${x.ob ? `Keep what you need for ${CALLED[x.ob]}.` : ''}`],
    ['refuse', x => x.play && x.stuck, () => 'Nothing fits, so your dog refuses', x => `Your go ends and you get ${word(x.N.hand)} new cards. Any Excited cards in your hand leave your deck for good. The dog with the fewest refusals wins${x.N.out ? `, and ${word(x.N.out)} in one race disqualifies you` : ''}.`],
    ['start', x => x.play && !x.d.n, () => 'It’s your go', x => `Tap a card and ${x.dog} runs that many spaces. You draw a new card each time. Play at least ${word(x.N.minPlay)}.`],
    ['push', x => x.play && x.can && !x.d.wait, () => 'Stop, or push on?', () => 'You can end your go now. Extra cards get you further, but each one puts an Excited card in your discard pile. Those can’t be played, so they clog up later hands.'],
    ['excited', x => x.play && x.d.hand.some(c => c.x), () => 'You’ve drawn an Excited card', () => `You can’t play it. ${tag('C')} removes one for good. You can also discard it when your go ends, but it stays in your deck.`, 1],
    ['now', x => 0], // an obstacle on the very next space comes before the tips below: see pick()
    ['icons', x => x.play, () => 'Icons do something extra', x => `${tag('S')} adds ${x.N.speedBoost} to your next card. ${tag('N')} helps on most obstacles. ${tag('C')} removes ${x.N.calmTrash > 1 ? 'Excited cards' : 'an Excited card'}. ${tag('B')} buys new cards.`, 1],
    ['jump', x => soon('jump', x), x => title(x, 'A jump'), x => `It takes one card of ${x.N.jump} or more${x.gap ? ', so try to keep one. Your dog always stops in front of it first' : ''}.`],
    ['tunnel', x => soon('tunnel', x), x => title(x, 'A tunnel'), x => `Any card goes through, even a 1, and your dog runs on ${x.N.tunnelRun} more spaces. It also puts an Excited card in your discard pile.`],
    ['weaves', x => soon('weaves', x), x => title(x, 'Weave poles'), x => `Each card passes one pole, and the cards must go left, right, left, right. Speed doesn’t matter, so ${x.gap ? 'save your slow cards from both sides' : 'use your slow cards'}.`],
    ['aframe', x => soon('aframe', x), x => x.t === 'down' ? 'On top of the A-frame' : title(x, 'An A-frame'), x => `${x.t === 'down' ? 'Coming down' : 'Any card goes up, but coming down'} needs a ${x.N.contact} or lower${x.t === 'down' ? '' : ', so keep a slow card'}.`],
    ['seesaw', x => soon('seesaw', x), x => title(x, 'A seesaw'), x => `Any card gets on, but then your go ends while it tips. It costs you least if you get on with your ${['', 'first', 'second', 'third', 'fourth'][x.N.minPlay] || 'last'} card.`],
    ['bend', x => x.play && x.bend && x.N.bends === 'on', x => `A ${SIDE[x.bend]}-hand bend`, x => `On the space marked ${x.bend}, a ${SIDE[x.bend === 'L' ? 'R' : 'L']} card loses 1 space. Use a ${SIDE[x.bend]} card if you can.`, 1],
  ];
  const byName = Object.fromEntries(TIPS.map(t => [t[0], t]));

  // ---- what this device has seen ----
  let mem = { off: false, seen: [] }, shown = '', moment = '', quietAt = '';
  try {
    const m = JSON.parse(localStorage.getItem(KEY));
    if (m && Array.isArray(m.seen)) mem = { off: !!m.off, seen: m.seen };
    else if (localStorage.getItem('dog-agility-four-dogs-seen')) mem.off = true; // finished a race before the tour was added
  } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) {} };
  const mark = id => { if (id && !mem.seen.includes(id)) { mem.seen.push(id); save(); } };
  save();

  // x: { S, seat, dog, play (it is your go), shop, drop }. Returns the tip to show now, or null.
  function pick(x) {
    if (mem.off || !(x.play || x.shop || x.drop)) return null;
    const d = x.S.dogs[x.seat], N = x.S.N;
    x = { ...x, ...look(d), d, N, can: A.canStop(d, N), stuck: A.stuck(d, N) && !A.canStop(d, N) };
    const now = [x.S.id, x.S.race, d.turns, d.n, x.shop, x.drop].join(), was = byName[shown];
    if (was && now !== moment && (was[4] || !was[1](x))) { mark(shown); shown = ''; } // its moment has passed
    moment = now; if (quietAt === now) return null;
    const open = id => !mem.seen.includes(id), first = TIPS.find(([id, on]) => id === 'now' ? x.ob && !x.gap && open(x.ob) && x.play : open(id) && on(x));
    if (!first) return null;
    const [id, , head, text] = first[0] === 'now' ? byName[x.ob] : first, fresh = id !== shown; shown = id;
    return { id, fresh, html: `<div><b>${head(x)}</b><p>${text(x)}</p></div><span><button data-tip="skip">Skip the tour</button><button data-tip="ok" class="go">Got it</button></span>` };
  }
  root.Tour = {
    pick,
    gotIt() { mark(shown); shown = ''; quietAt = moment; },              // no more tips until the next card
    skip() { mem.off = true; shown = ''; save(); },
    restart() { mem = { off: false, seen: [] }; shown = quietAt = ''; save(); },
  };
})(globalThis);
