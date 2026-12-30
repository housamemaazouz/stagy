/* ==========================================================================
   STAGY — Page Contact : validation du formulaire
   ========================================================================== */
(function () {
  'use strict';

  var S = window.STAGY;

  function el(name) { return document.querySelector('[data-contact-form] [name="' + name + '"]'); }

  function setError(node, msg) {
    var wrap = node.closest('.field');
    if (!wrap) { return; }
    wrap.classList.add('has-error');
    var err = wrap.querySelector('.field-error');
    if (err) { err.textContent = msg; }
    node.setAttribute('aria-invalid', 'true');
  }

  function clearError(node) {
    var wrap = node.closest('.field');
    if (!wrap) { return; }
    wrap.classList.remove('has-error');
    var err = wrap.querySelector('.field-error');
    if (err) { err.textContent = ''; }
    node.removeAttribute('aria-invalid');
  }

  var RULES = {
    name: function (v) { return v.trim().length < 2 ? 'Indiquez votre nom complet.' : ''; },
    email: function (v) {
      if (!v.trim()) { return 'Indiquez votre adresse e-mail.'; }
      return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? '' : 'Cette adresse e-mail ne semble pas valide.';
    },
    subject: function (v) { return v ? '' : 'Choisissez un sujet.'; },
    message: function (v) { return v.trim().length < 15 ? 'Votre message doit contenir au moins 15 caractères.' : ''; }
  };

  function validate(node) {
    var rule = RULES[node.name];
    if (!rule) { return true; }
    var error = rule(node.value);
    if (error) { setError(node, error); return false; }
    clearError(node);
    return true;
  }

  function status(kind, message) {
    var box = document.querySelector('[data-contact-status]');
    if (!box) { return; }
    box.className = 'form-status is-' + kind;
    box.textContent = message;
  }

  S.init.contact = function () {
    var form = document.querySelector('[data-contact-form]');
    if (!form || form.dataset.bound) { return; }
    form.dataset.bound = '1';

    var nodes = S.$$('input, select, textarea', form);
    nodes.forEach(function (node) {
      node.addEventListener('blur', function () { validate(node); });
      node.addEventListener('input', function () {
        if (node.closest('.field').classList.contains('has-error')) { validate(node); }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      nodes.forEach(function (node) {
        if (!validate(node) && !firstInvalid) { firstInvalid = node; }
      });
      if (firstInvalid) {
        status('error', 'Certains champs demandent une correction avant l’envoi.');
        firstInvalid.focus();
        return;
      }
      form.hidden = true;
      var success = document.querySelector('[data-contact-success]');
      if (success) { success.hidden = false; }
      status('ok', '');
      var box = document.querySelector('[data-contact-status]');
      if (box) { box.className = 'form-status'; box.textContent = ''; }
      S.toast('Message envoyé, merci.');
      if (success) { success.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });

    var again = document.querySelector('[data-contact-again]');
    if (again) {
      again.addEventListener('click', function () {
        form.reset();
        form.hidden = false;
        var success = document.querySelector('[data-contact-success]');
        if (success) { success.hidden = true; }
        S.$$('.field', form).forEach(function (f) { f.classList.remove('has-error'); });
        form.querySelector('input').focus();
      });
    }
  };
})();
