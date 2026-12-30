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

  function skeleton(n) {
    var out = '';
    for (var i = 0; i < n; i++) {
      out += '<div class="skeleton-card" aria-hidden="true">' +
        '<div class="sk-line sk-line--sm"></div>' +
        '<div class="sk-line sk-line--lg"></div>' +
        '<div class="sk-line sk-line--md"></div>' +
        '<div class="sk-line sk-line--md"></div>' +
        '<div class="sk-line sk-line--sm"></div>' +
      '</div>';
    }
    return out;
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
    window.location.href = 'offre.html?id=' + encodeURIComponent(id);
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
    var grid0 = document.querySelector('[data-offers-grid]');
    if (grid0 && !grid0.dataset.painted) {
      grid0.innerHTML = skeleton(6);
      setTimeout(function () { grid0.dataset.painted = '1'; render(); }, 220);
    } else {
      render();
    }

    /* Lien direct depuis l'ancienne adresse ?offre=ID : on redirige vers la fiche */
    var params = new URLSearchParams(window.location.search);
    var id = params.get('offre');
    if (id) { S.openOffer(id); }
  };
})();
