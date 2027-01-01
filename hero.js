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

  // The lower phone: five days in turn, each with its shape moving (shapes/move.js). Without it, or with less motion, the still picture stays
  const phone = document.querySelector('.ph.green'), days = typeof DAYS === 'undefined' ? [] : DAYS;
  if (phone && days.length && typeof larchMove === 'function') {
    let onScreen = true, now = -1, stop;
    new IntersectionObserver(es => { onScreen = es[es.length - 1].isIntersecting; }).observe(phone);
    const cards = days.map(d => {
      const c = document.createElement('div'), cv = document.createElement('canvas'), ui = new Image();
      c.className = 'day'; c.style.background = d.bg; cv.style.transform = d.move; ui.alt = '';
      c.append(cv, ui); phone.append(c);
      return { c, cv, ui, d };
    });
    const go = async n => {
      const k = cards[n];
      if (!k.ui.src) k.ui.src = `shots/days/${k.d.kind}.webp`;
      try { await k.ui.decode(); } catch { return; }
      const old = stop, was = cards[now];
      // strength starts just before its first stone drops, so a whole round fits
      stop = larchMove(k.cv, k.d.kind, k.d.layers, { pause: () => !onScreen, from: k.d.kind === 'gym' ? 3 : 0 });
      cards.forEach(x => x.c.classList.toggle('on', x === k || x === was)); k.c.style.zIndex = 2; if (was) was.c.style.zIndex = 1;
      k.c.classList.remove('in'); k.c.offsetWidth; k.c.classList.add('in');
      now = n;
      setTimeout(() => { if (was) was.c.classList.remove('on', 'in'); old && old(); }, 1000);
      let left = k.d.kind === 'gym' ? 11000 : 7500;
      const wait = setInterval(() => { if (onScreen && !document.hidden && (left -= 250) <= 0) { clearInterval(wait); go((n + 1) % cards.length); } }, 250);
    };
    go(0);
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
