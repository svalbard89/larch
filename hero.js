/* The headline, the bar's join button and the three steps. Nothing here is needed to read the page or join. */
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
  const hero = document.querySelector('.hero');

  // Headline: each word sits behind a mask, and words on the same line rise together
  const h1 = hero.querySelector('h1'), words = h1.textContent.split(' ');
  const mark = h1.querySelector('.u svg'); // the hand-drawn line under the last word
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  if (mark) {
    const u = document.createElement('span'), last = h1.lastElementChild;
    u.className = 'u';
    last.replaceWith(u);
    u.append(last, mark);
  }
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
      free = at + 1900;
      setTimeout(() => { s.classList.add('go'); s.offsetWidth; s.classList.remove('wait'); }, at - performance.now());
    }
  }), { threshold: .4 });
  steps.forEach(s => seq.observe(s));
})();
