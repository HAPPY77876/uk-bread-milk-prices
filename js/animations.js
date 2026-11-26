"use strict";

// =====================================================================
// Niveau 3 : animations avec GSAP (https://gsap.com)
// Niveau 4 : échanges entre Leaflet et GSAP, dans les deux sens
//   - Leaflet -> GSAP : un clic sur une région (map.js) appelle afficherFiche()
//   - GSAP -> Leaflet : la séquence "Show the gap" appelle allerA() (map.js)
// Ce fichier est chargé avant map.js : il ne fait que définir des fonctions.
// Les variables de la carte (valeurs, moyenneUK, couchesGeo...) sont lues au moment de l'appel.
// =====================================================================

const MAX_BARRE = 40;   // échelle de la barre : 40 £ par personne et par semaine
const mouvementReduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const duree = secondes => (mouvementReduit ? 0 : secondes);   // accessibilité : pas d'animation si l'utilisateur la refuse

const elements = {
  fiche: document.getElementById("region-card"),
  nom: document.getElementById("card-name"),
  valeur: document.getElementById("card-value"),
  ecart: document.getElementById("card-gap"),
  barre: document.getElementById("card-bar"),
  moyenne: document.getElementById("card-avg"),
  compteurEcart: document.getElementById("gap-counter"),
  bouton: document.getElementById("story-btn")
};

// GSAP peut animer n'importe quelle propriété d'un objet : ces deux objets servent de "compteurs"
const etatFiche = { valeur: 0 };
const etatEcart = { valeur: 0 };
let cleAffichee = null;   // région affichée dans la fiche (null : aucune)

function ecrireFiche() { elements.valeur.textContent = i18n.num(etatFiche.valeur); }
function ecrireEcart() { elements.compteurEcart.textContent = i18n.num(etatEcart.valeur); }

// L'écart de l'article : Sud-Ouest moins Nord-Est, calculé à partir des données (pas écrit en dur)
function ecartHistoire() {
  return valeurs["south west"] - valeurs["north east"];
}

// ---------- Niveau 3 : la fiche de région ----------
// Textes de la fiche (nom, écart à la moyenne), dans la langue choisie. Sans région choisie : texte d'invite.
function ecrireTextesFiche() {
  if (cleAffichee === null) {
    elements.nom.textContent = i18n.t("card.name");
    elements.ecart.textContent = i18n.t("card.gap");
    elements.ecart.className = "card-gap";
    return;
  }
  const ecart = valeurs[cleAffichee] - moyenneUK;
  elements.nom.textContent = i18n.nomRegion(nomsParRegion[cleAffichee]);
  elements.ecart.textContent = i18n.t("card.vs", { gap: i18n.money(ecart, true), avg: i18n.money(moyenneUK) });
  elements.ecart.className = "card-gap " + (ecart >= 0 ? "above" : "below");
}

// Changement de langue : on réécrit les textes et les nombres affichés
document.addEventListener("langchange", () => {
  ecrireEcart();
  if (cleAffichee !== null) ecrireFiche();
  ecrireTextesFiche();
  elements.moyenne.title = i18n.t("card.avg");
});

function afficherFiche(cle) {
  const depense = valeurs[cle];

  cleAffichee = cle;
  ecrireTextesFiche();

  const largeur = (depense / MAX_BARRE * 100) + "%";
  if (typeof gsap === "undefined") {          // secours : GSAP n'a pas pu se charger
    elements.valeur.textContent = i18n.num(depense);
    elements.barre.style.width = largeur;
    return;
  }

  // la fiche "glisse" et apparaît
  gsap.fromTo(elements.fiche, { y: 12, opacity: 0.5 },
    { y: 0, opacity: 1, duration: duree(0.4), ease: "power2.out", overwrite: true });
  // le montant compte jusqu'à sa valeur, à partir de la valeur affichée avant
  gsap.to(etatFiche, { valeur: depense, duration: duree(0.9), ease: "power2.out", overwrite: true,
    onUpdate: ecrireFiche, onComplete: ecrireFiche });
  // la barre se remplit
  gsap.to(elements.barre, { width: largeur, duration: duree(0.9), ease: "power2.out", overwrite: true });
}

// Retour à l'état de départ de la fiche (aucune région choisie)
function reinitialiserFiche() {
  cleAffichee = null;
  ecrireTextesFiche();
  etatFiche.valeur = 0;
  elements.valeur.textContent = "–";
  if (typeof gsap === "undefined") { elements.barre.style.width = "0%"; return; }
  gsap.killTweensOf(etatFiche);                              // stoppe un compteur encore en cours
  gsap.to(elements.barre, { width: "0%", duration: duree(0.4), ease: "power2.out", overwrite: true });
}

// ---------- Niveau 4 : la séquence "Show the gap" (GSAP qui pilote Leaflet) ----------
function visiter(cible) {
  selectionner(normaliser(cible));                           // contour noir + fiche (afficherFiche, GSAP)
  allerA(cible, false);                                      // Leaflet : la carte se déplace
}

function lancerHistoire() {
  const ecart = ecartHistoire();
  elements.bouton.disabled = true;                           // évite de lancer deux séquences en même temps

  const sequence = gsap.timeline({ onComplete: () => { elements.bouton.disabled = false; } });
  sequence
    .call(() => { etatEcart.valeur = 0; ecrireEcart(); })    // le compteur repart de zéro
    .call(visiter, ["South_West"])
    .to({}, { duration: 3 })                                 // pause pour laisser lire la fiche
    .call(visiter, ["North_East"])
    .to({}, { duration: 3 })
    .to(etatEcart, { valeur: ecart, duration: duree(1.5), ease: "power2.out",
      onUpdate: ecrireEcart, onComplete: ecrireEcart })      // le compteur monte jusqu'à 7,78
    .call(() => { deselectionner(); allerA("all"); });   // retour à la vue d'ensemble
}

// Appelée par map.js quand les données sont chargées
function initialiserAnimations() {
  elements.moyenne.style.left = (moyenneUK / MAX_BARRE * 100) + "%";   // repère de la moyenne UK sur la barre
  etatEcart.valeur = ecartHistoire();
  ecrireEcart();
  ecrireTextesFiche();
  elements.moyenne.title = i18n.t("card.avg");

  if (typeof gsap === "undefined") {
    elements.bouton.disabled = true;
    console.warn("GSAP n'a pas pu être chargé : animations désactivées.");
    return;
  }
  elements.bouton.addEventListener("click", lancerHistoire);
}
