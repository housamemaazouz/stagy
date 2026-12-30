/* ==========================================================================
   STAGY — Couche de persistance (localStorage)
   Tout est enregistré dans le navigateur : les données survivent à un
   rechargement de page, mais restent propres à ce navigateur.
   Clés : stagy:v1:offers | stagy:v1:candidates | stagy:v1:requests | stagy:v1:session
   ========================================================================== */
window.STAGY_STORE = (function () {
  'use strict';

  var PREFIX = 'stagy:v1:';
  var K_OFFERS = PREFIX + 'offers';
  var K_CANDIDATES = PREFIX + 'candidates';
  var K_REQUESTS = PREFIX + 'requests';
  var K_SESSION = PREFIX + 'session';
  var K_SEEDED = PREFIX + 'seeded';

  /* CV de démonstration (PDF d'une page), joint aux candidatures d'exemple. */
  var DEMO_CV_B64 = 'JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA1OTUgODQyXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA0IDAgUiAvRjIgNSAwIFIgPj4gPj4gL0NvbnRlbnRzIDYgMCBSID4+CmVuZG9iago0IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNSAwIG9iago8PCAvVHlwZSAvRm9udCAvU3VidHlwZSAvVHlwZTEgL0Jhc2VGb250IC9IZWx2ZXRpY2EtQm9sZCAvRW5jb2RpbmcgL1dpbkFuc2lFbmNvZGluZyA+PgplbmRvYmoKNiAwIG9iago8PCAvTGVuZ3RoIDY5MiA+PgpzdHJlYW0KQlQKL0YyIDIwIFRmIDYwIDc4MCBUZCAoQ1YgZGUgZGVtb25zdHJhdGlvbikgVGogRVQKQlQKL0YxIDExIFRmIDYwIDc1MiBUZCAoRG9jdW1lbnQgam9pbnQgYSB1bmUgY2FuZGlkYXR1cmUgZGVwb3NlZSBzdXIgbGUgc2l0ZSBTVEFHWS4pIFRqIEVUCkJUCi9GMSAxMSBUZiA2MCA3MzQgVGQgKENlIGZpY2hpZXIgcmVtcGxhY2UgbGUgQ1YgcmVlbCBkYW5zIGxhIHZlcnNpb24gZGUgZGVtb25zdHJhdGlvbi4pIFRqIEVUCkJUCi9GMiAxMyBUZiA2MCA3MTYgVGQgKENhbmRpZGF0KSBUaiBFVApCVAovRjEgMTEgVGYgNjAgNjg4IFRkIChOb20gZXQgcHJlbm9tIDogdm9pciBsYSBmaWNoZSBjYW5kaWRhdCBkYW5zIGwnZXNwYWNlIGQnYWRtaW5pc3RyYXRpb24uKSBUaiBFVApCVAovRjEgMTEgVGYgNjAgNjcwIFRkIChGb3JtYXRpb24gOiBsaWNlbmNlIHByb2Zlc3Npb25uZWxsZSBlbiBob3RlbGxlcmllIGV0IHRvdXJpc21lLikgVGogRVQKQlQKL0YxIDExIFRmIDYwIDY1MiBUZCAoRXhwZXJpZW5jZXMgOiByZWNlcHRpb24gXCgzIG1vaXNcKSwgc2VydmljZSBlbiBzYWxsZSBcKDQgbW9pc1wpLikgVGogRVQKQlQKL0YyIDEzIFRmIDYwIDYzNCBUZCAoQ29udGFjdCkgVGogRVQKQlQKL0YxIDExIFRmIDYwIDYwNiBUZCAoVGVsZXBob25lIGV0IGUtbWFpbCA6IHZvaXIgbGEgZmljaGUgY2FuZGlkYXQuKSBUaiBFVApCVApFVAplbmRzdHJlYW0KZW5kb2JqCnhyZWYKMCA3CjAwMDAwMDAwMDAgNjU1MzUgZiAKMDAwMDAwMDAwOSAwMDAwMCBuIAowMDAwMDAwMDU4IDAwMDAwIG4gCjAwMDAwMDAxMTUgMDAwMDAgbiAKMDAwMDAwMDI1MSAwMDAwMCBuIAowMDAwMDAwMzQ4IDAwMDAwIG4gCjAwMDAwMDA0NTAgMDAwMDAgbiAKdHJhaWxlcgo8PCAvU2l6ZSA3IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgoxMTkyCiUlRU9GCg==';

  var memory = {};
  var storageAvailable = (function () {
    try {
      var t = '__stagy_test__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return true;
    } catch (e) {
      return false;
    }
  })();

  function read(key) {
    try {
      var raw = storageAvailable ? window.localStorage.getItem(key) : memory[key];
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function write(key, value) {
    var raw = JSON.stringify(value);
    try {
      if (storageAvailable) {
        window.localStorage.setItem(key, raw);
      } else {
        memory[key] = raw;
      }
      return true;
    } catch (e) {
      // Quota dépassé (CV volumineux) : on garde en mémoire pour la session.
      memory[key] = raw;
      return false;
    }
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function makeRef(prefix, existing) {
    var year = new Date().getFullYear();
    var max = 0;
    existing.forEach(function (item) {
      var m = /-(\d{4,})$/.exec(item.ref || '');
      if (m) { max = Math.max(max, parseInt(m[1], 10)); }
    });
    return prefix + '-' + year + '-' + String(max + 1).padStart(4, '0');
  }

  /* ---------------- Offres ---------------- */

  function seedOffers() {
    return window.STAGY_DATA.offers.map(function (o) {
      var copy = JSON.parse(JSON.stringify(o));
      copy.source = 'stagy';
      copy.createdAt = copy.published;
      return copy;
    });
  }

  function getOffers() {
    var list = read(K_OFFERS);
    if (!list) {
      list = seedOffers();
      write(K_OFFERS, list);
    }
    return list;
  }

  function saveOffers(list) {
    write(K_OFFERS, list);
    return list;
  }

  function addOffer(data) {
    var list = getOffers();
    var offer = {
      id: uid('of'),
      title: data.title || 'Offre sans titre',
      org: data.org || '',
      city: data.city || '',
      sector: data.sector || 'Hôtellerie',
      type: data.type === 'emploi' ? 'emploi' : 'stage',
      contract: data.contract || (data.type === 'emploi' ? 'CDI' : 'Stage'),
      duration: data.duration || '',
      start: data.start || 'Dès que possible',
      pay: data.pay || '',
      published: data.published || todayISO(),
      online: data.online !== false,
      featured: !!data.featured,
      summary: data.summary || '',
      missions: data.missions || [],
      profile: data.profile || [],
      source: data.source || 'stagy',
      createdAt: todayISO()
    };
    list.unshift(offer);
    saveOffers(list);
    return offer;
  }

  function updateOffer(id, patch) {
    var list = getOffers();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        list[i] = Object.assign({}, list[i], patch);
        saveOffers(list);
        return list[i];
      }
    }
    return null;
  }

  function removeOffer(id) {
    saveOffers(getOffers().filter(function (o) { return o.id !== id; }));
  }

  function getOffer(id) {
    return getOffers().filter(function (o) { return o.id === id; })[0] || null;
  }

  /* ---------------- Candidatures ---------------- */

  function seedCandidates() {
    var cv = 'data:application/pdf;base64,' + DEMO_CV_B64;
    return [
      {
        id: 'cand-demo-1',
        ref: 'STG-2026-0001',
        firstName: 'Salma',
        lastName: 'Amrani',
        email: 'salma.amrani@example.ma',
        phone: '06 12 34 56 78',
        city: 'Casablanca',
        specialty: 'Réception / Front office',
        level: 'Débutant (moins d\u2019un an)',
        type: 'Stage',
        message: 'Étudiante en deuxième année de licence hôtellerie, je cherche un stage de six mois en réception pour valider mon diplôme. Je suis disponible dès le mois de février.',
        offerId: 'of-001',
        cvName: 'CV-Salma-Amrani.pdf',
        cvSize: 1396,
        cvDataUrl: cv,
        status: 'pending',
        createdAt: '2026-12-20T09:14:00.000Z'
      },
      {
        id: 'cand-demo-2',
        ref: 'STG-2026-0002',
        firstName: 'Youssef',
        lastName: 'Benjelloun',
        email: 'y.benjelloun@example.ma',
        phone: '06 61 22 45 09',
        city: 'Marrakech',
        specialty: 'Service en salle',
        level: '1 à 2 ans d\u2019expérience',
        type: 'Emploi',
        message: 'Deux saisons en salle dans un riad de la médina. Je cherche aujourd\u2019hui un poste stable de chef de rang, idéalement en CDI.',
        offerId: 'of-002',
        cvName: 'CV-Youssef-Benjelloun.pdf',
        cvSize: 1396,
        cvDataUrl: cv,
        status: 'accepted',
        createdAt: '2026-12-16T15:42:00.000Z'
      },
      {
        id: 'cand-demo-3',
        ref: 'STG-2026-0003',
        firstName: 'Nada',
        lastName: 'El Fassi',
        email: 'nada.elfassi@example.ma',
        phone: '06 78 90 11 23',
        city: 'Agadir',
        specialty: 'Tourisme / Réservations',
        level: 'Débutant (moins d\u2019un an)',
        type: 'Les deux',
        message: 'Je termine un BTS tourisme et je souhaite travailler dans l\u2019accompagnement de groupes. Je parle français, anglais et un peu d\u2019espagnol.',
        offerId: '',
        cvName: 'CV-Nada-El-Fassi.pdf',
        cvSize: 1396,
        cvDataUrl: cv,
        status: 'refused',
        createdAt: '2026-12-11T11:05:00.000Z'
      }
    ];
  }

  function getCandidates() {
    var list = read(K_CANDIDATES);
    if (!list) {
      list = seedCandidates();
      write(K_CANDIDATES, list);
    }
    return list;
  }

  function addCandidate(data) {
    var list = getCandidates();
    var candidate = {
      id: uid('cand'),
      ref: makeRef('STG', list),
      firstName: data.firstName || '',
      lastName: data.lastName || '',
      email: data.email || '',
      phone: data.phone || '',
      city: data.city || '',
      specialty: data.specialty || '',
      level: data.level || '',
      type: data.type || 'Stage',
      message: data.message || '',
      offerId: data.offerId || '',
      cvName: data.cvName || '',
      cvSize: data.cvSize || 0,
      cvDataUrl: data.cvDataUrl || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    list.unshift(candidate);
    var ok = write(K_CANDIDATES, list);
    if (!ok && candidate.cvDataUrl) {
      // Quota du navigateur dépassé : on garde la candidature, sans le fichier.
      candidate.cvStored = false;
      list[0] = candidate;
      ok = write(K_CANDIDATES, list);
    }
    return { candidate: candidate, persisted: ok };
  }

  function getCandidate(id) {
    return getCandidates().filter(function (c) { return c.id === id; })[0] || null;
  }

  function setCandidateStatus(id, status) {
    var list = getCandidates();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        list[i].status = status;
        list[i].updatedAt = new Date().toISOString();
        write(K_CANDIDATES, list);
        return list[i];
      }
    }
    return null;
  }

  function removeCandidate(id) {
    write(K_CANDIDATES, getCandidates().filter(function (c) { return c.id !== id; }));
  }

  /* ---------------- Demandes des entreprises ---------------- */

  function seedRequests() {
    return [
      {
        id: 'req-demo-1',
        ref: 'ENT-2026-0001',
        org: 'Riad Yasmine',
        orgType: 'Riad / Maison d\u2019hôtes',
        city: 'Marrakech',
        contactName: 'Hicham Tazi',
        email: 'contact@riadyasmine.example',
        phone: '05 24 11 22 33',
        position: 'Femme / valet de chambre',
        type: 'emploi',
        contract: 'CDI',
        positions: 2,
        description: 'Riad de 12 chambres dans la médina. Nous cherchons deux personnes pour l\u2019entretien des chambres et le service du petit-déjeuner, en contrat à durée indéterminée.',
        status: 'pending',
        createdAt: '2026-12-22T10:30:00.000Z'
      }
    ];
  }

  function getRequests() {
    var list = read(K_REQUESTS);
    if (!list) {
      list = seedRequests();
      write(K_REQUESTS, list);
    }
    return list;
  }

  function addRequest(data) {
    var list = getRequests();
    var request = {
      id: uid('req'),
      ref: makeRef('ENT', list),
      org: data.org || '',
      orgType: data.orgType || '',
      city: data.city || '',
      contactName: data.contactName || '',
      email: data.email || '',
      phone: data.phone || '',
      position: data.position || '',
      type: data.type || 'stage',
      contract: data.contract || 'Stage',
      positions: data.positions || 1,
      description: data.description || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    list.unshift(request);
    write(K_REQUESTS, list);
    return request;
  }

  function setRequestStatus(id, status) {
    var list = getRequests();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) {
        list[i].status = status;
        write(K_REQUESTS, list);
        return list[i];
      }
    }
    return null;
  }

  /* Transformer une demande acceptée en offre publiée */
  function publishRequest(id) {
    var request = getRequests().filter(function (r) { return r.id === id; })[0];
    if (!request) { return null; }
    var offer = addOffer({
      title: request.position,
      org: request.org,
      city: request.city,
      sector: request.orgType === 'Restaurant' ? 'Restauration' : (request.orgType === 'Agence de voyage' ? 'Tourisme' : 'Hôtellerie'),
      type: request.type,
      contract: request.contract,
      duration: request.contract === 'Stage' ? 'À définir avec l\u2019établissement' : 'Temps plein',
      start: 'Dès que possible',
      pay: 'À définir avec l\u2019établissement',
      summary: request.description,
      missions: [],
      profile: [],
      online: true,
      source: 'entreprise'
    });
    setRequestStatus(id, 'accepted');
    return offer;
  }

  /* ---------------- Session administrateur ---------------- */

  /* Identifiants de démonstration.
     Le mot de passe n'est pas stocké en clair : on compare des empreintes SHA-256.
     Démo : admin@stagy.ma / stagy2026 — à remplacer par une vraie authentification
     côté serveur (voir README, section « Ce qu'il faudrait pour un vrai back-office »). */
  var DEMO_LOGIN = {
    email: 'admin@stagy.ma',
    salt: 'stagy-demo-2026',
    hash: '2aa48b86d81b204bc86fdc423024749cb78ca1fcbd934d1e556107b734ba9679'
  };
  var SESSION_MINUTES = 30;
  var MAX_ATTEMPTS = 5;
  var LOCK_MINUTES = 5;
  var K_ATTEMPTS = PREFIX + 'attempts';

  function sha256(text) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      return window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) {
          return ('0' + b.toString(16)).slice(-2);
        }).join('');
      });
    }
    /* Repli (navigateur ancien) : comparaison directe, moins sûr. */
    return Promise.resolve('plain:' + text);
  }

  function attempts() {
    return read(K_ATTEMPTS) || { count: 0, until: 0 };
  }

  function lockRemaining() {
    var a = attempts();
    if (a.until && a.until > Date.now()) {
      return Math.ceil((a.until - Date.now()) / 60000);
    }
    return 0;
  }

  function login(email, password) {
    var wait = lockRemaining();
    if (wait > 0) {
      return Promise.resolve({ ok: false, locked: true, minutes: wait });
    }
    var mail = String(email).trim().toLowerCase();
    return sha256(DEMO_LOGIN.salt + password).then(function (digest) {
      var ok = mail === DEMO_LOGIN.email && (digest === DEMO_LOGIN.hash || digest === 'plain:' + password);
      if (ok) {
        write(K_ATTEMPTS, { count: 0, until: 0 });
        write(K_SESSION, { email: DEMO_LOGIN.email, at: Date.now(), expires: Date.now() + SESSION_MINUTES * 60000 });
        return { ok: true };
      }
      var a = attempts();
      a.count = (a.count || 0) + 1;
      if (a.count >= MAX_ATTEMPTS) {
        a.until = Date.now() + LOCK_MINUTES * 60000;
        a.count = 0;
      }
      write(K_ATTEMPTS, a);
      return { ok: false, remaining: Math.max(0, MAX_ATTEMPTS - a.count) };
    });
  }

  function logout() {
    try {
      if (storageAvailable) { window.localStorage.removeItem(K_SESSION); } else { delete memory[K_SESSION]; }
    } catch (e) { /* ignore */ }
  }

  function isLoggedIn() {
    var s = read(K_SESSION);
    if (!s) { return false; }
    if (s.expires && s.expires < Date.now()) { logout(); return false; }
    return true;
  }

  function session() {
    return read(K_SESSION);
  }

  /* ---------------- Réinitialisation ---------------- */

  function reset() {
    [K_OFFERS, K_CANDIDATES, K_REQUESTS, K_SESSION].forEach(function (k) {
      try {
        if (storageAvailable) { window.localStorage.removeItem(k); } else { delete memory[k]; }
      } catch (e) { /* ignore */ }
    });
    seed();
  }

  function seed() {
    getOffers();
    getCandidates();
    getRequests();
    write(K_SEEDED, { at: new Date().toISOString() });
  }

  function stats() {
    var candidates = getCandidates();
    var offers = getOffers();
    var requests = getRequests();
    return {
      candidates: candidates.length,
      pending: candidates.filter(function (c) { return c.status === 'pending'; }).length,
      accepted: candidates.filter(function (c) { return c.status === 'accepted'; }).length,
      refused: candidates.filter(function (c) { return c.status === 'refused'; }).length,
      offers: offers.length,
      offersOnline: offers.filter(function (o) { return o.online; }).length,
      requests: requests.filter(function (r) { return r.status === 'pending'; }).length
    };
  }

  return {
    storageAvailable: storageAvailable,
    demoLogin: DEMO_LOGIN,
    seed: seed,
    reset: reset,
    stats: stats,
    uid: uid,
    todayISO: todayISO,
    getOffers: getOffers,
    saveOffers: saveOffers,
    addOffer: addOffer,
    updateOffer: updateOffer,
    removeOffer: removeOffer,
    getOffer: getOffer,
    getCandidates: getCandidates,
    addCandidate: addCandidate,
    getCandidate: getCandidate,
    setCandidateStatus: setCandidateStatus,
    removeCandidate: removeCandidate,
    getRequests: getRequests,
    addRequest: addRequest,
    setRequestStatus: setRequestStatus,
    publishRequest: publishRequest,
    login: login,
    lockRemaining: lockRemaining,
    logout: logout,
    isLoggedIn: isLoggedIn,
    session: session
  };
})();
