/* ==========================================================================
   STAGY — Page Candidature : validation, CV, enregistrement
   ========================================================================== */
(function () {
  'use strict';

  var S = window.STAGY;
  var STORE = window.STAGY_STORE;
  var MAX_CV = 2 * 1024 * 1024; /* 2 Mo */

  var cvFile = null;

  function field(name) { return document.querySelector('[data-apply-form] [name="' + name + '"]'); }

  function wrapOf(el) { return el ? el.closest('.field') : null; }

  function setError(el, message) {
    var field = wrapOf(el);
    if (!field) { return; }
    field.classList.add('has-error');
    field.classList.remove('is-valid');
    var err = field.querySelector('.field-error');
    if (err) { err.textContent = message; }
    if (el.id) {
      var described = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      var errId = el.id + '-error';
      if (described.indexOf(errId) === -1) { described.push(errId); }
      el.setAttribute('aria-describedby', described.join(' '));
      el.setAttribute('aria-invalid', 'true');
    }
  }

  function clearError(el) {
    var field = wrapOf(el);
    if (!field) { return; }
    field.classList.remove('has-error');
    var err = field.querySelector('.field-error');
    if (err) { err.textContent = ''; }
    if (el.getAttribute('aria-invalid')) { el.removeAttribute('aria-invalid'); }
  }

  function markValid(el) {
    var field = wrapOf(el);
    if (!field) { return; }
    field.classList.add('is-valid');
  }

  var RULES = {
    firstName: function (v) {
      if (!v.trim()) { return 'Merci d’indiquer votre prénom.'; }
      if (v.trim().length < 2) { return 'Le prénom doit contenir au moins 2 caractères.'; }
      return '';
    },
    lastName: function (v) {
      if (!v.trim()) { return 'Merci d’indiquer votre nom.'; }
      if (v.trim().length < 2) { return 'Le nom doit contenir au moins 2 caractères.'; }
      return '';
    },
    email: function (v) {
      if (!v.trim()) { return 'Merci d’indiquer votre adresse e-mail.'; }
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim())) { return 'Cette adresse e-mail ne semble pas valide (exemple : prenom.nom@exemple.com).'; }
      return '';
    },
    phone: function (v) {
      var digits = v.replace(/[\s.\-()]/g, '');
      if (!digits) { return 'Merci d’indiquer un numéro de téléphone.'; }
      if (!/^(\+212|00212|0)[5-7]\d{8}$/.test(digits)) { return 'Numéro invalide. Exemple : 06 12 34 56 78 ou +212 6 12 34 56 78.'; }
      return '';
    },
    city: function (v) {
      if (!v.trim()) { return 'Merci d’indiquer votre ville.'; }
      if (v.trim().length < 2) { return 'Le nom de la ville est trop court.'; }
      return '';
    },
    specialty: function (v) { return v ? '' : 'Choisissez votre spécialité.'; },
    level: function (v) { return v ? '' : 'Choisissez votre niveau d’expérience.'; },
    message: function (v) {
      if (!v.trim()) { return 'Merci d’écrire quelques lignes de présentation.'; }
      if (v.trim().length < 20) { return 'Votre message doit contenir au moins 20 caractères (' + v.trim().length + ' pour le moment).'; }
      return '';
    }
  };

  function validateField(name) {
    var el = field(name);
    if (!el) { return true; }
    var error = RULES[name] ? RULES[name](el.value) : '';
    if (error) { setError(el, error); return false; }
    clearError(el);
    if (el.value.trim()) { markValid(el); }
    return true;
  }

  function validateType() {
    var checked = document.querySelector('[data-apply-form] [name="type"]:checked');
    var first = document.querySelector('[data-apply-form] [name="type"]');
    if (!checked) {
      setError(first, 'Indiquez si vous cherchez un stage, un emploi, ou les deux.');
      return false;
    }
    clearError(first);
    return true;
  }

  function validateCv() {
    var input = document.getElementById('cv');
    if (!input) { return true; }
    if (!cvFile) { clearError(input); return true; }
    if (cvFile.type !== 'application/pdf' && !/\.pdf$/i.test(cvFile.name)) {
      setError(input, 'Le CV doit être un fichier PDF.');
      return false;
    }
    if (cvFile.size > MAX_CV) {
      setError(input, 'Le fichier dépasse 2 Mo (' + (cvFile.size / 1024 / 1024).toFixed(1) + ' Mo). Compressez-le ou envoyez une version plus légère.');
      return false;
    }
    clearError(input);
    return true;
  }

  function updateProgress() {
    var names = ['firstName', 'lastName', 'email', 'phone', 'city', 'specialty', 'level', 'message'];
    var total = names.length + 1;
    var done = 0;
    names.forEach(function (n) {
      var el = field(n);
      if (el && el.value.trim() && (!RULES[n] || !RULES[n](el.value))) { done++; }
    });
    if (document.querySelector('[data-apply-form] [name="type"]:checked')) { done++; }
    var pct = Math.round((done / total) * 100);
    var fill = document.querySelector('[data-progress-fill]');
    var label = document.querySelector('[data-progress-label]');
    if (fill) { fill.style.width = pct + '%'; }
    if (label) { label.textContent = pct + ' % complété'; }
  }

  function setFile(file) {
    var slot = document.querySelector('[data-file-slot]');
    var input = document.getElementById('cv');
    if (!slot) { return; }
    if (!file) {
      cvFile = null;
      slot.innerHTML = '';
      if (input) { input.value = ''; }
      return;
    }
    cvFile = file;
    slot.innerHTML = '<div class="file-chip">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>' +
      '<span class="file-chip__name">' + S.esc(file.name) + '</span>' +
      '<span class="file-chip__size">' + (file.size / 1024 < 1024 ? Math.round(file.size / 1024) + ' Ko' : (file.size / 1024 / 1024).toFixed(1) + ' Mo') + '</span>' +
      '<button class="file-chip__remove" type="button" aria-label="Retirer le fichier">' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg></button></div>';
    var remove = slot.querySelector('.file-chip__remove');
    if (remove) {
      remove.addEventListener('click', function () {
        setFile(null);
        clearError(document.getElementById('cv'));
      });
    }
    validateCv();
  }

  function fillOffers() {
    var sel = document.getElementById('offer');
    if (!sel) { return; }
    STORE.getOffers().filter(function (o) { return o.online; }).forEach(function (o) {
      var opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = o.title + ' — ' + o.org + ' (' + o.city + ')';
      sel.appendChild(opt);
    });
    var params = new URLSearchParams(window.location.search);
    var id = params.get('offre');
    if (id) { sel.value = id; }
  }

  function statusMessage(kind, html) {
    var el = document.querySelector('[data-form-status]');
    if (!el) { return; }
    el.className = 'form-status is-' + kind;
    el.innerHTML = html;
  }

  function readFile(file) {
    return new Promise(function (resolve) {
      if (!file) { resolve(''); return; }
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result || '')); };
      reader.onerror = function () { resolve(''); };
      reader.readAsDataURL(file);
    });
  }

  function submit(e) {
    e.preventDefault();
    var form = e.target;
    var names = ['firstName', 'lastName', 'email', 'phone', 'city', 'specialty', 'level', 'message'];
    var firstInvalid = null;
    names.forEach(function (n) {
      var ok = validateField(n);
      if (!ok && !firstInvalid) { firstInvalid = field(n); }
    });
    if (!validateType() && !firstInvalid) { firstInvalid = form.querySelector('[name="type"]'); }
    if (!validateCv() && !firstInvalid) { firstInvalid = document.getElementById('cv'); }

    if (firstInvalid) {
      statusMessage('error', 'Certains champs demandent une correction. Vérifiez les messages en rouge ci-dessous.');
      firstInvalid.focus({ preventScroll: false });
      return;
    }

    var button = document.querySelector('[data-submit]');
    if (button) { button.disabled = true; button.textContent = 'Envoi en cours…'; }
    statusMessage('ok', 'Envoi de votre candidature…');

    readFile(cvFile).then(function (dataUrl) {
      var candidate = {
        firstName: field('firstName').value.trim(),
        lastName: field('lastName').value.trim(),
        email: field('email').value.trim(),
        phone: field('phone').value.trim(),
        city: field('city').value.trim(),
        specialty: field('specialty').value,
        level: field('level').value,
        type: (document.querySelector('[data-apply-form] [name="type"]:checked') || {}).value || 'Stage',
        message: field('message').value.trim(),
        offerId: (document.getElementById('offer') || {}).value || '',
        cvName: cvFile ? cvFile.name : '',
        cvSize: cvFile ? cvFile.size : 0,
        cvDataUrl: dataUrl
      };

      var result = STORE.addCandidate(candidate);
      var c = result.candidate;

      /* Confirmation */
      var formWrap = document.querySelector('[data-apply-form-wrap]');
      var success = document.querySelector('[data-apply-success]');
      if (formWrap) { formWrap.hidden = true; }
      if (success) { success.hidden = false; }

      var ref = document.querySelector('[data-ref]');
      if (ref) { ref.textContent = c.ref; }

      var offer = c.offerId ? STORE.getOffer(c.offerId) : null;
      var recap = document.querySelector('[data-recap]');
      if (recap) {
        recap.innerHTML = '' +
          '<div><dt>Candidat</dt><dd>' + S.esc(c.firstName + ' ' + c.lastName) + '</dd></div>' +
          '<div><dt>Type recherché</dt><dd>' + S.esc(c.type) + '</dd></div>' +
          '<div><dt>Ville</dt><dd>' + S.esc(c.city) + '</dd></div>' +
          '<div><dt>Offre</dt><dd>' + (offer ? S.esc(offer.title + ' — ' + offer.org) : 'Candidature spontanée') + '</dd></div>' +
          '<div><dt>CV</dt><dd>' + (c.cvName ? S.esc(c.cvName) : 'Non joint') + '</dd></div>';
      }

      if (!result.persisted) {
        statusMessage('error', 'Votre candidature a été enregistrée pour cette session, mais le stockage du navigateur est plein : le CV n’a pas pu être conservé.');
      }
      S.toast('Candidature enregistrée sous la référence ' + c.ref);
      if (success) { success.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      if (button) {
        button.disabled = false;
        button.innerHTML = 'Envoyer ma candidature';
      }
    });
  }

  S.init.candidature = function () {
    var form = document.querySelector('[data-apply-form]');
    if (!form) { return; }
    fillOffers();

    if (!form.dataset.bound) {
      form.dataset.bound = '1';
      form.addEventListener('submit', submit);

      ['firstName', 'lastName', 'email', 'phone', 'city', 'specialty', 'level', 'message'].forEach(function (n) {
        var el = field(n);
        if (!el) { return; }
        el.addEventListener('blur', function () { validateField(n); updateProgress(); });
        el.addEventListener('input', function () {
          if (wrapOf(el).classList.contains('has-error')) { validateField(n); }
          updateProgress();
        });
      });
      form.addEventListener('change', function (e) {
        if (e.target.name === 'type') { validateType(); updateProgress(); }
      });

      var counter = document.querySelector('[data-char-count]');
      var message = document.getElementById('message');
      if (counter && message) {
        var sync = function () { counter.textContent = message.value.trim().length; };
        message.addEventListener('input', sync);
        sync();
      }

      /* CV */
      var input = document.getElementById('cv');
      var dropzone = document.querySelector('[data-dropzone]');
      if (dropzone && input) {
        dropzone.addEventListener('click', function () { input.click(); });
        dropzone.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
        });
        input.addEventListener('change', function () {
          setFile(input.files && input.files[0] ? input.files[0] : null);
        });
        ['dragenter', 'dragover'].forEach(function (ev) {
          dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add('is-drag'); });
        });
        ['dragleave', 'drop'].forEach(function (ev) {
          dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove('is-drag'); });
        });
        dropzone.addEventListener('drop', function (e) {
          var files = e.dataTransfer && e.dataTransfer.files;
          if (files && files[0]) {
            try { input.files = files; } catch (err) { /* certains navigateurs refusent */ }
            setFile(files[0]);
          }
        });
      }

      var again = document.querySelector('[data-apply-again]');
      if (again) {
        again.addEventListener('click', function () {
          var formWrap = document.querySelector('[data-apply-form-wrap]');
          var success = document.querySelector('[data-apply-success]');
          if (success) { success.hidden = true; }
          if (formWrap) { formWrap.hidden = false; }
          form.reset();
          setFile(null);
          S.$$('.field', form).forEach(function (f) { f.classList.remove('has-error', 'is-valid'); });
          statusMessage('ok', '');
          var status = document.querySelector('[data-form-status]');
          if (status) { status.className = 'form-status'; status.innerHTML = ''; }
          updateProgress();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }
    }

    updateProgress();
  };
})();
