/* ==========================================================================
   STAGY — Espace administration (démo, localStorage)
   ========================================================================== */
(function () {
  'use strict';

  var S = window.STAGY;
  var STORE = window.STAGY_STORE;

  var STATUS = {
    pending: { label: 'En attente', cls: 'pill pill--warn' },
    accepted: { label: 'Accepté', cls: 'pill pill--ok' },
    refused: { label: 'Refusé', cls: 'pill pill--danger' }
  };
  var REQ_STATUS = {
    pending: { label: 'En attente', cls: 'pill pill--warn' },
    accepted: { label: 'Publiée', cls: 'pill pill--ok' },
    refused: { label: 'Refusée', cls: 'pill pill--danger' }
  };

  var ui = { candidateSearch: '', candidateFilter: '', offerSearch: '', currentCandidate: null, currentPanel: 'dashboard' };

  /* ---------------- Connexion ---------------- */

  function showApp() {
    var login = document.querySelector('[data-login-view]');
    var app = document.querySelector('[data-app-view]');
    if (login) { login.hidden = true; }
    if (app) { app.hidden = false; }
    var session = STORE.session();
    var emailEl = document.querySelector('[data-session-email]');
    if (emailEl && session) { emailEl.textContent = session.email; }
    renderAll();
  }

  function showLogin() {
    var login = document.querySelector('[data-login-view]');
    var app = document.querySelector('[data-app-view]');
    if (login) { login.hidden = false; }
    if (app) { app.hidden = true; }
  }

  /* ---------------- Panneaux ---------------- */

  var PANEL_META = {
    dashboard: ['Tableau de bord', 'Vue d’ensemble'],
    candidats: ['Candidatures', 'Candidats'],
    offres: ['Offres', 'Gestion des offres'],
    demandes: ['Entreprises', 'Demandes reçues']
  };

  function setPanel(name) {
    ui.currentPanel = name;
    S.$$('[data-panel]').forEach(function (p) {
      var active = p.getAttribute('data-panel') === name;
      p.classList.toggle('is-active', active);
      p.hidden = !active;
    });
    S.$$('[data-panel-link]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-panel-link') === name);
    });
    var meta = PANEL_META[name] || PANEL_META.dashboard;
    var eye = document.querySelector('[data-panel-eyebrow]');
    var title = document.querySelector('[data-panel-title]');
    if (eye) { eye.textContent = meta[0]; }
    if (title) { title.textContent = meta[1]; }
    if (name === 'dashboard') { renderDashboard(); }
    if (name === 'candidats') { renderCandidates(); }
    if (name === 'offres') { renderOffers(); }
    if (name === 'demandes') { renderRequests(); }
  }

  /* ---------------- Tableau de bord ---------------- */

  function renderDashboard() {
    var stats = STORE.stats();
    Object.keys(stats).forEach(function (k) {
      S.$$('[data-stat="' + k + '"]').forEach(function (el) { el.textContent = stats[k]; });
    });
    S.$$('[data-count-candidates]').forEach(function (el) { el.textContent = stats.candidates; });
    S.$$('[data-count-offers]').forEach(function (el) { el.textContent = stats.offers; });
    S.$$('[data-count-requests]').forEach(function (el) { el.textContent = stats.requests; });

    var recent = STORE.getCandidates().slice(0, 5);
    var body = document.querySelector('[data-recent-candidates]');
    if (body) {
      body.innerHTML = recent.map(function (c) {
        var st = STATUS[c.status] || STATUS.pending;
        return '<tr><td><strong>' + S.esc(c.firstName + ' ' + c.lastName) + '</strong><br><span class="small muted">' + S.esc(c.email) + '</span></td>' +
          '<td>' + S.esc(c.city) + '</td><td><span class="' + st.cls + '">' + st.label + '</span></td></tr>';
      }).join('') || '<tr><td colspan="3" class="muted">Aucune candidature pour le moment.</td></tr>';
    }

    var requests = STORE.getRequests().slice(0, 5);
    var rbody = document.querySelector('[data-recent-requests]');
    if (rbody) {
      rbody.innerHTML = requests.map(function (r) {
        var st = REQ_STATUS[r.status] || REQ_STATUS.pending;
        return '<tr><td><strong>' + S.esc(r.org) + '</strong><br><span class="small muted">' + S.esc(r.city) + '</span></td>' +
          '<td>' + S.esc(r.position) + '</td><td><span class="' + st.cls + '">' + st.label + '</span></td></tr>';
      }).join('') || '<tr><td colspan="3" class="muted">Aucune demande pour le moment.</td></tr>';
    }
  }

  /* ---------------- Candidats ---------------- */

  function renderCandidates() {
    var body = document.querySelector('[data-candidates-body]');
    if (!body) { return; }
    var list = STORE.getCandidates().filter(function (c) {
      if (ui.candidateFilter && c.status !== ui.candidateFilter) { return false; }
      if (!ui.candidateSearch) { return true; }
      var hay = [c.firstName, c.lastName, c.email, c.city, c.ref, c.specialty].join(' ').toLowerCase();
      return hay.indexOf(ui.candidateSearch.toLowerCase()) !== -1;
    });

    body.innerHTML = list.map(function (c) {
      var st = STATUS[c.status] || STATUS.pending;
      return '<tr>' +
        '<td class="mono small">' + S.esc(c.ref) + '</td>' +
        '<td><strong>' + S.esc(c.firstName + ' ' + c.lastName) + '</strong><br><span class="small muted">' + S.esc(c.email) + '</span></td>' +
        '<td>' + S.esc(c.type) + '</td>' +
        '<td>' + S.esc(c.city) + '</td>' +
        '<td class="small">' + S.formatDateShort(c.createdAt) + '</td>' +
        '<td><span class="' + st.cls + '">' + st.label + '</span></td>' +
        '<td><button class="admin-link" type="button" data-open-candidate="' + S.esc(c.id) + '">Ouvrir</button></td>' +
        '</tr>';
    }).join('');

    var empty = document.querySelector('[data-candidates-empty]');
    if (empty) { empty.hidden = list.length > 0; }
  }

  function openCandidate(id) {
    var c = STORE.getCandidate(id);
    if (!c) { return; }
    ui.currentCandidate = id;
    var st = STATUS[c.status] || STATUS.pending;
    document.querySelector('[data-cand-ref]').textContent = c.ref + ' · reçue le ' + S.formatDate(c.createdAt);
    document.querySelector('[data-cand-name]').textContent = c.firstName + ' ' + c.lastName;

    var offer = c.offerId ? STORE.getOffer(c.offerId) : null;
    var cvLink = c.cvDataUrl
      ? '<a class="btn-x btn-ghost btn-sm" href="' + c.cvDataUrl + '" target="_blank" rel="noopener">Ouvrir le CV (PDF)</a>'
      : '<span class="small muted">Aucun CV joint</span>';

    document.querySelector('[data-cand-body]').innerHTML =
      '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:18px"><span class="' + st.cls + '">' + st.label + '</span>' +
        '<span class="pill pill--navy">' + S.esc(c.type) + '</span>' + cvLink + '</div>' +
      '<dl class="detail-meta">' +
        '<div><dt>E-mail</dt><dd><a href="mailto:' + S.esc(c.email) + '">' + S.esc(c.email) + '</a></dd></div>' +
        '<div><dt>Téléphone</dt><dd><a href="tel:' + S.esc(c.phone.replace(/\s/g, '')) + '">' + S.esc(c.phone) + '</a></dd></div>' +
        '<div><dt>Ville</dt><dd>' + S.esc(c.city) + '</dd></div>' +
        '<div><dt>Spécialité</dt><dd>' + S.esc(c.specialty) + '</dd></div>' +
        '<div><dt>Niveau</dt><dd>' + S.esc(c.level) + '</dd></div>' +
        '<div><dt>Offre visée</dt><dd>' + (offer ? S.esc(offer.title) : 'Candidature spontanée') + '</dd></div>' +
        '<div><dt>CV</dt><dd>' + (c.cvName ? S.esc(c.cvName) : 'Non joint') + '</dd></div>' +
        '<div><dt>Reçue le</dt><dd>' + S.formatDate(c.createdAt) + '</dd></div>' +
      '</dl>' +
      '<h3 style="font-size:1rem;font-family:var(--font-body);font-weight:600;margin:0 0 8px">Message du candidat</h3>' +
      '<p style="background:var(--white);border:1px solid var(--line);border-radius:10px;padding:16px;font-size:0.94rem">' + S.esc(c.message) + '</p>';

    var modal = window.bootstrap.Modal.getOrCreateInstance(document.getElementById('candidateModal'));
    modal.show();
  }

  function setCandidateStatus(status) {
    if (!ui.currentCandidate) { return; }
    STORE.setCandidateStatus(ui.currentCandidate, status);
    var c = STORE.getCandidate(ui.currentCandidate);
    var st = STATUS[status];
    var badge = document.querySelector('[data-cand-body] .pill');
    if (badge) { badge.className = st.cls; badge.textContent = st.label; }
    renderCandidates();
    renderDashboard();
    S.toast('Statut mis à jour : ' + st.label + ' (' + c.ref + ')');
  }

  /* ---------------- Offres ---------------- */

  function renderOffers() {
    var body = document.querySelector('[data-offers-body]');
    if (!body) { return; }
    var list = STORE.getOffers().filter(function (o) {
      if (!ui.offerSearch) { return true; }
      var hay = [o.title, o.org, o.city, o.sector, o.contract].join(' ').toLowerCase();
      return hay.indexOf(ui.offerSearch.toLowerCase()) !== -1;
    });

    body.innerHTML = list.map(function (o) {
      return '<tr>' +
        '<td><strong>' + S.esc(o.title) + '</strong>' + (o.source === 'entreprise' ? ' <span class="pill pill--ghost" style="font-size:.62rem">Entreprise</span>' : '') + '</td>' +
        '<td>' + S.esc(o.org) + '</td>' +
        '<td>' + S.esc(o.city) + '</td>' +
        '<td>' + S.typeLabel(o.type) + '</td>' +
        '<td><button class="switch" type="button" role="switch" aria-checked="' + (o.online ? 'true' : 'false') + '" aria-label="Publier l’offre ' + S.esc(o.title) + '" data-toggle-offer="' + S.esc(o.id) + '"><span></span></button></td>' +
        '<td style="white-space:nowrap">' +
          '<button class="admin-link" type="button" data-edit-offer="' + S.esc(o.id) + '">Modifier</button>' +
          '<button class="admin-link admin-link--danger" type="button" data-delete-offer="' + S.esc(o.id) + '">Supprimer</button>' +
        '</td></tr>';
    }).join('') || '<tr><td colspan="6" class="muted">Aucune offre.</td></tr>';
  }

  function openOfferForm(id) {
    var form = document.querySelector('[data-offer-form]');
    if (!form) { return; }
    form.reset();
    var offer = id ? STORE.getOffer(id) : null;
    document.querySelector('[data-offer-edit-title]').textContent = offer ? 'Modifier l’offre' : 'Nouvelle offre';
    form.elements.id.value = offer ? offer.id : '';
    if (offer) {
      form.elements.title.value = offer.title || '';
      form.elements.org.value = offer.org || '';
      form.elements.city.value = offer.city || '';
      form.elements.sector.value = offer.sector || 'Hôtellerie';
      form.elements.type.value = offer.type || 'stage';
      form.elements.contract.value = offer.contract || 'Stage';
      form.elements.duration.value = offer.duration || '';
      form.elements.start.value = offer.start || '';
      form.elements.pay.value = offer.pay || '';
      form.elements.summary.value = offer.summary || '';
      form.elements.missions.value = (offer.missions || []).join('\n');
      form.elements.profile.value = (offer.profile || []).join('\n');
      form.elements.online.checked = offer.online !== false;
    } else {
      form.elements.online.checked = true;
      form.elements.sector.value = 'Hôtellerie';
      form.elements.type.value = 'stage';
      form.elements.contract.value = 'Stage';
    }
    var box = document.querySelector('[data-offer-status]');
    if (box) { box.className = 'form-status'; box.textContent = ''; }
    window.bootstrap.Modal.getOrCreateInstance(document.getElementById('offerEditModal')).show();
  }

  function saveOffer() {
    var form = document.querySelector('[data-offer-form]');
    var box = document.querySelector('[data-offer-status]');
    var required = ['title', 'org', 'city', 'summary'];
    var missing = required.filter(function (n) { return !form.elements[n].value.trim(); });
    if (missing.length) {
      box.className = 'form-status is-error';
      box.textContent = 'Merci de remplir l’intitulé, l’établissement, la ville et la description.';
      return;
    }
    var payload = {
      title: form.elements.title.value.trim(),
      org: form.elements.org.value.trim(),
      city: form.elements.city.value.trim(),
      sector: form.elements.sector.value,
      type: form.elements.type.value,
      contract: form.elements.contract.value,
      duration: form.elements.duration.value.trim(),
      start: form.elements.start.value.trim(),
      pay: form.elements.pay.value.trim(),
      summary: form.elements.summary.value.trim(),
      missions: form.elements.missions.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean),
      profile: form.elements.profile.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean),
      online: form.elements.online.checked
    };
    var id = form.elements.id.value;
    if (id) {
      STORE.updateOffer(id, payload);
      S.toast('Offre mise à jour.');
    } else {
      STORE.addOffer(payload);
      S.toast('Offre créée et publiée.');
    }
    window.bootstrap.Modal.getOrCreateInstance(document.getElementById('offerEditModal')).hide();
    renderOffers();
    renderDashboard();
  }

  /* ---------------- Demandes entreprises ---------------- */

  function renderRequests() {
    var body = document.querySelector('[data-requests-body]');
    if (!body) { return; }
    var list = STORE.getRequests();
    body.innerHTML = list.map(function (r) {
      var st = REQ_STATUS[r.status] || REQ_STATUS.pending;
      var actions = r.status === 'pending'
        ? '<button class="admin-link" type="button" data-accept-request="' + S.esc(r.id) + '">Accepter et publier</button>' +
          '<button class="admin-link admin-link--danger" type="button" data-refuse-request="' + S.esc(r.id) + '">Refuser</button>'
        : '<span class="small muted">' + (r.status === 'accepted' ? 'Offre publiée' : 'Demande close') + '</span>';
      return '<tr>' +
        '<td class="mono small">' + S.esc(r.ref) + '</td>' +
        '<td><strong>' + S.esc(r.org) + '</strong><br><span class="small muted">' + S.esc(r.orgType) + ' · ' + S.esc(r.contactName) + '</span></td>' +
        '<td>' + S.esc(r.position) + '<br><span class="small muted">' + S.esc(r.contract) + ' · ' + S.esc(r.positions) + ' poste(s)</span></td>' +
        '<td>' + S.esc(r.city) + '</td>' +
        '<td><span class="' + st.cls + '">' + st.label + '</span></td>' +
        '<td style="white-space:nowrap">' + actions + '</td></tr>';
    }).join('');

    var empty = document.querySelector('[data-requests-empty]');
    if (empty) { empty.hidden = list.length > 0; }
  }

  /* ---------------- Export CSV ---------------- */

  function exportCandidates() {
    var rows = STORE.getCandidates();
    var head = ['Reference', 'Nom', 'Prenom', 'Email', 'Telephone', 'Ville', 'Specialite', 'Niveau', 'Type', 'Statut', 'Offre', 'CV', 'Recue le'];
    var csv = [head.join(';')];
    rows.forEach(function (c) {
      var offer = c.offerId ? STORE.getOffer(c.offerId) : null;
      csv.push([
        c.ref, c.lastName, c.firstName, c.email, c.phone, c.city, c.specialty, c.level,
        c.type, (STATUS[c.status] || STATUS.pending).label,
        offer ? offer.title : 'Spontanee', c.cvName || '', S.formatDateShort(c.createdAt)
      ].map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(';'));
    });
    var blob = new Blob(['\ufeff' + csv.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'stagy-candidatures-' + STORE.todayISO() + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    S.toast(rows.length + ' candidature(s) exportée(s) en CSV.');
  }

  /* ---------------- Rendu global ---------------- */

  function renderAll() {
    renderDashboard();
    renderCandidates();
    renderOffers();
    renderRequests();
  }

  /* ---------------- Initialisation ---------------- */

  S.init.admin = function () {
    var loginForm = document.querySelector('[data-login-form]');
    if (!loginForm) { return; }

    if (!loginForm.dataset.bound) {
      loginForm.dataset.bound = '1';

      loginForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = document.getElementById('loginEmail');
        var password = document.getElementById('loginPassword');
        var box = document.querySelector('[data-login-status]');
        if (!email.value.trim() || !password.value) {
          box.className = 'form-status is-error';
          box.textContent = 'Renseignez l’adresse e-mail et le mot de passe de démonstration.';
          return;
        }
        STORE.login(email.value, password.value).then(function (result) {
          if (result.ok) {
            box.className = 'form-status';
            box.textContent = '';
            showApp();
            setPanel('dashboard');
            S.toast('Connecté à l’espace de gestion.');
            return;
          }
          box.className = 'form-status is-error';
          if (result.locked) {
            box.textContent = 'Trop de tentatives. Réessayez dans ' + result.minutes + ' minute(s).';
          } else {
            box.textContent = 'Identifiants incorrects. Identifiants de démonstration : admin@stagy.ma / stagy2026.' +
              (typeof result.remaining === 'number' ? ' (' + result.remaining + ' tentative(s) restante(s))' : '');
          }
          password.value = '';
          password.focus();
        });
      });

      document.addEventListener('click', function (e) {
        var target = e.target.closest('[data-panel-link], [data-open-candidate], [data-set-status], [data-toggle-offer], [data-edit-offer], [data-delete-offer], [data-save-offer], [data-new-offer], [data-accept-request], [data-refuse-request], [data-logout], [data-reset-demo]');
        if (!target) { return; }

        if (target.hasAttribute('data-panel-link')) { setPanel(target.getAttribute('data-panel-link')); return; }
        if (target.hasAttribute('data-open-candidate')) { openCandidate(target.getAttribute('data-open-candidate')); return; }
        if (target.hasAttribute('data-set-status')) { setCandidateStatus(target.getAttribute('data-set-status')); return; }
        if (target.hasAttribute('data-toggle-offer')) {
          var id = target.getAttribute('data-toggle-offer');
          var offer = STORE.getOffer(id);
          STORE.updateOffer(id, { online: !offer.online });
          renderOffers(); renderDashboard();
          S.toast(offer.online ? 'Offre retirée du site.' : 'Offre publiée sur le site.');
          return;
        }
        if (target.hasAttribute('data-edit-offer')) { openOfferForm(target.getAttribute('data-edit-offer')); return; }
        if (target.hasAttribute('data-delete-offer')) {
          var oid = target.getAttribute('data-delete-offer');
          var o = STORE.getOffer(oid);
          if (window.confirm('Supprimer définitivement l’offre « ' + o.title + ' » ?')) {
            STORE.removeOffer(oid);
            renderOffers(); renderDashboard();
            S.toast('Offre supprimée.');
          }
          return;
        }
        if (target.hasAttribute('data-save-offer')) { saveOffer(); return; }
        if (target.hasAttribute('data-new-offer')) { setPanel('offres'); openOfferForm(null); return; }
        if (target.hasAttribute('data-accept-request')) {
          var published = STORE.publishRequest(target.getAttribute('data-accept-request'));
          renderRequests(); renderOffers(); renderDashboard();
          S.toast(published ? 'Demande acceptée : l’offre est publiée.' : 'Demande introuvable.');
          return;
        }
        if (target.hasAttribute('data-refuse-request')) {
          STORE.setRequestStatus(target.getAttribute('data-refuse-request'), 'refused');
          renderRequests(); renderDashboard();
          S.toast('Demande refusée.');
          return;
        }
        if (target.hasAttribute('data-logout')) {
          STORE.logout();
          showLogin();
          var pw = document.getElementById('loginPassword');
          if (pw) { pw.value = ''; }
          return;
        }
        if (target.hasAttribute('data-reset-demo')) {
          if (window.confirm('Réinitialiser la démonstration ? Les candidatures, offres et demandes ajoutées seront effacées.')) {
            STORE.reset();
            renderAll();
            S.toast('Démonstration réinitialisée.');
          }
        }
      });

      var search = document.querySelector('[data-candidate-search]');
      if (search) { search.addEventListener('input', function () { ui.candidateSearch = search.value; renderCandidates(); }); }
      var filter = document.querySelector('[data-candidate-filter]');
      if (filter) { filter.addEventListener('change', function () { ui.candidateFilter = filter.value; renderCandidates(); }); }
      var offerSearch = document.querySelector('[data-offer-search]');
      if (offerSearch) { offerSearch.addEventListener('input', function () { ui.offerSearch = offerSearch.value; renderOffers(); }); }

      var exportBtn = document.querySelector('[data-export-csv]');
      if (exportBtn) {
        exportBtn.addEventListener('click', function () { exportCandidates(); });
      }
    }

    if (STORE.isLoggedIn()) { showApp(); setPanel('dashboard'); }
    else { showLogin(); }
  };
})();
