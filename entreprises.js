/* ==========================================================================
   STAGY — Page Entreprises : formulaire de publication d'offre
   ========================================================================== */
(function () {
  'use strict';

  var S = window.STAGY;
  var STORE = window.STAGY_STORE;

  function field(name) { return document.querySelector('[data-company-form] [name="' + name + '"]'); }

  function setError(el, msg) {
    var wrap = el.closest('.field');
    if (!wrap) { return; }
    wrap.classList.add('has-error');
    var err = wrap.querySelector('.field-error');
    if (err) { err.textContent = msg; }
    el.setAttribute('aria-invalid', 'true');
  }

  function clearError(el) {
    var wrap = el.closest('.field');
    if (!wrap) { return; }
    wrap.classList.remove('has-error');
    var err = wrap.querySelector('.field-error');
    if (err) { err.textContent = ''; }
    el.removeAttribute('aria-invalid');
  }

  var RULES = {
    org: function (v) { return v.trim().length < 2 ? 'Indiquez le nom de l’établissement.' : ''; },
    orgType: function (v) { return v ? '' : 'Choisissez le type d’établissement.'; },
    city: function (v) { return v.trim().length < 2 ? 'Indiquez la ville de l’établissement.' : ''; },
    contactName: function (v) { return v.trim().length < 2 ? 'Indiquez la personne à contacter.' : ''; },
    email: function (v) {
      if (!v.trim()) { return 'Indiquez une adresse e-mail professionnelle.'; }
      return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? '' : 'Cette adresse e-mail ne semble pas valide.';
    },
    phone: function (v) {
      var digits = v.replace(/[\s.\-()]/g, '');
      if (!digits) { return 'Indiquez un numéro de téléphone.'; }
      return /^(\+212|00212|0)[5-7]\d{8}$/.test(digits) ? '' : 'Numéro invalide. Exemple : 05 22 00 00 00.';
    },
    position: function (v) { return v.trim().length < 3 ? 'Indiquez l’intitulé du poste.' : ''; },
    type: function (v) { return v ? '' : 'Choisissez le type de poste.'; },
    contract: function (v) { return v ? '' : 'Choisissez le type de contrat.'; },
    description: function (v) { return v.trim().length < 20 ? 'Décrivez le poste en quelques lignes (20 caractères minimum).' : ''; }
  };

  function validate(el) {
    var rule = RULES[el.name];
    if (!rule) { return true; }
    var error = rule(el.value);
    if (error) { setError(el, error); return false; }
    clearError(el);
    return true;
  }

  function status(kind, message) {
    var el = document.querySelector('[data-company-status]');
    if (!el) { return; }
    el.className = 'form-status is-' + kind;
    el.textContent = message;
  }

  S.init.entreprises = function () {
    var form = document.querySelector('[data-company-form]');
    if (!form || form.dataset.bound) { return; }
    form.dataset.bound = '1';

    var inputs = S.$$('input, select, textarea', form);
    inputs.forEach(function (el) {
      el.addEventListener('blur', function () { validate(el); });
      el.addEventListener('input', function () {
        if (el.closest('.field').classList.contains('has-error')) { validate(el); }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      inputs.forEach(function (el) {
        if (!validate(el) && !firstInvalid) { firstInvalid = el; }
      });
      if (firstInvalid) {
        status('error', 'Certains champs demandent une correction avant l’envoi.');
        firstInvalid.focus();
        return;
      }

      var request = STORE.addRequest({
        org: field('org').value.trim(),
        orgType: field('orgType').value,
        city: field('city').value.trim(),
        contactName: field('contactName').value.trim(),
        email: field('email').value.trim(),
        phone: field('phone').value.trim(),
        position: field('position').value.trim(),
        type: field('type').value,
        contract: field('contract').value,
        positions: parseInt(field('positions').value, 10) || 1,
        description: field('description').value.trim()
      });

      form.hidden = true;
      var success = document.querySelector('[data-company-success]');
      if (success) { success.hidden = false; }
      var ref = document.querySelector('[data-company-ref]');
      if (ref) { ref.textContent = request.ref; }
      status('ok', '');
      var box = document.querySelector('[data-company-status]');
      if (box) { box.className = 'form-status'; box.textContent = ''; }
      S.toast('Demande enregistrée sous la référence ' + request.ref);
      if (success) { success.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });

    var again = document.querySelector('[data-company-again]');
    if (again) {
      again.addEventListener('click', function () {
        form.reset();
        form.hidden = false;
        var success = document.querySelector('[data-company-success]');
        if (success) { success.hidden = true; }
        S.$$('.field', form).forEach(function (f) { f.classList.remove('has-error'); });
        form.querySelector('input').focus();
      });
    }
  };
})();
