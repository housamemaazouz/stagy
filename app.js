/* ==========================================================================
   STAGY — Scripts communs (navigation, animations, rendu des offres)
   ========================================================================== */
window.STAGY = window.STAGY || {};

(function () {
  'use strict';

  var S = window.STAGY;

  /* ---------------- Utilitaires ---------------- */

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  function formatDate(iso) {
    if (!iso) { return ''; }
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return iso; }
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatDateShort(iso) {
    if (!iso) { return ''; }
    var d = new Date(iso);
    if (isNaN(d.getTime())) { return iso; }
    return ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + '/' + d.getFullYear();
  }

  function typeLabel(type) { return type === 'emploi' ? 'Emploi' : 'Stage'; }

  function trimText(text, max) {
    var value = String(text || '');
    if (value.length <= max) { return value; }
    var cut = value.slice(0, max);
    var space = cut.lastIndexOf(' ');
    return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.]+$/, '') + '…';
  }

  var toastTimer = null;
  function toast(message) {
    var el = $('[data-toast]');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast-x';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('data-toast', '');
      document.body.appendChild(el);
    }
    el.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/></svg><span>' + esc(message) + '</span>';
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 4200);
  }

  S.$ = $;
  S.$$ = $$;
  S.esc = esc;
  S.formatDate = formatDate;
  S.formatDateShort = formatDateShort;
  S.toast = toast;
  S.typeLabel = typeLabel;

  /* ---------------- Carte d'offre ---------------- */

  S.offerCard = function (offer, options) {
    options = options || {};
    var pillClass = offer.type === 'emploi' ? 'pill pill--navy' : 'pill';
    return '' +
      '<article class="offer-card" data-offer-card="' + esc(offer.id) + '">' +
        '<div class="offer-card__top">' +
          '<span class="' + pillClass + '">' + typeLabel(offer.type) + '</span>' +
          '<span class="small muted">' + esc(offer.city) + '</span>' +
        '</div>' +
        '<h3>' + esc(offer.title) + '</h3>' +
        '<p class="offer-card__org">' + esc(offer.org) + '</p>' +
        '<p class="small muted" style="margin:0 0 14px">' + esc(trimText(offer.summary, 118)) + '</p>' +
        '<div class="offer-card__meta">' +
          '<span>' + iconPin() + esc(offer.contract) + '</span>' +
          '<span>' + iconClock() + esc(offer.duration || 'À définir') + '</span>' +
          '<span>' + iconBrief() + esc(offer.sector) + '</span>' +
        '</div>' +
        '<span class="offer-card__cta">Voir l’offre' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>' +
        '</span>' +
      '</article>';
  };

  function iconPin() {
    return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
  }
  function iconClock() {
    return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 16 14"/></svg>';
  }
  function iconBrief() {
    return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>';
  }

  /* ---------------- Navigation ---------------- */

  function initHeader() {
    var header = $('#siteHeader');
    if (header) {
      var onScroll = function () {
        header.classList.toggle('is-stuck', window.scrollY > 8);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    var toggle = $('[data-nav-toggle]');
    var menu = $('#mobileMenu');
    if (toggle && menu) {
      var setOpen = function (open) {
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        menu.classList.toggle('is-open', open);
        document.body.classList.toggle('nav-open', open);
      };
      toggle.addEventListener('click', function () {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('is-open')) {
          setOpen(false);
          toggle.focus();
        }
      });
      $$('a', menu).forEach(function (a) {
        a.addEventListener('click', function () { setOpen(false); });
      });
    }

    /* Sélecteur de langue (français uniquement pour le moment) */
    var lang = $('[data-lang-switch]');
    if (lang) {
      var btn = $('[data-lang-toggle]', lang);
      var close = function () {
        lang.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      };
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = !lang.classList.contains('is-open');
        lang.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', function (e) {
        if (!lang.contains(e.target)) { close(); }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { close(); }
      });
      $$('[data-lang]', lang).forEach(function (item) {
        item.addEventListener('click', function () {
          var code = item.getAttribute('data-lang');
          if (code === 'fr') { close(); return; }
          toast('La version arabe du site sera disponible prochainement.');
          close();
        });
      });
    }

    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ---------------- Animations à l'apparition ---------------- */

  function initReveal() {
    var items = $$('.reveal:not(.is-visible)');
    if (!items.length) { return; }
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    /* Filet de sécurité : rien ne doit rester invisible. */
    setTimeout(function () {
      items.forEach(function (el) { el.classList.add('is-visible'); });
    }, 1500);
  }

  /* ---------------- Page d'accueil ---------------- */

  function renderFeatured() {
    var wrap = $('[data-featured-offers]');
    if (!wrap) { return; }
    var offers = window.STAGY_STORE.getOffers().filter(function (o) { return o.online; });
    var featured = offers.filter(function (o) { return o.featured; });
    if (featured.length < 3) {
      featured = featured.concat(offers.filter(function (o) { return featured.indexOf(o) === -1; }));
    }
    featured = featured.slice(0, 3);
    if (!featured.length) {
      wrap.innerHTML = '<p class="muted">Aucune offre n’est publiée pour le moment.</p>';
      return;
    }
    wrap.innerHTML = featured.map(function (o) {
      return S.offerCard(o);
    }).join('');
    bindOfferCards(wrap);
  }

  function renderTestimonials() {
    var wrap = $('[data-testimonials]');
    if (!wrap) { return; }
    wrap.innerHTML = window.STAGY_DATA.testimonials.map(function (t, i) {
      return '<figure class="testimonial reveal" data-delay="' + (i + 1) + '">' +
        '<blockquote class="testimonial__quote" style="margin:0 0 24px">' + esc(t.quote) + '</blockquote>' +
        '<figcaption class="testimonial__who">' +
          '<span class="avatar" aria-hidden="true">' + esc(t.initials) + '</span>' +
          '<span><span class="testimonial__name">' + esc(t.name) + '</span><br><span class="testimonial__role">' + esc(t.role) + '</span></span>' +
        '</figcaption>' +
      '</figure>';
    }).join('');
    initReveal();
  }

  /* ---------------- Ouverture d'une offre ---------------- */

  function bindOfferCards(scope) {
    $$('[data-offer-card]', scope || document).forEach(function (card) {
      if (card.dataset.bound) { return; }
      card.dataset.bound = '1';
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      var open = function () {
        var id = card.getAttribute('data-offer-card');
        if (S.openOffer) { S.openOffer(id); }
        else { window.location.href = 'offres.html?offre=' + encodeURIComponent(id); }
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  }
  S.bindOfferCards = bindOfferCards;

  /* ---------------- Démarrage ---------------- */

  S.init = S.init || {};
  S._booted = {};

  S.boot = function (page) {
    initHeader();
    if (!S._shared) {
      S._shared = true;
      window.STAGY_STORE.seed();
    }
    var name = page || document.body.getAttribute('data-page') || 'index';
    if (name === 'index') {
      renderFeatured();
      renderTestimonials();
      var online = window.STAGY_STORE.getOffers().filter(function (o) { return o.online; }).length;
      $$('[data-count-offers-hero]').forEach(function (el) { el.textContent = online; });
    }
    if (S.init[name]) { S.init[name](); }
    initReveal();
  };

  document.addEventListener('DOMContentLoaded', function () {
    S.boot(document.body.getAttribute('data-page'));
  });
})();
