/* ganbaaelmer studio: the language switch, the gallery and its lightbox, panels that appear, the tilt of the hero picture. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ language */

  var TITLES = {
    en: 'ganbaaelmer studio — independent games · False Papers',
    mn: 'ganbaaelmer studio — бие даасан тоглоомын студи · False Papers'
  };

  function storedLanguage() {
    try { return window.localStorage.getItem('lang'); } catch (e) { return null; }
  }

  function setLanguage(lang, remember) {
    if (lang !== 'en' && lang !== 'mn') { lang = 'en'; }
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    document.title = TITLES[lang];
    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', buttons[i].getAttribute('data-set-lang') === lang ? 'true' : 'false');
    }
    if (remember) {
      try { window.localStorage.setItem('lang', lang); } catch (e) { /* a private window: the choice lasts for this visit */ }
    }
    var open = document.getElementById('lightbox');
    if (open && !open.hidden) { showShot(current); }
  }

  // ?lang=mn in the address opens the page in Mongolian (a link to share); otherwise the visitor's last choice, then the browser's.
  var asked = null;
  try { asked = new URLSearchParams(window.location.search).get('lang'); } catch (e) { asked = null; }
  var first = (asked === 'mn' || asked === 'en') ? asked : storedLanguage();
  if (!first) {
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    first = /^mn\b/i.test(nav) ? 'mn' : 'en';
  }
  setLanguage(first, false);

  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-set-lang]');
    if (button) { setLanguage(button.getAttribute('data-set-lang'), true); }
  });

  /* ------------------------------------------------------------------ gallery */

  var SHOTS = [
    { id: 'window',  en: 'At the window: is this a real client, or the police?', mn: 'Цонхон дээр: энэ жинхэнэ үйлчлүүлэгч үү, цагдаа уу?' },
    { id: 'desk',    en: 'The desk: type every line, strike the right seal, hand it over.', mn: 'Ширээ: мөр бүрийг бичиж, зөв тамга дарж, хүлээлгэн өг.' },
    { id: 'signing', en: 'Trace the registrar’s signature by hand.', mn: 'Бүртгэгчийн гарын үсгийг гараараа дуурай.' },
    { id: 'patrol',  en: 'A patrol is coming: hide the paper under the newspaper.', mn: 'Эргүүл ирж байна: цаасаа сониноор далдал.' },
    { id: 'arrest',  en: 'Serve the police, and the sergeant names his price.', mn: 'Цагдаад үйлчилбэл түрүүч үнээ хэлнэ.' },
    { id: 'control', en: 'A country of papers: no bread, no work, no travel without a stamp.', mn: 'Цаасны улс: тамгагүй бол талх ч, ажил ч, аялал ч үгүй.' },
    { id: 'kiosk',   en: 'Keys, stamps, newspapers — and false papers under the counter.', mn: 'Түлхүүр, тамга, сонин. Лангууны доор хуурамч бичиг.' },
    { id: 'ledger',  en: 'The Central Ledger finds every false paper, one town a night.', mn: 'Төв бүртгэл шөнө бүр нэг хотын хуурамч бичгийг илрүүлнэ.' },
    { id: 'town',    en: 'Twelve towns down one railway line, each with its own street.', mn: 'Нэг төмөр замын дагуу арван хоёр хот, хот бүр өөрийн гудамжтай.' },
    { id: 'train',   en: 'Every night, the train to the next town.', mn: 'Шөнө бүр галт тэргээр дараагийн хот руу.' },
    { id: 'plane',   en: 'The last foreign plane leaves from the capital.', mn: 'Гадаадын сүүлчийн онгоц нийслэлээс хөөрнө.' },
    { id: 'escape',  en: 'When the police come, out by the back door.', mn: 'Цагдаа ирэхэд арын хаалгаар гар.' }
  ];

  var gallery = document.getElementById('gallery');
  if (gallery) {
    SHOTS.forEach(function (shot, index) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'shot glass reveal';
      button.setAttribute('data-index', String(index));

      var frame = document.createElement('span');
      frame.className = 'shot__frame';
      var img = document.createElement('img');
      img.src = 'assets/img/shots/' + shot.id + '_s.jpg';
      img.width = 720;
      img.height = 405;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = shot.en;
      frame.appendChild(img);
      button.appendChild(frame);

      var caption = document.createElement('span');
      caption.className = 'shot__caption';
      ['en', 'mn'].forEach(function (lang) {
        var words = document.createElement('span');
        words.setAttribute('data-l', lang);
        words.textContent = shot[lang];
        caption.appendChild(words);
      });
      button.appendChild(caption);
      gallery.appendChild(button);
    });

    gallery.addEventListener('click', function (event) {
      var button = event.target.closest('.shot');
      if (button) { openShot(Number(button.getAttribute('data-index')), button); }
    });
  }

  /* ------------------------------------------------------------------ lightbox */

  var box = document.getElementById('lightbox');
  var boxImg = box ? box.querySelector('img') : null;
  var boxCaption = box ? box.querySelector('.lightbox__caption') : null;
  var current = 0;
  var opener = null;

  function showShot(index) {
    current = (index + SHOTS.length) % SHOTS.length;
    var shot = SHOTS[current];
    var lang = root.getAttribute('data-lang') === 'mn' ? 'mn' : 'en';
    boxImg.src = 'assets/img/shots/' + shot.id + '.jpg';
    boxImg.alt = shot[lang];
    boxCaption.textContent = shot[lang] + '  ·  ' + (current + 1) + ' / ' + SHOTS.length;
  }

  function openShot(index, from) {
    if (!box) { return; }
    opener = from || null;
    showShot(index);
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    box.querySelector('.lightbox__close').focus();
  }

  function closeShot() {
    if (!box || box.hidden) { return; }
    box.hidden = true;
    document.body.style.overflow = '';
    if (opener) { opener.focus(); }
  }

  if (box) {
    box.addEventListener('click', function (event) {
      if (event.target.closest('.lightbox__close') || event.target === box) { closeShot(); }
      else if (event.target.closest('.lightbox__prev')) { showShot(current - 1); }
      else if (event.target.closest('.lightbox__next')) { showShot(current + 1); }
    });
    document.addEventListener('keydown', function (event) {
      if (box.hidden) { return; }
      if (event.key === 'Escape') { closeShot(); }
      else if (event.key === 'ArrowLeft') { showShot(current - 1); }
      else if (event.key === 'ArrowRight') { showShot(current + 1); }
      else if (event.key === 'Tab') {
        // Keep the keyboard inside the open picture.
        var stops = box.querySelectorAll('button');
        var firstStop = stops[0], lastStop = stops[stops.length - 1];
        if (event.shiftKey && document.activeElement === firstStop) { event.preventDefault(); lastStop.focus(); }
        else if (!event.shiftKey && document.activeElement === lastStop) { event.preventDefault(); firstStop.focus(); }
      }
    });
    // A swipe on a phone goes to the next or the previous picture.
    var touchX = null;
    box.addEventListener('touchstart', function (event) { touchX = event.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (event) {
      if (touchX === null) { return; }
      var dx = event.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) { showShot(current + (dx < 0 ? 1 : -1)); }
      touchX = null;
    });
  }

  /* ------------------------------------------------------------------ panels appear as they come into view */

  var panels = document.querySelectorAll('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          seen.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var p = 0; p < panels.length; p++) {
      // Panels side by side come in one after another.
      var siblings = panels[p].parentNode ? panels[p].parentNode.querySelectorAll(':scope > .reveal') : [];
      var order = Array.prototype.indexOf.call(siblings, panels[p]);
      if (order > 0) { panels[p].style.transitionDelay = Math.min(order, 5) * 70 + 'ms'; }
      seen.observe(panels[p]);
    }
    // A safety net: whatever is on the screen a moment after the page has loaded is shown, observer or not.
    window.addEventListener('load', function () {
      window.setTimeout(function () {
        var tall = window.innerHeight || document.documentElement.clientHeight;
        for (var k = 0; k < panels.length; k++) {
          var rect = panels[k].getBoundingClientRect();
          if (rect.top < tall && rect.bottom > 0) { panels[k].classList.add('is-in'); }
        }
      }, 1200);
    });
  } else {
    for (var q = 0; q < panels.length; q++) { panels[q].classList.add('is-in'); }
  }

  /* ------------------------------------------------------------------ the navigation bar firms up once the page scrolls */

  var bar = document.querySelector('.nav');
  function onScroll() { if (bar) { bar.classList.toggle('is-scrolled', window.scrollY > 24); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------------ the hero picture leans towards the pointer */

  var card = document.querySelector('[data-tilt]');
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (card && finePointer && !reduceMotion) {
    card.addEventListener('pointermove', function (event) {
      var r = card.getBoundingClientRect();
      var x = (event.clientX - r.left) / r.width - 0.5;
      var y = (event.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', function () {
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    });
  }
})();
