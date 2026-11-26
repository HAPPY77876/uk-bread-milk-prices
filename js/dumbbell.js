// =====================================================================
// Graphe 4 : graphique en haltères (dumbbell plot), généré à partir de data/income.json
// Pas de librairie : des éléments HTML positionnés en pourcentage sur une échelle commune.
// Chaque ligne = un aliment ; un point par groupe de revenu, relié par une barre.
// Interaction : l'animation se déclenche quand le graphique entre dans l'écran.
// Les textes viennent de i18n.js : le graphique est reconstruit quand la langue change.
// =====================================================================
(function () {
  "use strict";

  const FICHIER_DONNEES = "data/income.json";
  const PAS_GRADUATION = 300;                       // une graduation tous les 300 g (échelle 0 – 1 200 g)
  const ECART_NEGLIGEABLE = 50;                     // en dessous de 50 g d'écart, on parle de "difference"
  const conteneur = document.getElementById("dumbbell");
  let donnees;                                      // contenu de income.json

  // ---------- Utilitaires ----------
  const formater = valeur => i18n.num(valeur, 0);   // 1147.07 -> "1,147" ou "1 147"

  // Crée un élément avec une classe et un texte (textContent : pas d'injection HTML)
  function creer(balise, classe, texte) {
    const element = document.createElement(balise);
    if (classe) element.className = classe;
    if (texte !== undefined) element.textContent = texte;
    return element;
  }

  const pourcent = (valeur, maximum) => (valeur / maximum * 100).toFixed(2) + "%";

  // ---------- Construction ----------
  function creerLigne(aliment, maximum) {
    const nom = i18n.t("db." + aliment.id);
    const ecart = aliment.high - aliment.low;
    const bas = Math.min(aliment.low, aliment.high);
    const haut = Math.max(aliment.low, aliment.high);

    const ligne = creer("li", "dumbbell-row");

    // Phrase complète pour les lecteurs d'écran (le dessin lui-même est masqué)
    ligne.appendChild(creer("span", "visually-hidden", i18n.t("db.sr", {
      label: nom, low: i18n.t("db.low"), a: formater(aliment.low),
      high: i18n.t("db.high"), b: formater(aliment.high), d: formater(Math.abs(ecart))
    })));

    const etiquette = creer("div", "dumbbell-label");
    etiquette.setAttribute("aria-hidden", "true");
    etiquette.appendChild(creer("span", "dumbbell-name", nom));
    // Sous le nom : l'écart et le groupe qui en achète le plus (ex. "+285 g / Higher-income")
    const valeurEcart = formater(Math.abs(ecart)) + " g";
    const texteEcart = Math.abs(ecart) < ECART_NEGLIGEABLE
      ? valeurEcart + " / " + i18n.t("db.diff")
      : "+" + valeurEcart + " / " + i18n.t(ecart > 0 ? "db.highShort" : "db.lowShort");
    etiquette.appendChild(creer("span", "dumbbell-gap", texteEcart));
    ligne.appendChild(etiquette);

    const piste = creer("div", "dumbbell-track");
    piste.setAttribute("aria-hidden", "true");

    const barre = creer("span", "dumbbell-bar");
    barre.style.setProperty("--from", pourcent(bas, maximum));
    barre.style.setProperty("--width", pourcent(haut - bas, maximum));
    piste.appendChild(barre);

    [["low", aliment.low], ["high", aliment.high]].forEach(([cle, valeur]) => {
      const point = creer("span", "dumbbell-dot dumbbell-dot--" + cle);
      point.style.setProperty("--pos", pourcent(valeur, maximum));
      // étiquette de valeur : revenus faibles au-dessus, revenus élevés en dessous (elles ne se touchent jamais)
      point.appendChild(creer("span", "dumbbell-value " + (cle === "low" ? "above" : "below"), formater(valeur)));
      piste.appendChild(point);
    });

    ligne.appendChild(piste);
    return ligne;
  }

  function creerAxe(maximum) {
    const axe = creer("div", "dumbbell-axis");
    axe.setAttribute("aria-hidden", "true");
    for (let g = 0; g <= maximum; g += PAS_GRADUATION) {
      const graduation = creer("span", "dumbbell-tick", formater(g));
      graduation.style.left = pourcent(g, maximum);
      axe.appendChild(graduation);
    }
    return axe;
  }

  function creerLegende() {
    const legende = creer("p", "dumbbell-legend");
    legende.setAttribute("aria-hidden", "true");
    [["high", i18n.t("db.high")], ["low", i18n.t("db.low")]].forEach(([cle, texte]) => {
      const entree = creer("span", "dumbbell-key");
      entree.appendChild(creer("span", "dumbbell-swatch dumbbell-dot--" + cle));
      entree.appendChild(document.createTextNode(texte));
      legende.appendChild(entree);
    });
    return legende;
  }

  function construire() {
    const plusGrand = Math.max(...donnees.items.map(a => Math.max(a.low, a.high)));
    const maximum = Math.ceil(plusGrand / PAS_GRADUATION) * PAS_GRADUATION;   // échelle commune à toutes les lignes

    conteneur.textContent = "";
    conteneur.appendChild(creerLegende());

    const liste = creer("ul", "dumbbell-list");
    donnees.items.forEach(aliment => liste.appendChild(creerLigne(aliment, maximum)));
    conteneur.appendChild(liste);

    const pied = creer("div", "dumbbell-foot");
    pied.appendChild(creerAxe(maximum));
    conteneur.appendChild(pied);
  }

  // ---------- Animation à l'entrée dans l'écran ----------
  function surveillerApparition() {
    if (!("IntersectionObserver" in window)) {      // navigateur ancien : on affiche directement
      conteneur.classList.add("is-visible");
      return;
    }
    const observateur = new IntersectionObserver(entrees => {
      if (entrees.some(e => e.isIntersecting)) {
        conteneur.classList.add("is-visible");
        observateur.disconnect();
      }
    }, { threshold: 0.35 });
    observateur.observe(conteneur);
  }

  // Changement de langue : on reconstruit le graphique avec les nouveaux textes
  document.addEventListener("langchange", () => {
    if (donnees) construire();
  });

  // ---------- Chargement ----------
  fetch(FICHIER_DONNEES)
    .then(reponse => reponse.json())
    .then(json => {
      donnees = json;
      construire();
      surveillerApparition();
    })
    .catch(erreur => {
      console.error(erreur);
      conteneur.textContent = i18n.t("inf.error");
    });
})();
