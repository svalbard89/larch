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

  // The two phones are a small demo of one week. Tap a session on the plan and the other phone opens it, its shape moving (shapes/move.js).
  // Until someone does, they walk through the week by themselves. Without move.js the still pictures stay; with less motion nothing moves until it's tapped
  const phone = document.querySelector('.ph.green'), plan = document.querySelector('.ph.plan2'), days = typeof DAYS === 'undefined' ? [] : DAYS;
  if (phone && plan && days.length && typeof larchMove === 'function') {
    // each session's place on the plan picture, top and bottom in %
    const ROWS = { mon: [9.5, 15.8, 'Monday: rest'], tue: [16, 24.8, 'Tuesday: easy run, 4 km'], tue2: [25.1, 34.3, 'Tuesday: strength, 25 min'], wed: [34.5, 40, 'Wednesday: rest'],
      thu: [40.1, 48.8, 'Thursday: interval run, 6 km'], fri: [49.3, 58.2, 'Friday: strength, 25 min'], sat: [58.7, 67.7, 'Saturday: easy run, 4 km'], sun: [68.2, 77.4, 'Sunday: long run, 8 km'] };
    const less = matchMedia('(prefers-reduced-motion: reduce)');
    let onScreen = true, held = false, chosen = false, now = -1, turn = 0, timer;
    phone.classList.add('ready');   // lets this phone fade too, in step with the plan
    new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; }).observe(phone);
    const make = (tag, name, at, text) => { const e = document.createElement(tag); e.className = name; if (tag === 'button') { e.type = 'button'; e.setAttribute('aria-label', text); } else if (text) e.textContent = text; at.append(e); return e; };
    const cards = days.map(d => {
      const cv = document.createElement('canvas'), ui = new Image(), wk = new Image(), left = make('div', 'day', phone), right = make('div', 'day', plan);
      ui.alt = wk.alt = ''; cv.style.transform = d.move; left.style.background = d.bg;
      left.append(cv, ui); right.append(wk);
      return { d, cv, ui, wk, both: [left, right] };
    });
    const load = k => { if (!k.ui.src) { k.ui.src = `shots/days/${k.d.day}.webp`; k.wk.src = `shots/days/plan-${k.d.day}.webp`; } return Promise.all([k.ui.decode(), k.wk.decode()]); };
    // the next day of the walk. Tuesday's strength is already on Tuesday's screen, so the walk leaves it out
    const after = n => { do n = (n + 1) % cards.length; while (cards[n].d.day === 'tue2'); return n; };
    const walk = () => {
      clearInterval(timer);
      if (chosen || less.matches) return;
      const next = after(now);
      load(cards[next]).catch(() => {});
      let left = cards[now].d.kind === 'gym' ? 11000 : 5500;   // long enough for the strength blocks to climb back up
      timer = setInterval(() => { if (onScreen && !held && !document.hidden && (left -= 250) <= 0) { clearInterval(timer); show(next); } }, 250);
    };
    const start = k => { k.stop && k.stop(); k.stop = larchMove(k.cv, k.d.kind, k.d.layers, { pause: () => !onScreen || held }); if (less.matches) k.stop.at(0, 0); };
    const show = async n => {
      const mine = ++turn, k = cards[n];
      clearInterval(timer);
      try { await load(k); } catch { return; }
      if (mine !== turn) return;
      const was = cards[now];
      now = n;
      rows.forEach((r, i) => r.setAttribute('aria-pressed', i === n));
      if (was !== k) {
        cards.forEach(x => x.both.forEach(c => { c.classList.toggle('on', x === k || x === was); c.style.zIndex = x === k ? 2 : 1; }));
        k.both.forEach(c => { c.classList.remove('up'); c.offsetWidth; c.classList.add('up'); });
        start(k);
        if (was) setTimeout(() => { if (was !== cards[now]) { was.both.forEach(c => c.classList.remove('on', 'up')); was.stop(); } }, 1000);
      }
      walk();
    };
    // Tapping a session stays on it. Tapping the other phone stops everything, and again carries on with the week
    const hold = make('button', 'hold', phone), said = make('p', 'vh', phone.parentNode);
    said.setAttribute('role', 'status');
    const label = () => { hold.setAttribute('aria-label', held ? 'Play the moving phone' : 'Pause the moving phone'); hold.classList.toggle('held', held); };
    hold.onclick = () => { held = !held; label(); if (!held) { chosen = false; if (now >= 0) walk(); } };
    label();
    const rows = cards.map((k, i) => {
      const [top, bottom, text] = ROWS[k.d.day], r = make('button', 'tapday', plan, text);
      r.style.top = top + '%'; r.style.height = bottom - top + '%';
      r.onclick = () => { chosen = true; held = false; label(); said.textContent = text; show(i); };
      return r;
    });
    make('p', 'try', phone.parentNode, 'Tap a session');
    less.addEventListener('change', () => { if (now >= 0) { start(cards[now]); walk(); } });
    if (!less.matches) show(cards.length - 1);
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
