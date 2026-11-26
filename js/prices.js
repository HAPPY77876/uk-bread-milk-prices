// =====================================================================
// Graphe 2 : prix du petit-déjeuner, janvier 2019 vs janvier 2025 (barres groupées), généré à partir de data/prices.json
// Pas de librairie : des éléments HTML dont la largeur est un pourcentage de l'échelle (0 – 2 £).
// Interaction : l'interrupteur "Receipts / Chart" bascule entre les tickets de caisse et le graphique ;
// l'animation des barres se rejoue à chaque affichage du graphique.
// Les textes viennent de i18n.js : le graphique est reconstruit quand la langue change.
// =====================================================================
(function () {
  "use strict";

  const FICHIER_DONNEES = "data/prices.json";
  const PAS_GRADUATION = 0.5;                        // une graduation tous les 0,50 £
  const conteneur = document.getElementById("prices");
  const boutons = document.querySelectorAll(".prices-control button");
  const vues = {
    receipts: document.getElementById("view-receipts"),
    chart: document.getElementById("view-chart")
  };
  let lignes;                                        // [{ id, from, to }] en pence, avec le total calculé

  // ---------- Utilitaires ----------
  function creer(balise, classe, texte) {
    const element = document.createElement(balise);
    if (classe) element.className = classe;
    if (texte !== undefined) element.textContent = texte;
    return element;
  }

  const enLivres = pence => pence / 100;
  const hausse = ligne => (ligne.to / ligne.from - 1) * 100;                  // 44 -> 65 : +47,7 %
  const pourcent = (valeur, maximum) => (valeur / maximum * 100).toFixed(2) + "%";

  // ---------- Construction ----------
  function creerBarre(annee, pence, maximum) {
    const barre = creer("div", "prices-bar prices-bar--" + annee);
    barre.style.setProperty("--w", pourcent(enLivres(pence), maximum));
    barre.appendChild(creer("span", "prices-fill"));
    barre.appendChild(creer("span", "prices-value", i18n.money(enLivres(pence))));
    return barre;
  }

  function creerLigne(ligne, maximum) {
    const nom = i18n.t("pr." + ligne.id);
    const element = creer("li", "prices-row" + (ligne.id === "total" ? " prices-row--total" : ""));

    // Phrase complète pour les lecteurs d'écran (le dessin lui-même est masqué)
    element.appendChild(creer("span", "visually-hidden", i18n.t("pr.sr", {
      label: nom, a: i18n.money(enLivres(ligne.from)), b: i18n.money(enLivres(ligne.to)),
      p: i18n.pct(hausse(ligne))
    })));

    const etiquette = creer("div", "prices-label");
    etiquette.setAttribute("aria-hidden", "true");
    etiquette.appendChild(creer("span", "prices-name", nom));
    etiquette.appendChild(creer("span", "prices-unit", i18n.t("pr." + ligne.id + ".unit")));
    element.appendChild(etiquette);

    const barres = creer("div", "prices-bars");
    barres.setAttribute("aria-hidden", "true");
    barres.appendChild(creerBarre("2019", ligne.from, maximum));
    barres.appendChild(creerBarre("2025", ligne.to, maximum));
    element.appendChild(barres);

    const montee = creer("div", "prices-rise", i18n.pct(hausse(ligne), true));
    montee.setAttribute("aria-hidden", "true");
    element.appendChild(montee);
    return element;
  }

  function creerAxe(maximum) {
    const axe = creer("div", "prices-axis");
    axe.setAttribute("aria-hidden", "true");
    for (let v = 0; v <= maximum + 0.001; v += PAS_GRADUATION) {
      const graduation = creer("span", "prices-tick", i18n.money(v));
      graduation.style.left = pourcent(v, maximum);
      axe.appendChild(graduation);
    }
    return axe;
  }

  function creerLegende() {
    const legende = creer("p", "prices-legend");
    legende.setAttribute("aria-hidden", "true");
    [["2019", i18n.t("pr.y19")], ["2025", i18n.t("pr.y25")]].forEach(([annee, texte]) => {
      const entree = creer("span", "prices-key");
      entree.appendChild(creer("span", "prices-swatch prices-swatch--" + annee));
      entree.appendChild(document.createTextNode(texte));
      legende.appendChild(entree);
    });
    return legende;
  }

  function construire() {
    const plusGrand = Math.max(...lignes.map(l => enLivres(Math.max(l.from, l.to))));
    const maximum = Math.ceil(plusGrand / PAS_GRADUATION) * PAS_GRADUATION;   // échelle commune : 0 – 2 £

    conteneur.textContent = "";
    conteneur.appendChild(creerLegende());
    const liste = creer("ul", "prices-list");
    lignes.forEach(ligne => liste.appendChild(creerLigne(ligne, maximum)));
    conteneur.appendChild(liste);
    conteneur.appendChild(creerAxe(maximum));
  }

  // ---------- Interrupteur "Receipts / Chart" ----------
  function rejouerAnimation() {
    conteneur.classList.remove("is-visible");
    void conteneur.offsetWidth;                      // force le navigateur à recalculer : l'animation repart
    conteneur.classList.add("is-visible");
  }

  function afficherVue(nom) {
    boutons.forEach(bouton => bouton.setAttribute("aria-pressed", bouton.dataset.view === nom));
    Object.keys(vues).forEach(cle => { vues[cle].hidden = cle !== nom; });
    if (nom === "chart") rejouerAnimation();
  }

  boutons.forEach(bouton => {
    bouton.addEventListener("click", () => afficherVue(bouton.dataset.view));
  });

  // Changement de langue : on reconstruit le graphique avec les nouveaux textes
  document.addEventListener("langchange", () => {
    if (lignes) construire();
  });

  // ---------- Chargement ----------
  fetch(FICHIER_DONNEES)
    .then(reponse => reponse.json())
    .then(json => {
      const total = json.items.reduce((somme, a) => ({ from: somme.from + a.from, to: somme.to + a.to }), { from: 0, to: 0 });
      lignes = json.items.concat([{ id: "total", from: total.from, to: total.to }]);   // le total est calculé, pas écrit en dur
      construire();
    })
    .catch(erreur => {
      console.error(erreur);
      conteneur.textContent = i18n.t("inf.error");
    });
})();