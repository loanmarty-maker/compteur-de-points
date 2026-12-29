let ordreArrivee = [];

/**
 * Renvoie le titre d'un joueur selon sa place d'arrivée.
 * @param {number} place place d'arrivée, à partir de 0
 * @param {number} nbJoueurs nombre de joueurs
 * @returns {string} titre du joueur
 */
function titreDeLaPlace(place, nbJoueurs) {
  if (place === 0) return "👑 Président";
  if (place === nbJoueurs - 1) return "💩 Trou du cul";
  if (nbJoueurs >= 4 && place === 1) return "🎩 Vice-président";
  if (nbJoueurs >= 4 && place === nbJoueurs - 2) return "🥉 Vice-trou du cul";
  return "😐 Neutre";
}

/**
 * Affiche les boutons des joueurs et l'ordre d'arrivée déjà saisi.
 * @param {object} partie partie en cours
 * @param {HTMLElement} conteneur élément qui reçoit la saisie
 */
function afficherOrdre(partie, conteneur) {
  const nbJoueurs = partie.noms.length;
  conteneur.innerHTML = `
    <p class="col-12 small text-secondary mb-0">Touche les joueurs dans l'ordre où ils ont fini, du premier au dernier.</p>
    <div class="col-12 d-flex flex-wrap gap-2" id="boutons-joueurs"></div>
    <ol class="col-12 list-group list-group-numbered mt-2" id="ordre-arrivee"></ol>`;

  partie.noms.forEach((nom, i) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "btn btn-outline-light";
    bouton.textContent = nom;
    bouton.disabled = ordreArrivee.includes(i);
    bouton.addEventListener("click", () => {
      ordreArrivee.push(i);
      afficherOrdre(partie, conteneur);
    });
    conteneur.querySelector("#boutons-joueurs").append(bouton);
  });

  ordreArrivee.forEach((joueur, place) => {
    const ligne = document.createElement("li");
    ligne.className = "list-group-item d-flex justify-content-between";
    ligne.innerHTML = `<span>${echapper(partie.noms[joueur])}</span><span class="small text-secondary">${titreDeLaPlace(place, nbJoueurs)} · +${nbJoueurs - 1 - place}</span>`;
    conteneur.querySelector("#ordre-arrivee").append(ligne);
  });

  if (ordreArrivee.length > 0) {
    const recommencer = document.createElement("button");
    recommencer.type = "button";
    recommencer.className = "btn btn-link btn-sm col-12";
    recommencer.textContent = "Recommencer l'ordre";
    recommencer.addEventListener("click", () => {
      ordreArrivee = [];
      afficherOrdre(partie, conteneur);
    });
    conteneur.append(recommencer);
  }
}

demarrerPageJeu({
  cle: "president",
  min: 3,
  max: 8,
  plusPetitGagne: false,
  libelle: i => `Joueur ${i + 1}`,

  creerPartie(noms) {
    const nbManches = Number(document.getElementById("nb-manches").value);
    return { noms, nbManches: nbManches > 0 ? nbManches : 10, scores: [] };
  },

  titre(partie) {
    const manche = `Manche ${partie.scores.length + 1} / ${partie.nbManches}`;
    const derniere = partie.scores[partie.scores.length - 1];
    if (!derniere) {
      return manche;
    }
    const president = partie.noms[derniere.indexOf(partie.noms.length - 1)];
    return `${manche} · 👑 ${president}`;
  },

  estTerminee: partie => partie.scores.length >= partie.nbManches,

  afficherChamps(partie, conteneur) {
    ordreArrivee = [];
    afficherOrdre(partie, conteneur);
  },

  lireManche(partie) {
    const nbJoueurs = partie.noms.length;
    if (ordreArrivee.length !== nbJoueurs) {
      return "Touche tous les joueurs dans leur ordre d'arrivée.";
    }
    const points = new Array(nbJoueurs).fill(0);
    ordreArrivee.forEach((joueur, place) => {
      points[joueur] = nbJoueurs - 1 - place;
    });
    return points;
  }
});
