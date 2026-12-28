/* The top of the home page: the 80 to 35 minute change, and slow movement around it. Nothing here is needed to read the page or join. */
(() => {
  const hero = document.querySelector('.hero'), green = hero.querySelector('.green'), pick = hero.querySelector('.pick');
  const [full, less] = pick.children, move = document.documentElement.classList.contains('move');
  let timer, seen;
  const set = short => {
    green.classList.toggle('short', short);
    full.setAttribute('aria-pressed', !short); less.setAttribute('aria-pressed', short);
  };
  const choose = short => { clearTimeout(timer); seen = true; set(short); };
  full.onclick = () => choose(false);
  less.onclick = () => choose(true);
  green.querySelector('.b2').onclick = () => choose(!green.classList.contains('short'));
  pick.hidden = false;
  if (!move) return; // the page already shows 35 minutes

  // Headline: each word sits behind a mask, and words on the same line rise together
  const h1 = hero.querySelector('h1'), words = h1.textContent.split(' ');
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  let line = -1, top;
  h1.querySelectorAll('.w').forEach(w => { if (w.offsetTop !== top) { top = w.offsetTop; line++; } w.style.setProperty('--d', line * .12 + 's'); });

  // Start at 80 minutes, then change to 35 two seconds after the phone is in view, once
  set(false);
  green.offsetWidth; // settle at 80 minutes before any change is allowed to glide
  green.classList.add('ready');
  new IntersectionObserver(([e]) => {
    if (seen) return;
    clearTimeout(timer);
    if (e.isIntersecting) timer = setTimeout(() => choose(true), 2000);
  }, { threshold: .4 }).observe(green);
  new IntersectionObserver(([e]) => hero.classList.toggle('away', !e.isIntersecting)).observe(hero);

  // Hills drift as you scroll; the phones lean gently away from each other with the mouse
  const [a, b] = hero.querySelectorAll('.hill'), phones = hero.querySelectorAll('.ph');
  let due, tx = 0, ty = 0, x = 0, y = 0;
  const frame = () => {
    due = 0;
    const s = Math.min(scrollY, hero.offsetHeight);
    a.style.transform = `translate(${-s * .03}px,${s * .1}px)`;
    b.style.transform = `translate(${s * .03}px,${s * .05}px)`;
    x += (tx - x) * .07; y += (ty - y) * .07;
    phones[0].style.transform = `translate(${x * 6}px,${y * 6}px)`;
    phones[1].style.transform = `translate(${-x * 6}px,${-y * 6}px)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > .005) ask();
  };
  const ask = () => { due = due || requestAnimationFrame(frame); };
  addEventListener('scroll', ask, { passive: true });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    hero.addEventListener('mousemove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; ask(); });
    hero.addEventListener('mouseleave', () => { tx = ty = 0; ask(); });
  }
})();
