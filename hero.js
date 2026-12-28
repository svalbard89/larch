/* The top of the home page: the green phone goes from 80 to 35 minutes, once. Nothing here is needed to read the page or join. */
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

  if (!document.documentElement.classList.contains('move')) return; // the page already shows 35 minutes
  const hero = document.querySelector('.hero'), green = hero.querySelector('.green'), change = green.querySelector('.b2');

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

  // Start at 80 minutes. Two seconds after the phone is in view, "change run" is pressed and it becomes 35, once
  green.classList.remove('short');
  green.offsetWidth; // settle at 80 minutes before the change is allowed to glide
  green.classList.add('ready');
  let timer;
  const view = new IntersectionObserver(([e]) => {
    clearTimeout(timer);
    if (e.isIntersecting) timer = setTimeout(() => {
      view.disconnect();
      change.classList.add('tap');
      setTimeout(() => { change.classList.remove('tap'); green.classList.add('short'); }, 450);
    }, 2000);
  }, { threshold: .4 });
  view.observe(green);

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
