/* ==========================================================================
   STAGY — Données du site (offres, témoignages, chiffres)
   Ce fichier est le seul endroit où modifier les offres « d'origine ».
   Les offres ajoutées depuis l'admin sont enregistrées dans le navigateur
   (localStorage) et prennent le dessus sur celles-ci.
   ========================================================================== */
window.STAGY_DATA = (function () {
  'use strict';

  var brand = {
    name: 'STAGY',
    baseline: 'Stages · Emploi · Hôtellerie · Tourisme',
    tagline: 'Votre partenaire pour décrocher votre opportunité de stage et d\u2019emploi dans l\u2019hôtellerie & le tourisme.',
    signature: 'Transformez votre stage en opportunité professionnelle.',
    phone: '0522 22 26 22',
    phoneHref: 'tel:+212522222622',
    email: 'stagtech@gmail.com',
    whatsapp: '',            /* ex. '212612345678' : à compléter par STAGY */
    instagram: 'stagy.hunter',
    instagramUrl: 'https://instagram.com/stagy.hunter',
    price: 149,
    priceNote: 'par acceptation d\u2019emploi'
  };

  var sectors = ['Hôtellerie', 'Restauration', 'Tourisme', 'Animation', 'Réception'];

  var contracts = ['Stage', 'CDI', 'CDD', 'Saisonnier', 'Extra', 'Alternance'];

  var cities = ['Casablanca', 'Rabat', 'Marrakech', 'Agadir', 'Tanger', 'Fès', 'Essaouira', 'El Jadida'];

  var offers = [
    {
      id: 'of-001',
      title: 'Réceptionniste d\u2019hôtel (stage)',
      org: 'Hôtel Le Doge',
      city: 'Casablanca',
      sector: 'Réception',
      type: 'stage',
      contract: 'Stage',
      duration: '6 mois',
      start: 'Février 2027',
      pay: 'Indemnité de stage',
      published: '2026-12-18',
      online: true,
      featured: true,
      summary: 'Un boutique-hôtel de 16 chambres au cœur du quartier Gauthier, où la réception fait office de conciergerie : accueil personnalisé, conseils de visite et réservations.',
      missions: [
        'Accueillir les clients et gérer les arrivées et départs',
        'Prendre les réservations par téléphone et par e-mail',
        'Assurer le suivi des dossiers clients et la facturation simple',
        'Relayer les demandes de conciergerie auprès des équipes'
      ],
      profile: [
        'Formation en tourisme, hôtellerie ou commerce',
        'Français courant, anglais professionnel apprécié',
        'Bonne présentation et sens du service',
        'Disponibilité en horaires décalés'
      ]
    },
    {
      id: 'of-002',
      title: 'Chef de rang',
      org: 'Riad Dar Anika',
      city: 'Marrakech',
      sector: 'Restauration',
      type: 'emploi',
      contract: 'CDI',
      duration: 'Temps plein',
      start: 'Dès que possible',
      pay: 'Salaire selon expérience',
      published: '2026-12-15',
      online: true,
      featured: true,
      summary: 'Une table marocaine de 60 couverts dans la médina, réputée pour son service en terrasse. L\u2019équipe recherche un chef de rang capable de tenir une salle avec calme et précision.',
      missions: [
        'Organiser et superviser le service en salle',
        'Former et accompagner les commis et stagiaires',
        'Veiller à la qualité du service et à la satisfaction des clients',
        'Gérer les encaissements et le rapport de fin de service'
      ],
      profile: [
        'Deux ans d\u2019expérience minimum en restauration',
        'Maîtrise du service à l\u2019assiette et du service au plateau',
        'Français et anglais courants',
        'Capacité à travailler en équipe sous pression'
      ]
    },
    {
      id: 'of-003',
      title: 'Assistant(e) événementiel (stage)',
      org: 'Atlas Événements',
      city: 'Marrakech',
      sector: 'Animation',
      type: 'stage',
      contract: 'Stage',
      duration: '4 mois',
      start: 'Janvier 2027',
      pay: 'Indemnité de stage',
      published: '2026-12-12',
      online: true,
      featured: false,
      summary: 'Agence spécialisée dans les séminaires et les soirées privées pour les hôtels de la région. Vous participez à la préparation et au bon déroulé des événements sur site.',
      missions: [
        'Préparer les dossiers techniques des événements',
        'Coordonner les prestataires le jour J',
        'Accueillir les invités et gérer les listes de présence',
        'Rédiger les comptes rendus de fin d\u2019événement'
      ],
      profile: [
        'Étudiant(e) en tourisme, événementiel ou communication',
        'Sens de l\u2019organisation et de l\u2019anticipation',
        'Aisance relationnelle et bonne présentation',
        'Permis de conduire apprécié'
      ]
    },
    {
      id: 'of-004',
      title: 'Réceptionniste de nuit',
      org: 'Atlantic View Hôtel',
      city: 'Tanger',
      sector: 'Réception',
      type: 'emploi',
      contract: 'CDD',
      duration: '12 mois',
      start: 'Janvier 2027',
      pay: 'Salaire fixe + prime de nuit',
      published: '2026-12-10',
      online: true,
      featured: true,
      summary: 'Un hôtel de 90 chambres face à la baie. Le poste de nuit couvre l\u2019accueil tardif, la sécurité de base et la préparation du service du matin.',
      missions: [
        'Assurer l\u2019accueil et les arrivées tardives',
        'Tenir la caisse et clôturer la journée comptable',
        'Préparer les dossiers du service du matin',
        'Signaler les incidents et tenir le registre de nuit'
      ],
      profile: [
        'Expérience en réception appréciée, débutants acceptés',
        'Anglais professionnel indispensable',
        'Rigueur et ponctualité',
        'Disponibilité de 22 h à 7 h'
      ]
    },
    {
      id: 'of-005',
      title: 'Gouvernante d\u2019étages (stage)',
      org: 'Riad Salam',
      city: 'Rabat',
      sector: 'Hôtellerie',
      type: 'stage',
      contract: 'Stage',
      duration: '3 mois',
      start: 'Février 2027',
      pay: 'Indemnité de stage',
      published: '2026-12-08',
      online: true,
      featured: false,
      summary: 'Un riad de charme dans la médina de Rabat. Vous découvrez le métier de gouvernante aux côtés de l\u2019équipe des étages : contrôle des chambres, lingerie et qualité.',
      missions: [
        'Contrôler la propreté et la mise en place des chambres',
        'Suivre les stocks de linge et de produits d\u2019accueil',
        'Accompagner les femmes de chambre dans leurs tournées',
        'Signaler les travaux et les incidents techniques'
      ],
      profile: [
        'Formation en hôtellerie ou en gestion hôtelière',
        'Sens du détail et de l\u2019organisation',
        'Bonne condition physique, travail debout',
        'Français et arabe courants'
      ]
    },
    {
      id: 'of-006',
      title: 'Serveur / Serveuse',
      org: 'Le Céladon',
      city: 'Casablanca',
      sector: 'Restauration',
      type: 'emploi',
      contract: 'CDI',
      duration: 'Temps plein',
      start: 'Dès que possible',
      pay: 'Salaire fixe + pourboires',
      published: '2026-12-05',
      online: true,
      featured: false,
      summary: 'Restaurant de cuisine française du quartier Racine, 80 couverts en salle et une terrasse. Service le midi et le soir, deux jours de repos par semaine.',
      missions: [
        'Assurer la mise en place et le service en salle',
        'Conseiller les clients sur les plats et les vins',
        'Dresser et débarrasser les tables',
        'Participer au nettoyage de fin de service'
      ],
      profile: [
        'Une première expérience en salle appréciée',
        'Français courant, notions d\u2019anglais',
        'Présentation soignée et sens du contact',
        'Disponibilité le soir et le week-end'
      ]
    },
    {
      id: 'of-007',
      title: 'Guide accompagnateur (stage)',
      org: 'Désert & Oasis Travel',
      city: 'Agadir',
      sector: 'Tourisme',
      type: 'stage',
      contract: 'Stage',
      duration: '5 mois',
      start: 'Mars 2027',
      pay: 'Indemnité de stage + frais de déplacement',
      published: '2026-12-03',
      online: true,
      featured: false,
      summary: 'Agence réceptive qui organise des circuits dans le Sud. Vous accompagnez les groupes sur une partie du parcours et participez à la préparation des itinéraires.',
      missions: [
        'Accompagner les groupes sur les circuits courts',
        'Préparer les dossiers de voyage et les plannings',
        'Assurer le lien avec les hébergements et les restaurants',
        'Recueillir les retours des voyageurs'
      ],
      profile: [
        'Formation en tourisme ou en animation',
        'Très bon relationnel et sens de l\u2019adaptation',
        'Français, anglais et notions d\u2019espagnol',
        'Permis B apprécié'
      ]
    },
    {
      id: 'of-008',
      title: 'Responsable animation',
      org: 'Club Les Dunes',
      city: 'Agadir',
      sector: 'Animation',
      type: 'emploi',
      contract: 'Saisonnier',
      duration: '6 mois renouvelables',
      start: 'Avril 2027',
      pay: 'Salaire fixe + logement',
      published: '2026-12-01',
      online: true,
      featured: false,
      summary: 'Un club familial de 240 chambres en bord de plage. Le poste encadre une équipe de quatre animateurs et coordonne le programme quotidien.',
      missions: [
        'Concevoir le programme d\u2019animation hebdomadaire',
        'Encadrer et planifier l\u2019équipe d\u2019animation',
        'Animer les soirées et les activités sportives',
        'Veiller à la sécurité et au bien-être des vacanciers'
      ],
      profile: [
        'Expérience en animation de club ou de village vacances',
        'BAFA ou équivalent apprécié',
        'Français et anglais courants',
        'Disponibilité en continu pendant la saison'
      ]
    },
    {
      id: 'of-009',
      title: 'Assistant(e) revenue management (stage)',
      org: 'Business Tower Hôtel',
      city: 'Casablanca',
      sector: 'Hôtellerie',
      type: 'stage',
      contract: 'Stage',
      duration: '6 mois',
      start: 'Février 2027',
      pay: 'Indemnité de stage',
      published: '2026-11-28',
      online: true,
      featured: false,
      summary: 'Un hôtel d\u2019affaires de 140 chambres près de Casa Finance City. Le stage porte sur l\u2019analyse des tarifs et le suivi de la performance commerciale.',
      missions: [
        'Suivre les indicateurs d\u2019occupation et de prix moyen',
        'Préparer les tableaux de bord hebdomadaires',
        'Analyser la concurrence et les périodes de forte demande',
        'Appuyer l\u2019équipe commerciale sur les devis groupes'
      ],
      profile: [
        'Étudiant(e) en gestion hôtelière, commerce ou data',
        'Très bon niveau sur Excel',
        'Esprit d\u2019analyse et rigueur',
        'Anglais professionnel'
      ]
    },
    {
      id: 'of-010',
      title: 'Barman / Barmaid',
      org: 'Rooftop Kasbah',
      city: 'Marrakech',
      sector: 'Restauration',
      type: 'emploi',
      contract: 'CDI',
      duration: 'Temps plein',
      start: 'Dès que possible',
      pay: 'Salaire fixe + pourboires',
      published: '2026-11-25',
      online: true,
      featured: false,
      summary: 'Un rooftop avec vue sur la Koutoubia, cocktails maison et carte courte de tapas. Équipe de six personnes, service continu de 17 h à 1 h.',
      missions: [
        'Préparer les cocktails et les boissons chaudes de la carte',
        'Gérer les stocks du bar et les commandes fournisseurs',
        'Tenir la caisse du bar',
        'Veiller à l\u2019hygiène et à la propreté du poste'
      ],
      profile: [
        'Expérience en bar ou en restauration',
        'Connaissance des cocktails classiques',
        'Anglais courant',
        'Disponibilité en soirée'
      ]
    },
    {
      id: 'of-011',
      title: 'Assistant(e) réservations (stage)',
      org: 'Medina Tours',
      city: 'Fès',
      sector: 'Tourisme',
      type: 'stage',
      contract: 'Stage',
      duration: '4 mois',
      start: 'Janvier 2027',
      pay: 'Indemnité de stage',
      published: '2026-11-22',
      online: true,
      featured: false,
      summary: 'Agence de voyages réceptive installée près de Bab Boujloud. Vous traitez les demandes de réservation et accompagnez les clients avant leur arrivée.',
      missions: [
        'Traiter les demandes de réservation par e-mail',
        'Établir les devis et les programmes de séjour',
        'Suivre les confirmations auprès des prestataires',
        'Mettre à jour la base clients'
      ],
      profile: [
        'Formation en tourisme ou en commerce',
        'Excellente expression écrite en français',
        'Anglais intermédiaire',
        'Maîtrise des outils bureautiques'
      ]
    },
    {
      id: 'of-012',
      title: 'Chef de partie',
      org: 'La Sqala',
      city: 'Casablanca',
      sector: 'Restauration',
      type: 'emploi',
      contract: 'CDI',
      duration: 'Temps plein',
      start: 'Février 2027',
      pay: 'Salaire selon expérience',
      published: '2026-11-20',
      online: true,
      featured: false,
      summary: 'Une table casablancaise installée dans les remparts de la vieille médina. La cuisine recherche un chef de partie pour le poste chaud.',
      missions: [
        'Prendre en charge le poste chaud pendant le service',
        'Préparer les bases et les sauces de la carte',
        'Veiller au respect des normes d\u2019hygiène HACCP',
        'Former les commis de cuisine'
      ],
      profile: [
        'Formation culinaire et deux ans d\u2019expérience',
        'Maîtrise des cuissons et des dressages',
        'Résistance au rythme de service',
        'Esprit d\u2019équipe'
      ]
    },
    {
      id: 'of-013',
      title: 'Réceptionniste polyvalent(e) (stage)',
      org: 'Riad Al Bahia',
      city: 'Essaouira',
      sector: 'Réception',
      type: 'stage',
      contract: 'Stage',
      duration: '3 mois',
      start: 'Janvier 2027',
      pay: 'Indemnité de stage + repas',
      published: '2026-11-18',
      online: true,
      featured: false,
      summary: 'Un riad de 9 chambres dans la médina d\u2019Essaouira. Petite structure, donc un poste polyvalent entre réception, petits-déjeuners et conseils aux voyageurs.',
      missions: [
        'Accueillir les clients et assurer les arrivées',
        'Servir les petits-déjeuners',
        'Répondre aux demandes de réservation en ligne',
        'Conseiller les clients sur les visites et les activités'
      ],
      profile: [
        'Formation en hôtellerie ou tourisme',
        'Français et anglais courants',
        'Polyvalence et autonomie',
        'Aisance avec les outils de réservation en ligne'
      ]
    },
    {
      id: 'of-014',
      title: 'Concierge d\u2019hôtel',
      org: 'Palais Faraj',
      city: 'Fès',
      sector: 'Hôtellerie',
      type: 'emploi',
      contract: 'CDI',
      duration: 'Temps plein',
      start: 'Dès que possible',
      pay: 'Salaire selon expérience',
      published: '2026-11-15',
      online: true,
      featured: false,
      summary: 'Un palais restauré sur les hauteurs de la médina, 32 suites. Le concierge orchestre les transferts, les visites et les réservations des clients.',
      missions: [
        'Organiser les transferts et les excursions des clients',
        'Réserver restaurants, guides et activités',
        'Gérer les demandes particulières et les imprévus',
        'Entretenir le réseau de partenaires locaux'
      ],
      profile: [
        'Expérience en conciergerie ou en réception haut de gamme',
        'Trois langues dont le français et l\u2019anglais',
        'Excellent sens du service et discrétion',
        'Bonne connaissance de la région de Fès'
      ]
    },
    {
      id: 'of-015',
      title: 'Animateur / Animatrice enfants (stage)',
      org: 'Mazagan Beach Resort',
      city: 'El Jadida',
      sector: 'Animation',
      type: 'stage',
      contract: 'Stage',
      duration: '2 mois',
      start: 'Juin 2027',
      pay: 'Indemnité de stage + logement',
      published: '2026-11-12',
      online: true,
      featured: false,
      summary: 'Le club enfants du resort accueille les 4 à 12 ans pendant les vacances scolaires. Un stage d\u2019été pour découvrir l\u2019animation en hôtellerie de luxe.',
      missions: [
        'Encadrer les activités du club enfants',
        'Préparer les ateliers manuels et les jeux',
        'Assurer la sécurité et l\u2019accueil des familles',
        'Participer au spectacle hebdomadaire'
      ],
      profile: [
        'Étudiant(e) en animation, tourisme ou éducation',
        'Goût du jeu et patience avec les enfants',
        'Français et anglais courants',
        'BAFA ou expérience en colonie appréciés'
      ]
    }
  ];

  var testimonials = [
    {
      initials: 'SA',
      name: 'Salma A.',
      role: 'Stage en réception, Casablanca',
      quote: 'J\u2019ai envoyé ma candidature un mardi, j\u2019ai passé l\u2019entretien le jeudi suivant. Le suivi de STAGY m\u2019a évité de relancer les établissements un par un.'
    },
    {
      initials: 'YB',
      name: 'Youssef B.',
      role: 'Premier emploi en restauration, Marrakech',
      quote: 'Je ne savais pas par où commencer. L\u2019orientation vers les établissements adaptés à mon profil a fait toute la différence.'
    },
    {
      initials: 'NE',
      name: 'Nada E.',
      role: 'Stage en tourisme, Agadir',
      quote: 'Les conseils sur le CV et la préparation de l\u2019entretien m\u2019ont donné confiance. J\u2019ai signé mon contrat trois semaines après le début des démarches.'
    }
  ];

  var stats = [
    { value: '150+', label: 'candidats accompagnés', note: 'exemple' },
    { value: '40', label: 'établissements partenaires', note: 'exemple' },
    { value: '12', label: 'villes couvertes', note: 'exemple' },
    { value: '3 sem.', label: 'délai moyen avant un entretien', note: 'exemple' }
  ];

  var specialties = [
    'Réception / Front office',
    'Service en salle',
    'Cuisine / Pâtisserie',
    'Étages / Housekeeping',
    'Animation',
    'Tourisme / Réservations',
    'Management hôtelier',
    'Autre'
  ];

  var levels = [
    'Débutant (moins d\u2019un an)',
    '1 à 2 ans d\u2019expérience',
    '3 à 5 ans d\u2019expérience',
    'Plus de 5 ans / encadrement'
  ];

  var establishmentTypes = ['Hôtel', 'Riad / Maison d\u2019hôtes', 'Restaurant', 'Agence de voyage', 'Resort / Club', 'Autre'];

  return {
    brand: brand,
    sectors: sectors,
    contracts: contracts,
    cities: cities,
    offers: offers,
    testimonials: testimonials,
    stats: stats,
    specialties: specialties,
    levels: levels,
    establishmentTypes: establishmentTypes
  };
})();
