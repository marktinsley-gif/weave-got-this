// The Install button on the start page. Chrome and Edge can show their own install prompt, which the page has to
// catch early and keep; everywhere else the button opens the steps for that phone or computer.
(function (root) {
  const LIVE = 'https://marktinsley-gif.github.io/weave-got-this/';
  const STEPS = {
    iphone: ['iPhone or iPad', ['Open this page in <b>Safari</b>.', 'Tap <b>Share</b> (a square with an arrow pointing up). If you can’t see it, tap the <b>three dots</b> by the address first.', 'Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.'], 'The app keeps its own seasons, so finish one you have started in Safari there.'],
    android: ['Android', ['Open this page in <b>Chrome</b>.', 'Tap the <b>three dots</b> at the top right.', 'Tap <b>Add to Home screen</b>, then <b>Install</b>.']],
    mac: ['Mac', ['In <b>Chrome</b> or <b>Edge</b>, click the install icon at the right of the address bar.', 'Or in <b>Safari</b>, open the <b>File</b> menu and choose <b>Add to Dock</b>.'], 'The Safari app keeps its own seasons, so finish one you have started in Safari there.', 'ul'],
    computer: ['Windows and other computers', ['Open this page in <b>Chrome</b> or <b>Edge</b>.', 'Click the install icon at the right of the address bar, then <b>Install</b>.']],
  };
  let prompt = null, done = false, changed = () => {};

  // Which steps suit this device. iPads call themselves Macs, but only they have a touch screen.
  function device({ userAgent: ua, maxTouchPoints: touch } = navigator) {
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touch > 1)) return 'iphone';
    if (/Android/.test(ua)) return 'android';
    return /Macintosh/.test(ua) ? 'mac' : 'computer';
  }
  const installed = () => done || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

  function showSteps() {
    const box = document.getElementById('installbox'), mine = device(), here = location.hostname.endsWith('github.io');
    const list = ([, steps, more, kind = 'ol']) => `<${kind}>${steps.map(t => `<li>${t}</li>`).join('')}</${kind}>${more ? `<p>${more}</p>` : ''}`;
    box.innerHTML = `<h2 id="in-h">Install the game</h2><p>It gets its own icon and opens full screen, like any other app. There’s nothing to download from a store.</p>
      ${here ? '' : `<p class="note">This is a test copy, so install from the live game instead: <a href="${LIVE}" target="_blank" rel="noopener">open the live game</a>.</p>`}
      <h3>${STEPS[mine][0]}</h3>${list(STEPS[mine])}
      <h3>On another device?</h3>${Object.entries(STEPS).filter(([k]) => k !== mine).map(([, v]) => `<details><summary>${v[0]}</summary>${list(v)}</details>`).join('')}
      <button class="big" data-close>Close</button>`;
    box.onclick = e => { if (e.target === box || e.target.closest('[data-close]')) box.close(); };
    box.showModal(); box.scrollTop = 0;
  }
  async function start() {
    if (!prompt) return showSteps();
    const p = prompt; prompt = null; // a prompt can only be used once
    await p.prompt();
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  addEventListener('appinstalled', () => { done = true; const box = document.getElementById('installbox'); if (box.open) box.close(); changed(); });
  // onChange is called when the button should go
  root.Install = { installed, device, start, onChange: f => { changed = f; } };
})(globalThis);
