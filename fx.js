/* Bewegung: weiches Scrollen, Titel, Laufschrift, Kartenneigung. */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stats = document.getElementById('stats');
  addEventListener('deals-ready', function () {
    stats.toggleAttribute('data-leer', !DEALS.length);   // keine "0 Deals" zeigen
  });

  var tick = document.getElementById('tick');
  var satz = '<span>Preis mit Prüfdatum <i>✦</i></span><span>Kein Fake-Countdown <i>✦</i></span><span>Keine Fantasie-Rabatte <i>✦</i></span><span>Werbung ist markiert <i>✦</i></span>';
  tick.innerHTML = satz + satz + satz + satz;
  if (still || !window.gsap) return;

  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    var lenis = new Lenis({ anchors: { offset: -90 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  }

  var lauf = gsap.to(tick, { xPercent: -25, duration: 16, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ onUpdate: function (s) {          // schneller beim Scrollen
    var v = Math.min(5, 1 + Math.abs(s.getVelocity()) / 500);
    gsap.to(lauf, { timeScale: v, duration: .15, overwrite: true,
      onComplete: function () { gsap.to(lauf, { timeScale: 1, duration: .8 }); } });
  } });

  /* Titel: Buchstaben fallen ein und weichen dem Zeiger aus. */
  setTimeout(function () {
    ['hero-t1', 'hero-t2'].forEach(function (id) {
      var el = document.getElementById(id), text = el.textContent;
      el.setAttribute('aria-label', text);
      el.innerHTML = text.split(' ').map(function (w) {
        return '<span aria-hidden="true" style="display:inline-block;white-space:nowrap">' +
          Array.from(w).map(function (c) { return '<b class="ch" style="font-weight:inherit">' + c + '</b>'; }).join('') + '</span>';
      }).join(' ');
    });
    gsap.from('h1 .ch', { yPercent: -120, rotation: -18, opacity: 0, duration: .7, ease: 'back.out(2.2)', stagger: .025 });
    document.querySelectorAll('h1 .ch').forEach(function (c) {
      c.addEventListener('pointerenter', function () {
        gsap.fromTo(c, { y: -22, rotation: 12 }, { y: 0, rotation: 0, duration: .9, ease: 'elastic.out(1,.35)', overwrite: true });
      });
    });
  }, 250);

  gsap.utils.toArray('.rules>div').forEach(function (el, i) {
    gsap.from(el, { y: 90, rotation: i % 2 ? 7 : -7, duration: .8, ease: 'back.out(1.7)', delay: i * .08,
      scrollTrigger: { trigger: '.rules', start: 'top 85%' } });
  });

  /* Karten neigen sich zum Zeiger. */
  var grid = document.getElementById('grid');
  grid.addEventListener('pointermove', function (e) {
    var k = e.target.closest('.card'); if (!k || e.pointerType !== 'mouse') return;
    var r = k.getBoundingClientRect();
    gsap.to(k, { rotationY: ((e.clientX - r.left) / r.width - .5) * 14, rotationX: -((e.clientY - r.top) / r.height - .5) * 14, duration: .3 });
  });
  grid.addEventListener('pointerout', function (e) {
    var k = e.target.closest('.card'); if (k && !k.contains(e.relatedTarget)) gsap.to(k, { rotationX: 0, rotationY: 0, duration: .6 });
  });
})();
