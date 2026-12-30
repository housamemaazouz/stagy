# STAGY — Site vitrine et espace candidature

Site statique en HTML, CSS, JavaScript et Bootstrap 5. Aucune installation, aucun build : les fichiers s'ouvrent directement dans un navigateur et se déposent tels quels sur n'importe quel hébergeur.

---

## 1. Ouvrir le site

**En local :** décompressez le dossier, puis ouvrez `index.html` dans un navigateur (double-clic). Tout fonctionne hors connexion : les polices, Bootstrap et les images sont dans `assets/`.

**En ligne :** envoyez tout le contenu du dossier à la racine de votre hébergement (FTP, cPanel, Netlify, GitHub Pages, Vercel…). Le fichier d'entrée est `index.html`.

Version en ligne actuelle : <https://housamemaazouz.github.io/stagy/>

> La version publiée sur GitHub Pages est rangée « à plat » (tous les fichiers à la racine) pour permettre l'envoi par l'interface web de GitHub. Le contenu est identique à ce dossier : seul le rangement des fichiers change.

### Les pages

| Fichier | Rôle |
| --- | --- |
| `index.html` | Accueil : services, méthode en trois étapes, offres à la une, témoignages |
| `offres.html` | Liste des offres avec recherche, filtres (type, secteur, ville, contrat) et tri |
| `candidature.html` | Formulaire de candidature avec validation et envoi du CV en PDF |
| `entreprises.html` | Présentation et formulaire de publication d'offre pour les établissements |
| `a-propos.html` | Histoire, mission, valeurs et chiffres |
| `contact.html` | Coordonnées, formulaire, carte et horaires |
| `admin.html` | Espace d'administration (démonstration) |
| `preview.html` | Version « un seul fichier » : tout le site dans une page, pratique pour montrer le projet |

### Structure des fichiers

```
/
├── index.html, offres.html, candidature.html, entreprises.html,
│   a-propos.html, contact.html, admin.html, preview.html
├── README.md
└── assets/
    ├── css/style.css          → tout le design (couleurs, typographie, composants)
    ├── js/
    │   ├── data.js            → les offres, témoignages et listes déroulantes
    │   ├── store.js           → enregistrement local (localStorage)
    │   ├── app.js             → navigation, animations, cartes d'offres
    │   ├── offres.js          → recherche, filtres, tri, fiche détaillée
    │   ├── candidature.js     → validation du formulaire et CV
    │   ├── entreprises.js     → formulaire de publication
    │   ├── contact.js         → formulaire de contact
    │   └── admin.js           → espace d'administration
    ├── img/                   → logo, photos, icônes
    ├── fonts/                 → Playfair Display et Inter (auto-hébergées)
    └── vendor/bootstrap/      → Bootstrap 5.3 (CSS + JS)
```

---

## 2. Modifier les offres

Les offres d'origine sont dans **`assets/js/data.js`**, dans le tableau `offers`. Chaque offre ressemble à ceci :

```js
{
  id: 'of-016',                       // identifiant unique, ne pas réutiliser
  title: 'Réceptionniste d’hôtel',
  org: 'Hôtel Le Doge',               // établissement
  city: 'Casablanca',
  sector: 'Réception',                // Hôtellerie, Restauration, Tourisme, Animation, Réception
  type: 'stage',                      // 'stage' ou 'emploi'
  contract: 'Stage',                  // Stage, CDI, CDD, Saisonnier, Extra, Alternance
  duration: '6 mois',
  start: 'Février 2027',
  pay: 'Indemnité de stage',
  published: '2026-12-18',            // date au format AAAA-MM-JJ (sert au tri)
  online: true,                       // false = masquée sur le site
  featured: true,                     // true = remonte dans « Offres à la une »
  summary: 'Une ou deux phrases de présentation.',
  missions: ['Mission 1', 'Mission 2'],
  profile: ['Profil 1', 'Profil 2']
}
```

**Deux façons de modifier les offres :**

1. **Sans toucher au code** : connectez-vous à `admin.html`, onglet *Offres*. Vous pouvez ajouter, modifier, supprimer et publier ou retirer une offre. Les changements sont enregistrés dans le navigateur (localStorage) et apparaissent immédiatement sur la page Offres.
2. **Pour tout le monde** : modifiez `data.js`, puis videz les données du navigateur (ou utilisez « Réinitialiser la démo » dans l'admin) pour que les nouvelles offres de départ soient rechargées.

> À savoir : les modifications faites dans l'admin ne sont visibles que sur le navigateur où elles ont été faites. Pour que tout le monde voie les mêmes offres, il faut modifier `data.js` ou brancher un vrai serveur (voir la section 5).

---

## 3. Changer les identifiants de démonstration de l'admin

Les identifiants actuels sont affichés sur la page de connexion : **admin@stagy.ma / stagy2026**.

Ils se trouvent dans **`assets/js/store.js`** :

```js
var DEMO_LOGIN = { email: 'admin@stagy.ma', password: 'stagy2026' };
```

Remplacez la valeur, puis supprimez le bloc `demo-note` dans `admin.html` (la phrase « Identifiants de démonstration… ») si vous ne voulez plus les afficher.

**Important :** cette protection est purement cosmétique. Le mot de passe est visible dans le code source de la page par n'importe quel visiteur. Elle suffit pour une démonstration, jamais pour des données réelles.

---

## 4. Ce qui est simulé (à remplacer avant une mise en production)

| Élément | État actuel | À faire |
| --- | --- | --- |
| Candidatures | Enregistrées dans le navigateur du visiteur | Envoyer vers un serveur + base de données |
| CV en PDF | Stocké en data URL dans le navigateur (2 Mo max) | Téléversement vers un stockage (S3, Cloudflare R2…) |
| Compte administrateur | Identifiants fixes dans le code | Vraie authentification avec mots de passe hachés |
| Demandes des entreprises | Enregistrées localement | Envoi par e-mail ou base de données |
| Témoignages | Exemples rédigés pour la maquette | Remplacer par de vrais retours de candidats |
| Chiffres (À propos) | Marqués « exemple » sur la page | Remplacer par vos données réelles |
| Carte (Contact) | Emplacement réservé | Intégrer Google Maps ou OpenStreetMap |
| Horaires (Contact) | 9 h – 18 h en semaine, samedi matin | Confirmer vos horaires réels |
| Version arabe | Bouton de langue présent, message « bientôt » | Traduction complète + sens de lecture droite à gauche |

---

## 5. Ce qu'il faudrait pour un vrai back-office

Si le projet doit recevoir de vraies candidatures, avec de vrais comptes et de vrais fichiers :

- **Un serveur** (Node.js/Express, Laravel, Django, ou un service comme Supabase) avec une base de données pour les candidats, les offres et les demandes.
- **Une authentification réelle** : comptes avec mots de passe hachés (bcrypt/argon2), sessions ou JWT, et un rôle administrateur distinct des visiteurs.
- **Un stockage de fichiers** pour les CV (S3, Cloudflare R2, stockage du serveur), avec analyse antivirus, limite de taille côté serveur et lien de téléchargement protégé.
- **Un envoi d'e-mails** (transactionnel) pour confirmer une candidature au candidat et prévenir l'équipe.
- **Une validation côté serveur** de tous les champs : la validation actuelle, en JavaScript, protège l'utilisateur mais pas la base de données.
- **Un vrai envoi de formulaire** avec protection anti-spam (hCaptcha, champ piège) et limitation du nombre d'envois.
- **Le respect des données personnelles** : mentions légales, politique de confidentialité, durée de conservation des CV, droit d'accès et de suppression (loi 09-08 au Maroc, RGPD si des candidats européens sont concernés).

---

## 6. Personnaliser l'apparence

Tout le design est piloté par les variables en haut de `assets/css/style.css` :

```css
:root {
  --ivory: #FAF7F1;   /* fond clair */
  --gold: #E6B653;    /* accent doré */
  --navy: #0B2947;    /* texte et pied de page */
  ...
}
```

Changer ces trois couleurs suffit à transformer l'ensemble du site.

Les polices sont auto-hébergées dans `assets/fonts/` (Playfair Display pour les titres, Inter pour le texte), ce qui permet au site de fonctionner sans connexion internet.

---

## 7. Accessibilité et compatibilité

- Navigation clavier complète, lien « Aller au contenu principal », focus visibles.
- Tous les champs de formulaire ont un libellé associé et des messages d'erreur en français.
- Contrastes vérifiés sur fond ivoire et fond bleu nuit.
- Mise en page testée de 360 px à 1440 px, sans défilement horizontal.
- Animations désactivées automatiquement si l'utilisateur a activé « Réduire les animations » dans son système.
