/* ==========================================================================
   STAGY — Page de confirmation : affiche le dossier à partir de sa référence
   ========================================================================== */
(function () {
  'use strict';

  var S = window.STAGY;
  var STORE = window.STAGY_STORE;

  function set(sel, text) {
    var el = document.querySelector(sel);
    if (el) { el.textContent = text; }
  }

  function recapRow(label, value) {
    return '<div><dt>' + S.esc(label) + '</dt><dd>' + S.esc(value) + '</dd></div>';
  }

  S.init.confirmation = function () {
    var params = new URLSearchParams(window.location.search);
    var ref = (params.get('ref') || '').trim().toUpperCase();
    var type = params.get('type') || '';

    var candidate = ref ? STORE.getCandidates().filter(function (c) { return c.ref === ref; })[0] : null;
    var request = !candidate && ref ? STORE.getRequests().filter(function (r) { return r.ref === ref; })[0] : null;

    if (!candidate && !request) {
      var box = document.querySelector('[data-confirm-missing]');
      if (box) { box.hidden = false; }
      var refBox = document.querySelector('[data-confirm-ref-box]');
      if (refBox) { refBox.hidden = true; }
      var badge = document.querySelector('[data-confirm-badge]');
      if (badge) { badge.classList.add('success-badge--muted'); }
      set('[data-confirm-eyebrow]', 'Référence inconnue');
      set('[data-confirm-title]', 'Nous n’avons pas retrouvé ce dossier');
      set('[data-confirm-intro]', 'La référence indiquée ne correspond à aucun envoi enregistré dans ce navigateur.');
      var next = document.querySelector('[data-confirm-next]');
      if (next) { next.hidden = true; }
      return;
    }

    var refBoxEl = document.querySelector('[data-confirm-ref-box]');
    if (refBoxEl) { refBoxEl.hidden = false; }
    set('[data-confirm-ref]', candidate ? candidate.ref : request.ref);

    var recap = document.querySelector('[data-confirm-recap]');
    if (recap) { recap.hidden = false; }

    if (candidate) {
      var offer = candidate.offerId ? STORE.getOffer(candidate.offerId) : null;
      set('[data-confirm-eyebrow]', 'Candidature envoyée');
      set('[data-confirm-title]', 'Merci ' + candidate.firstName + ', votre dossier est bien arrivé');
      set('[data-confirm-intro]', 'Notre équipe étudie votre candidature et revient vers vous sous 72 heures ouvrées avec les établissements qui correspondent à votre profil.');
      recap.innerHTML =
        recapRow('Candidat', candidate.firstName + ' ' + candidate.lastName) +
        recapRow('E-mail', candidate.email) +
        recapRow('Ville', candidate.city) +
        recapRow('Spécialité', candidate.specialty) +
        recapRow('Type recherché', candidate.type) +
        recapRow('Offre visée', offer ? offer.title + ' — ' + offer.org : 'Candidature spontanée') +
        recapRow('CV', candidate.cvName || 'Non joint') +
        recapRow('Reçue le', S.formatDate(candidate.createdAt));
    } else {
      set('[data-confirm-eyebrow]', 'Demande de publication reçue');
      set('[data-confirm-title]', 'Merci, votre demande est enregistrée');
      set('[data-confirm-intro]', 'Nous vous rappelons sous 48 heures ouvrées pour préciser le profil recherché avant publication de l’offre.');
      recap.innerHTML =
        recapRow('Établissement', request.org) +
        recapRow('Contact', request.contactName) +
        recapRow('E-mail', request.email) +
        recapRow('Poste', request.position) +
        recapRow('Contrat', request.contract) +
        recapRow('Nombre de postes', String(request.positions)) +
        recapRow('Ville', request.city) +
        recapRow('Reçue le', S.formatDate(request.createdAt));
    }

    var next = document.querySelector('[data-confirm-next]');
    if (next) { next.hidden = false; }
    document.title = 'Référence ' + (candidate ? candidate.ref : request.ref) + ' — STAGY';
  };
})();
