const POINTS_MANCHE = 162;
const POINTS_BELOTE = 20;

/**
 * Crée le bouton « Belote-rebelote » d'une équipe. Une seule équipe peut l'avoir.
 * @param {number} index position de l'équipe (0 ou 1)
 * @returns {HTMLDivElement} bloc contenant le bouton
 */
function creerBoutonBelote(index) {
  const bloc = document.createElement("div");
  bloc.className = "mt-2";
  bloc.innerHTML = `
    <input type="checkbox" class="btn-check" id="belote-${index}" autocomplete="off">
    <label class="btn btn-outline-warning btn-sm w-100" for="belote-${index}">Belote-rebelote +${POINTS_BELOTE}</label>`;

  bloc.querySelector("input").addEventListener("change", evenement => {
    if (evenement.target.checked) {
      document.getElementById(`belote-${1 - index}`).checked = false;
    }
  });
  return bloc;
}

demarrerPageJeu({
  cle: "belote",
  min: 4,
  max: 4,
  plusPetitGagne: false,
  libelle: i => `Équipe ${i < 2 ? 1 : 2} · joueur ${(i % 2) + 1}`,

  creerPartie(noms) {
    return {
      noms: [`${noms[0]} & ${noms[1]}`, `${noms[2]} & ${noms[3]}`],
      cible: Number(document.getElementById("score-cible").value),
      scores: []
    };
  },

  titre: partie => `Manche ${partie.scores.length + 1} · objectif ${partie.cible}`,

  estTerminee: partie => Math.max(...calculerTotaux(2, partie.scores)) >= partie.cible,

  afficherChamps(partie, conteneur) {
    conteneur.innerHTML = "";
    partie.noms.forEach((nom, i) => {
      const bloc = creerChampNombre(`points-${i}`, nom, 500, "col-6");
      ajouterBoutonReste(bloc, POINTS_MANCHE, [`points-${1 - i}`]);
      bloc.append(creerBoutonBelote(i));
      conteneur.append(bloc);
    });
  },

  lireManche() {
    const points = [0, 1].map(i => lireNombre(`points-${i}`) + (document.getElementById(`belote-${i}`).checked ? POINTS_BELOTE : 0));
    if (points.some(p => p < 0)) {
      return "Les points ne peuvent pas être négatifs.";
    }
    if (somme(points) === 0) {
      return "Saisis les points de la manche.";
    }
    return points;
  }
});
