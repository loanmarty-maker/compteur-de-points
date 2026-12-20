const CARTES_CROUPIER = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "A"];

const MAINS_DURES = [
  ["8 ou -", "T T T T T T T T T T"],
  ["9", "T D D D D T T T T T"],
  ["10", "D D D D D D D D T T"],
  ["11", "D D D D D D D D D T"],
  ["12", "T T R R R T T T T T"],
  ["13", "R R R R R T T T T T"],
  ["14", "R R R R R T T T T T"],
  ["15", "R R R R R T T T T T"],
  ["16", "R R R R R T T T T T"],
  ["17 ou +", "R R R R R R R R R R"]
];

const MAINS_SOUPLES = [
  ["A,2", "T T T D D T T T T T"],
  ["A,3", "T T T D D T T T T T"],
  ["A,4", "T T D D D T T T T T"],
  ["A,5", "T T D D D T T T T T"],
  ["A,6", "T D D D D T T T T T"],
  ["A,7", "R Dr Dr Dr Dr R R T T T"],
  ["A,8", "R R R R R R R R R R"],
  ["A,9", "R R R R R R R R R R"]
];

const PAIRES = [
  ["A,A", "S S S S S S S S S S"],
  ["10,10", "R R R R R R R R R R"],
  ["9,9", "S S S S S R S S R R"],
  ["8,8", "S S S S S S S S S S"],
  ["7,7", "S S S S S S T T T T"],
  ["6,6", "S S S S S T T T T T"],
  ["5,5", "D D D D D D D D T T"],
  ["4,4", "T T T S S T T T T T"],
  ["3,3", "S S S S S S T T T T"],
  ["2,2", "S S S S S S T T T T"]
];

/**
 * Remplit un tableau de stratégie à partir de ses lignes.
 * @param {string} id identifiant du tableau
 * @param {string[][]} lignes main du joueur, puis les actions séparées par des espaces
 */
function afficherTableau(id, lignes) {
  const entete = CARTES_CROUPIER.map(carte => `<th scope="col">${carte}</th>`).join("");
  const corps = lignes.map(([main, actions]) => {
    const cases = actions.split(" ").map(action => `<td class="case-bj action-${action}">${action}</td>`).join("");
    return `<tr><th scope="row">${main}</th>${cases}</tr>`;
  }).join("");

  document.getElementById(id).innerHTML = `
    <thead><tr><th scope="col">Main</th>${entete}</tr></thead>
    <tbody>${corps}</tbody>`;
}

afficherTableau("tableau-dur", MAINS_DURES);
afficherTableau("tableau-souple", MAINS_SOUPLES);
afficherTableau("tableau-paires", PAIRES);
