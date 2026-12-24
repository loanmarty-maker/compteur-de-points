const RANGS = "23456789TJQKA";
const COULEURS = [
  { code: "s", symbole: "♠", rouge: false },
  { code: "h", symbole: "♥", rouge: true },
  { code: "d", symbole: "♦", rouge: true },
  { code: "c", symbole: "♣", rouge: false }
];
const LIBELLES_RANGS = { T: "10", J: "V", Q: "D", K: "R", A: "A" };
const NOMS_VALEURS = { 11: ["valet", "valets"], 12: ["dame", "dames"], 13: ["roi", "rois"], 14: ["as", "as"] };
const CLE_JOUEURS = "poker-joueurs";
const CLE_MAIN = "poker-main";
const NB_CARTES_TABLEAU = 5;
const MIN_JOUEURS = 2;
const MAX_JOUEURS = 10;

/**
 * Crée une main vide : 5 cartes de tableau et 2 cartes par joueur.
 * @param {number} nbJoueurs nombre de joueurs
 * @returns {{tableau: (string|null)[], joueurs: (string|null)[][]}} main vide
 */
function nouvelleMain(nbJoueurs) {
  return {
    tableau: new Array(NB_CARTES_TABLEAU).fill(null),
    joueurs: Array.from({ length: nbJoueurs }, () => [null, null])
  };
}

let noms = charger(CLE_JOUEURS, null);
if (!Array.isArray(noms) || noms.length < MIN_JOUEURS || noms.length > MAX_JOUEURS) {
  noms = ["", ""];
}
let main = charger(CLE_MAIN, null);
if (!main || main.joueurs.length !== noms.length) {
  main = nouvelleMain(noms.length);
}
let actif = null;

/**
 * Enregistre les noms et la main en cours.
 */
function enregistrer() {
  sauvegarder(CLE_JOUEURS, noms);
  sauvegarder(CLE_MAIN, main);
}

/**
 * Renvoie les cartes d'une zone : le tableau ou la main d'un joueur.
 * @param {"tableau"|number} zone « tableau » ou numéro du joueur
 * @returns {(string|null)[]} cartes de la zone
 */
function cartesDeZone(zone) {
  return zone === "tableau" ? main.tableau : main.joueurs[zone];
}

/**
 * Liste tous les emplacements de carte, dans l'ordre de remplissage.
 * @returns {{zone: ("tableau"|number), index: number}[]} emplacements
 */
function emplacements() {
  return [
    ...main.tableau.map((_, index) => ({ zone: "tableau", index })),
    ...main.joueurs.flatMap((cartes, joueur) => cartes.map((_, index) => ({ zone: joueur, index })))
  ];
}

/**
 * Cherche le prochain emplacement vide après un emplacement donné.
 * @param {{zone: ("tableau"|number), index: number}|null} depart emplacement de départ
 * @returns {{zone: ("tableau"|number), index: number}|null} emplacement vide, ou null si tout est rempli
 */
function prochainVide(depart) {
  const liste = emplacements();
  const debut = depart ? liste.findIndex(e => e.zone === depart.zone && e.index === depart.index) : -1;
  for (let i = 1; i <= liste.length; i++) {
    const emplacement = liste[(debut + i + liste.length) % liste.length];
    if (!cartesDeZone(emplacement.zone)[emplacement.index]) {
      return emplacement;
    }
  }
  return null;
}

/**
 * Renvoie le texte et la couleur d'affichage d'une carte.
 * @param {string} carte carte codée, par exemple « Kh » pour le roi de cœur
 * @returns {{texte: string, rouge: boolean}} affichage de la carte
 */
function affichageCarte(carte) {
  const couleur = COULEURS.find(c => c.code === carte[1]);
  return { texte: `${LIBELLES_RANGS[carte[0]] ?? carte[0]}${couleur.symbole}`, rouge: couleur.rouge };
}

/**
 * Crée le code HTML d'une petite carte, pour le résultat.
 * @param {string} carte carte codée
 * @returns {string} code HTML de la carte
 */
function htmlCarte(carte) {
  const { texte, rouge } = affichageCarte(carte);
  return `<span class="carte petite ${rouge ? "rouge" : ""}">${texte}</span>`;
}

/**
 * Crée la case d'une carte à choisir ou déjà choisie.
 * @param {"tableau"|number} zone « tableau » ou numéro du joueur
 * @param {number} index position de la carte dans la zone
 * @returns {HTMLButtonElement} case de la carte
 */
function creerEmplacement(zone, index) {
  const carte = cartesDeZone(zone)[index];
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "emplacement";
  bouton.textContent = "+";

  if (carte) {
    const { texte, rouge } = affichageCarte(carte);
    bouton.textContent = texte;
    bouton.classList.add("rempli");
    bouton.classList.toggle("rouge", rouge);
  }
  if (actif && actif.zone === zone && actif.index === index) {
    bouton.classList.add("actif");
  }

  bouton.addEventListener("click", () => {
    cartesDeZone(zone)[index] = null;
    actif = { zone, index };
    enregistrer();
    afficher();
  });
  return bouton;
}

/**
 * Affiche les 5 cases du tableau.
 */
function afficherTableau() {
  const conteneur = document.getElementById("tableau-poker");
  conteneur.innerHTML = "";
  main.tableau.forEach((_, index) => conteneur.append(creerEmplacement("tableau", index)));
}

/**
 * Affiche chaque joueur avec son nom modifiable et ses 2 cases.
 */
function afficherJoueurs() {
  const conteneur = document.getElementById("joueurs-poker");
  conteneur.innerHTML = "";

  noms.forEach((nom, joueur) => {
    const ligne = document.createElement("div");
    ligne.className = "d-flex align-items-center gap-2 mb-2";

    const champ = document.createElement("input");
    champ.type = "text";
    champ.className = "form-control form-control-sm";
    champ.placeholder = `Joueur ${joueur + 1}`;
    champ.value = nom;
    champ.maxLength = 15;
    champ.addEventListener("input", () => {
      noms[joueur] = champ.value;
      enregistrer();
    });

    const retirer = document.createElement("button");
    retirer.type = "button";
    retirer.className = "btn btn-sm btn-outline-danger";
    retirer.textContent = "✕";
    retirer.disabled = noms.length <= MIN_JOUEURS;
    retirer.setAttribute("aria-label", `Retirer le joueur ${joueur + 1}`);
    retirer.addEventListener("click", () => {
      noms.splice(joueur, 1);
      main.joueurs.splice(joueur, 1);
      actif = null;
      enregistrer();
      afficher();
    });

    ligne.append(champ, creerEmplacement(joueur, 0), creerEmplacement(joueur, 1), retirer);
    conteneur.append(ligne);
  });

  const ajouter = document.createElement("button");
  ajouter.type = "button";
  ajouter.className = "btn btn-sm btn-outline-light w-100";
  ajouter.textContent = "+ Ajouter un joueur";
  ajouter.disabled = noms.length >= MAX_JOUEURS;
  ajouter.addEventListener("click", () => {
    noms.push("");
    main.joueurs.push([null, null]);
    enregistrer();
    afficher();
  });
  conteneur.append(ajouter);
}

/**
 * Affiche la grille des 52 cartes. Les cartes déjà posées sont désactivées.
 */
function afficherGrille() {
  const utilisees = new Set([...main.tableau, ...main.joueurs.flat()].filter(Boolean));
  const grille = document.getElementById("grille-cartes");
  grille.innerHTML = "";

  COULEURS.forEach(couleur => {
    [...RANGS].forEach(rang => {
      const carte = rang + couleur.code;
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = couleur.rouge ? "rouge" : "";
      bouton.textContent = affichageCarte(carte).texte;
      bouton.disabled = utilisees.has(carte);
      bouton.addEventListener("click", () => poserCarte(carte));
      grille.append(bouton);
    });
  });
}

/**
 * Pose une carte dans la case sélectionnée, puis passe à la case vide suivante.
 * @param {string} carte carte codée
 */
function poserCarte(carte) {
  const cible = actif ?? prochainVide(null);
  if (!cible) {
    return;
  }
  cartesDeZone(cible.zone)[cible.index] = carte;
  actif = prochainVide(cible);
  enregistrer();
  afficher();
}

/**
 * Réaffiche toute la saisie et efface l'ancien résultat.
 */
function afficher() {
  afficherTableau();
  afficherJoueurs();
  afficherGrille();
  document.getElementById("resultat-poker").innerHTML = "";
}

/**
 * Renvoie la valeur d'une carte, de 2 à 14 (as).
 * @param {string} carte carte codée
 * @returns {number} valeur de la carte
 */
function valeur(carte) {
  return RANGS.indexOf(carte[0]) + 2;
}

/**
 * Renvoie la hauteur d'une quinte, ou 0 si les valeurs n'en forment pas une.
 * @param {number[]} valeurs 5 valeurs triées de la plus haute à la plus basse
 * @returns {number} hauteur de la quinte (5 pour A-2-3-4-5)
 */
function hauteurDeQuinte(valeurs) {
  const uniques = [...new Set(valeurs)];
  if (uniques.length !== 5) {
    return 0;
  }
  if (uniques[0] - uniques[4] === 4) {
    return uniques[0];
  }
  return uniques.join() === "14,5,4,3,2" ? 5 : 0;
}

/**
 * Regroupe les valeurs identiques, les plus nombreuses puis les plus hautes en premier.
 * @param {number[]} valeurs valeurs des cartes
 * @returns {number[][]} paires [valeur, nombre]
 */
function grouperParValeur(valeurs) {
  const nombres = new Map();
  valeurs.forEach(v => nombres.set(v, (nombres.get(v) ?? 0) + 1));
  return [...nombres.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
}

/**
 * Évalue une main de 5 cartes.
 * @param {string[]} cartes 5 cartes codées
 * @returns {{categorie: number, departage: number[]}} catégorie (1 carte haute à 9 quinte flush) et valeurs pour départager
 */
function evaluerCinqCartes(cartes) {
  const valeurs = cartes.map(valeur).sort((a, b) => b - a);
  const couleur = cartes.every(carte => carte[1] === cartes[0][1]);
  const quinte = hauteurDeQuinte(valeurs);
  const groupes = grouperParValeur(valeurs);
  const forme = groupes.map(([, nombre]) => nombre).join("");
  const valeursGroupes = groupes.map(([v]) => v);

  if (couleur && quinte) return { categorie: 9, departage: [quinte] };
  if (forme === "41") return { categorie: 8, departage: valeursGroupes };
  if (forme === "32") return { categorie: 7, departage: valeursGroupes };
  if (couleur) return { categorie: 6, departage: valeurs };
  if (quinte) return { categorie: 5, departage: [quinte] };
  if (forme === "311") return { categorie: 4, departage: valeursGroupes };
  if (forme === "221") return { categorie: 3, departage: valeursGroupes };
  if (forme === "2111") return { categorie: 2, departage: valeursGroupes };
  return { categorie: 1, departage: valeurs };
}

/**
 * Compare deux mains évaluées.
 * @param {{categorie: number, departage: number[]}} a première main
 * @param {{categorie: number, departage: number[]}} b deuxième main
 * @returns {number} positif si a gagne, négatif si b gagne, 0 en cas d'égalité
 */
function comparerMains(a, b) {
  if (a.categorie !== b.categorie) {
    return a.categorie - b.categorie;
  }
  const difference = a.departage.findIndex((v, i) => v !== b.departage[i]);
  return difference === -1 ? 0 : a.departage[difference] - b.departage[difference];
}

/**
 * Renvoie toutes les façons de choisir k cartes parmi une liste.
 * @param {string[]} cartes cartes disponibles
 * @param {number} k nombre de cartes à choisir
 * @returns {string[][]} combinaisons possibles
 */
function combinaisons(cartes, k) {
  if (k === 0) {
    return [[]];
  }
  return cartes.flatMap((carte, i) =>
    combinaisons(cartes.slice(i + 1), k - 1).map(reste => [carte, ...reste])
  );
}

/**
 * Trouve la meilleure main de 5 cartes parmi 7.
 * @param {string[]} cartes les 2 cartes du joueur et les 5 du tableau
 * @returns {{categorie: number, departage: number[], cartes: string[]}} meilleure main
 */
function meilleureMain(cartes) {
  return combinaisons(cartes, 5)
    .map(cinq => ({ ...evaluerCinqCartes(cinq), cartes: cinq }))
    .reduce((meilleure, essai) => (comparerMains(essai, meilleure) > 0 ? essai : meilleure));
}

/**
 * Renvoie le nom d'une valeur de carte.
 * @param {number} v valeur de 2 à 14
 * @param {boolean} pluriel vrai pour le pluriel
 * @returns {string} nom de la valeur
 */
function nomValeur(v, pluriel) {
  return NOMS_VALEURS[v] ? NOMS_VALEURS[v][pluriel ? 1 : 0] : String(v);
}

/**
 * Renvoie « de rois », « d'as »...
 * @param {number} v valeur de la carte
 * @returns {string} complément
 */
function deValeur(v) {
  const nom = nomValeur(v, true);
  return nom === "as" ? "d'as" : `de ${nom}`;
}

/**
 * Renvoie « à l'as », « au roi », « à la dame »...
 * @param {number} v valeur de la carte
 * @returns {string} complément
 */
function aValeur(v) {
  if (v === 14) return "à l'as";
  if (v === 12) return "à la dame";
  return `au ${nomValeur(v, false)}`;
}

/**
 * Décrit une main en français.
 * @param {{categorie: number, departage: number[]}} main main évaluée
 * @returns {string} description, par exemple « Full aux rois par les 3 »
 */
function decrireMain(main) {
  const [premiere, deuxieme] = main.departage;
  switch (main.categorie) {
    case 9: return premiere === 14 ? "Quinte flush royale" : `Quinte flush ${aValeur(premiere)}`;
    case 8: return `Carré ${deValeur(premiere)}`;
    case 7: return `Full aux ${nomValeur(premiere, true)} par les ${nomValeur(deuxieme, true)}`;
    case 6: return `Couleur ${aValeur(premiere)}`;
    case 5: return `Quinte ${aValeur(premiere)}`;
    case 4: return `Brelan ${deValeur(premiere)}`;
    case 3: return `Double paire : ${nomValeur(premiere, true)} et ${nomValeur(deuxieme, true)}`;
    case 2: return `Paire ${deValeur(premiere)}`;
    default: return `Carte haute : ${nomValeur(premiere, false)}`;
  }
}

/**
 * Calcule et affiche le classement des joueurs encore en jeu.
 */
function afficherGagnant() {
  const zone = document.getElementById("resultat-poker");
  const enJeu = main.joueurs
    .map((cartes, i) => ({ nom: nomAffiche(noms[i], i), cartes }))
    .filter(joueur => joueur.cartes.every(Boolean));

  if (main.tableau.some(carte => !carte)) {
    zone.innerHTML = `<div class="alert alert-warning">Choisis les 5 cartes du tableau.</div>`;
    return;
  }
  if (enJeu.length === 0) {
    zone.innerHTML = `<div class="alert alert-warning">Choisis les 2 cartes d'au moins un joueur.</div>`;
    return;
  }

  const classement = enJeu
    .map(joueur => ({ ...joueur, main: meilleureMain([...joueur.cartes, ...main.tableau]) }))
    .sort((a, b) => comparerMains(b.main, a.main));
  const gagnants = classement.filter(joueur => comparerMains(joueur.main, classement[0].main) === 0);
  const titre = gagnants.length > 1
    ? `🤝 Égalité : ${gagnants.map(g => echapper(g.nom)).join(", ")} se partagent le pot`
    : `🏆 ${echapper(gagnants[0].nom)} gagne !`;

  const lignes = classement.map(joueur => {
    const gagne = gagnants.includes(joueur);
    return `
      <li class="card mb-2 ${gagne ? "border-success" : ""}">
        <div class="card-body py-2">
          <div class="d-flex justify-content-between">
            <strong>${gagne ? "🏆 " : ""}${echapper(joueur.nom)}</strong>
            <span class="small ${gagne ? "text-success" : "text-secondary"}">${decrireMain(joueur.main)}</span>
          </div>
          <div class="main-cartes mt-1">${joueur.main.cartes.map(htmlCarte).join("")}</div>
        </div>
      </li>`;
  }).join("");

  zone.innerHTML = `
    <div class="alert alert-success fs-5 text-center">${titre}</div>
    <ol class="list-unstyled mb-0">${lignes}</ol>`;
  zone.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.getElementById("trouver-gagnant").addEventListener("click", afficherGagnant);
document.getElementById("nouvelle-main").addEventListener("click", () => {
  main = nouvelleMain(noms.length);
  actif = prochainVide(null);
  enregistrer();
  afficher();
});

actif = prochainVide(null);
afficher();
