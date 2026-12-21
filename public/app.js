const $ = (q) => document.querySelector(q),
  page = document.body.dataset.page;
const key = "vegas09.v1",
  reduced = matchMedia("(prefers-reduced-motion: reduce)");
let state,
  raw,
  busy = false,
  last = null,
  message = "",
  delay = 0;
const link = (g) => g + ".html";
document.title = names[page] + " | Vegas '09";
$("header").innerHTML =
  `<a class="logo" href="index.html">Vegas ’09</a><nav>${Object.keys(names)
    .map(
      (g) =>
        `<a href="${link(g)}" ${g === page ? 'aria-current="page"' : ""}>${names[g]}</a>`,
    )
    .join(
      "",
    )}</nav><div class="bank">Chips <strong></strong> <button id="reset">Reset</button></div>`;
function load() {
  try {
    raw = localStorage.getItem(key);
    state = raw === null ? fresh() : JSON.parse(raw);
    if (!valid(state)) throw Error();
  } catch {
    state = null;
    $("main").textContent =
      "Saved balance unavailable. Enable local storage or reset to start again.";
  }
}
function save(next) {
  if (!valid(next)) throw Error();
  const data = JSON.stringify(next);
  localStorage.setItem(key, data);
  raw = data;
  state = next;
}
async function commit(change, reset = false) {
  try {
    await navigator.locks.request(key, () => {
      if (localStorage.getItem(key) !== raw) {
        location.reload();
        return;
      }
      const next = reset ? fresh() : structuredClone(state);
      change(next);
      save(next);
      render();
    });
  } catch {
    busy = true;
    $("main").textContent =
      "Could not save. Use HTTPS or localhost with local storage enabled, then reload.";
  }
}
$("#reset").onclick = () => {
  if (confirm("Reset to $1,000 and clear all rounds, statistics and history?"))
    commit((s) => {
      if ($("#bet")) $("#bet").value = 25;
      last = null;
      message = "";
      busy = false;
      clearTimeout(delay);
    }, true);
};
addEventListener("storage", (e) => {
  if (e.key === key || !e.key) location.reload();
});
addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
function dice(faces) {
  const stage = document.createElement("div");
  stage.className = "dice-stage";
  faces.forEach((n) => {
    const die = document.createElement("div");
    die.className = "die";
    die.innerHTML = '<div class="die-face"></div>';
    renderDie(die.firstChild, n);
    stage.append(die);
  });
  return stage.outerHTML;
}
function card(n) {
  if (n == null)
    return '<span class="card back" aria-label="Hidden card"></span>';
  const suit = "♠♥♣♦"[Math.floor(n / 13)],
    rank = ranks[n % 13].replace("T", "10");
  const count = (n % 13) + 1;
  const layouts = [
    [],
    [4],
    [1, 7],
    [1, 4, 7],
    [0, 2, 6, 8],
    [0, 2, 4, 6, 8],
    [0, 2, 3, 5, 6, 8],
    [0, 2, 3, 5, 6, 8, 10],
    [0, 2, 3, 5, 6, 8, 10, 11],
    [0, 2, 6, 8, 12, 13, 14, 15, 4],
    [0, 2, 6, 8, 12, 13, 14, 15, 16, 17],
  ];
  const art =
    count > 10
      ? "<em>" + rank + suit + "</em>"
      : layouts[count]
          .map((k) => {
            const [x, y] =
              k < 9
                ? [(k % 3) * 34 + 16, Math.floor(k / 3) * 40 + 10]
                : [
                    [50, 50],
                    [50, 30],
                    [50, 70],
                    [16, 37],
                    [84, 37],
                    [16, 63],
                    [84, 63],
                    [50, 23],
                    [50, 77],
                  ][k - 9];
            return (
              '<i style="left:' +
              x +
              "%;top:" +
              y +
              "%;rotate:" +
              (y > 50 ? 180 : 0) +
              'deg">' +
              suit +
              "</i>"
            );
          })
          .join("");
  return `<span aria-label="${rank}${suit}" class="card ${"♥♦".includes(suit) ? "red" : ""}"><b>${rank}<br>${suit}</b><span aria-hidden="true" class="marks count${count}">${art}</span><b>${rank}<br>${suit}</b></span>`;
}
function wheel(number = 0) {
  const step = 360 / 37;
  const sectors = pockets.map(
    (n, i) =>
      ({ Red: "#b02525", Black: "#171310", Green: "#08734b" })[color(n)] +
      " " +
      i * step +
      "deg " +
      (i + 1) * step +
      "deg",
  );
  return `<div class="wheel" aria-hidden="true"><div class="rotor" style="background:conic-gradient(from -${step / 2}deg,${sectors});transform:rotate(${-pockets.indexOf(number) * step}deg)">${pockets.map((n, i) => `<i style="transform:rotate(${i * step}deg)">${n}</i>`).join("")}<div class="hub"><span></span></div></div><div class="ball"></div></div>`;
}
function lobby() {
  const props = [dice([5, 3]), card(9) + card(13), wheel()];
  return `<h1>Casino Lobby</h1><div class="tables">${games.map((g, i) => `<a class="table ${g}" href="${link(g)}"><div class="art" aria-hidden="true">${props[i]}</div><h2>${names[g]}</h2><p>${["Match the point for 4×", "Blackjack pays 3:2", "European single zero"][i]}</p><span class="gold">${state.round?.game === g ? "Resume game" : "Play now"}</span></a>`).join("")}</div>`;
}
function records() {
  const total = state.stats.reduce(
    (a, b) => a.map((n, i) => n + b[i]),
    [0, 0, 0, 0],
  );
  return `<section><h2>Player record</h2><div class="scroll"><table><thead><tr><th>Game<th>Rounds<th>Wins<th>Losses<th>Refunds<th>Net</thead><tbody>${[...state.stats, total].map(([w, l, r, n], i) => `<tr><th>${names[games[i]] || "Total"}<td>${w + l + r}<td>${w}<td>${l}<td>${r}<td>${money(n)}`).join("")}</tbody></table></div><p>Highest balance &nbsp; <strong>${money(state.high)}</strong></p>
 <details><summary>Recent history (${state.history.length})</summary>${state.history.map(([g, b, n]) => `<p>${names[g]} · Bet ${money(b)} · ${n > 0 ? "Win" : n ? "Loss" : "Refund"} ${money(n)}</p>`).join("") || "<p>Play a round to start your record.</p>"}</details></section>`;
}
const rules = {
  dice: "Open with 7 or 11 for 2×. Lose on 2, 3 or 12. Otherwise match your point within three more rolls for 4×. A seven loses. Three misses refund your stake.",
  blackjack:
    "Get closer to 21 than the dealer without going over. Aces count as 1 or 11. Dealer stands on all 17s. Double on your first two cards to take one final card. Wins pay even money, naturals pay 3:2 (rounded to cents), ties refund.",
  roulette:
    "Red and black return 2×. Green (zero) returns 36×. All returns include your bet.",
};
function actions(r) {
  if (page === "blackjack" && r)
    return [
      "Hit",
      "Stand",
      ...(r.player.length === 2 && state.balance >= r.bet
        ? ["Double Down"]
        : []),
    ];
  return [{ dice: "Roll dice", blackjack: "Deal", roulette: "Spin" }[page]];
}
function scene(r) {
  const view = r || last;
  if (page === "dice") {
    const f = view?.faces;
    return dice(f || [5, 3]) + (f ? "Rolled " + (f[0] + f[1]) : "First roll");
  }
  if (page === "roulette") return wheel(r ? 0 : view?.number);
  return ["dealer", "player"]
    .map((who) => {
      const hand = view?.[who] || [],
        hidden = r && who === "dealer";
      return `<div>${who === "dealer" ? "Dealer" : "You"} · ${hand.length ? score(hidden ? hand.slice(0, 1) : hand) : "—"}<div class="hand">${(hidden ? [hand[0], null] : hand.length ? hand : [null, null]).map(card).join("")}</div></div>`;
    })
    .join("");
}
function render() {
  if (!state) return;
  if (state.round?.game === page && page === "roulette") busy = true;
  $("strong").textContent = money(state.balance);
  const r = state.round,
    other = r && r.game !== page;
  const bet = r
    ? r.bet / 100
    : Math.min(Number($("#bet")?.value) || 25, state.balance / 100);
  const pick = r?.pick || $("input:checked")?.value || "Red";
  $("main").innerHTML =
    (page === "index"
      ? lobby()
      : `<h1>${names[page]}</h1>
 <article class="${page}"><div class="felt">${scene(other ? null : r)}</div>
 <aside>${
   other
     ? `<a class="gold" href="${link(r.game)}">Resume ${names[r.game]}</a><p>Finish your open round first.</p>`
     : `
 <label for="bet">Bet amount ($)</label><input id="bet" type="number" min=".01" step=".01" value="${bet}" ${r ? "disabled" : ""}>
 <div class="row">${[4, 2, 1].map((n, i) => `<button data-div="${n}" ${r ? "disabled" : ""}>${["¼", "½", "ALL"][i]}</button>`).join("")}</div>
 ${page === "roulette" ? `<div class="row bets">${colors.map((c) => `<label class="${c}"><input type="radio" name="color" value="${c}" ${pick === c ? "checked" : ""} ${r ? "disabled" : ""}>${c} ${c === "Green" ? "36×" : "2×"}</label>`).join("")}</div>` : ""}
 <p role="status">${message || (r?.point ? "Point " + r.point + " · " + r.left + " rolls left" : r ? "Round in progress" : state.balance ? "Place your bet" : "Reset to play again")}</p>
 <div class="row">${actions(r)
   .map(
     (a) =>
       `<button class="gold" data-action="${a}" ${busy ? "disabled" : ""}>${a}</button>`,
   )
   .join("")}</div>`
 }
 <p>${rules[page]}</p></aside></article>`) + records();
  if (!other && r?.game === "roulette") spin(r);
}
function spin(r) {
  busy = true;
  const duration = reduced.matches ? 0 : 3200;
  const options = {
    duration,
    easing: "cubic-bezier(.15,.65,.22,1)",
    fill: "forwards",
  };
  $(".rotor").animate(
    [
      { transform: "rotate(0deg)" },
      {
        transform:
          "rotate(" + (1440 - (pockets.indexOf(r.number) * 360) / 37) + "deg)",
      },
    ],
    options,
  );
  $(".ball").animate(
    [{ transform: "rotate(0deg)" }, { transform: "rotate(-1800deg)" }],
    options,
  );
  delay = setTimeout(
    () =>
      commit((s) => {
        if (s.round?.game !== "roulette") return;
        last = s.round;
        message = settleSpin(s);
        busy = false;
      }),
    duration,
  );
}
$("main").onclick = async (e) => {
  const { div, action } = e.target.dataset;
  if (busy || (e.detail > 1 && action)) return;
  if (div) {
    $("#bet").value = Math.floor(state.balance / div) / 100;
    return;
  }
  if (!action) return;
  const r = state.round,
    value = $("#bet").value,
    bet = Math.round(Number(value) * 100);
  if (
    !r &&
    (!/^(?:\d+|\d*\.\d{1,2})$/.test(value) || bet < 1 || bet > state.balance)
  ) {
    $("[role=status]").textContent =
      "Enter a valid bet within your balance (minimum $0.01).";
    return;
  }
  if ((r && r.game !== page) || !actions(r).includes(action)) return;
  busy = true;
  const pick = $("input:checked")?.value;
  await commit((s) => {
    if (!s.round) {
      s.balance -= bet;
      s.round = { game: page, bet };
    }
    last = s.round;
    if (page === "roulette") {
      Object.assign(last, { pick, number: Math.floor(Math.random() * 37) });
      message = "Spinning…";
    } else message = page === "dice" ? roll(s) : blackjack(s, action);
  });
  if (page === "roulette" || !$("article")) return;
  const status = $("[role=status]");
  status.textContent = page === "dice" ? "Rolling…" : "Dealing…";
  document
    .querySelectorAll(".die,.hand .card")
    .forEach((el) => el.classList.add("rolling"));
  delay = setTimeout(
    () => {
      busy = false;
      status.textContent = message;
      document
        .querySelectorAll("[data-action]")
        .forEach((b) => (b.disabled = false));
    },
    reduced.matches ? 300 : 670,
  );
};
load();
render();
