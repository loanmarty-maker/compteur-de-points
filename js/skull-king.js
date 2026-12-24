const NB_MANCHES = 10;

const BONUS = [
  { id: "quatorze", libelle: "14 jaune, violet, vert", points: 10, max: 3 },
  { id: "quatorze-noir", libelle: "14 noir", points: 20, max: 1 },
  { id: "sirene", libelle: "Sirène prise par pirate", points: 20, max: 2 },
  { id: "pirate", libelle: "Pirate pris par Skull King", points: 30, max: 6, maxExtension: 7 },
  { id: "skull-king", libelle: "Skull King pris par sirène", points: 40, max: 1 }
];

const BONUS_EXTENSION = [
  { id: "huit", libelle: "8 de couleur remporté", points: 5, max: 4 },
  { id: "sept", libelle: "7 de couleur remporté", points: -5, max: 4 },
  { id: "second", libelle: "Second pris par Skull King ou sirène", points: 30, max: 1 },
  { id: "davy-jones", libelle: "Léviathan détruit par Davy Jones", points: 20, max: 3 }
];

/**
 * Renvoie la liste des bonus à proposer selon la variante de la partie.
 * @param {object} partie partie en cours
 * @returns {object[]} bonus disponibles
 */
function bonusDeLaPartie(partie) {
  if (!partie.extension) {
    return BONUS;
  }
  const bonusDeBase = BONUS.map(bonus => ({ ...bonus, max: bonus.maxExtension ?? bonus.max }));
  return [...bonusDeBase, ...BONUS_EXTENSION];
}

/**
 * Formate la valeur d'un bonus avec son signe.
 * @param {number} points valeur du bonus
 * @returns {string} valeur signée, par exemple « +5 » ou « −5 »
 */
function formaterPoints(points) {
  return points < 0 ? `−${Math.abs(points)}` : `+${points}`;
}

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
 * @param {object[]} listeBonus bonus proposés dans la partie
 * @returns {number} total des bonus
 */
function lireBonus(index, listeBonus) {
  return somme(listeBonus.map(bonus => bonus.points * lireNombre(`bonus-${bonus.id}-${index}`)));
}

/**
 * Crée la carte de saisie d'un joueur : mise, plis et bonus.
 * @param {string} nom nom du joueur
 * @param {number} index position du joueur
 * @param {number} manche numéro de la manche
 * @param {object[]} listeBonus bonus proposés dans la partie
 * @returns {HTMLDivElement} carte du joueur
 */
function creerCarteJoueur(nom, index, manche, listeBonus) {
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
    ...listeBonus.map(bonus => creerChampNombre(`bonus-${bonus.id}-${index}`, `${bonus.libelle} (${formaterPoints(bonus.points)})`, bonus.max, "col-12"))
  );
  return colonne;
}

demarrerPageJeu({
  cle: "skull-king",
  min: 2,
  max: 8,
  plusPetitGagne: false,
  libelle: i => `Joueur ${i + 1}`,

  creerPartie: noms => ({
    noms,
    extension: document.getElementById("variante-extension").checked,
    scores: []
  }),

  titre(partie) {
    const manche = partie.scores.length + 1;
    const variante = partie.extension ? " · extension" : "";
    return `Manche ${manche} / ${NB_MANCHES} · ${manche} carte${manche > 1 ? "s" : ""}${variante}`;
  },

  estTerminee: partie => partie.scores.length >= NB_MANCHES,

  afficherChamps(partie, conteneur) {
    const manche = partie.scores.length + 1;
    conteneur.innerHTML = `
      <div class="col-12">
        <input type="checkbox" class="btn-check" id="kraken" autocomplete="off">
        <label class="btn btn-outline-info w-100" for="kraken">🐙 Kraken joué : un pli annulé</label>
      </div>`;
    if (partie.extension) {
      conteneur.insertAdjacentHTML("beforeend", `
        <p class="col-12 small text-secondary mb-0">
          Davy Jones détruit le Kraken : le pli compte, ne coche pas le Kraken.
          Le 0/14, le 15 joker et les autres cartes de l'extension ne rapportent pas de bonus.
        </p>`);
    }
    const listeBonus = bonusDeLaPartie(partie);
    partie.noms.forEach((nom, i) => conteneur.append(creerCarteJoueur(nom, i, manche, listeBonus)));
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
    const listeBonus = bonusDeLaPartie(partie);
    return partie.noms.map((_, i) => scoreSkullKing(mises[i], plis[i], manche, lireBonus(i, listeBonus)));
  }
});
