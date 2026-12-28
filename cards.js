// The playing cards: a starting card, a standard one, one with several icons, a named one and an Excited one.
(function (root) {
  const { ICONS, icon, pic } = Art;
  // Shorter wording for the cards themselves. What they do is unchanged.
  const SAY = { toy: 'Lose all Excited cards', leap: 'Clear a jump, run 4', treat: 'Next 3 extras add no Excited', clever: 'Hold 2 more cards', weave: 'Pass 4 poles, any side', zoom: 'Later cards get +1', clean: 'Clear any obstacle, run 3' };
  const ONE = { S: 'jump', N: 'poles', C: 'bed', B: 'bone' }, NAMED = { toy: 'duck', leap: 'hoop' };
  const picture = c => c.name === 'Champion' ? 'cup' : c.icons === 'CBB' ? 'bowl' : NAMED[c.fx] || (new Set(c.icons).size > 2 ? 'whistle' : c.icons.includes('S') && c.icons.includes('N') ? 'tunnel' : c.icons.includes('B') && c.icons.includes('S') ? 'ball' : ONE[c.icons[0]]);
  const SIDE = { L: 'left', R: 'right' };
  function card(c, { kind = 'cavapoo', mini = false, tag = 'button', cls = '', mark = '', label: extra = '', dis = false } = {}) {
    const flag = mark ? `<span class="mark">${mark}</span>` : '', attrs = `data-id="${c.id}" ${dis ? 'disabled' : ''}`;
    if (c.x) return `<${tag} class="card x ${cls}" ${attrs} aria-label="Excited card, can't be played${extra}"><span class="burst"></span><img class="dog" src="heads/${kind}.webp" alt=""><b class="bang">!</b><span class="nm">Excited</span>${flag}</${tag}>`;
    const ks = [...(c.icons || '')], own = !c.cost, label = `${c.name ? c.name + ', ' : ''}${SIDE[c.side]} ${c.v}${ks.length ? ', ' + ks.map(k => ICONS[k][0]).join(' and ') : ''}${c.fx ? ', ' + SAY[c.fx] : ''}${c.cost ? `, costs ${c.cost} Bond` : ''}`;
    const icons = `<span class="icons n${ks.length}">${ks.map(k => `<span class="${k}">${icon(k)}<em>${ICONS[k][0]}</em></span>`).join('')}</span>`;
    return `<${tag} class="card ${c.side} ${own ? 'own k-' + kind : 'got'} ${c.fx ? 'fx' : ''} ${mini ? 'mini' : ''} ${cls}" ${attrs} aria-label="${label}${extra}"><svg class="shape" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="M18 2H92Q98 2 98 6V194Q98 198 92 198H18L2 100Z"/></svg><span class="num"><b>${c.v}</b><i></i></span>${icons}${mini ? '' : `<span class="art">${own ? `<img class="dog" src="heads/${kind}.webp" alt="">` : pic(picture(c))}</span>`}${c.fx ? `<span class="txt"><span class="nm">${c.name}</span><span class="say">${SAY[c.fx]}</span></span>` : c.name ? `<span class="nm">${c.name}</span>` : ''}${flag}</${tag}>`;
  }
  root.Cards = { card, SAY };
})(globalThis);
