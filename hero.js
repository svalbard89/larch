/* The headline, the bar's edge and the three steps. Nothing here is needed to read the page or join. */
(() => {
  // The bar's join button steps aside while a bigger one is on screen
  const bar = document.querySelector('.bar'), seen = new Set();
  const big = new IntersectionObserver(es => {
    es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target));
    bar.classList.toggle('quiet', seen.size > 0);
  }, { rootMargin: '-68px 0px 0px' });
  document.querySelectorAll('.btn').forEach(b => big.observe(b));
  const edge = () => bar.classList.toggle('on', scrollY > 8);
  edge();
  addEventListener('scroll', edge, { passive: true });

  // The two phones are a small demo of one week. Tap a session on the plan and the other phone opens it, its shape moving (shapes/move.js); tap its circle to tick it.
  // Until someone does, they walk through the week by themselves from Tuesday's easy run, ticking as they go. Without move.js the still pictures stay; with less motion nothing moves until it's tapped
  const phone = document.querySelector('.ph.green'), plan = document.querySelector('.ph.plan2'), days = typeof DAYS === 'undefined' ? [] : DAYS;
  if (phone && plan && days.length && typeof larchMove === 'function') {
    // each day's place on the plan picture, top and bottom in %. Rest days have no circle
    const ROWS = { mon: [11.3, 16, 'Monday', 'rest'], tue: [16.17, 24.65, 'Tuesday', 'easy run, 4 km'], wed: [25.4, 30.4, 'Wednesday', 'rest'], thu: [30.55, 39.02, 'Thursday', 'interval run, 6 km'],
      fri: [40.05, 48.52, 'Friday', 'strength, 25 min'], sat: [49.55, 58.02, 'Saturday', 'easy run, 4 km'], sun: [59.05, 67.52, 'Sunday', 'long run, 8 km'],
      tue6: [77.02, 85.49, 'Tuesday of week 6', 'easy run, 4.5 km'] };   // opens with a tap; the walk stays in week 5
    const less = matchMedia('(prefers-reduced-motion: reduce)'), first = days.findIndex(d => d.day === 'tue');
    let onScreen = true, held = false, chosen = false, now = -1, turn = 0, timer;
    phone.classList.add('ready');   // lets this phone fade
    new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; }).observe(phone);
    const make = (tag, name, at, text) => { const e = document.createElement(tag); e.className = name; if (tag === 'button') { e.type = 'button'; e.setAttribute('aria-label', text); } else if (text) e.textContent = text; at.append(e); return e; };
    const place = (e, [top, bottom]) => { e.style.top = top + '%'; e.style.height = bottom - top + '%'; };
    const cards = days.map(d => {
      const cv = document.createElement('canvas'), ui = new Image(), box = make('div', 'day', phone);
      ui.alt = ''; cv.style.transform = d.move; box.style.background = d.bg; box.append(cv, ui);
      return { d, cv, ui, box, at: ROWS[d.day] };
    });
    const load = k => { if (!k.ui.src) k.ui.src = `shots/days/${k.d.day}.webp`; return k.ui.decode(); };
    const tick = (k, on) => { if (k.tick) k.tick.setAttribute('aria-pressed', on); };
    const walk = () => {
      clearInterval(timer);
      if (chosen || less.matches) return;
      const from = cards[now], next = (now + 1) % 7;
      load(cards[next]).catch(() => {});
      let left = 2500;   // James, 1 January 2027: every 2 to 3 seconds
      timer = setInterval(() => {
        if (!onScreen || held || document.hidden || (left -= 250) > 0) return;
        clearInterval(timer);
        next && now < 7 ? tick(from, true) : cards.forEach(k => tick(k, false));   // a new week starts with nothing ticked
        show(next);
      }, 250);
    };
    const start = k => { k.stop && k.stop(); k.stop = larchMove(k.cv, k.d.kind, k.d.layers, { pause: () => !onScreen || held }); if (less.matches) k.stop.at(0, 0); };
    const show = async n => {
      const mine = ++turn, k = cards[n];
      clearInterval(timer);
      place(ring, k.at); ring.classList.toggle('rest', !k.tick);
      cards.forEach(x => x.row.setAttribute('aria-pressed', x === k));
      try { await load(k); } catch { return; }
      if (mine !== turn) return;
      const was = cards[now];
      now = n;
      if (was !== k) {
        cards.forEach(x => { x.box.classList.toggle('on', x === k || x === was); x.box.style.zIndex = x === k ? 2 : 1; });
        k.box.classList.remove('up'); k.box.offsetWidth; k.box.classList.add('up');
        start(k);
        if (was) setTimeout(() => { if (was !== cards[now]) { was.box.classList.remove('on', 'up'); was.stop(); } }, 600);
      }
      walk();
    };
    // Tapping a day stays on it. Tapping the other phone stops everything, and again carries on with the week
    const hold = make('button', 'hold', phone), said = make('p', 'vh', phone.parentNode), ring = make('div', 'ring', plan);
    said.setAttribute('role', 'status');
    const label = () => { hold.setAttribute('aria-label', held ? 'Play the moving phone' : 'Pause the moving phone'); hold.classList.toggle('held', held); };
    hold.onclick = () => { held = !held; label(); if (!held) { chosen = false; if (now >= 0) walk(); } };
    label();
    cards.forEach((k, i) => {
      const [, , day, what] = k.at, open = () => { chosen = true; held = false; label(); said.textContent = day + ': ' + what; show(i); };
      k.row = make('button', 'tapday', plan, day + ': ' + what); place(k.row, k.at); k.row.onclick = open;
      if (what === 'rest') return;
      k.tick = make('button', 'tickday', plan, day + ' done'); place(k.tick, k.at); tick(k, false);
      k.tick.onclick = () => { tick(k, k.tick.getAttribute('aria-pressed') !== 'true'); open(); };
    });
    place(ring, cards[first].at);
    less.addEventListener('change', () => { if (now >= 0) { start(cards[now]); walk(); } });
    if (!less.matches) show(first);
  }

  if (!document.documentElement.classList.contains('move')) return;

  const hero = document.querySelector('.hero');

  // Headline: each word sits behind a mask, and words on the same line rise together
  const h1 = hero.querySelector('h1'), words = h1.innerHTML.trim().split(' ');
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  let line = -1, top;
  h1.querySelectorAll('.w').forEach(w => { if (w.offsetTop !== top) { top = w.offsetTop; line++; } w.style.setProperty('--d', line * .12 + 's'); });

  // Steps 1, 2, 3 each appear once, in order, a beat apart. Jumping past one still shows it
  const steps = [...document.querySelectorAll('.change li')];
  let next = 0, free = 0;
  steps.forEach(s => s.classList.add('wait'));
  const seq = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    seq.unobserve(e.target);
    for (const last = steps.indexOf(e.target); next <= last; next++) {
      const s = steps[next], at = Math.max(performance.now(), free);
      free = at + 800;
      setTimeout(() => { s.classList.add('go'); s.offsetWidth; s.classList.remove('wait'); }, at - performance.now());
    }
  }), { threshold: .4 });
  steps.forEach(s => seq.observe(s));
})();
