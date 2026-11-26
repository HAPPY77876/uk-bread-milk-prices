// =====================================================================
// Graphe 1 : inflation alimentaire au Royaume-Uni, avec Chart.js (https://www.chartjs.org)
//
// Niveau 1 : 3 interactions de Chart.js sur le graphique
//   1. animation de la courbe au chargement
//   2. info-bulle au survol (mois, valeur, événement éventuel)
//   3. clic sur un point : le panneau de détail se met à jour
// Niveau 2 : 3 éléments HTML extérieurs au graphique qui le modifient
//   a. boutons de période (All, ou un zoom sur une année : 2019, 2020... 2026)
//   b. choix de la série (variation annuelle / indice des prix)
//   c. boutons d'événements qui mettent un point en avant
//
// Les textes viennent de i18n.js (anglais / français) : le graphique se met à jour quand la langue change.
// Tout le code est dans une fonction : ses variables ne peuvent pas entrer en conflit
// avec celles de map.js et animations.js (qui partagent la portée globale).
// =====================================================================
(function () {
  "use strict";

  // ---------- 1. Constantes et état ----------
  const FICHIER_DONNEES = "data/inflation.json";
  const COULEUR = "#e4002b";
  const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.getElementById("inflation-chart");
  const detail = document.getElementById("point-detail");
  const conteneurEvenements = document.getElementById("event-buttons");

  let donnees;                 // contenu de inflation.json
  let graphique;               // objet Chart
  let serie = "change";        // "change" = variation sur 12 mois, "index" = indice des prix
  let evenements = {};         // { position dans la série : texte de l'événement }
  let positionAffichee = null; // point affiché dans le panneau de détail (null : aucun)

  detail.textContent = i18n.t("inf.hint");

  // ---------- 2. Fonctions utilitaires ----------
  const nomsMois = () => i18n.t("months");

  function libelleMois(position) {            // "2023-03" -> "Mar 2023" (ou "mars 2023")
    const [annee, mois] = donnees.months[position].split("-");
    return nomsMois()[Number(mois) - 1] + " " + annee;
  }

  function formaterValeur(valeur) {
    if (serie === "index") return i18n.t("inf.index", { v: i18n.num(valeur, 1) });
    return i18n.t("inf.change", { v: i18n.pct(valeur, true) });
  }

  const titreAxeY = () => i18n.t(serie === "change" ? "inf.ytitle.change" : "inf.ytitle.index");

  // Les événements : 2 dates fournies par le JSON + le pic et le dernier point, calculés dans les données
  function preparerEvenements() {
    evenements = {};
    donnees.events.forEach(e => {
      evenements[donnees.months.indexOf(e.month)] = (i18n.lang === "fr" && e.labelFr) ? e.labelFr : e.label;
    });

    const pic = donnees.change.indexOf(Math.max(...donnees.change));
    evenements[pic] = i18n.t("inf.peak", { v: i18n.pct(donnees.change[pic], true), m: libelleMois(pic) });

    const dernier = donnees.change.length - 1;
    evenements[dernier] = i18n.t("inf.latest", { v: i18n.pct(donnees.change[dernier], true), m: libelleMois(dernier) });

    canvas.setAttribute("aria-label", i18n.t("inf.aria", {
      from: libelleMois(0), to: libelleMois(dernier), peak: evenements[pic], latest: evenements[dernier]
    }));
  }

  // ---------- 3. Le graphique (Chart.js) ----------
  function creerGraphique() {
    graphique = new Chart(canvas, {
      type: "line",
      data: {
        labels: donnees.months.map((m, i) => libelleMois(i)),
        datasets: [{
          label: i18n.t("inf.series"),
          data: donnees.change,
          borderColor: COULEUR,
          borderWidth: 2.5,
          tension: 0.25,
          pointRadius: contexte => (evenements[contexte.dataIndex] ? 6 : 0),   // un point visible aux dates d'événements
          pointHoverRadius: 6,
          pointBackgroundColor: COULEUR,
          pointBorderColor: "#fff",
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: mouvementReduit ? 0 : 1500, easing: "easeOutQuart" },   // interaction 1 : animation au chargement
        interaction: { mode: "index", intersect: false },
        onClick: (evenement, elements) => {                                           // interaction 3 : clic sur un point
          if (elements.length > 0) afficherDetail(elements[0].index);
        },
        plugins: {
          legend: { display: false },
          tooltip: {                                                                  // interaction 2 : info-bulle au survol
            callbacks: {
              title: items => libelleMois(items[0].dataIndex),
              label: item => formaterValeur(item.parsed.y),
              afterLabel: item => evenements[item.dataIndex] || ""
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            title: { display: false, text: "" },       // affiche l'année quand on zoome sur une seule année
            ticks: {
              autoSkip: false,
              maxRotation: 0,
              // Vue large : une graduation par année. Vue d'une année : chaque mois.
              // "valeur" = numéro du mois dans la série (et non la position de la graduation, qui change quand on zoome)
              callback: function (valeur) {
                const etendue = this.max - this.min;
                const [annee, mois] = donnees.months[valeur].split("-");
                if (etendue > 12) return mois === "01" ? annee : "";
                return nomsMois()[Number(mois) - 1];
              }
            }
          },
          y: {
            beginAtZero: true,
            title: { display: true, text: titreAxeY() },
            ticks: { callback: valeur => (serie === "change" ? valeur + "%" : valeur) }
          }
        }
      }
    });
  }

  function afficherDetail(position) {
    positionAffichee = position;
    const valeur = donnees[serie][position];
    const evenement = evenements[position] ? " — " + evenements[position] : "";
    detail.textContent = libelleMois(position) + " : " + formaterValeur(valeur) + evenement;
  }

  // ---------- 4. Contrôles extérieurs au graphique (niveau 2) ----------
  function changerSerie(nouvelle) {
    serie = nouvelle;
    graphique.data.datasets[0].data = donnees[serie];
    graphique.options.scales.y.beginAtZero = serie === "change";
    graphique.options.scales.y.title.text = titreAxeY();
    graphique.update();
    if (positionAffichee !== null) afficherDetail(positionAffichee);   // le détail suit la série choisie
  }

  // debut et fin sont des années ("2022") ; "all" affiche toute la période
  function changerPeriode(debut, fin) {
    const x = graphique.options.scales.x;
    const annees = donnees.months.map(m => m.slice(0, 4));
    x.min = debut === "all" ? undefined : annees.indexOf(debut);
    x.max = debut === "all" ? undefined : annees.lastIndexOf(fin);
    x.title.display = debut !== "all" && debut === fin;     // une seule année : on l'écrit sous l'axe
    x.title.text = debut;
    graphique.update();
  }

  function mettreEnAvant(position) {
    const x = graphique.options.scales.x;
    if (x.min !== undefined && (position < x.min || position > x.max)) {
      activerBoutonPeriode(document.querySelector('.period-buttons button[data-from="all"]'));
      changerPeriode("all");
    }
    const actif = [{ datasetIndex: 0, index: position }];
    const point = graphique.getDatasetMeta(0).data[position].getProps(["x", "y"], true);
    graphique.setActiveElements(actif);
    graphique.tooltip.setActiveElements(actif, { x: point.x, y: point.y });
    graphique.update();
    afficherDetail(position);
  }

  function activerBoutonPeriode(bouton) {
    document.querySelectorAll(".period-buttons button").forEach(b => b.setAttribute("aria-pressed", b === bouton));
  }

  const positionsEvenements = () => Object.keys(evenements).map(Number).sort((a, b) => a - b);

  function brancherControles() {
    document.querySelectorAll(".period-buttons button").forEach(bouton => {
      bouton.addEventListener("click", () => {                                    // contrôle extérieur a
        activerBoutonPeriode(bouton);
        changerPeriode(bouton.dataset.from, bouton.dataset.to);
      });
    });

    document.querySelectorAll('input[name="series"]').forEach(radio => {
      radio.addEventListener("change", () => changerSerie(radio.value));          // contrôle extérieur b
    });

    // Un bouton par événement : utile aussi au clavier, car le canvas n'est pas navigable
    positionsEvenements().forEach(position => {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.textContent = evenements[position];
      bouton.addEventListener("click", () => mettreEnAvant(position));            // contrôle extérieur c
      conteneurEvenements.appendChild(bouton);
    });
  }

  // ---------- 5. Changement de langue ----------
  function traduire() {
    if (!donnees) {                                                // données pas encore chargées : seul le message d'invite change
      detail.textContent = i18n.t("inf.hint");
      return;
    }
    preparerEvenements();
    graphique.data.labels = donnees.months.map((m, i) => libelleMois(i));
    graphique.data.datasets[0].label = i18n.t("inf.series");
    graphique.options.scales.y.title.text = titreAxeY();
    graphique.update();

    const positions = positionsEvenements();                       // mêmes boutons, même ordre : on change juste le texte
    conteneurEvenements.querySelectorAll("button").forEach((bouton, i) => {
      bouton.textContent = evenements[positions[i]];
    });

    if (positionAffichee !== null) afficherDetail(positionAffichee);
    else detail.textContent = i18n.t("inf.hint");
  }

  document.addEventListener("langchange", traduire);

  // ---------- 6. Chargement des données ----------
  fetch(FICHIER_DONNEES)
    .then(reponse => reponse.json())
    .then(json => {
      donnees = json;
      preparerEvenements();
      creerGraphique();
      brancherControles();
    })
    .catch(erreur => {
      console.error(erreur);
      detail.textContent = i18n.t("inf.error");
    });
})();
