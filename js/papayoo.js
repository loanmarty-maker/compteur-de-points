const POINTS_PAR_MANCHE = 250;

/**
 * Lit les points saisis pour chaque joueur.
 * @param {object} partie partie en cours
 * @returns {number[]} points de chaque joueur
 */
function lirePoints(partie) {
  return partie.noms.map((_, i) => lireNombre(`points-${i}`));
}

/**
 * Met à jour le total de la manche affiché sous les champs.
 * @param {object} partie partie en cours
 */
function afficherSommeManche(partie) {
  const total = somme(lirePoints(partie));
  const texte = document.getElementById("somme-manche");
  texte.textContent = `Total : ${total} / ${POINTS_PAR_MANCHE}`;
  texte.classList.toggle("text-success", total === POINTS_PAR_MANCHE);
  texte.classList.toggle("text-warning", total !== POINTS_PAR_MANCHE);
}

const SCORE_ALEATOIRE_MIN = 500;
const SCORE_ALEATOIRE_MAX = 1000;

/**
 * Tire un score de fin au hasard entre SCORE_ALEATOIRE_MIN et SCORE_ALEATOIRE_MAX inclus.
 * @returns {number} score tiré
 */
function tirerScoreAleatoire() {
  return SCORE_ALEATOIRE_MIN + Math.floor(Math.random() * (SCORE_ALEATOIRE_MAX - SCORE_ALEATOIRE_MIN + 1));
}

document.getElementById("score-aleatoire").addEventListener("click", () => {
  document.getElementById("score-limite").value = tirerScoreAleatoire();
});

demarrerPageJeu({
  cle: "papayoo",
  min: 3,
  max: 8,
  plusPetitGagne: true,
  libelle: i => `Joueur ${i + 1}`,

  creerPartie(noms) {
    const limite = Number(document.getElementById("score-limite").value);
    return { noms, limite: limite > 0 ? limite : 500, scores: [] };
  },

  titre: partie => `Manche ${partie.scores.length + 1} · arrêt à ${partie.limite} points`,

  estTerminee: partie => Math.max(...calculerTotaux(partie.noms.length, partie.scores)) >= partie.limite,

  messageFin(partie) {
    const perdants = nomsEnTete(partie.noms, partie.scores, false);
    const gagnants = nomsEnTete(partie.noms, partie.scores, true);
    return `💀 ${perdants.join(", ")} ${perdants.length > 1 ? "ont" : "a"} perdu · 🏆 ${gagnants.join(", ")} ${gagnants.length > 1 ? "gagnent" : "gagne"}`;
  },

  afficherChamps(partie, conteneur) {
    const ids = partie.noms.map((_, i) => `points-${i}`);
    conteneur.innerHTML = "";
    partie.noms.forEach((nom, i) => {
      const bloc = creerChampNombre(ids[i], nom, POINTS_PAR_MANCHE, "col-6 col-md-4 col-lg-3");
      ajouterBoutonReste(bloc, POINTS_PAR_MANCHE, ids.filter(id => id !== ids[i]));
      conteneur.append(bloc);
    });
    conteneur.oninput = () => afficherSommeManche(partie);
    afficherSommeManche(partie);
  },

  lireManche(partie) {
    const points = lirePoints(partie);
    const total = somme(points);
    if (points.some(p => p < 0)) {
      return "Les points ne peuvent pas être négatifs.";
    }
    if (total !== POINTS_PAR_MANCHE) {
      return `Le total doit faire ${POINTS_PAR_MANCHE} points (actuellement ${total}).`;
    }
    return points;
  }
});
