/* ganbaaelmer studio: the language switch, the gallery and its lightbox, panels that appear, the tilt of the hero picture. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ language */

  // Ten languages (the game's own). The page is written in English; another language's words come from
  // assets/i18n/<code>.json, keyed as the page's elements are (data-i18n). Whatever a dictionary lacks stays English.
  var LANGS = ['en', 'mn', 'zh-Hans', 'ru', 'es', 'pt-BR', 'de', 'ja', 'fr', 'ko'];
  var english = [];
  var keyed = document.querySelectorAll('[data-i18n]');
  for (var k = 0; k < keyed.length; k++) {
    english.push([keyed[k], keyed[k].getAttribute('data-i18n'), keyed[k].innerHTML]);
  }
  var titleEnglish = document.title;
  var words = {};
  var picker = document.getElementById('lang');

  function say(key, fallback) {
    return Object.prototype.hasOwnProperty.call(words, key) ? words[key] : fallback;
  }

  function storedLanguage() {
    try { return window.localStorage.getItem('lang'); } catch (e) { return null; }
  }

  function apply(lang) {
    root.setAttribute('lang', lang);
    root.setAttribute('data-lang', lang);
    for (var i = 0; i < english.length; i++) {
      english[i][0].innerHTML = say(english[i][1], english[i][2]);
    }
    document.title = say('doc-title', titleEnglish);
    if (picker) { picker.value = lang; }
    captionShots();
    var open = document.getElementById('lightbox');
    if (open && !open.hidden) { showShot(current); }
  }

  function setLanguage(lang, remember) {
    if (LANGS.indexOf(lang) < 0) { lang = 'en'; }
    if (remember) {
      try { window.localStorage.setItem('lang', lang); } catch (e) { /* a private window: the choice lasts for this visit */ }
    }
    if (lang === 'en') {
      words = {};
      apply('en');
      return;
    }
    fetch('assets/i18n/' + lang + '.json')
      .then(function (answer) { return answer.ok ? answer.json() : {}; })
      .then(function (found) { words = found || {}; apply(lang); })
      .catch(function () { words = {}; apply('en'); });
  }

  // The browser's language, as one of the ten: zh is Simplified Chinese, pt is Brazilian Portuguese.
  function fromBrowser() {
    var wanted = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < wanted.length; i++) {
      var code = String(wanted[i] || '').toLowerCase();
      if (/^zh/.test(code)) { return 'zh-Hans'; }
      if (/^pt/.test(code)) { return 'pt-BR'; }
      var two = code.slice(0, 2);
      for (var j = 0; j < LANGS.length; j++) {
        if (LANGS[j] === two) { return two; }
      }
    }
    return 'en';
  }

  /* ------------------------------------------------------------------ gallery */

  // Six pictures (the owner, 2026-11-30: "six good ones are enough"), each with a few words (shot-<id> in the dictionaries).
  var SHOTS = [
    { id: 'window-dusk', en: 'The view from your kiosk' },
    { id: 'ledger',      en: 'The Central Ledger' },
    { id: 'town',        en: 'Twelve towns, one railway' },
    { id: 'train',       en: 'The night train' },
    { id: 'escape',      en: 'Out by the back door' },
    { id: 'plane',       en: 'The last plane out' }
  ];

  function captionOf(shot) {
    return say('shot-' + shot.id, shot.en);
  }

  function captionShots() {
    var captions = document.querySelectorAll('.shot');
    for (var i = 0; i < captions.length && i < SHOTS.length; i++) {
      var words = captions[i].querySelector('.shot__caption');
      var img = captions[i].querySelector('img');
      if (words) { words.textContent = captionOf(SHOTS[i]); }
      if (img) { img.alt = captionOf(SHOTS[i]); }
    }
  }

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
      caption.textContent = shot.en;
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
    boxImg.src = 'assets/img/shots/' + shot.id + '.jpg';
    boxImg.alt = captionOf(shot);
    boxCaption.textContent = captionOf(shot) + '  ·  ' + (current + 1) + ' / ' + SHOTS.length;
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

  /* ------------------------------------------------------------------ the first language */

  var asked = null;
  try { asked = new URLSearchParams(window.location.search).get('lang'); } catch (e) { asked = null; }
  setLanguage(LANGS.indexOf(asked) >= 0 ? asked : (storedLanguage() || fromBrowser()), false);
  if (picker) {
    picker.addEventListener('change', function () { setLanguage(picker.value, true); });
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
