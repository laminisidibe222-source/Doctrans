# DocTrans

Traduction de documents **sans casser la mise en page** : dépôt d'un PDF / DOCX / PPTX, choix
des langues, traduction DeepL côté serveur, historique des documents et suivi du forfait.

- Front : **React 19 + Vite 8** (`src/`), déployé sur Vercel → <https://doc-trans-app.vercel.app> (projet Vercel : `doctrans`, alias `doctrans-app.vercel.app`)
- API rapide : **fonctions serverless Vercel** (`api/`) branchées sur **Neon Postgres**
- Traduction & paiement : backend **Express sur Render** (`src/server/`) — DeepL + SasPay

---

## Connexion rapide (ce qui a changé)

Avant, la connexion attendait le backend Render, qui s'endort après 15 min d'inactivité :
le premier appel prenait **16 à 60 s** (cold start du dyno). Aujourd'hui :

| Étape | Avant | Maintenant |
| --- | --- | --- |
| `POST /api/auth/login` | Render (16–60 s à froid) | fonction Vercel → Neon, **≈ 0,6–0,8 s** mesuré en prod |
| `GET /api/account`, `GET /api/documents` | Render | fonctions Vercel (mêmes tables) |
| Traduction / paiement | Render | Render, **réveillé en arrière-plan** dès l'accueil et à chaque écran de connexion |

Détails d'implémentation :

- `api/auth/login.js`, `api/auth/signup.js`, `api/account.js`, `api/documents.js` — mêmes
  réponses JSON que Render (`{ token, email }`, `{ subscription }`, `[documents]`), même
  base Neon `app_users` / `app_documents` (bcrypt + JWT identiques).
- `src/lib/api.js` — `callFast()` appelle d'abord `/api/*` (même origine, 7 s max) et
  **retombe sur Render** si la fonction n'existe pas (dev local), met trop de temps ou
  renvoie une erreur serveur. `warmRender()` pingue `/api/account?email=warmup…` (200, sans
  écriture) pour sortir Render de veille sans bloquer l'interface.
- `src/doctrans.jsx` — la session est relue **de façon synchrone** dans `localStorage`
  (plus d'écran « Loading… »), `AppView` (38 Ko) et `Checkout` sont chargés en
  `React.lazy` et **préchargés** dès l'écran de connexion ; l'accueil garde son code léger.
- Le tableau de bord peint d'abord le **cache local** (`doctrans_cache_v1_<email>`) puis
  se met à jour dès la réponse réseau.
- `index.html` — `preconnect` vers le backend Render.

### Variables d'environnement Vercel (Production)

| Nom | Rôle |
| --- | --- |
| `DATABASE_URL` | chaîne de connexion Neon (partagée avec Render) |
| `JWT_SECRET` | signature des jetons 7 jours émis par les fonctions `api/auth/*` |
| `VITE_BACKEND_URL` | URL du backend Render (traduction + SasPay) |

En local (`npm run dev`), `/api/*` n'existe pas : `callFast` bascule automatiquement sur
Render. Pour tester les fonctions en local : `vercel dev` (avec les variables ci-dessus).

---

## Tableau de bord

Refonte complète de l'onglet **Dashboard** d'après la référence Pinterest
[« Free Online Courses Dashboard »](https://www.pinterest.com/pin/363736107411612086/)
(Theme-UI, noir & blanc minimal) :

- fond gris `#EDEDEF`, grande carte blanche arrondie, **rail noir flottant** à gauche
  (logo `D.`, icônes Accueil / Nouvelle traduction / Documents / Facturation / Paramètres,
  déconnexion en bas) — transformé en **dock bas flottant** sur mobile ;
- **carte de bienvenue** gris clair avec illustration en trait (SVG maison, aucun asset à charger) ;
- **bandeau quota** blanc : tuile du forfait, texte du quota, **anneau de progression** (SVG)
  et bouton noir « Nouvelle traduction » (ou « Mettre à niveau » quand le quota est atteint) ;
- **documents récents** : filtres réels (Tous / PDF / Word / Autres), pagination 5 par page
  avec les deux boutons ronds ← →, lignes gris clair (tuile blanche + badge coloré PDF/DOC/PPT/XLS/TXT,
  langue cible, date, statut, bouton « Ouvrir »), état vide honnête ;
- colonne droite : **recherche** (filtre réellement la liste), **cloche** avec pastille rouge
  (dernières traductions), **avatar** avec menu (email, facturation, FR/EN, déconnexion) ;
- **deux cartes de statistiques** : documents traduits, traductions restantes ;
- **graphique en courbe SVG** (points, étiquettes en pastille, grille, axes) construit
  uniquement sur les vrais documents : onglets « Par langue » / « Par format » — aucune
  donnée inventée, état vide si rien à afficher ;
- **carte promo** (passage à Pro) avec illustration en trait.

Les autres onglets (nouvelle traduction, documents, facturation, paramètres) ont été
restylés dans le même langage : cartes gris clair, pastilles, boutons noirs, panneaux centrés.

Aperçus : `docs/dashboard-desktop.png` et `docs/dashboard-mobile.png`.

Textes FR/EN du tableau de bord : `src/i18n-dash.js` (le reste dans `src/i18n.js`).
Styles : `src/dashboard.css` (préfixes `.dt-*`), chargé uniquement avec `AppView`.

---

## Landing & pages d'authentification

Même langage noir & blanc que le tableau de bord (`src/site.css`, préfixes `.dt2` pour la landing et
`.au` pour l'auth) :

- **Landing** : barre de navigation flottante en pilule noire (liens, FR/EN, connexion, inscription,
  menu mobile en tiroir), grande **carte blanche** pour le héros avec illustration en trait
  (`GreetingArt`), puis trois cartes (formats en gris clair, aperçu de document blanc, offre Pro noire),
  bandeau outils, panneaux problème/solution, 8 fonctionnalités (la première en noir), 3 étapes,
  panneau sécurité noir, comparatif, 3 tarifs (Pro en noir), FAQ, CTA final noir et pied de page noir.
- **Connexion / inscription** : carte blanche sur fond gris, formulaire à gauche (pilule « Retour »,
  champs gris à icônes, bascule du mot de passe, bouton noir, notice d'erreur inline au lieu d'un
  `alert`) et **panneau noir** à droite (monogramme `D.`, accroche, badges de formats couleur).
  Textes FR/EN issus de `i18n.js` (les pages suivent désormais la langue choisie), sélecteur FR/EN
  en haut à droite. L'ancien `landing2.css` n'est plus importé.

---

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```


## Structure

```
api/                     fonctions serverless Vercel (auth, compte, documents)
  _lib/db.js             pool pg partagé (Neon)
  _lib/auth.js           limites de forfait + signature JWT
  _lib/http.js           helpers JSON / lecture du corps
src/
  doctrans.jsx           écran courant, session synchrone, lazy chunks, warm-up
  lib/api.js             callFast (Vercel → repli Render), warmRender
  i18n-dash.js           libellés du tableau de bord (FR/EN)
  components/
    AppView.jsx          tableau de bord + onglets (noir & blanc)
    Illustrations.jsx    illustrations SVG trait noir & blanc
    Landing.jsx / Login.jsx / Signup.jsx / Checkout.jsx / LanguageSwitcher.jsx
  dashboard.css          styles de l'application (préfixe dt-)
  site.css               styles de la landing (dt2-) et de l'authentification (au-)
  doctrans.css           styles historiques (auth, anciens blocs)
  server/                backend Express de Render (DeepL, SasPay, Neon)
```

## Déploiement

```bash
NODE_OPTIONS=--dns-result-order=ipv4first npx vercel --prod --yes
```

Vercel construit `vite build`, publie `dist/` et déploie automatiquement chaque fichier
de `api/` comme fonction Node (les dépendances `pg`, `bcryptjs`, `jsonwebtoken` sont dans
le `package.json` racine).
