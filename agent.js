/* Der SPARFIND-Agent: Detektiv-Fuchs.
   Er zeigt ausschließlich Angebote, die wirklich auf der Seite stehen. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var slot = $('#robot-slot'), fuchs = $('#fuchs'), knopf = $('#bot-hit'), bubble = $('#bubble'), toggle = $('#bot-toggle');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bilder = {}, HOEHE = { winkt: .985, geht: 1.03, sitzt: .763, jubelt: 1.27 };
  Object.keys(HOEHE).forEach(function (n) {
    var i = new Image(); i.src = 'fuchs/' + n + (still ? '-still' : '') + '.webp'; i.alt = ''; i.draggable = false;
    bilder[n] = i; knopf.appendChild(i);
  });

  var pose = '';
  function zeige(n) {
    if (pose === n) return;
    pose = n;
    for (var k in bilder) bilder[k].classList.toggle('an', k === n);
    if (!still) knopf.animate([{ scale: '1.14 .84' }, { scale: '.94 1.08' }, { scale: '1 1' }], { duration: 380, easing: 'ease-out' });
  }

  /* ---------- Angebote ---------- */
  var letzter = -1;
  function deal() {
    var liste = (typeof DEALS !== 'undefined' ? DEALS : []).filter(function (d) { return !d.test && d.inStock !== false; });
    if (!liste.length) return null;
    letzter = (letzter + 1) % liste.length; return liste[letzter];
  }
  function el(tag, text) { var e = document.createElement(tag); e.textContent = text; return e; }
  function sage(titel, text, d) {
    bubble.textContent = '';
    bubble.append(el('b', titel), el('span', text));
    if (d) {
      var a = el('a', 'Mit 1 Klick ansehen');
      if (d.demo) {
        a.href = '#deals';
        a.addEventListener('click', function () {
          var k = Array.from(document.querySelectorAll('.card')).find(function (c) { return c.textContent.includes(d.title); });
          if (k) { k.classList.add('flash'); setTimeout(function () { k.classList.remove('flash'); }, 2600); }
        });
      } else {
        a.href = d.affUrl || d.url; a.target = '_blank'; a.rel = 'sponsored nofollow noopener';
        a.dataset.umamiEvent = 'agent-click'; a.dataset.umamiEventId = d.id;
      }
      bubble.append(a, el('small', 'Anzeige · Partnerlink'));
    }
    bubble.classList.add('on');
  }
  function weg() { bubble.classList.remove('on'); }

  function konfetti(x, y) {
    if (still || !window.confetti) return;
    confetti({ particleCount: 70, spread: 75, startVelocity: 32, zIndex: 40, origin: { x: x / innerWidth, y: y / innerHeight },
      colors: ['#ffc928', '#ff5b6e', '#35e0a1', '#3038f5', '#ffffff'] });
  }

  /* ---------- Ablauf ---------- */
  var ABLAUF = [['wink', 4], ['such', 6], ['tippt', 4.5], ['fund', 9]];
  var schritt = 0, rest = 4, modus = 'wink', sprung = 0;
  var x = innerWidth + 200, y = innerHeight * .8, h = 300, ziel = innerWidth * .8, richtung = -1, blick = 1;

  function starte(m, dauer) {
    modus = m; rest = dauer; weg();
    if (m === 'wink') { zeige('winkt'); sage('Hallo! Ich bin dein Spar-Fuchs.', 'Tipp mich an, dann suche ich.'); }
    if (m === 'such') zeige('geht');
    if (m === 'tippt') zeige('sitzt');
    if (m === 'fund') {
      zeige('jubelt');
      var d = deal();
      if (d) {
        var preis = d.price ? d.price.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' }) : '';
        sage(d.listPrice && d.listPrice > d.price ? 'Rabatt gefunden!' : 'Angebot gefunden!', d.title + (preis ? ' – ' + preis : ''), d);
        konfetti(x, y - h * .7);
      } else sage('Ich suche noch …', 'Sobald ein geprüftes Angebot da ist, sage ich Bescheid.');
    }
  }
  function rufe() { schritt = 3; starte('fund', 9); }
  knopf.addEventListener('click', rufe);
  $('#ask').addEventListener('click', rufe);

  var maus = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointermove', function (e) { maus.x = e.clientX; maus.y = e.clientY; }, { passive: true });

  document.querySelectorAll('.muenze').forEach(function (m) {
    m.addEventListener('click', function () {
      var r = m.getBoundingClientRect();
      konfetti(r.left + r.width / 2, r.top + r.height / 2);
      m.animate([{ rotate: 'y 0deg' }, { rotate: 'y 1080deg' }], { duration: 1100, easing: 'cubic-bezier(.2,.8,.3,1)' });
    });
  });

  var versteckt = false;
  toggle.addEventListener('click', function () {
    versteckt = !versteckt; fuchs.hidden = versteckt; weg();
    toggle.textContent = versteckt ? 'Fuchs zeigen' : 'Fuchs ausblenden';
  });
  toggle.hidden = false;

  /* ---------- Bild für Bild ---------- */
  var vorher = performance.now(), zeit = 0, lief = false, breite = 0;
  function bild(jetzt) {
    var dt = Math.min((jetzt - vorher) / 1000, .05); vorher = jetzt; zeit += dt;
    var W = document.documentElement.clientWidth, H = innerHeight, eng = W < 860;
    var s = slot.getBoundingClientRect(), imHero = s.bottom > H * .45;
    var tx, ty, th;
    if (imHero) {
      th = Math.min(s.height * (eng ? .68 : .62), s.width * .9);
      tx = s.left + s.width / 2; ty = s.bottom - s.height * (eng ? .17 : .13);
      if (modus === 'such') tx += Math.sin(zeit * .9) * s.width * .2;
    } else {
      th = eng ? 108 : 180; ty = H - 10;
      if (modus === 'such') {
        ziel += richtung * 70 * dt;
        if (ziel < W * .55) richtung = 1;
        if (ziel > W - th * .5) richtung = -1;
      }
      ziel = Math.min(W - th * .5, Math.max(W * .5, ziel)); tx = ziel;
    }
    var dx = tx - x, weit = Math.hypot(dx, ty - y), k = 1 - Math.exp(-dt * (still ? 60 : 3.6));
    x += dx * k; y += imHero && Math.abs(ty - y) < 140 ? ty - y : (ty - y) * k; h += (th - h) * k;
    var laeuft = !still && weit > 70;

    if (!still) {
      if (laeuft) { zeige('geht'); weg(); lief = true; }
      else if (lief) { lief = false; starte(modus, rest); }
      else if ((rest -= dt) <= 0 && !bubble.matches(':hover')) {
        schritt = (schritt + 1) % ABLAUF.length; starte(ABLAUF[schritt][0], ABLAUF[schritt][1]);
      }
    }

    var geht = laeuft || (modus === 'such' && !still);
    if (laeuft) blick = dx < 0 ? -1 : 1;
    else if (modus === 'such') blick = imHero ? (Math.cos(zeit * .9) < 0 ? -1 : 1) : richtung;
    else blick = 1;

    var hops = 0, neig = 0, atem = 1;
    if (geht) { /* Die Schritte kommen aus der Animation selbst. */ }
    else if (!still) {
            neig = Math.max(-4, Math.min(4, (maus.x - x) / 140));       // lehnt sich zum Zeiger
    }
    sprung = Math.max(0, sprung - dt * 1.1);
    

    for (var n in bilder) bilder[n].style.height = h * HOEHE[n] + 'px';
    var w = document.querySelector('.schritte'); if (w) { var q = w.getBoundingClientRect(); fuchs.style.visibility = q.top < H * .8 && q.bottom > H * .35 ? 'hidden' : ''; if (fuchs.style.visibility) weg(); }
    fuchs.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    knopf.style.transform = 'translate(-50%,' + (-hops) + 'px) rotate(' + neig + 'deg) scale(' + blick + ',' + atem + ')';
    knopf.style.width = h * .9 + 'px'; knopf.style.height = h + 'px';
    fuchs.style.setProperty('--schatten', h * .62 * (1 - hops / h) + 'px');

    var bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    var bl = x - bw / 2, bt = y - h * (modus === 'fund' ? 1.2 : 1.04) - bh;
    if (imHero) bt = Math.min(y + 14, H - bh - 8);   // unter dem Fuchs, verdeckt ihn nie
    bubble.style.left = Math.max(12, Math.min(W - bw - 12, bl)) + 'px';
    bubble.style.top = Math.max(80, bt) + 'px';
    bubble.style.visibility = versteckt ? 'hidden' : '';
    requestAnimationFrame(bild);
  }
  starte('wink', 4);
  requestAnimationFrame(bild);
})();
