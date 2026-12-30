/* ==========================================================================
   STAGY — Page détail d'une offre (offre.html?id=…)
   ========================================================================== */
(function () {
  'use strict';

  var S = window.STAGY;
  var STORE = window.STAGY_STORE;

  function list(items, empty) {
    if (!items || !items.length) { return '<p class="muted small">' + S.esc(empty) + '</p>'; }
    return '<ul class="detail-list">' + items.map(function (i) { return '<li>' + S.esc(i) + '</li>'; }).join('') + '</ul>';
  }

  S.init.offre = function () {
    var main = document.querySelector('[data-offer-main]');
    if (!main || main.dataset.rendered) { return; }

    var qs = window.location.search;
    if (!qs && window.location.hash.indexOf('?') > -1) { qs = window.location.hash.slice(window.location.hash.indexOf('?')); }
    var params = new URLSearchParams(qs);
    var id = params.get('id') || params.get('offre') || '';
    var offer = id ? STORE.getOffer(id) : null;

    var head = document.querySelector('[data-offer-page]');
    var layout = document.querySelector('[data-offer-layout]');
    var missing = document.querySelector('[data-offer-missing]');

    if (!offer || !offer.online) {
      if (layout) { layout.hidden = true; }
      if (head) { head.hidden = true; }
      if (missing) { missing.hidden = false; }
      var similarWrap = document.querySelector('[data-offer-similar-wrap]');
      if (similarWrap) { similarWrap.hidden = true; }
      return;
    }

    main.dataset.rendered = '1';
    document.title = offer.title + ' — ' + offer.org + ' | STAGY';
    var crumb = document.querySelector('[data-crumb-offer]');
    if (crumb) { crumb.textContent = offer.title; }

    var pillClass = offer.type === 'emploi' ? 'pill pill--navy' : 'pill';

    if (head) {
      head.innerHTML =
        '<div class="page-head__inner">' +
          '<div>' +
            '<p class="eyebrow">' + S.esc(offer.sector) + ' · ' + S.typeLabel(offer.type) + '</p>' +
            '<h1 style="font-size:clamp(1.9rem,1.4rem+2vw,2.9rem)">' + S.esc(offer.title) + '</h1>' +
            '<p class="muted" style="font-size:1.05rem;margin:0">' + S.esc(offer.org) + ' — ' + S.esc(offer.city) + '</p>' +
          '</div>' +
          '<div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
              '<span class="' + pillClass + '">' + S.typeLabel(offer.type) + '</span>' +
              (offer.contract && offer.contract !== S.typeLabel(offer.type) ? '<span class="pill pill--ghost">' + S.esc(offer.contract) + '</span>' : '') +
              '<span class="small muted" style="align-self:center">Publiée le ' + S.formatDate(offer.published) + '</span>' +
            '</div>' +
            '<a class="btn-x btn-gold" href="candidature.html?offre=' + encodeURIComponent(offer.id) + '">Postuler à cette offre</a>' +
          '</div>' +
        '</div>';
    }

    main.innerHTML =
      '<h2 style="font-size:1.35rem">Le poste</h2>' +
      '<p style="font-size:1.02rem;color:var(--muted)">' + S.esc(offer.summary) + '</p>' +
      '<h2 style="font-size:1.35rem;margin-top:32px">Missions</h2>' +
      list(offer.missions, 'Les missions seront précisées lors de l’entretien.') +
      '<h2 style="font-size:1.35rem;margin-top:32px">Profil recherché</h2>' +
      list(offer.profile, 'Aucun profil type : votre motivation compte autant que votre expérience.') +
      '<div class="offer-apply-band">' +
        '<div>' +
          '<strong>Cette offre vous intéresse ?</strong>' +
          '<p class="small muted" style="margin:4px 0 0">Votre candidature nous arrive directement, avec l’offre déjà renseignée.</p>' +
        '</div>' +
        '<a class="btn-x btn-gold" href="candidature.html?offre=' + encodeURIComponent(offer.id) + '">Déposer ma candidature</a>' +
      '</div>' +
      '<p class="small muted" style="margin-top:20px">Référence de l’offre : <span class="mono">' + S.esc(offer.id) + '</span>. Une question sur ce poste ? <a href="contact.html" style="text-decoration:underline">Écrivez-nous</a>.</p>';

    var side = document.querySelector('[data-offer-side]');
    if (side) {
      side.innerHTML =
        '<div class="aside-card">' +
          '<h3 style="font-size:1rem;margin-bottom:14px">Informations pratiques</h3>' +
          '<dl class="detail-meta" style="grid-template-columns:1fr;margin:0">' +
            '<div><dt>Contrat</dt><dd>' + S.esc(offer.contract) + '</dd></div>' +
            '<div><dt>Durée</dt><dd>' + S.esc(offer.duration || 'À définir') + '</dd></div>' +
            '<div><dt>Prise de poste</dt><dd>' + S.esc(offer.start || 'À définir') + '</dd></div>' +
            '<div><dt>Rémunération</dt><dd>' + S.esc(offer.pay || 'À définir avec l’établissement') + '</dd></div>' +
            '<div><dt>Ville</dt><dd>' + S.esc(offer.city) + '</dd></div>' +
            '<div><dt>Secteur</dt><dd>' + S.esc(offer.sector) + '</dd></div>' +
          '</dl>' +
        '</div>' +
        '<div class="aside-card aside-card--navy">' +
          '<p class="eyebrow">Le tarif</p>' +
          '<p style="margin:0 0 8px"><strong style="font-family:var(--font-display);font-size:1.6rem;color:var(--gold)">149 DH</strong></p>' +
          '<p class="small" style="margin:0;color:rgba(250,247,241,.75)">Payés uniquement à l’acceptation d’une offre d’emploi. Déposer une candidature est gratuit.</p>' +
        '</div>' +
        '<div class="aside-card">' +
          '<h3 style="font-size:1rem;margin-bottom:8px">Besoin d’aide ?</h3>' +
          '<p class="small muted" style="margin-bottom:12px">Lun–Ven, 9 h – 18 h.</p>' +
          '<a class="link-arrow" href="tel:+212522222622">0522 22 26 22</a>' +
        '</div>';
    }

    /* Offres similaires */
    var similarWrap = document.querySelector('[data-offer-similar-wrap]');
    var similar = STORE.getOffers().filter(function (o) {
      return o.online && o.id !== offer.id && (o.sector === offer.sector || o.city === offer.city);
    }).slice(0, 3);
    if (similarWrap && similar.length) {
      similarWrap.hidden = false;
      var grid = document.querySelector('[data-offer-similar]');
      if (grid) {
        grid.innerHTML = similar.map(function (o) { return S.offerCard(o); }).join('');
        S.bindOfferCards(grid);
      }
    }
  };
})();
