// Mobiel menu
(function () {
  var knop = document.querySelector('.menuknop');
  var menu = document.getElementById('menu');
  if (!knop || !menu) return;
  knop.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    knop.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
})();

// Fotowissel in de hero (rustig; staat stil bij 'verminderde beweging')
(function () {
  var fotos = document.querySelectorAll('.hero__beeld img');
  if (fotos.length < 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var i = 0;
  setInterval(function () {
    fotos[i].classList.remove('zichtbaar');
    i = (i + 1) % fotos.length;
    fotos[i].classList.add('zichtbaar');
  }, 6000);
})();

// Beeldwissel (bijv. lichtplan op Lichtontwerp): wisselt rustig, swipen of stip aantikken wisselt, klik vergroot
function fdSwipe(el, links, rechts) {
  var x0 = null, y0 = null;
  el.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { x0 = null; return; }
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  el.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      el.dataset.geswiped = '1';
      setTimeout(function () { delete el.dataset.geswiped; }, 400);
      if (dx < 0) links(); else rechts();
    }
  });
  // een swipe mag niet ook als klik (vergroten) tellen
  el.addEventListener('click', function (e) {
    if (el.dataset.geswiped) { e.stopPropagation(); e.preventDefault(); }
  }, true);
}

(function () {
  document.querySelectorAll('.wissel').forEach(function (w) {
    var beelden = w.querySelectorAll('.wissel__beeld');
    var stippen = w.querySelectorAll('.wissel__stippen span');
    if (beelden.length < 2) return;
    var i = 0, timer = null;
    var rustig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function ga(n) {
      beelden[i].classList.remove('zichtbaar');
      if (stippen[i]) stippen[i].classList.remove('actief');
      i = (n + beelden.length) % beelden.length;
      beelden[i].classList.add('zichtbaar');
      if (stippen[i]) stippen[i].classList.add('actief');
    }
    function start() {
      if (rustig) return;
      clearInterval(timer);
      timer = setInterval(function () { ga(i + 1); }, 5000);
    }
    if (stippen[0]) stippen[0].classList.add('actief');
    stippen.forEach(function (s, n) {
      s.addEventListener('click', function () { ga(n); start(); });
    });
    fdSwipe(w, function () { ga(i + 1); start(); }, function () { ga(i - 1); start(); });
    start();
  });
})();

// Lightbox voor projectgalerijen
(function () {
  var knoppen = Array.prototype.slice.call(document.querySelectorAll('[data-groot]'));
  if (!knoppen.length) return;
  var dlg = document.createElement('dialog');
  dlg.className = 'lightbox';
  dlg.innerHTML = '<img alt=""><div class="lightbox__balk">' +
    '<button type="button" data-actie="vorige">Vorige</button>' +
    '<button type="button" data-actie="sluit">Sluiten</button>' +
    '<button type="button" data-actie="volgende">Volgende</button></div>';
  document.body.appendChild(dlg);
  var img = dlg.querySelector('img');
  var huidig = 0;
  function toon(n) {
    huidig = (n + knoppen.length) % knoppen.length;
    img.src = knoppen[huidig].getAttribute('data-groot');
    img.alt = knoppen[huidig].querySelector('img').alt;
  }
  knoppen.forEach(function (k, n) {
    k.addEventListener('click', function () { toon(n); dlg.showModal(); });
  });
  dlg.addEventListener('click', function (e) {
    var a = e.target.getAttribute('data-actie');
    if (a === 'vorige') toon(huidig - 1);
    else if (a === 'volgende') toon(huidig + 1);
    else if (a === 'sluit' || e.target === dlg) dlg.close();
  });
  fdSwipe(img, function () { toon(huidig + 1); }, function () { toon(huidig - 1); });
  document.addEventListener('keydown', function (e) {
    if (!dlg.open) return;
    if (e.key === 'ArrowLeft') toon(huidig - 1);
    if (e.key === 'ArrowRight') toon(huidig + 1);
  });
})();

// Projectfilter (Alle / Particulier / Zakelijk)
(function () {
  var knoppen = document.querySelectorAll('.filter__knop');
  var kaarten = document.querySelectorAll('#projectraster .kaart');
  if (!knoppen.length) return;
  function zet(f) {
    knoppen.forEach(function (k) { k.setAttribute('aria-pressed', k.dataset.filter === f ? 'true' : 'false'); });
    kaarten.forEach(function (k) { k.hidden = !(f === 'alle' || k.dataset.doel === f); });
  }
  knoppen.forEach(function (k) { k.addEventListener('click', function () { zet(k.dataset.filter); }); });
  var m = location.search.match(/filter=(particulier|zakelijk)/);
  if (m) zet(m[1]);
})();

// Oude WordPress-ankers op de homepage (fierdesign.nl/#interieur, /#lichtontwerp) doorsturen
(function () {
  var doelen = { '#interieur': 'interieurontwerp.html', '#lichtontwerp': 'lichtontwerp.html' };
  var doel = doelen[window.location.hash];
  if (doel && /(\/|index\.html)$/.test(window.location.pathname)) window.location.replace(doel);
})();
