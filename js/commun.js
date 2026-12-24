/**
 * Lit une valeur enregistrée dans le navigateur.
 * @param {string} cle clé de stockage
 * @param {*} defaut valeur renvoyée si rien n'est enregistré
 * @returns {*} la valeur enregistrée ou la valeur par défaut
 */
function charger(cle, defaut) {
  try {
    const valeur = localStorage.getItem(cle);
    return valeur === null ? defaut : JSON.parse(valeur);
  } catch {
    return defaut;
  }
}

/**
 * Enregistre une valeur dans le navigateur.
 * @param {string} cle clé de stockage
 * @param {*} valeur valeur à enregistrer
 */
function sauvegarder(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    console.warn("Sauvegarde impossible dans ce navigateur.");
  }
}

/**
 * Renvoie le nom à afficher pour un joueur, ou un nom par défaut s'il est vide.
 * @param {string} nom nom saisi
 * @param {number} index position du joueur
 * @returns {string} nom à afficher
 */
function nomAffiche(nom, index) {
  return nom.trim() || `Joueur ${index + 1}`;
}

/**
 * Protège un texte avant de l'insérer dans du HTML.
 * @param {string} texte texte à protéger
 * @returns {string} texte sans balises interprétables
 */
function echapper(texte) {
  const div = document.createElement("div");
  div.textContent = texte;
  return div.innerHTML;
}

/**
 * Additionne les valeurs d'un tableau.
 * @param {number[]} valeurs nombres à additionner
 * @returns {number} somme des valeurs
 */
function somme(valeurs) {
  return valeurs.reduce((total, valeur) => total + valeur, 0);
}

/**
 * Lit la valeur d'un champ numérique, 0 s'il est vide.
 * @param {string} id identifiant du champ
 * @returns {number} valeur saisie
 */
function lireNombre(id) {
  return Number(document.getElementById(id).value) || 0;
}

/**
 * Crée un champ numérique avec son libellé.
 * @param {string} id identifiant du champ
 * @param {string} libelle texte affiché au-dessus du champ
 * @param {number} max valeur maximale
 * @param {string} classes classes de la colonne Bootstrap
 * @returns {HTMLDivElement} bloc contenant le libellé et le champ
 */
function creerChampNombre(id, libelle, max, classes) {
  const bloc = document.createElement("div");
  bloc.className = classes;

  const label = document.createElement("label");
  label.htmlFor = id;
  label.className = "form-label small mb-1 text-truncate d-block";
  label.textContent = libelle;

  const champ = document.createElement("input");
  champ.type = "number";
  champ.id = id;
  champ.className = "form-control";
  champ.min = 0;
  champ.max = max;
  champ.inputMode = "numeric";
  champ.placeholder = "0";

  bloc.append(label, champ);
  return bloc;
}

/**
 * Ajoute à un champ un bouton qui le remplit avec les points restants.
 * @param {HTMLDivElement} bloc bloc créé par creerChampNombre
 * @param {number} total total de points à répartir
 * @param {string[]} idsAutres identifiants des autres champs déjà remplis
 */
function ajouterBoutonReste(bloc, total, idsAutres) {
  const champ = bloc.querySelector("input");
  const groupe = document.createElement("div");
  groupe.className = "input-group";

  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "btn btn-outline-info";
  bouton.textContent = "Reste";
  bouton.addEventListener("click", () => {
    champ.value = Math.max(total - somme(idsAutres.map(lireNombre)), 0);
    champ.dispatchEvent(new Event("input", { bubbles: true }));
  });

  champ.replaceWith(groupe);
  groupe.append(champ, bouton);
}

/**
 * Affiche la liste modifiable des joueurs et enregistre chaque changement.
 * @param {HTMLElement} conteneur élément qui reçoit la liste
 * @param {string[]} noms noms des joueurs, modifiés sur place
 * @param {string} cle clé de stockage des noms
 * @param {number} min nombre minimum de joueurs
 * @param {number} max nombre maximum de joueurs
 * @param {function(number): string} libelle texte d'aide du champ de chaque joueur
 */
function afficherEditeurJoueurs(conteneur, noms, cle, min, max, libelle) {
  conteneur.innerHTML = "";

  noms.forEach((nom, index) => {
    const ligne = document.createElement("div");
    ligne.className = "input-group mb-2";

    const champ = document.createElement("input");
    champ.type = "text";
    champ.className = "form-control";
    champ.placeholder = libelle(index);
    champ.value = nom;
    champ.maxLength = 15;
    champ.addEventListener("input", () => {
      noms[index] = champ.value;
      sauvegarder(cle, noms);
    });
    ligne.append(champ);

    if (min !== max) {
      const retirer = document.createElement("button");
      retirer.type = "button";
      retirer.className = "btn btn-outline-danger";
      retirer.textContent = "✕";
      retirer.disabled = noms.length <= min;
      retirer.setAttribute("aria-label", `Retirer ${libelle(index)}`);
      retirer.addEventListener("click", () => {
        noms.splice(index, 1);
        sauvegarder(cle, noms);
        afficherEditeurJoueurs(conteneur, noms, cle, min, max, libelle);
      });
      ligne.append(retirer);
    }

    conteneur.append(ligne);
  });

  if (min !== max) {
    const ajouter = document.createElement("button");
    ajouter.type = "button";
    ajouter.className = "btn btn-outline-light w-100";
    ajouter.textContent = "+ Ajouter un joueur";
    ajouter.disabled = noms.length >= max;
    ajouter.addEventListener("click", () => {
      noms.push("");
      sauvegarder(cle, noms);
      afficherEditeurJoueurs(conteneur, noms, cle, min, max, libelle);
      conteneur.querySelectorAll("input")[noms.length - 1].focus();
    });
    conteneur.append(ajouter);
  }
}

/**
 * Calcule le total de chaque joueur.
 * @param {number} nbJoueurs nombre de joueurs
 * @param {number[][]} scores scores de chaque manche
 * @returns {number[]} total de chaque joueur
 */
function calculerTotaux(nbJoueurs, scores) {
  const totaux = new Array(nbJoueurs).fill(0);
  scores.forEach(manche => manche.forEach((points, i) => {
    totaux[i] += points;
  }));
  return totaux;
}

/**
 * Renvoie les noms des joueurs en tête.
 * @param {string[]} noms noms des joueurs
 * @param {number[][]} scores scores de chaque manche
 * @param {boolean} plusPetitGagne vrai si le score le plus bas gagne
 * @returns {string[]} noms des joueurs en tête
 */
function nomsEnTete(noms, scores, plusPetitGagne) {
  const totaux = calculerTotaux(noms.length, scores);
  const meilleur = plusPetitGagne ? Math.min(...totaux) : Math.max(...totaux);
  return noms.filter((_, i) => totaux[i] === meilleur);
}

/**
 * Affiche le tableau des scores et met en valeur le ou les joueurs en tête.
 * @param {HTMLTableElement} tableau tableau à remplir
 * @param {string[]} noms noms des joueurs
 * @param {number[][]} scores scores de chaque manche
 * @param {boolean} plusPetitGagne vrai si le score le plus bas gagne
 */
function afficherTableauScores(tableau, noms, scores, plusPetitGagne) {
  const totaux = calculerTotaux(noms.length, scores);
  const enTete = nomsEnTete(noms, scores, plusPetitGagne);

  const entete = noms.map(nom => `<th scope="col">${echapper(nom)}</th>`).join("");
  const lignes = scores.map((manche, i) =>
    `<tr><th scope="row">${i + 1}</th>${manche.map(points => `<td>${points}</td>`).join("")}</tr>`
  ).join("");
  const ligneTotaux = totaux.map((total, i) => {
    const classe = scores.length > 0 && enTete.includes(noms[i]) ? "table-success" : "";
    return `<td class="fw-bold ${classe}">${total}</td>`;
  }).join("");

  tableau.innerHTML = `
    <thead><tr><th scope="col">#</th>${entete}</tr></thead>
    <tbody>${lignes}</tbody>
    <tfoot><tr><th scope="row">Total</th>${ligneTotaux}</tr></tfoot>`;
}

/**
 * Construit le message de fin de partie.
 * @param {string[]} gagnants noms des joueurs en tête
 * @returns {string} message à afficher
 */
function messageVictoire(gagnants) {
  return gagnants.length > 1
    ? `🤝 Égalité entre ${gagnants.join(", ")} !`
    : `🏆 ${gagnants[0]} gagne la partie !`;
}

/**
 * Met en place une page de jeu : choix des joueurs, saisie des manches et sauvegarde.
 * @param {object} jeu description du jeu
 * @param {string} jeu.cle préfixe des clés de stockage
 * @param {number} jeu.min nombre minimum de joueurs
 * @param {number} jeu.max nombre maximum de joueurs
 * @param {boolean} jeu.plusPetitGagne vrai si le score le plus bas gagne
 * @param {function(number): string} jeu.libelle texte d'aide du champ de chaque joueur
 * @param {function(string[]): object} jeu.creerPartie crée une partie ({ noms, scores, ... }) à partir des noms des joueurs
 * @param {function(object): string} jeu.titre titre de la manche en cours
 * @param {function(object): boolean} jeu.estTerminee indique si la partie est finie
 * @param {function(object, HTMLElement): void} jeu.afficherChamps affiche les champs de saisie d'une manche
 * @param {function(object): (number[]|string|null)} jeu.lireManche renvoie les scores de la manche, un message d'erreur,
 * ou null si la saisie passe à une étape suivante de la même manche
 * @param {function(object): string} [jeu.messageFin] message de fin de partie, à la place du message de victoire par défaut
 */
function demarrerPageJeu(jeu) {
  const cleJoueurs = `${jeu.cle}-joueurs`;
  const clePartie = `${jeu.cle}-partie`;
  const element = id => document.getElementById(id);

  let joueurs = charger(cleJoueurs, null);
  if (!Array.isArray(joueurs) || joueurs.length < jeu.min || joueurs.length > jeu.max) {
    joueurs = new Array(jeu.min).fill("");
  }
  let partie = charger(clePartie, null);

  function afficher() {
    element("configuration").classList.toggle("d-none", partie !== null);
    element("partie").classList.toggle("d-none", partie === null);
    if (partie === null) {
      afficherEditeurJoueurs(element("liste-joueurs"), joueurs, cleJoueurs, jeu.min, jeu.max, jeu.libelle);
    } else {
      afficherPartie();
    }
  }

  function afficherPartie() {
    const terminee = jeu.estTerminee(partie);
    element("titre-manche").textContent = terminee ? "Partie terminée" : jeu.titre(partie);
    afficherTableauScores(element("tableau-scores"), partie.noms, partie.scores, jeu.plusPetitGagne);
    element("formulaire-manche").classList.toggle("d-none", terminee);
    element("resultat").classList.toggle("d-none", !terminee);
    const messageFin = jeu.messageFin
      ? jeu.messageFin(partie)
      : messageVictoire(nomsEnTete(partie.noms, partie.scores, jeu.plusPetitGagne));
    element("resultat").textContent = terminee ? messageFin : "";
    element("erreur-manche").textContent = "";
    element("annuler").disabled = partie.scores.length === 0;
    if (!terminee) {
      jeu.afficherChamps(partie, element("champs-manche"));
    }
  }

  element("commencer").addEventListener("click", () => {
    partie = jeu.creerPartie(joueurs.map(nomAffiche));
    sauvegarder(clePartie, partie);
    afficher();
  });

  element("formulaire-manche").addEventListener("submit", evenement => {
    evenement.preventDefault();
    const resultat = jeu.lireManche(partie);
    if (typeof resultat === "string") {
      element("erreur-manche").textContent = resultat;
      return;
    }
    if (resultat === null) {
      sauvegarder(clePartie, partie);
      afficherPartie();
      return;
    }
    partie.scores.push(resultat);
    sauvegarder(clePartie, partie);
    afficherPartie();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  element("annuler").addEventListener("click", () => {
    if (confirm("Supprimer la dernière manche ?")) {
      partie.scores.pop();
      sauvegarder(clePartie, partie);
      afficherPartie();
    }
  });

  element("nouvelle-partie").addEventListener("click", () => {
    if (confirm("Abandonner la partie en cours ? Les noms des joueurs sont gardés.")) {
      partie = null;
      sauvegarder(clePartie, null);
      afficher();
    }
  });

  afficher();
}
