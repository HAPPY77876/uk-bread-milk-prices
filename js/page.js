// =====================================================================
// Confort de lecture : le sommaire latéral indique la section en cours de lecture.
// Aucun lien avec les graphiques : si ce fichier échoue, la page reste utilisable.
// =====================================================================
(function () {
  "use strict";

  const liens = Array.from(document.querySelectorAll(".toc a"));
  if (liens.length === 0 || !("IntersectionObserver" in window)) return;

  const sections = liens
    .map(lien => document.getElementById(lien.getAttribute("href").slice(1)))
    .filter(Boolean);

  function marquerActif(id) {
    liens.forEach(lien => {
      if (lien.getAttribute("href") === "#" + id) lien.setAttribute("aria-current", "true");
      else lien.removeAttribute("aria-current");
    });
  }

  // Une section devient "active" quand elle croise la bande située en haut de l'écran
  const observateur = new IntersectionObserver(entrees => {
    entrees.forEach(entree => {
      if (entree.isIntersecting) marquerActif(entree.target.id);
    });
  }, { rootMargin: "-20% 0px -70% 0px" });

  sections.forEach(section => observateur.observe(section));
})();
