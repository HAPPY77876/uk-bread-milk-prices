"use strict";

// ---------- 1. Constantes et état ----------
const FICHIER_DONNEES = "data/regions.json";   // valeurs du tableur (Data_visualisation_3)
const FICHIER_CONTOURS = "data/itl1.geojson";  // contours ONS (à télécharger)
const PALETTE = ["#fde7e2", "#f9b9ad", "#f28a79", "#e0503f", "#b3001f"];
const STYLE_SURVOL = { weight: 3, color: "#111" };

let valeurs = {};          // { nom normalisé : dépense en £ }
let moyenneUK = 0;
let mode = "spend";        // "spend" ou "gap"
let couchesParRegion = {}; // { nom normalisé : couche Leaflet }
let nomsParRegion = {};    // { nom normalisé : nom affiché }
let couchesGeo;            // couche GeoJSON
let regionSelectionnee = null;   // région choisie (clic ou bouton) : contour noir + fiche renseignée

// Carte sans fond de tuiles : seules les régions sont dessinées
const carte = L.map("map", { zoomSnap: 0.25 }).setView([54.5, -3], 5);
carte.attributionControl.addAttribution("ONS, Contains OS data");

// Leaflet ne voit pas seul que son conteneur a changé de taille (police chargée, changement de langue) :
// on le prévient, sinon la carte reste calée sur l'ancienne taille
if ("ResizeObserver" in window) {
  new ResizeObserver(() => carte.invalidateSize()).observe(document.getElementById("map"));
}

// ---------- 2. Fonctions utilitaires ----------
// Les noms diffèrent entre le tableur ("Yorks_&_Humber") et l'ONS ("Yorkshire and The Humber")
function normaliser(nom) {
  let n = nom.toLowerCase()
    .replace(/\(england\)/g, "")
    .replace(/_/g, " ")
    .replace(/&/g, "and")
    .replace(/\s+/g, " ")
    .trim();
  if (n === "yorks and humber") n = "yorkshire and the humber";
  if (n === "east") n = "east of england";
  return n;
}

// Le fichier ONS nomme la propriété ITL121NM, ITL125NM, etc. : on la cherche
function nomRegion(feature) {
  const cle = Object.keys(feature.properties).find(k => /^(ITL|NUTS)\d+NM$/.test(k));
  return cle ? feature.properties[cle] : "";
}

function metrique(cle) {
  return mode === "gap" ? valeurs[cle] - moyenneUK : valeurs[cle];
}

function bornes() {
  const m = Object.keys(valeurs).map(metrique);
  return [Math.min(...m), Math.max(...m)];
}

function formater(v) {
  return i18n.money(v, mode === "gap");   // "£34.91" ou "34,91 £" selon la langue ; avec signe pour l'écart
}

function couleur(cle) {
  if (valeurs[cle] === undefined) return "#ccc";
  const [min, max] = bornes();
  const i = Math.min(4, Math.floor(((metrique(cle) - min) / (max - min)) * 5));
  return PALETTE[i];
}

// ---------- 3. Affichage ----------
function styleRegion(feature) {
  const cle = normaliser(nomRegion(feature));
  const base = { fillColor: couleur(cle), fillOpacity: 0.9, weight: 1, color: "#fff" };
  return cle === regionSelectionnee ? { ...base, ...STYLE_SURVOL } : base;   // la région choisie garde son contour noir
}

function contenuPopup(cle, nom) {
  // Le détail (écart à la moyenne, barre) est dans la fiche animée avec GSAP : le popup reste court
  return `<strong>${i18n.nomRegion(nom)}</strong><br>${i18n.money(valeurs[cle])} ${i18n.t("popup.per")}`;
}

function afficherLegende() {
  const [min, max] = bornes();
  const pas = (max - min) / 5;
  const legende = document.getElementById("legend");
  legende.textContent = "";
  PALETTE.forEach((c, i) => {
    const s = document.createElement("span");
    s.style.background = c;
    s.style.color = i === 4 ? "#fff" : "#111";   // blanc seulement sur la teinte la plus foncée (contraste ≥ 4,5:1)
    s.textContent = formater(min + i * pas) + " – " + formater(min + (i + 1) * pas);
    legende.appendChild(s);
  });
}

// ---------- 4. Interactions Leaflet (niveau 1) ----------
function surChaqueRegion(feature, couche) {
  const nom = nomRegion(feature);
  const cle = normaliser(nom);
  couchesParRegion[cle] = couche;
  nomsParRegion[cle] = nom.replace(" (England)", "");

  couche.bindTooltip(() => i18n.nomRegion(nom), { sticky: true }); // info-bulle (le nom suit la langue)
  couche.bindPopup(() => contenuPopup(cle, nom));                  // interaction 2 : popup au clic
  couche.on({
    mouseover: () => couche.setStyle(STYLE_SURVOL),                // interaction 1 : survol
    mouseout: () => couchesGeo.resetStyle(couche),
    click: () => {
      carte.fitBounds(couche.getBounds());                         // interaction 3 : zoom sur la région
      selectionner(cle);                                           // contour noir + niveau 4 : événement Leaflet -> animation GSAP (animations.js)
    }
  });
}

// Déplace la carte vers une région ("South_West") ou vers tout le Royaume-Uni ("all").
// Utilisée par les boutons (niveau 2) et par la séquence GSAP (niveau 4)
function allerA(cible, ouvrirPopup = true) {
  carte.closePopup();
  const couche = cible === "all" ? couchesGeo : couchesParRegion[normaliser(cible)];
  const animer = !window.matchMedia("(prefers-reduced-motion: reduce)").matches; // accessibilité
  if (cible !== "all" && ouvrirPopup) carte.once("moveend", () => couche.openPopup());
  if (animer) carte.flyToBounds(couche.getBounds());
  else carte.fitBounds(couche.getBounds(), { animate: false });
}

// Choisit une région : contour noir sur la carte, fiche renseignée (animation GSAP), bouton de zoom correspondant allumé.
// Utilisée par le clic sur la carte, par les boutons et par la séquence GSAP "Show the gap"
function selectionner(cle) {
  regionSelectionnee = cle;
  couchesGeo.setStyle(styleRegion);
  couchesParRegion[cle].bringToFront();
  marquerBouton(cle);
  afficherFiche(cle);                                              // animations.js
}

// Retire la sélection (bouton "Whole UK" ou fin de la séquence)
function deselectionner() {
  regionSelectionnee = null;
  couchesGeo.setStyle(styleRegion);
  marquerBouton(null);
  reinitialiserFiche();                                            // animations.js
}

// Allume le bouton de zoom de la région choisie (aucune région : "Whole UK")
function marquerBouton(cle) {
  document.querySelectorAll(".region-buttons button").forEach(bouton => {
    const cible = bouton.dataset.region;
    const actif = cle === null ? cible === "all" : normaliser(cible) === cle;
    bouton.setAttribute("aria-pressed", actif);
  });
}

// ---------- 5. Contrôles extérieurs à la carte (niveau 2) ----------
function initialiserControles() {
  document.querySelectorAll('input[name="mode"]').forEach(radio => {
    radio.addEventListener("change", () => {                       // interaction externe 1
      mode = radio.value;
      couchesGeo.setStyle(styleRegion);
      afficherLegende();
    });
  });

  document.querySelectorAll(".region-buttons button").forEach(bouton => {
    bouton.addEventListener("click", () => {                       // interaction externe 2
      const cible = bouton.dataset.region;
      if (cible === "all") deselectionner();
      else selectionner(normaliser(cible));
      allerA(cible);
    });
  });
}

// ---------- 6. Chargement des données ----------
Promise.all([
  fetch(FICHIER_DONNEES).then(reponse => reponse.json()),
  fetch(FICHIER_CONTOURS).then(reponse => reponse.json())
])
  .then(([donnees, contours]) => {
    moyenneUK = donnees.ukAverage;
    Object.keys(donnees.regions).forEach(nom => {
      valeurs[normaliser(nom)] = donnees.regions[nom];
    });

    couchesGeo = L.geoJSON(contours, { style: styleRegion, onEachFeature: surChaqueRegion }).addTo(carte);
    carte.fitBounds(couchesGeo.getBounds());
    afficherLegende();
    initialiserControles();
    marquerBouton(null);       // au départ : "Whole UK" allumé
    initialiserAnimations();   // animations.js : prépare la fiche et le bouton "Show the gap"
  })
  .catch(erreur => {
    console.error(erreur);
    document.getElementById("legend").textContent = i18n.t("map.error");
  });

// Changement de langue : la légende affiche des montants, on la réécrit
document.addEventListener("langchange", () => {
  if (couchesGeo) afficherLegende();
});
