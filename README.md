# Guide du code – SAÉ 303.2

Pour l’oral et pour la partie « explication du code » du document de démarche. Projet : article de data-journalisme sur le prix du pain et du lait au Royaume-Uni, site one-page en HTML/CSS/JS.

## 0. Ce que demande le syllabus

- **Code propre, lisible, réutilisable**, bonnes pratiques de codage et de programmation événementielle, normes web et accessibilité (noté en « Développer » : propreté et lisibilité du code).
- **« Vous devez être capable d’expliquer votre code à l’oral »** (noté aussi).
- **Dans la démarche** (5 pages maximum hors annexes) : explication du processus de codage et du code, justification de l’IDE, justification et explication de la procédure de tests, justification du respect des bonnes pratiques.
- **Niveaux** : notés sur un visuel (ici la carte Leaflet + GSAP, niveaux 1 à 4).

Il n’y a donc pas de fichier de documentation séparé à rendre : ce guide sert à préparer l’oral, et les sections 8 et 9 sont prêtes à adapter dans la démarche.

## 1. Vue d’ensemble

Aucun framework, aucun template, aucun CMS : un seul `index.html`, une feuille de style, des scripts classiques et des fichiers de données JSON. Le principe est toujours le même : **les données sont dans un fichier JSON → un script les charge avec `fetch` → il construit ou met à jour le DOM**.

| Fichier | Rôle |
| --- | --- |
| `index.html` | Structure sémantique (header, main, section, figure, blockquote, footer). Les textes sont en anglais ; les attributs `data-i18n` repèrent ce qui sera traduit. |
| `css/style.css` | 14 sections numérotées : variables (`:root`), base, bandeau, grille, texte, citations, graphiques, un bloc par visuel, pied de page, responsive (960 px et 760 px), `prefers-reduced-motion`. |
| `js/i18n.js` | Bouton EN/FR : dictionnaire français, formatage des nombres et des monnaies, événement personnalisé `langchange`. |
| `js/inflation.js` | Graphique 1 (Chart.js) : inflation alimentaire. |
| `js/prices.js` | Graphique 2 : prix du petit-déjeuner en barres, interrupteur « Receipts / Chart ». |
| `js/animations.js` | GSAP : fiche de région, compteur, séquence « Show the gap » (niveaux 3 et 4). |
| `js/map.js` | Graphique 3 (Leaflet) : carte par région (niveaux 1 et 2) et sélection. |
| `js/dumbbell.js` | Graphique 4 : haltères (revenus faibles / élevés). |
| `data/*.json`, `itl1.geojson` | Données (voir section 2) et contours des régions (ONS). |

**Ordre des scripts** : Leaflet, Chart.js, GSAP (CDN), puis `i18n.js` (les autres l’utilisent), `animations.js` (définit des fonctions, ne s’exécute pas seul), `map.js` (charge les données puis appelle `initialiserAnimations()`), puis `inflation.js`, `dumbbell.js`, `prices.js`.

## 2. Les quatre visuels

| Visuel | Technique | Fichiers | Données | Interactions |
| --- | --- | --- | --- | --- |
| 1. La flambée des prix | Chart.js (courbe) | `inflation.js` | `inflation.json` (ONS, indice des prix) | survol (info-bulle), clic sur un point (détail), boutons de période, choix variation / indice, boutons d’événements |
| 2. Le petit-déjeuner | HTML/CSS/JS, sans librairie | `prices.js` | `prices.json` (ONS, séries CZNT et VKYU) | interrupteur Receipts / Chart, animation des barres à chaque affichage |
| 3. Dépenses par région | Leaflet + GSAP | `map.js`, `animations.js` | `regions.json` (DEFRA) + `itl1.geojson` (ONS) | voir section 3 |
| 4. Choix des ménages | HTML/CSS/JS, sans librairie | `dumbbell.js` | `income.json` (DEFRA, déciles de revenu) | animation à l’entrée dans l’écran |

Dans les visuels 2 et 4, les barres et les points sont des éléments HTML dont la position est un **pourcentage de l’échelle** (valeur ÷ maximum × 100) : pas besoin de librairie pour un graphique simple, et le résultat est facile à rendre accessible.

## 3. La carte Leaflet + GSAP (visuel noté, niveaux 1 à 4)

| Niveau | Ce qu’on attend | Ce que fait le code | Où |
| --- | --- | --- | --- |
| **1** | Leaflet + 3 interactions sur la carte | **Survol** : contour noir (`mouseover`, `mouseout`, `STYLE_SURVOL`). **Clic** : popup avec le montant (`bindPopup`). **Clic** : zoom sur la région (`fitBounds`). En plus : info-bulle qui suit la souris (`bindTooltip`). | `map.js`, fonction `surChaqueRegion` |
| **2** | Niveau 1 + 2 interactions extérieures à la carte | **Boutons radio** « Weekly spend / Gap to UK average » : recoloration (`setStyle`) et légende. **Boutons de zoom** par région (`allerA` → `flyToBounds`) qui ouvrent aussi la popup et sélectionnent la région. | `map.js`, `initialiserControles` |
| **3** | Niveau 2 + GSAP | La fiche « Selected region » **glisse** (`fromTo`), le montant **compte** jusqu’à sa valeur (on anime une propriété d’un objet JS, et `onUpdate` écrit le texte), la barre **se remplit**. Le bouton « Show the gap » lance une **timeline** : Sud-Ouest, pause, Nord-Est, pause, compteur jusqu’à 7,78, retour à la vue d’ensemble. | `animations.js`, `afficherFiche` et `lancerHistoire` |
| **4** | Niveau 3 + interaction entre les deux librairies | **Leaflet → GSAP** : un clic sur une région appelle `selectionner()` puis `afficherFiche()` (animation GSAP). **GSAP → Leaflet** : la timeline appelle `visiter()` qui déplace la carte (`allerA`) et sélectionne la région. Les échanges vont dans les deux sens. | `map.js` ↔ `animations.js` |

**Sélection d’une région** (`selectionner`, `deselectionner`, `marquerBouton`) : une variable `regionSelectionnee` garde la région choisie ; `styleRegion` lui donne un contour noir, donc le contour reste après un survol ou un changement de mode ; le bouton de zoom correspondant s’allume (`aria-pressed`).

**Couleur d’une région** (`couleur`) : cinq classes de largeur égale entre le minimum et le maximum des valeurs (`Math.floor((v − min) / (max − min) × 5)`), palette de cinq rouges. En mode « écart », la valeur est la dépense moins la moyenne britannique.

**À signaler honnêtement** : le syllabus dit « une des deux librairies » ; je vérifie avec Mme Debroux que Leaflet + GSAP compte bien pour le niveau 4.

### Démonstration de 2 minutes pour l’oral

1. Survol d’une région : contour noir et nom (niveau 1). Clic : popup, zoom, fiche animée, contour noir qui reste.
2. Bouton « Weekly spend / Gap » : la carte se recolore sans recharger la page (niveau 2). Boutons de zoom : la carte s’envole vers la région.
3. « Show the gap » : GSAP pilote la carte pendant 10 secondes environ (niveau 4, GSAP → Leaflet).
4. Ouvrir `map.js` sur `surChaqueRegion`, puis `animations.js` sur `lancerHistoire`, et montrer l’appel dans l’autre fichier.

## 4. Programmation événementielle

- **Aucun gestionnaire dans le HTML** (pas de `onclick=`) : tout passe par `addEventListener` dans les scripts.
- **Événements Leaflet** : `mouseover`, `mouseout`, `click` sur chaque couche (`couche.on({...})`).
- **Événements du DOM** : `click` sur les boutons, `change` sur les boutons radio.
- **Événement personnalisé `langchange`** (`CustomEvent`) : `i18n.js` le déclenche quand on change de langue ; chaque graphique l’écoute et se reconstruit. Les fichiers ne se connaissent pas entre eux : ils ne partagent que cet événement.
- **`IntersectionObserver`** : lance l’animation du graphique 4 quand il entre dans l’écran.
- **`ResizeObserver`** : prévient Leaflet (`invalidateSize`) quand sa zone change de taille.

## 5. Bonnes pratiques appliquées

| Pratique | Où on la voit |
| --- | --- |
| `"use strict"` et `const` / `let` (jamais `var`) | tous les fichiers JS |
| Pas de variables globales inutiles : les graphiques 1, 2 et 4 sont dans une fonction auto-appelée (IIFE) | `inflation.js`, `prices.js`, `dumbbell.js` |
| Données séparées du code (JSON) ; le total du graphique 2 et l’écart 7,78 sont **calculés**, pas écrits à la main | `data/`, `prices.js`, `ecartHistoire()` |
| Une fonction = une tâche, noms explicites, commentaires en français qui expliquent le « pourquoi » | tous les fichiers JS |
| Sécurité : `textContent` plutôt que `innerHTML` pour tout ce qui vient des données ; `innerHTML` seulement pour nos propres textes de traduction | `dumbbell.js`, `prices.js`, `i18n.js` |
| Solution de secours : si GSAP ne se charge pas, la fiche s’affiche sans animation | `afficherFiche`, `initialiserAnimations` |
| Gestion des erreurs : `.catch` sur chaque `fetch` avec message à l’écran | `map.js`, `inflation.js`, `dumbbell.js`, `prices.js` |
| HTML sémantique, un seul `h1`, titres hiérarchisés, `lang` mis à jour, texte alternatif de l’image | `index.html` |
| Accessibilité : `aria-pressed` sur les boutons, `aria-label` sur les graphiques et la carte, `aria-live` sur la fiche et les détails, phrases cachées (`visually-hidden`) pour les lecteurs d’écran, focus visible, contrastes vérifiés | `index.html`, `style.css` |
| `prefers-reduced-motion` : pas d’animation si l’utilisateur la refuse | `animations.js` (fonction `duree`), CSS |
| CSS : variables dans `:root`, sections numérotées, responsive à 960 px et 760 px | `style.css` |

**Limite connue** (à dire si on vous la demande) : `map.js` et `animations.js` sont des scripts classiques qui partagent des variables globales (`valeurs`, `couchesGeo`…). C’est simple pour un projet one-page, mais avec plus de temps j’utiliserais des modules ES (`import` / `export`) pour que chaque fichier déclare ce qu’il expose.

## 6. La traduction EN/FR (`i18n.js`)

- Le HTML contient l’anglais. Un élément marqué `data-i18n="clé"` est remplacé par le texte français du dictionnaire quand on clique sur FR ; l’original est mémorisé pour pouvoir revenir à l’anglais.
- `data-i18n-aria` et `data-i18n-alt` font la même chose pour `aria-label` et `alt`.
- Les nombres et les monnaies sont formatés selon la langue (`£34.91` / `34,91 £`) par `i18n.num`, `i18n.money`, `i18n.pct`.
- Le choix est gardé dans `localStorage` (clé `sae303-lang`).
- Le site rendu reste **en anglais par défaut**, comme le demande le syllabus ; le français est un plus.

## 7. Procédure de tests (à exécuter vous-même avant l’oral)

Ouvrir `http://localhost/sae303/` (pas le fichier directement : `fetch` a besoin d’un serveur), console ouverte avec F12.

| # | Test | Résultat attendu | Fait |
| --- | --- | --- | --- |
| 1 | Chargement, Ctrl+F5 | Les 4 visuels s’affichent, aucune erreur rouge dans la console | ☐ |
| 2 | Graphique 1 : boutons de période, variation / indice, clic sur un point, boutons d’événements | La courbe et le détail changent, le point est mis en avant | ☐ |
| 3 | Graphique 2 : interrupteur Receipts / Chart | Les barres s’animent ; les valeurs sont celles des tickets (1,52 £ → 1,99 £) | ☐ |
| 4 | Carte : survol, clic sur une région | Contour noir, info-bulle, popup, zoom, fiche remplie, contour qui reste | ☐ |
| 5 | Boutons de zoom, « Whole UK » | La carte se déplace, le bon bouton s’allume, la fiche se remet à zéro avec « Whole UK » | ☐ |
| 6 | Mode « Gap to UK average » | Couleurs et légende changent, le contour noir reste | ☐ |
| 7 | « Show the gap » | Sud-Ouest, puis Nord-Est, compteur jusqu’à 7,78, retour à la vue d’ensemble ; bouton désactivé pendant la séquence | ☐ |
| 8 | Graphique 4 : défiler jusqu’à lui | Les barres et les points se mettent en place | ☐ |
| 9 | Bouton FR puis EN, rechargement de la page | Tout est traduit (graphiques, popup, fiche) ; la langue est conservée | ☐ |
| 10 | Clavier seul (Tab, Entrée, flèches) | Tous les boutons sont atteignables et le focus est visible | ☐ |
| 11 | Mobile : DevTools, largeur 390 px | Pas de défilement horizontal, contrôles utilisables | ☐ |
| 12 | Mouvement réduit (DevTools, « Emulate prefers-reduced-motion ») | Plus d’animation, les valeurs s’affichent directement | ☐ |
| 13 | Bloquer l’adresse de GSAP dans DevTools | Le site reste utilisable, message d’avertissement dans la console | ☐ |
| 14 | Validateur HTML du W3C et Lighthouse (accessibilité) | Noter les résultats et corriger ce qui est signalé | ☐ |
| 15 | Chrome puis Firefox | Même comportement | ☐ |

## 8. IDE et outils (à compléter par vous)

- **IDE** : \[À COMPLÉTER : VS Code, ou autre\] et pourquoi (coloration, auto-complétion, extension Live Server, prévisualisation, Git intégré).
- **Serveur local** : XAMPP, parce que `fetch` ne marche pas depuis un fichier ouvert directement.
- **Navigateur** : outils de développement (console, onglet Réseau, mode responsive, émulation du mouvement réduit).
- **Versions** : Git et GitHub pour garder l’historique ; mise en ligne avec Vercel.
- **Assistance** : indiquez clairement dans la démarche les outils utilisés, y compris une IA, selon les règles de votre IUT.

## 9. Texte à adapter pour la démarche (explication du code, environ 300 mots)

> J’ai développé le site en HTML, CSS et JavaScript sans template ni CMS. Le principe est constant : les données sont stockées dans des fichiers JSON, chargées avec `fetch`, puis transformées en éléments du DOM ou en graphiques. Deux visuels utilisent des librairies : une courbe Chart.js pour l’inflation et une carte Leaflet pour les dépenses par région, animée avec GSAP. Les deux autres (prix du petit-déjeuner et choix des ménages) sont construits en HTML/CSS/JS, avec des largeurs en pourcentage d’une échelle commune, car une librairie n’apportait rien de plus.
>
> Pour le visuel noté, la carte, j’ai travaillé les quatre niveaux : trois interactions Leaflet (survol, popup, zoom), deux contrôles extérieurs (choix dépense / écart, boutons de zoom), des animations GSAP (fiche, compteur, barre, séquence « Show the gap ») et des échanges dans les deux sens entre les librairies : le clic Leaflet déclenche l’animation GSAP, et la séquence GSAP déplace la carte Leaflet.
>
> J’ai appliqué les bonnes pratiques de programmation événementielle : aucun gestionnaire dans le HTML, des écouteurs d’événements, un événement personnalisé pour la langue, un `IntersectionObserver` pour déclencher l’animation à l’entrée dans l’écran. Le code est découpé en petites fonctions aux noms explicites, commenté en français, avec `"use strict"` et des fonctions auto-appelées pour éviter les variables globales. Je privilégie `textContent` à `innerHTML` pour éviter l’injection de HTML, et je prévois des solutions de secours (GSAP absent, données non chargées).
>
> Côté accessibilité, j’ai utilisé du HTML sémantique, `aria-pressed`, `aria-label`, `aria-live`, des textes cachés pour les lecteurs d’écran, des contrastes vérifiés et le respect de `prefers-reduced-motion`. J’ai testé le site avec une procédure en quinze points (voir tableau en annexe) : fonctionnement de chaque interaction, clavier seul, mobile, mouvement réduit, absence d’une librairie, validation W3C et Lighthouse, Chrome et Firefox. \[À COMPLÉTER : IDE utilisé et justification.\]

## 10. Questions probables à l’oral

1. **Pourquoi Leaflet et GSAP ?** Leaflet pour une carte interactive sans fond de tuiles (seules les régions sont dessinées) ; GSAP pour animer la fiche et piloter la séquence, et pour le niveau 4.
2. **Comment les données arrivent-elles dans la carte ?** `fetch` charge `regions.json` et `itl1.geojson` ; `L.geoJSON` dessine une couche par région et appelle `surChaqueRegion` pour chacune.
3. **Pourquoi la fonction `normaliser` ?** Le tableur écrit `Yorks_&_Humber` et l’ONS écrit `Yorkshire and The Humber` : on ramène tout à la même forme pour relier les données au contour.
4. **Comment la couleur est-elle choisie ?** Cinq classes de même largeur entre le minimum et le maximum (fonction `couleur`) ; en mode écart, on soustrait la moyenne britannique.
5. **Comment GSAP fait-il « compter » le montant ?** On anime la propriété `valeur` d’un objet JavaScript ; à chaque image, `onUpdate` écrit la valeur arrondie dans le HTML.
6. **Que se passe-t-il si GSAP ne se charge pas ?** `typeof gsap === "undefined"` : la fiche s’affiche sans animation et le bouton « Show the gap » est désactivé.
7. **Pourquoi `textContent` et pas `innerHTML` ?** `textContent` ne peut pas exécuter de HTML injecté : plus sûr pour tout ce qui vient des données.
8. **À quoi servent les fonctions auto-appelées (IIFE) ?** Garder les variables d’un graphique privées pour ne pas polluer l’espace global.
9. **Comment marche le bouton EN/FR ?** Section 6 : dictionnaire, `data-i18n`, événement `langchange`.
10. **Qu’amélioreriez-vous ?** Passer aux modules ES pour `map.js` et `animations.js`, et ajouter des tests automatisés.
11. **Comment avez-vous pensé l’accessibilité ?** Section 5 : sémantique, ARIA, clavier, contrastes, mouvement réduit, phrases pour lecteurs d’écran.

## Sources du code

Librairies : Leaflet 1.9.4, Chart.js 4.4.1, GSAP 3.12.5 (chargées par CDN). Photo : Gorrin Bel / Unsplash. Données : ONS et DEFRA (Open Government Licence).
