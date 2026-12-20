const NB_MANCHES = 10;

const BONUS = [
  { id: "quatorze", libelle: "14 jaune, violet, vert", points: 10, max: 3 },
  { id: "quatorze-noir", libelle: "14 noir", points: 20, max: 1 },
  { id: "sirene", libelle: "Sirène prise par pirate", points: 20, max: 2 },
  { id: "pirate", libelle: "Pirate pris par Skull King", points: 30, max: 6 },
  { id: "skull-king", libelle: "Skull King pris par sirène", points: 40, max: 1 }
];

/**
 * Calcule le score d'un joueur pour une manche.
 * @param {number} mise nombre de plis annoncés
 * @param {number} plis nombre de plis remportés
 * @param {number} manche numéro de la manche (1 à 10)
 * @param {number} bonus total des points bonus
 * @returns {number} score de la manche
 */
function scoreSkullKing(mise, plis, manche, bonus) {
  if (mise === 0) {
    return plis === 0 ? 10 * manche + bonus : -10 * manche;
  }
  if (mise === plis) {
    return 20 * plis + bonus;
  }
  return -10 * Math.abs(mise - plis);
}

/**
 * Calcule le total des bonus saisis pour un joueur.
 * @param {number} index position du joueur
 * @returns {number} total des bonus
 */
function lireBonus(index) {
  return somme(BONUS.map(bonus => bonus.points * lireNombre(`bonus-${bonus.id}-${index}`)));
}

/**
 * Crée la carte de saisie d'un joueur : mise, plis et bonus.
 * @param {string} nom nom du joueur
 * @param {number} index position du joueur
 * @param {number} manche numéro de la manche
 * @returns {HTMLDivElement} carte du joueur
 */
function creerCarteJoueur(nom, index, manche) {
  const colonne = document.createElement("div");
  colonne.className = "col-12 col-md-6 col-lg-4";
  colonne.innerHTML = `
    <div class="card h-100">
      <div class="card-body">
        <h4 class="h6 card-title">${echapper(nom)}</h4>
        <div class="row g-2 mb-2 champs-principaux"></div>
        <details>
          <summary class="small text-secondary">Bonus</summary>
          <div class="row g-2 mt-1 champs-bonus"></div>
        </details>
      </div>
    </div>`;

  colonne.querySelector(".champs-principaux").append(
    creerChampNombre(`mise-${index}`, "Mise", manche, "col-6"),
    creerChampNombre(`plis-${index}`, "Plis", manche, "col-6")
  );
  colonne.querySelector(".champs-bonus").append(
    ...BONUS.map(bonus => creerChampNombre(`bonus-${bonus.id}-${index}`, `${bonus.libelle} (+${bonus.points})`, bonus.max, "col-12"))
  );
  return colonne;
}

demarrerPageJeu({
  cle: "skull-king",
  min: 2,
  max: 8,
  plusPetitGagne: false,
  libelle: i => `Joueur ${i + 1}`,

  creerPartie: noms => ({ noms, scores: [] }),

  titre(partie) {
    const manche = partie.scores.length + 1;
    return `Manche ${manche} / ${NB_MANCHES} · ${manche} carte${manche > 1 ? "s" : ""}`;
  },

  estTerminee: partie => partie.scores.length >= NB_MANCHES,

  afficherChamps(partie, conteneur) {
    const manche = partie.scores.length + 1;
    conteneur.innerHTML = `
      <div class="col-12">
        <input type="checkbox" class="btn-check" id="kraken" autocomplete="off">
        <label class="btn btn-outline-info w-100" for="kraken">🐙 Kraken joué : un pli annulé</label>
      </div>`;
    partie.noms.forEach((nom, i) => conteneur.append(creerCarteJoueur(nom, i, manche)));
  },

  lireManche(partie) {
    const manche = partie.scores.length + 1;
    const mises = partie.noms.map((_, i) => lireNombre(`mise-${i}`));
    const plis = partie.noms.map((_, i) => lireNombre(`plis-${i}`));

    if ([...mises, ...plis].some(valeur => valeur < 0 || valeur > manche)) {
      return `Les mises et les plis doivent être entre 0 et ${manche}.`;
    }
    const totalPlis = somme(plis);
    const plisAttendus = document.getElementById("kraken").checked ? manche - 1 : manche;
    if (totalPlis !== plisAttendus && !confirm(`Il y a ${totalPlis} plis au lieu de ${plisAttendus}. Valider quand même ?`)) {
      return "";
    }
    return partie.noms.map((_, i) => scoreSkullKing(mises[i], plis[i], manche, lireBonus(i)));
  }
});
