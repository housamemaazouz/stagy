/* ==========================================================================
   STAGY — Page Offres : recherche, filtres, tri, détail
   ========================================================================== */
(function () {
  'use strict';

  var S = window.STAGY;
  var STORE = window.STAGY_STORE;
  var DATA = window.STAGY_DATA;

  var state = { q: '', type: '', sector: '', city: '', contract: '', sort: 'recent' };

  function fillSelects() {
    var sectors = {}, cities = {}, contracts = {};
    STORE.getOffers().forEach(function (o) {
      if (o.sector) { sectors[o.sector] = 1; }
      if (o.city) { cities[o.city] = 1; }
      if (o.contract) { contracts[o.contract] = 1; }
    });
    var fill = function (id, values, keep) {
      var sel = document.getElementById(id);
      if (!sel || sel.dataset.filled) { return; }
      Object.keys(values).sort().forEach(function (v) {
        var opt = document.createElement('option');
        opt.value = v;
        opt.textContent = v;
        sel.appendChild(opt);
      });
      sel.dataset.filled = '1';
    };
    fill('fSector', sectors);
    fill('fCity', cities);
    fill('fContract', contracts);
  }

  function matches(o) {
    if (!o.online) { return false; }
    if (state.type && o.type !== state.type) { return false; }
    if (state.sector && o.sector !== state.sector) { return false; }
    if (state.city && o.city !== state.city) { return false; }
    if (state.contract && o.contract !== state.contract) { return false; }
    if (state.q) {
      var hay = [o.title, o.org, o.city, o.sector, o.contract, o.summary].join(' ').toLowerCase();
      var needle = state.q.toLowerCase().trim();
      if (hay.indexOf(needle) === -1) { return false; }
    }
    return true;
  }

  function sortList(list) {
    var copy = list.slice();
    if (state.sort === 'az') {
      copy.sort(function (a, b) { return a.title.localeCompare(b.title, 'fr'); });
    } else if (state.sort === 'city') {
      copy.sort(function (a, b) { return a.city.localeCompare(b.city, 'fr'); });
    } else if (state.sort === 'old') {
      copy.sort(function (a, b) { return String(a.published).localeCompare(String(b.published)); });
    } else {
      copy.sort(function (a, b) { return String(b.published).localeCompare(String(a.published)); });
    }
    return copy;
  }

  function render() {
    var grid = document.querySelector('[data-offers-grid]');
    var empty = document.querySelector('[data-offers-empty]');
    var count = document.querySelector('[data-results-count]');
    if (!grid) { return; }

    var all = STORE.getOffers().filter(function (o) { return o.online; });
    var list = sortList(all.filter(matches));

    grid.innerHTML = list.map(function (o) { return S.offerCard(o); }).join('');
    S.bindOfferCards(grid);

    if (empty) { empty.hidden = list.length > 0; }
    grid.hidden = list.length === 0;

    if (count) {
      var filtersOn = state.q || state.type || state.sector || state.city || state.contract;
      count.innerHTML = list.length === 0
        ? '<strong>0</strong> offre trouvée'
        : '<strong>' + list.length + '</strong> offre' + (list.length > 1 ? 's' : '') +
          (filtersOn ? ' sur ' + all.length : '') +
          (filtersOn ? ' correspondant à votre recherche' : ' disponible' + (list.length > 1 ? 's' : ''));
    }
  }

  function readForm() {
    state.q = (document.getElementById('fSearch') || {}).value || '';
    state.type = (document.getElementById('fType') || {}).value || '';
    state.sector = (document.getElementById('fSector') || {}).value || '';
    state.city = (document.getElementById('fCity') || {}).value || '';
    state.contract = (document.getElementById('fContract') || {}).value || '';
    state.sort = (document.getElementById('fSort') || {}).value || 'recent';
  }

  function resetForm() {
    var form = document.querySelector('[data-filters]');
    if (form) { form.reset(); }
    state = { q: '', type: '', sector: '', city: '', contract: '', sort: 'recent' };
    render();
  }

  /* ---------------- Détail d'une offre ---------------- */

  S.openOffer = function (id) {
    var offer = STORE.getOffer(id);
    if (!offer) { return; }
    var modalEl = document.getElementById('offerModal');
    if (!modalEl || !window.bootstrap) { return; }

    document.querySelector('[data-offer-type]').textContent = S.typeLabel(offer.type) + ' · ' + offer.sector;
    document.getElementById('offerModalTitle').textContent = offer.title;
    document.querySelector('[data-offer-org]').textContent = offer.org + ' — ' + offer.city;

    var body = document.querySelector('[data-offer-body]');
    var missions = (offer.missions || []).length
      ? '<h3 style="font-size:1rem;font-family:var(--font-body);font-weight:600;margin:0 0 10px">Missions</h3><ul class="detail-list">' +
        offer.missions.map(function (m) { return '<li>' + S.esc(m) + '</li>'; }).join('') + '</ul>'
      : '';
    var profile = (offer.profile || []).length
      ? '<h3 style="font-size:1rem;font-family:var(--font-body);font-weight:600;margin:0 0 10px">Profil recherché</h3><ul class="detail-list">' +
        offer.profile.map(function (p) { return '<li>' + S.esc(p) + '</li>'; }).join('') + '</ul>'
      : '';

    body.innerHTML =
      '<p style="font-size:1rem;color:var(--muted);margin-bottom:0">' + S.esc(offer.summary) + '</p>' +
      '<dl class="detail-meta">' +
        '<div><dt>Contrat</dt><dd>' + S.esc(offer.contract) + '</dd></div>' +
        '<div><dt>Durée</dt><dd>' + S.esc(offer.duration || 'À définir') + '</dd></div>' +
        '<div><dt>Début</dt><dd>' + S.esc(offer.start || 'À définir') + '</dd></div>' +
        '<div><dt>Rémunération</dt><dd>' + S.esc(offer.pay || 'À définir') + '</dd></div>' +
        '<div><dt>Ville</dt><dd>' + S.esc(offer.city) + '</dd></div>' +
        '<div><dt>Publiée le</dt><dd>' + S.formatDate(offer.published) + '</dd></div>' +
      '</dl>' + missions + profile +
      '<p class="small muted" style="margin-top:18px;border-top:1px solid var(--line);padding-top:14px">STAGY accompagne votre candidature pour cette offre. Les 149 DH ne sont demandés qu’à l’acceptation d’un emploi.</p>';

    var apply = document.querySelector('[data-offer-apply]');
    if (apply) { apply.setAttribute('href', 'candidature.html?offre=' + encodeURIComponent(offer.id)); }

    var modal = window.bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  };

  /* ---------------- Initialisation ---------------- */

  S.init.offres = function () {
    fillSelects();
    if (!document.querySelector('[data-filters]').dataset.bound) {
      var form = document.querySelector('[data-filters]');
      form.dataset.bound = '1';
      form.addEventListener('submit', function (e) { e.preventDefault(); readForm(); render(); });
      form.addEventListener('input', function () { readForm(); render(); });
      form.addEventListener('change', function () { readForm(); render(); });
      S.$$('[data-reset-filters]').forEach(function (b) {
        b.addEventListener('click', function (e) { e.preventDefault(); resetForm(); });
      });
    }
    readForm();
    render();

    /* Lien direct vers une offre : offres.html?offre=ID */
    var params = new URLSearchParams(window.location.search);
    var id = params.get('offre');
    if (id && !document.body.dataset.deepLinked) {
      document.body.dataset.deepLinked = '1';
      S.openOffer(id);
    }
  };
})();
