/* ==========================================================================
   VISUAL STORY 2026 — builds the page from assets/js/packages.js
   Nothing here needs editing to change prices. Edit packages.js instead.
   ========================================================================== */

(function () {
  'use strict';

  var D = window.VS;
  var PACKAGES = D.PACKAGES;
  var CATEGORIES = D.CATEGORIES;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(n) {
    return D.CURRENCY + n.toLocaleString('en-US');
  }

  function packagesIn(catId) {
    return PACKAGES.filter(function (p) { return p.cat === catId; });
  }

  /* One price if a group has one package, otherwise lowest to highest. */
  function range(list) {
    var prices = list.map(function (p) { return p.price; });
    var lo = Math.min.apply(null, prices);
    var hi = Math.max.apply(null, prices);
    return lo === hi ? money(lo) : money(lo) + ' – ' + money(hi);
  }

  function whatsapp(message) {
    return 'https://wa.me/' + D.WHATSAPP + '?text=' + encodeURIComponent(message);
  }

  /* ---- photographs and reels --------------------------------------------- */

  function renderPhotos(name, rows) {
    var host = document.querySelector('[data-photos="' + name + '"]');
    if (!host) return;
    host.innerHTML = rows.map(function (row) {
      return '<div class="work__row">' + row.map(function (p) {
        return '<img' + (p.wide ? ' class="wide" width="1400" height="933"' : ' width="933" height="1400"') +
          ' src="assets/img/work/' + esc(p.file) + '" alt="' + esc(p.alt) + '" loading="lazy">';
      }).join('') + '</div>';
    }).join('');
  }

  function renderReels() {
    var host = document.querySelector('[data-reels]');
    if (!host) return;
    host.innerHTML = D.REELS.map(function (r) {
      return '<li><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' +
        '<span class="reel__pic"><img src="assets/img/reels/' + esc(r.file) + '" alt=""></span>' +
        '<span class="reel__title">' + esc(r.title) + '</span></a></li>';
    }).join('');
  }

  /* ---- the price index above the packages --------------------------------
     Four rows, four numbers, right-aligned: every group priced at a glance
     before you have read a single package name. */

  function renderIndex() {
    var host = document.querySelector('[data-index]');
    if (!host) return;

    host.innerHTML = CATEGORIES.map(function (c) {
      var list = packagesIn(c.id);
      return (
        '<a href="#' + c.id + '">' +
        '<span class="index__label">' +
        '<span class="index__name">' + esc(c.name) + '</span>' +
        '<span class="index__n">' + list.length +
        (list.length === 1 ? ' package' : ' packages') + '</span>' +
        '</span>' +
        '<span class="index__p">' + range(list) + '</span>' +
        '</a>'
      );
    }).join('');
  }

  /* ---- one entry per package, nothing hidden ----------------------------
     Name and price share a baseline; the price is set in tabular figures, so
     every number in a column lines up by itself. */

  function renderCategories() {
    CATEGORIES.forEach(function (c) {
      var host = document.querySelector('[data-cat="' + c.id + '"]');
      if (!host) return;

      host.innerHTML = packagesIn(c.id).map(function (p) {
        return (
          '<article class="item" id="' + esc(p.id) + '">' +
          '<div class="item__head">' +
          '<h3 class="item__name">' + esc(p.name) + '</h3>' +
          '<p class="item__price">' + money(p.price) +
          (p.priceSuffix ? '<small>' + esc(p.priceSuffix) + '</small>' : '') +
          '</p>' +
          '</div>' +
          '<p class="item__blurb">' + esc(p.blurb) + '</p>' +
          '<ul class="item__inc">' + p.includes.map(function (line) {
            return '<li>' + esc(line) + '</li>';
          }).join('') + '</ul>' +
          (p.note ? '<p class="item__note">' + esc(p.note) + '</p>' : '') +
          '<a class="item__ask" target="_blank" rel="noopener" aria-label="Book ' + esc(p.name) +
          ' on WhatsApp" href="' +
          esc(whatsapp('Hello Visual Story, I would like to book ' + p.name + ' (' + money(p.price) + '). My date is ')) +
          '">Book this package</a>' +
          '</article>'
        );
      }).join('');
    });
  }

  /* ---- experience & terms ----------------------------------------------- */

  function renderExperience() {
    var host = document.querySelector('[data-experience]');
    if (!host) return;
    host.innerHTML = D.EXPERIENCE.map(function (i) {
      return '<li>' + esc(i) + '</li>';
    }).join('');
  }

  function renderTerms() {
    var host = document.querySelector('[data-terms]');
    if (!host) return;
    host.innerHTML = D.TERMS.map(function (t) {
      return '<div><dt>' + esc(t.term) + '</dt><dd>' + esc(t.text) + '</dd></div>';
    }).join('');
  }

  /* ---- which section am I in ---------------------------------------------
     The observation band is a thin strip across the middle of the screen, so
     usually one section is inside it and sometimes none — while the hero fills
     the screen, nothing in the masthead should be marked. */

  function wireNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.top nav a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    var sections = links.map(function (a) {
      return document.getElementById(a.getAttribute('href').slice(1));
    });
    var inBand = [];

    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var at = inBand.indexOf(e.target);
        if (e.isIntersecting && at < 0) inBand.push(e.target);
        if (!e.isIntersecting && at > -1) inBand.splice(at, 1);
      });
      links.forEach(function (a, i) {
        if (inBand.indexOf(sections[i]) > -1) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { if (s) obs.observe(s); });
  }

  /* ---- go ---------------------------------------------------------------- */

  function start() {
    renderPhotos('weddings', D.WEDDINGS);
    renderPhotos('portraits', D.PORTRAITS);
    renderReels();
    renderIndex();
    renderCategories();
    renderExperience();
    renderTerms();
    wireNav();

    document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
      a.href = whatsapp('Hello Visual Story, I would like to ask about a shoot.');
    });

    /* The masthead is clear over the hero photograph and solid after it. */
    var top = document.querySelector('.top');
    function shade() { top.classList.toggle('is-solid', window.scrollY > 40); }
    window.addEventListener('scroll', shade, { passive: true });
    shade();

    document.querySelectorAll('[data-count]').forEach(function (el) {
      el.textContent = PACKAGES.length;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
