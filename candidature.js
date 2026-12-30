/* ==========================================================================
   STAGY — Page Candidature : formulaire en trois étapes, CV, consentement
   ========================================================================== */
(function () {
  'use strict';

  var S = window.STAGY;
  var STORE = window.STAGY_STORE;
  var MAX_CV = 2 * 1024 * 1024; /* 2 Mo */
  var TOTAL_STEPS = 4;

  var cvFile = null;
  var currentStep = 1;

  var STEP_FIELDS = {
    1: ['firstName', 'lastName', 'email', 'phone', 'city'],
    2: ['specialty'],
    3: [],
    4: ['message']
  };

  function field(name) { return document.querySelector('[data-apply-form] [name="' + name + '"]'); }
  function wrapOf(el) { return el ? el.closest('.field') : null; }

  function setError(el, message) {
    var wrap = wrapOf(el);
    if (!wrap) { return; }
    wrap.classList.add('has-error');
    wrap.classList.remove('is-valid');
    var err = wrap.querySelector('.field-error');
    if (err) { err.textContent = message; }
    el.setAttribute('aria-invalid', 'true');
  }

  function clearError(el) {
    var wrap = wrapOf(el);
    if (!wrap) { return; }
    wrap.classList.remove('has-error');
    var err = wrap.querySelector('.field-error');
    if (err) { err.textContent = ''; }
    el.removeAttribute('aria-invalid');
  }

  function markValid(el) {
    var wrap = wrapOf(el);
    if (wrap) { wrap.classList.add('is-valid'); }
  }

  var RULES = {
    firstName: function (v) {
      if (!v.trim()) { return 'Merci d’indiquer votre prénom.'; }
      return v.trim().length < 2 ? 'Le prénom doit contenir au moins 2 caractères.' : '';
    },
    lastName: function (v) {
      if (!v.trim()) { return 'Merci d’indiquer votre nom.'; }
      return v.trim().length < 2 ? 'Le nom doit contenir au moins 2 caractères.' : '';
    },
    email: function (v) {
      if (!v.trim()) { return 'Merci d’indiquer votre adresse e-mail.'; }
      return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()) ? '' : 'Cette adresse e-mail ne semble pas valide (exemple : prenom.nom@exemple.com).';
    },
    phone: function (v) {
      var digits = v.replace(/[\s.\-()]/g, '');
      if (!digits) { return 'Merci d’indiquer un numéro de téléphone.'; }
      return /^(\+212|00212|0)[5-7]\d{8}$/.test(digits) ? '' : 'Numéro invalide. Exemple : 06 12 34 56 78 ou +212 6 12 34 56 78.';
    },
    city: function (v) {
      if (!v.trim()) { return 'Merci d’indiquer votre ville.'; }
      return v.trim().length < 2 ? 'Le nom de la ville est trop court.' : '';
    },
    specialty: function (v) { return v ? '' : 'Choisissez votre spécialité.'; },
    message: function (v) {
      if (!v.trim()) { return 'Merci d’écrire quelques lignes de présentation.'; }
      return v.trim().length < 20 ? 'Votre message doit contenir au moins 20 caractères (' + v.trim().length + ' pour le moment).' : '';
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

  function validateLevel() {
    var checked = document.querySelector('[data-apply-form] [name="level"]:checked');
    var first = document.querySelector('[data-apply-form] [name="level"]');
    if (!checked) {
      setError(first, 'Indiquez votre niveau d’expérience.');
      return false;
    }
    clearError(first);
    return true;
  }

  function validateConsent() {
    var box = document.getElementById('consent');
    if (!box) { return true; }
    if (!box.checked) {
      setError(box, 'Merci de cocher cette case : sans votre accord, nous ne pouvons pas traiter votre candidature.');
      return false;
    }
    clearError(box);
    return true;
  }

  function validateCv() {
    var input = document.getElementById('cv');
    if (!input || !cvFile) { if (input) { clearError(input); } return true; }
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

  function validateStep(step) {
    var ok = true;
    var firstInvalid = null;
    (STEP_FIELDS[step] || []).forEach(function (name) {
      if (!validateField(name)) {
        ok = false;
        if (!firstInvalid) { firstInvalid = field(name); }
      }
    });
    if (step === 2 && !validateLevel()) {
      ok = false;
      if (!firstInvalid) { firstInvalid = document.querySelector('[data-apply-form] [name="level"]'); }
    }
    if (step === 3 && !validateType()) {
      ok = false;
      if (!firstInvalid) { firstInvalid = document.querySelector('[data-apply-form] [name="type"]'); }
    }
    if (step === 4) {
      if (!validateCv()) { ok = false; if (!firstInvalid) { firstInvalid = document.getElementById('cv'); } }
      if (!validateConsent()) { ok = false; if (!firstInvalid) { firstInvalid = document.getElementById('consent'); } }
    }
    if (!ok && firstInvalid) { firstInvalid.focus({ preventScroll: false }); }
    return ok;
  }

  function showStep(step, focus) {
    currentStep = Math.min(Math.max(step, 1), TOTAL_STEPS);
    S.$$('[data-step]').forEach(function (panel) {
      var active = parseInt(panel.getAttribute('data-step'), 10) === currentStep;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    S.$$('[data-step-dot]').forEach(function (dot) {
      var n = parseInt(dot.getAttribute('data-step-dot'), 10);
      dot.classList.toggle('is-active', n === currentStep);
      dot.classList.toggle('is-done', n < currentStep);
      if (n === currentStep) { dot.setAttribute('aria-current', 'step'); } else { dot.removeAttribute('aria-current'); }
    });
    var prev = document.querySelector('[data-step-prev]');
    var next = document.querySelector('[data-step-next]');
    var submit = document.querySelector('[data-submit]');
    if (prev) { prev.hidden = currentStep === 1; }
    if (next) { next.hidden = currentStep === TOTAL_STEPS; }
    if (submit) { submit.hidden = currentStep !== TOTAL_STEPS; }

    var status = document.querySelector('[data-form-status]');
    if (status) { status.className = 'form-status'; status.innerHTML = ''; }

    if (focus) {
      var panel = document.querySelector('[data-step="' + currentStep + '"]');
      var target = panel && panel.querySelector('input, select, textarea');
      if (target) { target.focus({ preventScroll: true }); }
      var card = document.querySelector('[data-apply-form-wrap]');
      if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
  }

  function statusMessage(kind, html) {
    var el = document.querySelector('[data-form-status]');
    if (!el) { return; }
    el.className = 'form-status is-' + kind;
    el.innerHTML = html;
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
      '<span class="file-chip__size">' + (file.size < 1024 ? '< 1 Ko' : file.size / 1024 < 1024 ? Math.round(file.size / 1024) + ' Ko' : (file.size / 1024 / 1024).toFixed(1) + ' Mo') + '</span>' +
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
    if (!sel || sel.dataset.filled) { return; }
    STORE.getOffers().filter(function (o) { return o.online; }).forEach(function (o) {
      var opt = document.createElement('option');
      opt.value = o.id;
      opt.textContent = o.title + ' — ' + o.org + ' (' + o.city + ')';
      sel.appendChild(opt);
    });
    sel.dataset.filled = '1';
    var qs = window.location.search;
    if (!qs && window.location.hash.indexOf('?') > -1) { qs = window.location.hash.slice(window.location.hash.indexOf('?')); }
    var id = new URLSearchParams(qs).get('offre');
    if (id) { sel.value = id; }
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

  function goToConfirmation(ref) {
    if (window.STAGY_PREVIEW) {
      window.location.hash = '#/confirmation?ref=' + encodeURIComponent(ref) + '&type=candidature';
    } else {
      window.location.href = 'confirmation.html?ref=' + encodeURIComponent(ref) + '&type=candidature';
    }
  }

  function submit(e) {
    e.preventDefault();
    var ok = true;
    var failingStep = 0;
    for (var step = 1; step <= TOTAL_STEPS; step++) {
      if (!validateStep(step)) {
        ok = false;
        if (!failingStep) { failingStep = step; }
      }
    }
    if (!ok) {
      showStep(failingStep || currentStep, false);
      statusMessage('error', 'Certains champs demandent une correction. Vérifiez les messages en rouge.');
      validateStep(failingStep || currentStep);
      return;
    }

    var button = document.querySelector('[data-submit]');
    if (button) { button.disabled = true; button.textContent = 'Envoi en cours…'; }
    statusMessage('ok', 'Envoi de votre candidature…');

    readFile(cvFile).then(function (dataUrl) {
      var result = STORE.addCandidate({
        firstName: field('firstName').value.trim(),
        lastName: field('lastName').value.trim(),
        email: field('email').value.trim(),
        phone: field('phone').value.trim(),
        city: field('city').value.trim(),
        specialty: field('specialty').value,
        level: (document.querySelector('[data-apply-form] [name="level"]:checked') || {}).value || 'Non précisé',
        type: (document.querySelector('[data-apply-form] [name="type"]:checked') || {}).value || 'Stage',
        message: field('message').value.trim(),
        offerId: (document.getElementById('offer') || {}).value || '',
        cvName: cvFile ? cvFile.name : '',
        cvSize: cvFile ? cvFile.size : 0,
        cvDataUrl: dataUrl,
        consent: true
      });
      var c = result.candidate;
      S.toast('Candidature enregistrée sous la référence ' + c.ref);
      goToConfirmation(c.ref);
    });
  }

  S.init.candidature = function () {
    var form = document.querySelector('[data-apply-form]');
    if (!form) { return; }
    fillOffers();

    if (!form.dataset.bound) {
      form.dataset.bound = '1';
      form.addEventListener('submit', submit);

      ['firstName', 'lastName', 'email', 'phone', 'city', 'specialty', 'message'].forEach(function (n) {
        var el = field(n);
        if (!el) { return; }
        el.addEventListener('blur', function () { validateField(n); });
        el.addEventListener('input', function () {
          if (wrapOf(el).classList.contains('has-error')) { validateField(n); }
        });
      });

      form.addEventListener('change', function (e) {
        if (e.target.name === 'type') { validateType(); }
        if (e.target.name === 'level') { validateLevel(); }
        if (e.target.name === 'consent') { validateConsent(); }
      });

      var counter = document.querySelector('[data-char-count]');
      var message = document.getElementById('message');
      if (counter && message) {
        var sync = function () { counter.textContent = message.value.trim().length; };
        message.addEventListener('input', sync);
        sync();
      }

      var next = document.querySelector('[data-step-next]');
      var prev = document.querySelector('[data-step-prev]');
      if (next) {
        next.addEventListener('click', function () {
          if (!validateStep(currentStep)) {
            statusMessage('error', 'Complétez les champs signalés pour continuer.');
            return;
          }
          showStep(currentStep + 1, true);
        });
      }
      if (prev) {
        prev.addEventListener('click', function () { showStep(currentStep - 1, true); });
      }

      S.$$('[data-step-dot]').forEach(function (dot) {
        dot.addEventListener('click', function () {
          var n = parseInt(dot.getAttribute('data-step-dot'), 10);
          if (n < currentStep) { showStep(n, true); }
        });
      });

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
            try { input.files = files; } catch (err) { /* navigateur restrictif */ }
            setFile(files[0]);
          }
        });
      }
    }

    showStep(1, false);
  };
})();
