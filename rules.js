// The written rules, "How to play": on their own page from the start screen, and over a race from the title bar.
// Numbers come from the settings (N) and from engine.js, and the course pictures are worked out by the engine itself
// (Agility.step), so both follow a change to a number. The sentences don't: change them here whenever a rule changes.
(function (root) {
  const A = root.Agility, { icon, ICONS } = Art, P = Looks.LOOKS.sketch;
  const NAME = { L: 'left', R: 'right' }, times = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], word = n => WORDS[n] || n;
  const and = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : l[0];
  const tag = k => `<span class="ic ${k}">${icon(k)} ${ICONS[k][0]}</span>`;
  // A card written small: a coloured edge on its own side, its speed and its icons
  const chip = code => code === 'X' ? '<span class="ru-chip x">Excited</span>' : `<span class="ru-chip ${code[0]}"><b>${code[0]}${code[1]}</b>${[...code.slice(2)].map(k => `<i class="${k}">${icon(k)}</i>`).join('')}</span>`;
  const fig = (body, caption = '') => `<figure class="ru-fig">${body}${caption && `<figcaption>${caption}</figcaption>`}</figure>`;
  const card = (code, kind, more = {}) => `<span class="ru-card" aria-hidden="true">${Cards.card({ ...A.card(code, 0), ...more }, { kind, tag: 'span' })}</span>`;

  // Plays cards from a space on a real course and draws each move as an arrow with its card above.
  function strip(N, race, from, to, codes, label, kind) {
    const C = A.CELLS[race], W = 104, X = i => 60 + (i - from) * W, Y = 132, moves = []; let at = { course: race, pos: from, side: null, boost: 0 }, s = '', top = '';
    for (const code of codes) { const next = A.step(at, A.card(code, 0), N); if (!next) break; moves.push([at.pos, next.pos, code]); at = next; }
    s += `<path d="M${X(from) - 40} ${Y}H${X(to) + 40}" stroke="#e4efd4" stroke-width="88" stroke-linecap="round"/><path d="M${X(from) - 40} ${Y}H${X(to) + 40}" stroke="#fff" stroke-width="26" stroke-linecap="round"/>`;
    const plate = (x, t) => `<g transform="translate(${x} ${Y + 62})"><rect x="-34" y="-21" width="68" height="42" rx="21" fill="#fff" stroke="${P.line}" stroke-width="2.5"/><text y="12" font-size="34">${t}</text></g>`;
    for (let i = from; i <= to; i++) {
      const c = C[i], put = t => s += `<g transform="translate(${X(i)} ${Y})">${t}</g>`;
      if (c.t === 'ground') put(c.bend && N.bends === 'on' ? `<circle r="29" fill="${P[c.bend]}" stroke="#fff" stroke-width="5"/><text y="12" font-size="36" fill="#fff">${c.bend}</text>` : '<circle r="13" fill="#fff" stroke="#7d8f68" stroke-width="4"/>');
      else if (c.t === 'start') put(`<path d="M0-44V44" stroke="#fff" stroke-width="16"/><path d="M0-44V44" stroke="${P.b}" stroke-width="16" stroke-dasharray="11 11"/>`);
      else if (c.t === 'up') put(Looks.obstacle('aframe', P, W));
      else if (c.t !== 'down') put(`<g transform="scale(.9)">${Looks.obstacle(c.t, P)}</g>`);
      if (c.t === 'jump') top += plate(X(i), N.jump + '+'); if (c.t === 'down') top += plate(X(i), '≤' + N.contact);
    }
    moves.forEach(([a, b, code], k) => {
      const x0 = X(a) + (k ? 9 : 34), x1 = X(b) - 9, mid = (x0 + x1) / 2, w = 74 + (code.length - 2) * 32, col = P[code[0]], y = Y - 34;
      top += `<path d="M${x0} ${y}Q${mid} ${y - 62} ${x1} ${y - 3}" fill="none" stroke="#fff" stroke-width="12"/><path d="M${x0} ${y}Q${mid} ${y - 62} ${x1} ${y - 3}M${x1 - 17} ${y - 10}L${x1} ${y - 2}L${x1 - 1} ${y - 21}" fill="none" stroke="${P.line}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>
        <g transform="translate(${mid} 34)"><rect x="${-w / 2}" y="-26" width="${w}" height="52" rx="9" fill="#fff" stroke="${col}" stroke-width="4"/><text x="${-(code.length - 2) * 16}" y="13" font-size="36" fill="${col}">${code.slice(0, 2)}</text>${[...code.slice(2)].map((k, j) => `<svg x="${w / 2 - 40 - j * 32}" y="-15" width="30" height="30" viewBox="0 0 24 24" class="ru-ic ${k}">${ICONS[k][1]}</svg>`).join('')}</g>`;
    });
    const id = 'ru' + race + '-' + from + codes.join(''), w = (to - from) * W + 120;
    return `<svg class="ru-strip" viewBox="0 0 ${w} ${C.slice(from, to + 1).some(c => c.t === 'jump' || c.t === 'down') ? 222 : 184}" style="max-width:${Math.round(w * .62)}px" role="img" aria-label="${label}">${s}${top}<g transform="translate(${X(from)} ${Y})"><circle r="40" fill="#e0281f"/><circle r="34" fill="#fff3c4"/><clipPath id="${id}"><circle r="34"/></clipPath><image href="heads/${kind}.webp" x="-39" y="-36" width="78" height="78" clip-path="url(#${id})"/></g></svg>`;
  }
  // What an effect does in cases its short wording (Agility.FX) leaves out
  const MORE = {
    treat: 'It doesn’t cover itself.', clever: 'Then discard back down to your normal hand.', weave: 'The next card must be the other side from this one.',
    zoom: 'That includes a card you use to come down an A-frame.', clean: 'It passes all the weave poles that are left, gets no Excited card from a tunnel and doesn’t wait on a seesaw.' };
  const step = (n, title, body) => `<section class="ru-step"><span>${n}</span><div><h4>${title}</h4>${body}</div></section>`;

  // ---- the sections: [heading, body] ----
  // x: { kind: your breed, about: { breed: sentence }, board: course => drawing }
  function sections(N, x) {
    const { kind } = x, shop = N.buying === 'on', bends = N.bends === 'on', run = (race, a, b, codes, label) => strip(N, race, a, b, codes, label, kind);
    const min = N.minPlay, out = N.out, points = A.POINTS, costs = A.SHOP.map(c => c[0]), prices = `${Math.min(...costs)} to ${Math.max(...costs)}`;
    const EX = '<b>Excited card</b>', deckSize = A.DOGS.collie.deck.split(' ').length, small = Object.values(A.DOGS).map(d => [d.short, d.deck.split(' ').length]).filter(x => x[1] !== deckSize).map(([name, n]) => ` (${n} for the ${name})`).join(''), find = (race, t) => A.CELLS[race].findIndex(c => c.t === t);
    const see = find(1, 'seesaw'), poles = find(0, 'pole'), frame = find(0, 'up'), tunnel = find(0, 'tunnel'), jump = find(0, 'jump');
    const obstacle = (name, need, nimble, body) => `<section class="ru-ob"><h4>${name}</h4><p>${need}</p>${body}<p class="ru-nim">${tag('N')} ${nimble}</p></section>`;
    return [
      ['The game in brief', `<p>You and your dog race five others over a season of <b>agility courses</b>, usually four, each longer than the last. Everyone runs at the same time. You play cards to run and to clear obstacles, and ${shop ? 'you buy better cards as you go' : 'your deck stays with you all season'}.</p>
        <p>Each race gives points for finishing places. <b>The most points after the last race wins.</b> In every race:</p>
        <ul><li><b>A clean run beats a fast one.</b> The dog with the fewest refusals wins. Speed only separates dogs with the same number.</li>
        <li><b>Going faster has a price.</b> You can play as many cards as you like on your go, but extra ones make your dog excited, and that clogs up your deck.</li>
        ${shop ? '<li><b>Your deck lasts all season.</b> The cards you buy, and the excitement you pick up, come with you to the next race.</li>' : ''}</ul>
        <p class="ru-tour"><button data-tour>Take the tour</button><span>New to the game? The tour shows you short tips while you play.</span></p>`],

      ['The cards', `<div class="ru-cards"><div>${card('L3S', kind)}<p><b>A starting card.</b> It shows your own dog.</p></div>${shop ? `<div>${card('R2', kind, { cost: 2, name: 'Big leap', fx: 'leap' })}<p><b>A special card</b>, with an effect of its own.</p></div>` : ''}<div>${card('L0', kind, { x: 1 })}<p><b>An Excited card.</b> You can’t play it.</p></div></div>
        <ul><li><b>Speed:</b> the big number. It is how far your dog runs, and what gets it over jumps.</li>
        <li><b>Side:</b> every card is a left or a right. The number and the coloured edge are on the card’s own side. In these rules, ${chip('L3')} is a left card of speed 3.</li>
        <li><b>Icons:</b> ${tag('S')} ${tag('N')} ${tag('C')} ${tag('B')} Some cards have none and some have several. Each icon does something extra when you play the card.</li></ul>`],

      ['Your go', `${step(1, `Play at least ${word(min)} cards`, `<p>Play them one at a time. Do what each card says, put it in your discard pile, then draw a card, so you can choose your next card from a full hand of ${N.hand}. If your draw pile runs out, shuffle your discard pile to make a new one.</p>`)}
        ${step(2, 'Stop, or push on', `<p>After ${word(min)} cards you can stop whenever you like. If you keep going, <b>every extra card puts an ${EX} into your discard pile</b>.</p>`)}
        ${step(3, 'Tidy your hand', `<p>Discard any cards you don’t want, including Excited cards. Keep the rest for your next go, and draw back up to ${N.hand}.</p>`)}
        ${shop ? step(4, 'Spend your Bond', '<p>Count the Bond icons on the cards you played this go, and buy cards with them. Bond you don’t spend is lost.</p>') : ''}
        <p>Your go can also end early: when you get on a seesaw, when you refuse, or when you cross the finish line.</p>`],

      ['An example go', `<p>Your dog is on the start line of the first course. You play four cards:</p>${fig(run(0, 0, jump + 3, ['R3S', 'L2', 'L4', 'R2B'], 'Four cards take the dog from the start, up to the jump, over it, and two spaces on.'))}
        <ol class="ru-eg"><li>${chip('R3S')}<p>Run 3 spaces. The Speed icon gives your next card +${N.speedBoost}.</p></li>
        <li>${chip('L2')}<p>With the +${N.speedBoost} it is worth ${2 + N.speedBoost}, but your dog runs only 2 spaces, because it has to stop in front of the jump.</p></li>
        <li>${chip('L4')}<p>The jump needs ${N.jump} or more, so your dog clears it and lands on the space after it. That is your third card, so you could stop here.</p></li>
        <li>${chip('R2B')}<p>You push on and run 2 more spaces. This is an extra card, so an Excited card goes into your discard pile.</p></li></ol>
        <p>Now you stop, choose what to discard and draw back up to ${N.hand}. ${shop ? 'You played one Bond icon, so you have 1 Bond to spend.' : ''}</p>`],

      ['How a race runs', `<ul><li><b>Setup:</b> in your first race, shuffle the ${deckSize} starting cards of your breed${small} and draw ${N.hand}. In later races, do the same with your whole deck${shop ? ', including everything you have bought' : ''} and any Excited cards still in it.</li>
        <li><b>Rounds:</b> each round, every dog still running takes one go. The dog furthest behind goes first and the leader goes last. Dogs on the same space go in order of points, fewest first, and dogs level on points too go in random order.</li>
        <li><b>Sharing a space:</b> any number of dogs can be on the same space. They never block each other.</li>
        <li><b>Finishing:</b> your race is over as soon as you reach the finish line. You don’t need the exact number, or to have played ${word(min)} cards. The others race on until every dog has finished or been disqualified.</li></ul>`],

      ['Running on open ground', `<p>A card moves your dog as many spaces as its speed. Your dog always <b>stops in front of an obstacle</b>, and any spaces left over are lost. You need another card to take the obstacle.</p>
        ${bends ? `<h4>Bends</h4><p>Spaces marked L or R are bends. If you run onto one with a card of the <b>other side</b>, your dog runs wide and loses 1 space. This counts when it runs on after a jump or tunnel too. A card with ${tag('N')} ignores bends.</p>
        ${fig(`${run(0, 7, 11, ['R3'], 'A right card of speed 3 runs 3 spaces through a right-hand bend.')}${run(0, 7, 11, ['L3'], 'A left card of speed 3 runs wide on the same bend and moves only 2 spaces.')}`, 'On this right-hand bend, a right 3 runs the full 3 spaces. A left 3 runs wide and moves only 2.')}` : ''}`],

      ['Obstacles', `<p>You take an obstacle from the space in front of it. All five have their own rule, and ${tag('N')} helps with every one except jumps.</p>
        ${obstacle('Jump', `Play one card worth <b>${N.jump} or more</b>. Your dog lands on the space after the jump and stops there. If that card has ${tag('S')}, your dog runs on ${N.flyRun} more spaces.`, 'No help here.', fig(run(0, jump - 1, jump + 5, ['R3S'], 'A right 3 with Speed clears the jump, then runs on.'), 'A right 3 with Speed clears the jump and runs on.'))}
        ${obstacle('Tunnel', `Play <b>any card</b>. Your dog shoots out of the far end and runs on ${N.tunnelRun} more spaces, whatever the card’s speed. It loves tunnels, so ${times(N.tunnelExcited, 'Excited card')} goes into your discard pile.`, 'No Excited card from the tunnel.', fig(run(0, tunnel - 1, tunnel + 4, ['L1'], 'A left 1 takes the dog through the tunnel and two spaces beyond the exit.'), 'Even a 1 takes your dog all the way through and out.'))}
        ${obstacle('Weaves', `Each card passes <b>one pole</b>, whatever its speed. Start with either side, then <b>alternate left and right</b>. If you stop part way, you carry on next go, and the next card must still be the other side. Weaves usually have 6 or 12 poles.`, `The card can be either side${N.nimblePoles ? ` and passes ${times(N.nimblePoles, 'extra pole')}` : ''}. The card after it must be the other side from the Nimble card, unless it is Nimble too.`, fig(run(0, poles - 1, poles + 6, ['L2', 'R3', 'R2N', 'L4', 'R1'], 'Five cards pass six weave poles. The third is Nimble.'), N.nimblePoles === 1 ? 'Six poles with five cards. The Nimble card repeats a side and passes two poles.' : 'The Nimble card can repeat a side.'))}
        ${obstacle('A-frame', `This takes two cards. <b>Any card</b> takes your dog up. Then a card worth <b>${N.contact} or less</b> brings it down slowly. A +${N.speedBoost} from a Speed icon counts here too, so it can make a slow card too fast.`, 'Any speed comes down safely.', fig(run(0, frame - 1, frame + 3, ['R4', 'L2'], 'A right 4 goes up the A-frame and a left 2 comes down.'), 'Up with any card, then down with a slow one.'))}
        ${obstacle('Seesaw', `Play <b>any card</b> to get on. Your go then ends while it tips, even if you have played fewer than ${word(min)} cards. You still tidy your hand${shop ? ' and spend your Bond' : ''}. Your next go starts from the seesaw as normal.`, 'No waiting: your go carries on.', fig(run(1, see - 1, see + 3, ['R2'], 'A right 2 takes the dog onto the seesaw, where it waits.'), 'Your dog gets on and waits for it to tip.'))}`],

      ['The four icons', `<ul class="ru-icons"><li>${tag('S')}<p>Your <b>next card</b> this go is worth ${N.speedBoost} more. If the Speed card itself clears a jump, your dog also runs on ${N.flyRun} spaces.</p></li>
        <li>${tag('N')}<p>Makes obstacles easier, except jumps${bends ? ', and ignores bends' : ''}. Each obstacle above says how.</p></li>
        <li>${tag('C')}<p>Removes <b>${times(N.calmTrash, 'Excited card')}</b> from your deck for good. Take ${N.calmTrash === 1 ? 'it' : 'them'} from your hand first, then from your discard pile. It can’t reach your draw pile.</p></li>
        <li>${tag('B')}<p>${shop ? 'Money for the end of your go. <b>Each icon is 1 Bond</b> to spend on cards.' : 'Does nothing while buying cards is switched off.'}</p></li></ul>
        <p>If a card has several icons, use them all. Two of the same count twice, except that two Speed icons don’t make your dog run on further after a jump.</p>`],

      ['Excited cards', `<p>An Excited card can’t be played. It just takes up room in your hand, so you have less to choose from.</p>
        <div class="ru-two"><div><h4>How you get them</h4><ul><li>Each card you play after the ${['first', 'second', 'third', 'fourth', 'fifth'][min - 1]} on your go adds 1.</li><li>Each tunnel adds ${N.tunnelExcited}, unless you use a Nimble card.</li>${Object.values(A.DOGS).map(d => [d.name, d.deck.split(' ').filter(c => c === 'X').length]).filter(x => x[1]).map(([name, n]) => `<li>The ${name} starts the season with ${n} already in its deck.</li>`).join('')}</ul><p>Cards you gain in a race go into your discard pile, so you won’t meet them until you next shuffle.</p></div>
        <div><h4>How you lose them</h4><ul><li>Each ${tag('C')} removes ${N.calmTrash} for good.</li><li>A refusal removes all the ones in your hand for good.</li><li>Discarding one at the end of your go clears it from your hand, but it stays in your deck.</li></ul></div></div>`],

      ['Refusals', `<p>A refusal is when your dog stops and won’t go on.</p>
        <ul><li><b>You must refuse</b> if you have played fewer than ${word(min)} cards and nothing in your hand can be played.</li><li><b>You may refuse</b> at any time on your go, for example to get rid of a hand full of Excited cards.</li></ul>
        <p>When your dog refuses:</p><ol><li>It stays where it is, and your go ends.</li><li>Excited cards in your hand leave your deck for good. Discard the rest of your hand and draw ${N.hand} new cards.</li>${shop ? '<li>You don’t buy anything, and any Bond you played this go is lost.</li>' : ''}<li>In the weaves, you carry on from the same pole and can start again with either side.</li></ol>
        <p>A refusal costs you a go, and dogs with fewer refusals finish ahead of you. ${out ? `<b>Your ${['', 'first', 'second', 'third'][out]} refusal in a race disqualifies your dog:</b> its race ends at once and it scores 0. Refusals don’t carry over to the next race.` : 'Refusals don’t carry over to the next race.'}</p>`],

      ...(shop ? [['Buying cards', `<p>At the end of your go you have 1 Bond for each Bond icon you played. Buy as many cards as you can afford. They go into your <b>discard pile</b>, so you draw them after your next shuffle.</p>
        <div class="ru-two"><div><h4>Standard cards, 1 Bond each</h4><p class="ru-chips">${[...'LR'].map(s => A.STANDARDS.filter(c => c.side === s).map(c => chip(c.side + c.v + c.icons)).join('')).join('')}</p><p>There is one for each icon, left or right. They are always for sale and never run out, and you can buy several the same.</p></div>
        <div><h4>Special cards, ${prices} Bond</h4><p>${N.market} are for sale at a time. A card that is bought is replaced at once, and you can buy the new one too. If nobody buys a special card for a whole round, the oldest is replaced. It is marked “Next to go”.</p></div></div>
        <p>You can buy with the Bond from the go that takes you over the finish line, except in the last race. Each race starts with a fresh set of special cards.</p>`]] : []),

      ['Places and points', `<p>When every dog has finished or been disqualified, work out the places. Compare these in order, and only go on to the next to separate dogs that are level:</p>
        <ol class="ru-order"><li><b>Fewest refusals</b></li><li><b>Fewest goes</b> (a refusal counts as a go)</li><li><b>Fewest cards</b> played on the last go</li></ol>
        <p><b>Crossing the line first doesn’t put you ahead.</b> Every dog takes one go a round, so dogs that finish in the same round have taken the same number of goes. If they are level on refusals too, the one that needed <b>fewer cards on its last go</b> is placed higher.</p>
        <p>For example, Bess and Fly both have a clear round and finish in the same round. Bess crosses the line first, with 4 cards on the last go. Fly then finishes with 3, so Fly is placed above Bess. Until the round ends, the scoreboard marks a place that can still change with “So far”.</p>
        ${fig(`<ol class="ru-points">${points.map((p, i) => `<li>${i < 3 ? Art.rosette(['gold', 'silver', 'bronze'][i], Art.count(i + 1)) : `<b>${i + 1}</b>`}<span>${p}<br>point${p === 1 ? '' : 's'}</span></li>`).join('')}</ol>`, 'Every race is worth the same.')}
        <p>Dogs that are still level <b>share the higher place</b>, and each scores its full points: a tie for 1st gives both dogs ${points[0]}, and the next dog is 3rd.${out ? ' A disqualified dog comes behind all the others and scores 0.' : ''} After the last race, the most points wins the season. Dogs level on points share the win.</p>`],

      ['The breeds', `<p>Your breed decides your ${deckSize} starting cards${small}, and nothing else. Its scores out of 99 sum up those cards. Each dog in a race is a different breed.</p>
        <ul class="ru-breeds">${Object.entries(A.DOGS).map(([k, d]) => { const c = d.deck.split(' '); return `<li><img src="heads/${k}.webp" alt=""><div><h4>${d.name}</h4><p>${x.about[k]}</p><p class="ru-chips">${c.map(chip).join('')}</p></div></li>`; }).join('')}</ul>`],

      ...(shop ? [['Special cards', `<p>There is one left and one right of each of these. Those with an effect also have a speed, which you use when the effect doesn’t apply.</p>
        <ul class="ru-shop">${[...A.SHOP].sort((a, b) => a[0] - b[0] || !!a[2] - !!b[2]).map(([cost, code, name, fx]) => `<li><span class="price" aria-label="${cost} Bond">${icon('B')}${cost}</span><div><b>${name ? name + ', speed ' : 'Speed '}${code[0]}</b> <span class="ru-tags">${[...code.slice(1)].map(tag).join(' ')}</span>${fx ? `<p>${A.FX[fx]}${MORE[fx] ? ' ' + MORE[fx] : ''}</p>` : ''}</div></li>`).join('')}</ul>`]] : []),

      ['The courses', `<p>Before a season, choose a ready-made set of four courses, or make your own season of 1 to ${A.MOST_RACES} races. You can see every course before you start, so you can plan ahead.</p>
        <ul>${A.SETS.map(s => `<li><b>${s.name}:</b> ${s.about} ${and(s.plan.map(c => A.COURSES[c].name))}.</li>`).join('')}</ul>
        <p>${bends ? 'Bends are marked L or R. ' : ''}A jump shows the speed you need, and an A-frame shows the most you can use to come down.</p>
        <div class="ru-maps">${A.CELLS.map((C, i) => { const n = t => C.filter(c => c.t === t).length, w = C.filter(c => c.n === 1).map(c => c.of); return `<div><h4>${A.COURSES[i].name}</h4><p>${C.length - 1} spaces: ${and([['jump', 'jump'], ['tunnel', 'tunnel'], ['up', 'A-frame'], ['seesaw', 'seesaw']].filter(([t]) => n(t)).map(([t, name]) => times(n(t), name)).concat(w.length ? `weaves with ${and(w)} poles` : []))}.</p>${x.board(i)}</div>`; }).join('')}</div>`],

      ['Playing with friends', `<p>Up to six people can race, each on their own device. The computer runs a dog in every empty place, so there are always six. The rules are the same, with three things to know:</p>
        <ul>${shop ? '<li><b>Buying:</b> the next dog can run while you are still buying, but its player can’t buy until you have finished.</li>' : ''}<li><b>Leaving:</b> if a friend leaves or loses their connection, the computer runs their dog until they come back.</li><li><b>Next race:</b> the player who opened the table chooses the courses and starts each race.</li></ul>`],
    ];
  }

  // close: true when the rules open over a race, which adds a Close button
  function html(N, x, close) {
    const all = sections(N, x);
    return `<div class="rules"><div class="ru-top"><h2 id="ru-head">How to play</h2><span><button data-jump="list">Contents</button>${close ? '<button data-close class="go">Close</button>' : ''}</span></div>
      <nav aria-label="Contents" data-section="list" tabindex="-1">${all.map(([n], i) => `<button data-jump="${i}">${n}</button>`).join('')}</nav>${all.map(([n, b], i) => `<section class="ru-sec"><h3 data-section="${i}" tabindex="-1">${n}</h3>${b}</section>`).join('')}</div>`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('.rules [data-jump]'); if (!b) return;
    const s = b.closest('.rules').querySelector(`[data-section="${b.dataset.jump}"]`); s.scrollIntoView({ block: 'start' }); s.focus({ preventScroll: true });
  });
  root.Rules = { html, sections };
})(globalThis);
