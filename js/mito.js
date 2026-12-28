demarrerPageJeu({
  cle: "mito",
  min: 3,
  max: 8,
  plusPetitGagne: true,
  libelle: i => `Joueur ${i + 1}`,

  creerPartie(noms) {
    const nbManches = Number(document.getElementById("nb-manches").value);
    return { noms, nbManches: nbManches > 0 ? nbManches : noms.length, scores: [] };
  },

  titre: partie => `Manche ${partie.scores.length + 1} / ${partie.nbManches}`,

  estTerminee: partie => partie.scores.length >= partie.nbManches,

  afficherChamps(partie, conteneur) {
    conteneur.innerHTML = "";
    partie.noms.forEach((nom, i) => {
      conteneur.append(creerChampNombre(`points-${i}`, nom, 500, "col-6 col-md-4 col-lg-3"));
    });
  },

  lireManche(partie) {
    const points = partie.noms.map((_, i) => lireNombre(`points-${i}`));
    if (points.some(p => p < 0)) {
      return "Les points ne peuvent pas être négatifs.";
    }
    return points;
  }
});
