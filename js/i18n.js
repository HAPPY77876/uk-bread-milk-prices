// =====================================================================
// Traduction anglais / français
//   - Le texte anglais est écrit dans index.html. Chaque élément portant data-i18n="clé" est remplacé
//     par FR[clé] quand on choisit le français (et remis tel quel pour revenir à l'anglais).
//   - data-i18n-aria="clé" fait la même chose pour l'attribut aria-label.
//   - data-money="1.52" et data-pct="19.1" : nombres mis au format de la langue (£1.52 ou 1,52 £).
//   - Les graphiques (inflation.js, map.js, animations.js, dumbbell.js) appellent i18n.t(...) pour leurs
//     textes et écoutent l'événement "langchange" pour se redessiner.
// Le texte français de l'article est celui du PDF de l'article (version française).
// =====================================================================
(function () {
  "use strict";

  const CLE_STOCKAGE = "sae303-lang";

  // ---------- 1. Textes français des éléments de la page ----------
  const FR = {
    "n.title": "Au Royaume-Uni, le pain et le lait coûtent près d’un tiers plus cher qu’en 2019 | Punch",
    "n.skip": "Aller à l’article",
    "n.notice": "Projet personnel de data-journalisme par DAGBA Happy — indépendant, sans lien avec Punch",
    "n.crumb": "Punch / Économie / Dossier de données",
    "n.region": "Royaume-Uni — 2019/2026",
    "n.logo": "Punch",
    "n.lang": "Langue",
    "n.nav": "Rubriques du journal",
    "n.news": "Actualités",
    "n.metro": "Metro Plus",
    "n.invest": "Enquêtes",
    "n.politics": "Politique",
    "n.business": "Économie",
    "n.sports": "Sports",
    "n.ent": "Divertissement",
    "n.opinion": "Opinions",

    "h1": "Au Royaume-Uni, le pain et le lait coûtent près <span class=\"accent\">d’un tiers plus cher</span> qu’en 2019",
    "standfirst": "Un pain complet et une pinte de lait : 1,52 £ en janvier 2019, 1,99 £ en janvier 2025 (ONS)",
    "by": "Par DAGBA Happy",
    "date": "26 novembre 2026",
    "hero.alt": "Une bouteille de lait en verre à côté d’un pain de campagne, sur un tissu bleu à motifs, avec une pomme, un morceau de fromage et un œuf sur les bords",
    "hero.cap": "Photo : <a href=\"https://unsplash.com/photos/1kDKct0-Wgo\" target=\"_blank\" rel=\"noopener\">Gorrin Bel</a> / <a href=\"https://unsplash.com/license\" target=\"_blank\" rel=\"noopener\">Unsplash</a>",

    "intro.aria": "Introduction",
    "strip.eyebrow": "Même petit-déjeuner. Une autre addition.",
    "strip.jan19": "Janv. 2019",
    "strip.jan25": "Janv. 2025",
    "strip.up": "Hausse du prix des deux articles",
    "p.lead": "En janvier 2019, au Royaume-Uni, il suffisait de 1,52 £ pour acheter un pain complet et une pinte de lait. En janvier 2025, les deux coûtaient 1,99 £. À la caisse, il fallait débourser 47 pence de plus pour exactement le même petit-déjeuner, selon l’Office for National Statistics.",
    "p.nigerians": "Pour les Nigérians dont une partie de la famille vit au Royaume-Uni, le prix du pain ne raconte qu’une partie de l’histoire. Avec quoi les familles rentrent-elles des courses ? Selon les données du gouvernement britannique, les ménages achetaient en moyenne 439 grammes de pain par personne et par semaine sur l’année achevée en mars 2025, contre 465 grammes trois ans plus tôt (−5,6 %). Les achats de poisson ont eux aussi reculé, passant de 135 g à 125 g par personne et par semaine (−7,4 %), tandis que ceux de viande ont progressé de 854 g à 880 g (+3,0 %) sur la même période.",

    "h2.climb": "Comment l’addition a grimpé",
    "p.climb1": "En 2020, avec les fermetures liées au confinement, il a fallu acheter en magasin de quoi préparer une partie des repas habituellement pris à la cantine, au travail ou au café. La plus forte poussée des prix est venue plus tard. En mars 2023, un an après le début de l’invasion à grande échelle de l’Ukraine par la Russie, les prix des aliments et des boissons sans alcool augmentaient de 19,1 % sur un an au Royaume-Uni. Un panier payé 50 £ un an plus tôt aurait coûté environ 59,55 £ s’il avait suivi la hausse moyenne nationale.",
    "p.climb2": "En octobre 2026, la hausse annuelle était retombée à 0,9 %. À la caisse, les clients payaient donc encore un peu plus cher qu’un an auparavant, alors qu’ils avaient déjà absorbé les hausses précédentes. Le graphique ci-dessous retrace chaque mois depuis 2019 : choisissez une période ou passez à l’indice des prix pour voir l’ensemble.",

    "c1.title": "La flambée des prix",
    "c1.sub": "Inflation des aliments et des boissons sans alcool au Royaume-Uni",
    "c1.period": "Janv. 2019 — oct. 2026",
    "c1.peak": "Mars 2023 / pic",
    "c1.latest": "Oct. 2026 / dernier relevé",
    "ctl.period": "Période",
    "ctl.all": "Tout",
    "ctl.show": "Afficher",
    "ctl.view": "Vue",
    "v.receipts": "Tickets de caisse",
    "v.chart": "Graphique",
    "c2b.title": "47 pence de plus pour le même petit-déjeuner",
    "c2b.sub": "Prix moyen au Royaume-Uni d’une pinte de lait et d’un pain complet tranché de 800 g, janvier 2019 et janvier 2025",
    "c2b.key": "Lecture : les barres sombres montrent janvier 2019, les barres rouges janvier 2025 ; le pourcentage à droite est la hausse entre les deux dates. L’axe part de zéro.",
    "c2b.aria": "Graphique en barres comparant le prix moyen du lait, du pain et des deux ensemble en janvier 2019 et en janvier 2025",
    "ctl.change": "Variation annuelle (%)",
    "ctl.index": "Indice des prix",
    "ctl.moments": "Moments clés",
    "c1.source": "Source : Office for National Statistics, <a href=\"https://www.ons.gov.uk/economy/inflationandpriceindices/datasets/consumerpriceinflation\" target=\"_blank\" rel=\"noopener\">Consumer Price Inflation</a>, octobre 2026 (tableau 38, indice des prix à la consommation des produits alimentaires et boissons non alcoolisées). L’ONS précise que ces chiffres sont destinés à des fins d’analyse uniquement.",

    "h2.receipt": "Ce qui a changé sur le ticket de caisse",
    "p.receipt": "Le prix du lait a grimpé plus vite que celui du pain. Une pinte de lait pasteurisé est passée de 44 pence en janvier 2019 à 70 pence en mars 2023. En janvier 2025, elle était redescendue à 65 pence, soit près de 48 % de plus qu’en janvier 2019. Sur ces six années, un pain complet tranché de 800 grammes est passé de 1,08 £ à 1,34 £, en hausse de 24 %. Basculez entre les deux tickets de caisse et un graphique en barres ci-dessous pour voir ce que ce petit-déjeuner coûtait en janvier 2019 et en janvier 2025.",
    "c2.sr": "Graphe 2 : deux tickets de caisse, janvier 2019 et janvier 2025, avec une pinte de lait, un pain complet de 800 g et le total. Le total augmente de 47 pence.",
    "c2.aria19": "Ticket de caisse, janvier 2019",
    "c2.aria25": "Ticket de caisse, janvier 2025",
    "t.date19": "Janvier 2019",
    "t.date25": "Janvier 2025",
    "t.milk": "1 pinte de lait pasteurisé",
    "t.bread": "Pain complet tranché de 800 g",
    "t.total": "Total",
    "t.ons": "Comparaison des prix ONS",
    "t.illus": "Illustratif / ticket fictif",
    "t.delta": "+0,47 £",
    "t.same": "Mêmes produits. Prix plus élevé.",
    "c2.source": "Source : ONS, prix moyens de certains articles de consommation (séries <a href=\"https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/cznt/mm23\" target=\"_blank\" rel=\"noopener\">CZNT</a> et <a href=\"https://www.ons.gov.uk/economy/inflationandpriceindices/timeseries/vkyu/mm23\" target=\"_blank\" rel=\"noopener\">VKYU</a>).",
    "v1.q": "Dans notre magasin local, le lait coûte 1,95 £ – avant, on pouvait en avoir 2 pour 2 £.",
    "v1.meta": "Mère de famille en Irlande du Nord / juin 2023 — Source : Women’s Regional Consortium",
    "v1.text": "Pour une mère de famille en Irlande du Nord, le prix du lait comptait chaque jour. « Dans notre magasin local, le lait coûte 1,95 £ – avant, on pouvait en avoir 2 pour 2 £ », racontait-elle dans une enquête publiée en juin 2023 par le Women’s Regional Consortium. Avec les enfants, il leur fallait une brique de lait et un pain par jour.",

    "h2.regional": "Combien dépense-t-on à Londres et à Manchester ?",
    "p.regional1": "Que représentent 35 £ dans un budget de courses ? À Londres, en 2024/25, c’était exactement la somme dépensée en moyenne chaque semaine par personne en aliments et boissons sans alcool destinés à la maison. Dans le Nord-Ouest, la région de Manchester, la dépense s’élevait à 33,01 £. Le Sud-Ouest dépassait Londres avec 37,66 £, tandis que le Nord-Est affichait 29,88 £. En tout, la moyenne britannique était de 33,63 £.",
    "p.regional2": "Entre le Sud-Ouest et le Nord-Est, l’écart atteint 7,78 £ par semaine. Ces montants proviennent des carnets de courses tenus par les ménages. Ils reflètent à la fois les aliments choisis, les quantités rapportées à la maison et les prix payés. Sur la carte ci-dessous, cliquez sur une région pour comparer ses dépenses à la moyenne britannique, ou appuyez sur « Montrer l’écart » pour voir le Sud-Ouest et le Nord-Est côte à côte.",
    "v2.q": "Les prix de la nourriture ici sont presque deux fois plus élevés qu’en Ukraine, alors on veut économiser un peu en venant ici.",
    "v2.meta": "Vlad, 17 ans / Kingston, Londres / octobre 2022 — Source : The Independent",
    "v2.text": "À Kingston, dans le sud-ouest de Londres, Vlad, un Ukrainien de 17 ans, et sa mère Tetiana se rendaient toutes les deux ou trois semaines à la banque alimentaire pour faire une partie de leurs courses. « Les prix de la nourriture ici sont presque deux fois plus élevés qu’en Ukraine, alors on veut économiser un peu en venant ici », expliquait-il à The Independent en octobre 2022. Sa famille, dont son petit frère encore à l’école primaire, touchait 800 £ par mois au titre de l’allocation britannique Universal Credit.",
    "c3.title": "Dépenses régionales",
    "c3.sub": "Dépense hebdomadaire en aliments et boissons sans alcool par personne",
    "c3.spend": "Dépense hebdomadaire (£)",
    "c3.gap": "Écart à la moyenne britannique (£)",
    "c3.zoom": "Aller à",
    "r.london": "Londres",
    "r.nw": "Nord-Ouest",
    "r.sw": "Sud-Ouest",
    "r.ne": "Nord-Est",
    "r.all": "Tout le Royaume-Uni",
    "c3.story": "&#9654; Montrer l’écart",
    "c3.gaptext": "Écart Sud-Ouest / Nord-Est : dépense en plus par personne et par semaine dans le Sud-Ouest",
    "c3.maparia": "Carte de la dépense hebdomadaire moyenne en nourriture par région du Royaume-Uni",
    "c3.sel": "Région sélectionnée",
    "c3.unit": "par personne et par semaine",
    "c3.note": "Barre : dépense sur 40 £. Repère : moyenne britannique (33,63 £).",
    "c3.source": "Source : DEFRA, <a href=\"https://www.gov.uk/government/statistical-data-sets/family-food-datasets\" target=\"_blank\" rel=\"noopener\">Family Food Survey 2024/25</a>, fichiers <a href=\"https://assets.publishing.service.gov.uk/media/6aa280975f6e942efe37f094/GORExp_17Sep26.ods\" target=\"_blank\" rel=\"noopener\">GORExp</a> et <a href=\"https://assets.publishing.service.gov.uk/media/6aa280154e17456e2cdf52d6/UKExp_17Sep26.ods\" target=\"_blank\" rel=\"noopener\">UKExp</a> (publiés le 17 septembre 2026). Contours : ONS, contient des données de l’Ordnance Survey.",

    "h2.basket": "Ce que les familles rapportent à la maison",
    "p.basket": "L’écart de revenus se retrouve jusque dans la corbeille de fruits. En 2024/25, les 10 % des ménages britanniques aux revenus les plus faibles achetaient en moyenne 862 grammes de fruits frais ou transformés par personne et par semaine. Les 10 % aux revenus les plus élevés en achetaient 1 147 grammes, soit 285 grammes de plus. Pour la viande et les produits à base de viande, la tendance s’inversait. Les ménages du premier groupe en achetaient 939 grammes par personne, contre 833 grammes pour ceux du second. Sur le pain, l’écart reste en revanche limité : les ménages les plus modestes en achetaient 350 g par personne et par semaine, contre 384 g pour les plus aisés. Le graphique ci-dessous compare ce que les ménages les plus modestes et les plus aisés achètent chaque semaine.",
    "c4.title": "Choix des ménages",
    "c4.sub": "Grammes par personne et par semaine",
    "c4.aria": "Graphique en haltères des achats de fruits, de viande et de pain selon le niveau de revenu",
    "c4.source": "Source : DEFRA, <a href=\"https://www.gov.uk/government/statistical-data-sets/family-food-datasets\" target=\"_blank\" rel=\"noopener\">Family Food 2024/25</a>, fichier <a href=\"https://assets.publishing.service.gov.uk/media/6a8ec164df4246cf45e4651b/Cons_EID_202425_17Sep26.csv\" target=\"_blank\" rel=\"noopener\">Cons_EID_202425</a> (déciles de revenu équivalent 1 et 10).",
    "v3.q": "J’essaie de manger le plus de fruits différents possible avec mon fils.",
    "v3.meta": "Oluwatosin / Nord de l’Angleterre / décembre 2023 — Source : The Guardian / pseudonyme",
    "v3.text": "Pour Oluwatosin, une mère installée dans le nord de l’Angleterre, les fruits tenaient une place à part. Dans un journal de ses repas publié sous pseudonyme par The Guardian en décembre 2023, elle racontait comment elle faisait les courses pour elle et son fils de sept ans avec environ 60 £ par semaine. Un dimanche matin, elle avait servi des tartines au thon et à la mayonnaise, accompagnées de raisin et d’autres fruits. « J’essaie de manger le plus de fruits différents possible avec mon fils », écrivait-elle.",
    "p.final": "Quelle marge restait-il aux familles quand le pain ou le lait augmentait ? En 2024/25, sur 100 £ dépensées par les 20 % des ménages aux revenus les plus faibles, 13,60 £ allaient aux aliments et aux boissons sans alcool pour la maison. La moyenne britannique était de 10,90 £. Pour les familles les plus modestes, les 47 pence de plus au petit-déjeuner venaient donc amputer un budget dont une plus grande part était déjà consacrée aux courses.",

    "f.sources": "Sources et méthodologie",
    "f.ons": "<strong><a href=\"https://www.ons.gov.uk/economy/inflationandpriceindices\" target=\"_blank\" rel=\"noopener\">Office for National Statistics</a></strong><br>Inflation alimentaire et prix des articles",
    "f.gov": "<strong><a href=\"https://www.gov.uk/government/statistical-data-sets/family-food-datasets\" target=\"_blank\" rel=\"noopener\">GOV.UK / DEFRA, 2024–25</a></strong><br>Dépenses des ménages et achats alimentaires",
    "f.fam": "<strong><a href=\"https://www.gov.uk/government/statistics/family-food-fye-2025/family-food-fye-2025\" target=\"_blank\" rel=\"noopener\">GOV.UK / Family Food FYE 2025</a></strong><br>Part des dépenses des ménages consacrée à l’alimentation, selon le revenu (<a href=\"https://www.gov.uk/csv-preview/6a8eeb485a0c25165ae46589/familyfood_chart_1_2_17Sep26.csv\" target=\"_blank\" rel=\"noopener\">données du graphique 1.2</a>)",
    "f.dates": "<strong>Gouvernement britannique</strong><br><a href=\"https://www.gov.uk/government/speeches/pm-address-to-the-nation-on-coronavirus-23-march-2020\" target=\"_blank\" rel=\"noopener\">Déclaration du Premier ministre, 23 mars 2020</a> · <a href=\"https://www.gov.uk/government/speeches/pm-statement-to-the-house-of-commons-on-ukraine-24-february-2022\" target=\"_blank\" rel=\"noopener\">Déclaration du Premier ministre sur l’Ukraine, 24 février 2022</a>",
    "f.reading": "Lectures complémentaires / documents sources",
    "f.r1": "<a href=\"https://www.womensregionalconsortiumni.org.uk/wp-content/uploads/2023/06/Quotes-from-Focus-Group-Research-on-Womens-Experiences-of-the-Cost-of-Living-Crisis.pdf\" target=\"_blank\" rel=\"noopener\">Women’s Regional Consortium</a> / juin 2023",
    "f.r2": "<a href=\"https://www.the-independent.com/news/uk/home-news/ukrainian-refugees-food-banks-inflation-b2206727.html\" target=\"_blank\" rel=\"noopener\">The Independent</a> / octobre 2022",
    "f.r3": "<a href=\"https://www.theguardian.com/uk-news/2023/dec/22/the-food-diaries-how-people-are-navigating-the-uks-cost-of-living-crisis\" target=\"_blank\" rel=\"noopener\">The Guardian</a> / décembre 2023",
    "f.note": "Un projet personnel de data-journalisme de DAGBA Happy, écrit à la manière d’un article économie de Punch. Concept éditorial indépendant, ni publié par Punch ni affilié à ce journal.",
    "f.top": "Haut de page ↑"
  };

  // ---------- 2. Textes utilisés par les graphiques (anglais ET français) ----------
  const DYN = {
    en: {
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      "inf.series": "UK food inflation",
      "inf.index": "Price index: {v} (2015 = 100)",
      "inf.change": "{v} year on year",
      "inf.peak": "Peak: {v} ({m})",
      "inf.latest": "Latest: {v} ({m})",
      "inf.aria": "Line chart of UK annual food and non-alcoholic drink inflation, {from} to {to}. {peak}. {latest}.",
      "inf.ytitle.change": "Annual change (%)",
      "inf.ytitle.index": "Price index (2015 = 100)",
      "inf.hint": "Click a point on the line to see its value.",
      "inf.error": "The chart data could not be loaded.",
      "map.error": "The map data could not be loaded.",
      "popup.per": "per person per week",
      "card.name": "Click a region",
      "card.gap": "Click a region on the map to see how it compares with the UK average.",
      "card.vs": "{gap} vs UK average ({avg})",
      "card.avg": "UK average",
      "db.fruit": "Fruit",
      "db.meat": "Meat",
      "db.bread": "Bread",
      "db.low": "Lowest-income 10%",
      "db.high": "Highest-income 10%",
      "db.lowShort": "Lower-income",
      "db.highShort": "Higher-income",
      "db.diff": "difference",
      "db.sr": "{label}: {low} bought {a} g, {high} bought {b} g, a difference of {d} g.",
      "db.loading": "Loading the chart…",
      "pr.milk": "Milk",
      "pr.milk.unit": "1 pint",
      "pr.bread": "Bread",
      "pr.bread.unit": "800g wholemeal",
      "pr.total": "Both items",
      "pr.total.unit": "Milk + bread",
      "pr.y19": "January 2019",
      "pr.y25": "January 2025",
      "pr.sr": "{label}: {a} in January 2019, {b} in January 2025, up {p}."
    },
    fr: {
      months: ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."],
      "inf.series": "Inflation alimentaire au Royaume-Uni",
      "inf.index": "Indice des prix : {v} (base 100 en 2015)",
      "inf.change": "{v} sur un an",
      "inf.peak": "Pic : {v} ({m})",
      "inf.latest": "Dernier relevé : {v} ({m})",
      "inf.aria": "Courbe de l’inflation annuelle des aliments et des boissons sans alcool au Royaume-Uni, de {from} à {to}. {peak}. {latest}.",
      "inf.ytitle.change": "Variation annuelle (%)",
      "inf.ytitle.index": "Indice des prix (base 100 en 2015)",
      "inf.hint": "Cliquez sur un point de la courbe pour voir sa valeur.",
      "inf.error": "Les données du graphique n’ont pas pu être chargées.",
      "map.error": "Les données de la carte n’ont pas pu être chargées.",
      "popup.per": "par personne et par semaine",
      "card.name": "Cliquez sur une région",
      "card.gap": "Cliquez sur une région de la carte pour la comparer à la moyenne britannique.",
      "card.vs": "{gap} par rapport à la moyenne britannique ({avg})",
      "card.avg": "Moyenne britannique",
      "db.fruit": "Fruits",
      "db.meat": "Viande",
      "db.bread": "Pain",
      "db.low": "10 % aux revenus les plus faibles",
      "db.high": "10 % aux revenus les plus élevés",
      "db.lowShort": "Revenus plus faibles",
      "db.highShort": "Revenus plus élevés",
      "db.diff": "écart",
      "db.sr": "{label} : {low} : {a} g ; {high} : {b} g ; écart de {d} g.",
      "db.loading": "Chargement du graphique…",
      "pr.milk": "Lait",
      "pr.milk.unit": "1 pinte",
      "pr.bread": "Pain",
      "pr.bread.unit": "complet, 800 g",
      "pr.total": "Les deux",
      "pr.total.unit": "Lait + pain",
      "pr.y19": "Janvier 2019",
      "pr.y25": "Janvier 2025",
      "pr.sr": "{label} : {a} en janvier 2019, {b} en janvier 2025, soit {p} de plus."
    }
  };

  // Noms des régions (clé : nom anglais de l'ONS, sans « (England) »)
  const REGIONS_FR = {
    "North East": "Nord-Est",
    "North West": "Nord-Ouest",
    "Yorkshire and The Humber": "Yorkshire-et-Humber",
    "East Midlands": "Midlands de l’Est",
    "West Midlands": "Midlands de l’Ouest",
    "East of England": "Est de l’Angleterre",
    "London": "Londres",
    "South East": "Sud-Est",
    "South West": "Sud-Ouest",
    "Wales": "Pays de Galles",
    "Scotland": "Écosse",
    "Northern Ireland": "Irlande du Nord"
  };

  // ---------- 3. État et utilitaires ----------
  let lang = "en";
  const originaux = new Map();    // élément -> { html, aria } : le texte anglais d'origine
  const titreOriginal = document.title;

  function t(cle, variables) {
    let texte = (DYN[lang] && DYN[lang][cle]) || DYN.en[cle] || cle;
    if (variables) {
      Object.keys(variables).forEach(nom => { texte = texte.replace("{" + nom + "}", variables[nom]); });
    }
    return texte;
  }

  const localeNombres = () => (lang === "fr" ? "fr-FR" : "en-GB");

  // 1147.07 -> "1,147" (en) ou "1 147" (fr) ; decimales = nombre de chiffres après la virgule
  function num(valeur, decimales) {
    const d = decimales === undefined ? 2 : decimales;
    return valeur.toLocaleString(localeNombres(), { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  // 34.91 -> "£34.91" (en) ou "34,91 £" (fr). signe = true : "+" ou "−" devant
  function money(valeur, signe) {
    const s = signe ? (valeur >= 0 ? "+" : "−") : (valeur < 0 ? "−" : "");
    const n = num(Math.abs(valeur), 2);
    return lang === "fr" ? s + n + " £" : s + "£" + n;
  }

  // 19.1 -> "19.1%" (en) ou "19,1 %" (fr)
  function pct(valeur, signe) {
    const s = signe ? (valeur >= 0 ? "+" : "−") : (valeur < 0 ? "−" : "");
    const n = num(Math.abs(valeur), 1);
    return lang === "fr" ? s + n + " %" : s + n + "%";
  }

  function nomRegion(nomAnglais) {
    let propre = nomAnglais.replace(/\s*\(England\)/, "");
    if (propre === "East") propre = "East of England";   // l'ONS écrit "East (England)"
    return lang === "fr" && REGIONS_FR[propre] ? REGIONS_FR[propre] : propre;
  }

  // ---------- 4. Application de la langue à la page ----------
  function appliquer() {
    document.documentElement.lang = lang;
    document.title = lang === "fr" ? FR["n.title"] : titreOriginal;

    document.querySelectorAll("[data-i18n]").forEach(el => {
      if (!originaux.has(el)) originaux.set(el, {});
      const o = originaux.get(el);
      if (o.html === undefined) o.html = el.innerHTML;
      const fr = FR[el.dataset.i18n];
      el.innerHTML = lang === "fr" && fr !== undefined ? fr : o.html;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(el => {
      if (!originaux.has(el)) originaux.set(el, {});
      const o = originaux.get(el);
      if (o.aria === undefined) o.aria = el.getAttribute("aria-label");
      const fr = FR[el.dataset.i18nAria];
      el.setAttribute("aria-label", lang === "fr" && fr !== undefined ? fr : o.aria);
    });

    document.querySelectorAll("[data-i18n-alt]").forEach(el => {
      if (!originaux.has(el)) originaux.set(el, {});
      const o = originaux.get(el);
      if (o.alt === undefined) o.alt = el.getAttribute("alt");
      const fr = FR[el.dataset.i18nAlt];
      el.setAttribute("alt", lang === "fr" && fr !== undefined ? fr : o.alt);
    });

    document.querySelectorAll("[data-money]").forEach(el => {
      el.textContent = money(Number(el.dataset.money), el.dataset.sign === "+");
    });
    document.querySelectorAll("[data-pct]").forEach(el => {
      el.textContent = pct(Number(el.dataset.pct), el.dataset.sign === "+");
    });

    document.querySelectorAll(".lang-switch button").forEach(b => {
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
    });
  }

  function choisirLangue(nouvelle) {
    if (nouvelle !== "en" && nouvelle !== "fr") return;
    lang = nouvelle;
    try { localStorage.setItem(CLE_STOCKAGE, lang); } catch (e) { /* stockage indisponible : on continue sans */ }
    appliquer();
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: lang } }));   // les graphiques se mettent à jour
  }

  // ---------- 5. Démarrage ----------
  window.i18n = {
    t: t, num: num, money: money, pct: pct, nomRegion: nomRegion,
    get lang() { return lang; }
  };

  document.querySelectorAll(".lang-switch button").forEach(b => {
    b.addEventListener("click", () => choisirLangue(b.dataset.lang));
  });

  let memorisee = null;
  try { memorisee = localStorage.getItem(CLE_STOCKAGE); } catch (e) { /* ignoré */ }
  if (memorisee === "fr") { lang = "fr"; appliquer(); }
  else appliquer();    // formate quand même les data-money / data-pct en anglais
})();
