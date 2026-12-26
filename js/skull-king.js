const NB_MANCHES = 10;

const BONUS = [
  { id: "quatorze", libelle: "14 jaune, violet, vert", points: 10, max: 3 },
  { id: "quatorze-noir", libelle: "14 noir", points: 20, max: 1 }
];

const BONUS_EXTENSION = [
  { id: "huit", libelle: "8 de couleur remporté", points: 5, max: 4 },
  { id: "sept", libelle: "7 de couleur remporté", points: -5, max: 4 }
];

const BONUS_LIBRE = { id: "libre", libelle: "Autres bonus, comptés par vous", points: 1, max: 999, libre: true };

/**
 * Renvoie la liste des bonus à proposer selon la variante de la partie.
 * @param {object} partie partie en cours
 * @returns {object[]} bonus disponibles
 */
function bonusDeLaPartie(partie) {
  return partie.extension
    ? [...BONUS, ...BONUS_EXTENSION, BONUS_LIBRE]
    : [...BONUS, BONUS_LIBRE];
}

/**
 * Crée le champ de saisie d'un bonus. Le bonus libre accepte aussi les valeurs négatives.
 * @param {object} bonus bonus à saisir
 * @param {number} index position du joueur
 * @returns {HTMLDivElement} bloc du champ
 */
function creerChampBonus(bonus, index) {
  const libelle = bonus.libre ? bonus.libelle : `${bonus.libelle} (${formaterPoints(bonus.points)})`;
  const bloc = creerChampNombre(`bonus-${bonus.id}-${index}`, libelle, bonus.max, "col-12");
  if (bonus.libre) {
    const champ = bloc.querySelector("input");
    champ.min = -bonus.max;
    champ.inputMode = "text";
  }
  return bloc;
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
 * Renvoie les paris déjà validés pour la manche en cours, ou null s'ils restent à saisir.
 * @param {object} partie partie en cours
 * @returns {number[]|null} pari de chaque joueur
 */
function parisDeLaManche(partie) {
  const manche = partie.scores.length + 1;
  return partie.paris && partie.paris.manche === manche ? partie.paris.valeurs : null;
}

/**
 * Change le texte du bouton qui valide le formulaire.
 * @param {string} texte nouveau texte du bouton
 */
function changerTexteValidation(texte) {
  document.querySelector("#formulaire-manche button[type=submit]").textContent = texte;
}

/**
 * Affiche l'étape 1 d'une manche : le pari de chaque joueur.
 * @param {object} partie partie en cours
 * @param {HTMLElement} conteneur élément qui reçoit les champs
 */
function afficherSaisieParis(partie, conteneur) {
  const manche = partie.scores.length + 1;
  conteneur.innerHTML = `<p class="col-12 small text-secondary mb-0">Étape 1 sur 2 : les paris</p>`;
  partie.noms.forEach((nom, i) => {
    conteneur.append(creerChampNombre(`pari-${i}`, nom, manche, "col-6 col-md-4 col-lg-3"));
  });
  changerTexteValidation("Valider les paris");
}

/**
 * Affiche l'étape 2 d'une manche : plis et bonus de chaque joueur, avec son pari.
 * @param {object} partie partie en cours
 * @param {HTMLElement} conteneur élément qui reçoit les champs
 * @param {number[]} paris pari de chaque joueur
 */
function afficherSaisiePlis(partie, conteneur, paris) {
  const manche = partie.scores.length + 1;
  conteneur.innerHTML = `
    <div class="col-12 d-flex justify-content-between align-items-center">
      <span class="small text-secondary">Étape 2 sur 2 : les plis</span>
      <button type="button" id="modifier-paris" class="btn btn-link btn-sm p-0">Modifier les paris</button>
    </div>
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
  partie.noms.forEach((nom, i) => conteneur.append(creerCarteJoueur(nom, i, manche, paris[i], listeBonus)));

  document.getElementById("modifier-paris").addEventListener("click", () => {
    const valeurs = paris;
    partie.paris = null;
    afficherSaisieParis(partie, conteneur);
    valeurs.forEach((pari, i) => {
      document.getElementById(`pari-${i}`).value = pari;
    });
  });
  changerTexteValidation("Valider la manche");
}

/**
 * Crée la carte de saisie d'un joueur : son pari, ses plis et ses bonus.
 * @param {string} nom nom du joueur
 * @param {number} index position du joueur
 * @param {number} manche numéro de la manche
 * @param {number} pari nombre de plis annoncés
 * @param {object[]} listeBonus bonus proposés dans la partie
 * @returns {HTMLDivElement} carte du joueur
 */
function creerCarteJoueur(nom, index, manche, pari, listeBonus) {
  const colonne = document.createElement("div");
  colonne.className = "col-12 col-md-6 col-lg-4";
  colonne.innerHTML = `
    <div class="card h-100">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-baseline">
          <h4 class="h6 card-title mb-2">${echapper(nom)}</h4>
          <span class="badge text-bg-secondary">Pari : ${pari}</span>
        </div>
        <div class="row g-2 mb-2 champs-principaux"></div>
        <details>
          <summary class="small text-secondary">Bonus (comptés seulement si plis = pari)</summary>
          <div class="row g-2 mt-1 champs-bonus"></div>
        </details>
      </div>
    </div>`;

  colonne.querySelector(".champs-principaux").append(
    creerChampNombre(`plis-${index}`, "Plis faits", manche, "col-12")
  );
  colonne.querySelector(".champs-bonus").append(
    ...listeBonus.map(bonus => creerChampBonus(bonus, index))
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
    const paris = parisDeLaManche(partie);
    if (paris) {
      afficherSaisiePlis(partie, conteneur, paris);
    } else {
      afficherSaisieParis(partie, conteneur);
    }
  },

  lireManche(partie) {
    const manche = partie.scores.length + 1;
    const mises = parisDeLaManche(partie);

    if (!mises) {
      const paris = partie.noms.map((_, i) => lireNombre(`pari-${i}`));
      if (paris.some(valeur => valeur < 0 || valeur > manche)) {
        return `Les paris doivent être entre 0 et ${manche}.`;
      }
      partie.paris = { manche, valeurs: paris };
      return null;
    }

    const plis = partie.noms.map((_, i) => lireNombre(`plis-${i}`));
    if (plis.some(valeur => valeur < 0 || valeur > manche)) {
      return `Les plis doivent être entre 0 et ${manche}.`;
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
