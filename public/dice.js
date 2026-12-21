const dicePatterns = {
  1: [5],

  2: [1, 9],

  3: [1, 5, 9],

  4: [1, 3, 7, 9],

  5: [1, 3, 5, 7, 9],

  6: [1, 3, 4, 6, 7, 9],
};

function renderDie(element, value) {
  element.innerHTML = "";

  dicePatterns[value].forEach((position) => {
    const pip = document.createElement("div");

    pip.className = "pip p" + position;

    element.appendChild(pip);
  });
}

/* =========================================================
       RANDOM DICE
       ========================================================= */

function randomDie() {
  return Math.floor(Math.random() * 6) + 1;
}
