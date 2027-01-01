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

  if (!document.documentElement.classList.contains('move')) return;

  // The two phones walk through one week: the outline and ticks move down the plan, and the other phone shows that day, its shape moving (shapes/move.js).
  // It opens on Sunday, like the still pictures. Without move.js, or with less motion, the still pictures stay
  const phone = document.querySelector('.ph.green'), plan = document.querySelector('.ph.plan2'), days = typeof DAYS === 'undefined' ? [] : DAYS;
  if (phone && plan && days.length && typeof larchMove === 'function') {
    let onScreen = true, held = false, now = -1, stop;
    phone.classList.add('ready');   // lets this phone fade too, in step with the plan
    const button = document.createElement('button');
    new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; }).observe(phone);
    const layer = (at, ...kids) => { const c = document.createElement('div'); c.className = 'day'; c.append(...kids); at.append(c); return c; };
    const cards = days.map(d => {
      const cv = document.createElement('canvas'), ui = new Image(), wk = new Image();
      ui.alt = wk.alt = ''; cv.style.transform = d.move;
      const c = layer(phone, cv, ui); c.style.background = d.bg;
      return { d, cv, ui, wk, both: [c, layer(plan, wk)] };
    });
    const load = k => { if (!k.ui.src) { k.ui.src = `shots/days/${k.d.day}.webp`; k.wk.src = `shots/days/plan-${k.d.day}.webp`; } return Promise.all([k.ui.decode(), k.wk.decode()]); };
    // A tap or click on the phones stops the week where it is; another carries on
    const label = () => { button.setAttribute('aria-label', held ? 'Play the moving phones' : 'Pause the moving phones'); button.classList.toggle('held', held); };
    button.type = 'button'; button.className = 'hold'; label();
    button.onclick = () => { held = !held; label(); };
    const go = async n => {
      const k = cards[n], after = (n + 1) % cards.length;
      try { await load(k); } catch { return; }
      while (held) await new Promise(r => setTimeout(r, 100));
      if (!button.isConnected) phone.parentNode.append(button);
      const old = stop, was = cards[now];
      stop = larchMove(k.cv, k.d.kind, k.d.layers, { pause: () => !onScreen || held });
      cards.forEach(x => x.both.forEach(c => { c.classList.toggle('on', x === k || x === was); c.style.zIndex = x === k ? 2 : 1; }));
      k.both.forEach(c => { c.classList.remove('up'); c.offsetWidth; c.classList.add('up'); });
      now = n;
      setTimeout(() => { if (was) was.both.forEach(c => c.classList.remove('on', 'up')); old && old(); load(cards[after]).catch(() => {}); }, 1000);
      let left = k.d.kind === 'gym' ? 11000 : 5500;   // long enough for the strength blocks to climb back up
      const wait = setInterval(() => { if (onScreen && !held && !document.hidden && (left -= 250) <= 0) { clearInterval(wait); go(after); } }, 250);
    };
    go(cards.length - 1);
  }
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
