# Prix du pain et du lait au Royaume-Uni — un article de data-journalisme

Article de data-journalisme sur une seule page, rédigé en anglais dans le style d'un site d'actualité. Il raconte ce qu'ont coûté une pinte de lait et un pain complet au Royaume-Uni entre 2019 et 2025, comment les prix alimentaires ont augmenté et ce que cela a changé pour les familles.

**Site en ligne :** https://uk-bread-milk-prices.vercel.app/

## Contenu de la page

- **The price surge** : inflation alimentaire annuelle depuis 2019 (courbe Chart.js). Survol ou clic sur un point, zoom sur une période, bascule entre variation annuelle et indice des prix, accès direct aux moments clés.
- **What changed on the receipt** : le même petit-déjeuner en janvier 2019 et en janvier 2025, présenté sous forme de deux tickets de caisse illustratifs (1,52 £ → 1,99 £, +47 p).
- **Regional spending** : dépense alimentaire hebdomadaire par personne selon la région (carte Leaflet). Survol et clic sur les régions, bascule entre dépense et écart à la moyenne du Royaume-Uni, zoom sur une région, et courte séquence GSAP comparant le Sud-Ouest et le Nord-Est (7,78 £ par semaine).
- **What families bring home** : fruits, viande et pain achetés par personne par les ménages les plus modestes et les plus aisés (graphique « dumbbell » en HTML/CSS/JS).
- L'interface bascule entre **anglais** (par défaut) et **français**.

## Technologies

HTML, CSS et JavaScript « vanilla » : aucun framework, modèle, CMS ni étape de compilation.

| Bibliothèque | Version | Rôle |
| --- | --- | --- |
| [Chart.js](https://www.chartjs.org/) | 4.4.1 | courbe d'inflation |
| [Leaflet](https://leafletjs.com/) | 1.9.4 | carte régionale |
| [GSAP](https://gsap.com/) | 3.12.5 | carte de région, compteur et séquence « Show the gap » |

Les trois sont chargées depuis un CDN (versions figées) : la page nécessite donc une connexion internet.

## Structure du projet

```
index.html            structure de la page (HTML sémantique)
css/style.css         styles (variables, mise en page, un bloc par graphique, responsive)
js/i18n.js            dictionnaire EN/FR, formatage des nombres, événement « langchange »
js/inflation.js       graphique d'inflation (Chart.js)
js/map.js             carte régionale (Leaflet)
js/animations.js      animations GSAP utilisées par la carte
js/dumbbell.js        graphique par groupe de revenus
data/inflation.json   indice mensuel des prix alimentaires et variation annuelle
data/regions.json     dépense hebdomadaire par personne et par région, moyenne UK
data/income.json      fruits, viande et pain achetés par groupe de revenus
data/itl1.geojson     contours des régions
img/hero.jpg          photo d'en-tête
```

Chaque graphique suit le même schéma : les données sont dans un fichier JSON → un script les charge avec `fetch` → le script construit ou met à jour le DOM. Les scripts ne s'appellent pas entre eux : le seul signal partagé est l'événement personnalisé `langchange`, émis au changement de langue.

## Lancer le site en local

`fetch` nécessite un serveur web : n'ouvrez donc pas `index.html` directement. Depuis le dossier du projet :

```
python -m http.server 8000
```

puis ouvrez http://localhost:8000. N'importe quel serveur statique convient (Live Server dans VS Code, XAMPP, `npx serve`…).

## Accessibilité et bonnes pratiques

- HTML sémantique, un seul `h1`, `aria-label` descriptifs sur les graphiques et la carte, zones `aria-live` pour les valeurs qui changent, texte masqué visuellement pour les lecteurs d'écran, focus visible.
- `prefers-reduced-motion` est respecté : les animations sont désactivées.
- Aucun gestionnaire d'événement en ligne : les événements sont attachés avec `addEventListener`.
- Solutions de repli si une bibliothèque ou un fichier de données ne se charge pas.
- Mise en page responsive (points de rupture à 960 px et 760 px).

## Sources des données

- Office for National Statistics : inflation des prix à la consommation et prix moyens de produits courants (séries CZNT et VKYU).
- DEFRA / gouvernement britannique : jeux de données *Family Food* (dépenses régionales, achats par groupe de revenus, part du budget des ménages consacrée à l'alimentation).
- Contours des régions : ONS, contains OS data © Crown copyright and database right.
- Les citations sont attribuées sur la page au Women's Regional Consortium, à The Independent et à The Guardian.

Les données du secteur public sont utilisées sous [Open Government Licence](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).

## Crédits

Photo : [Gorrin Bel](https://unsplash.com/photos/1kDKct0-Wgo) sur Unsplash. Polices : Inter, Inter Tight et JetBrains Mono (Google Fonts).

Auteur : DAGBA Happy.