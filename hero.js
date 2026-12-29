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
  const hero = document.querySelector('.hero');

  // Headline: each word sits behind a mask, and words on the same line rise together
  const h1 = hero.querySelector('h1'), words = h1.innerHTML.trim().split(' ');
  h1.setAttribute('aria-label', h1.textContent);
  h1.innerHTML = words.map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  let line = -1, top;
  h1.querySelectorAll('.w').forEach(w => { if (w.offsetTop !== top) { top = w.offsetTop; line++; } w.style.setProperty('--d', line * .12 + 's'); });

  // Steps 1, 2, 3 each appear once, in order, a beat apart. Jumping past one still shows it
  const steps = []; // the steps are now tapped through by the visitor, so they no longer appear on a timer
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

/* the three steps can be tried: tap "Short on time", then "Use this" */
(function(){var ol=document.querySelector('.change ol');if(!ol)return;var b=ol.querySelectorAll('.try');if(b.length<2)return;
function set(s){ol.setAttribute('data-s',s);b[0].disabled=s!=0;b[1].disabled=s==0;b[1].textContent=s==2?'Start again':'Use this'}
b[0].hidden=b[1].hidden=false;set(0);
b[0].addEventListener('click',function(){set(1)});
b[1].addEventListener('click',function(){set(ol.getAttribute('data-s')=='1'?2:0)});})();
