/* The top of the home page: the green phone goes from 80 to 35 minutes, once, with slow movement around it. Nothing here is needed to read the page or join. */
(() => {
  if (!document.documentElement.classList.contains('move')) return; // the page already shows 35 minutes
  const hero = document.querySelector('.hero'), green = hero.querySelector('.green'), change = green.querySelector('.b2');

  // Headline: each word sits behind a mask, and words on the same line rise together
  const h1 = hero.querySelector('h1'), words = h1.textContent.split(' ');
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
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
  new IntersectionObserver(([e]) => hero.classList.toggle('away', !e.isIntersecting)).observe(hero);

  // Hills drift a little as you scroll
  const [a, b] = hero.querySelectorAll('.hill');
  let due;
  addEventListener('scroll', () => {
    due = due || requestAnimationFrame(() => {
      due = 0;
      const s = Math.min(scrollY, hero.offsetHeight);
      a.style.transform = `translate(${-s * .03}px,${s * .1}px)`;
      b.style.transform = `translate(${s * .03}px,${s * .05}px)`;
    });
  }, { passive: true });
})();
