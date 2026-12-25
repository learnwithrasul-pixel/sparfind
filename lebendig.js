(function () {
  ['k1', 'k2', 'k3'].forEach(function (k) {
    var d = document.createElement('div'); d.className = 'klecks ' + k; d.setAttribute('aria-hidden', 'true'); document.body.appendChild(d);
  });
  var strich = '<svg class="strich" viewBox="0 0 170 18" aria-hidden="true"><path d="M4 12 Q 30 2 56 10 T 108 10 T 166 7"/></svg>';
  var sicht = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('gemalt'); sicht.unobserve(e.target); } });
  }, { threshold: .8 });
  document.querySelectorAll('.schritte h2, .honest h2, .klartext h2').forEach(function (h) { h.insertAdjacentHTML('beforeend', strich); sicht.observe(h); });
  if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.from('.halt', { y: 120, scale: .85, opacity: 0, duration: .9, ease: 'back.out(1.6)', stagger: .15, clearProps: 'all',
      scrollTrigger: { trigger: '.weg', start: 'top 85%' } });
  }
})();
