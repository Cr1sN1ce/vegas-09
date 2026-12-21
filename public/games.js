const names = {
  index: "Lobby",
  dice: "Royal Dice",
  blackjack: "Blackjack",
  roulette: "Roulette",
};
const games = Object.keys(names).slice(1);
const pockets = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
  16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];
const colors = ["Green", "Red", "Black"];
const color = (n) => colors[n === 0 ? 0 : pockets.indexOf(n) % 2 ? 1 : 2];
const ranks = "A23456789TJQK";
const money = (n) =>
  (n < 0 ? "−" : "") +
  "$" +
  (Math.abs(n) / 100).toLocaleString("en-US", {
    minimumFractionDigits: n % 100 ? 2 : 0,
  });
function score(hand) {
  let aces = 0,
    total = 0;
  for (const c of hand) {
    if (c % 13 === 0) aces++;
    total += Math.min(10, (c % 13) + 1);
  }
  return total + (aces && total <= 11 ? 10 : 0);
}
function fresh() {
  return {
    balance: 100000,
    high: 100000,
    stats: games.map(() => [0, 0, 0, 0]),
    history: [],
    round: null,
  };
}
function valid(s) {
  const int = Number.isSafeInteger,
    chip = (n) => int(n) && n >= 0;
  if (
    !s ||
    !chip(s.balance) ||
    !chip(s.high) ||
    s.high < s.balance ||
    s.high < 100000 ||
    !Array.isArray(s.stats) ||
    s.stats.length !== 3 ||
    !s.stats.every(
      (a) =>
        Array.isArray(a) &&
        a.length === 4 &&
        a.slice(0, 3).every(chip) &&
        int(a[3]),
    ) ||
    !Array.isArray(s.history) ||
    s.history.length > 20 ||
    !s.history.every(
      (h) =>
        Array.isArray(h) && games.includes(h[0]) && chip(h[1]) && int(h[2]),
    )
  )
    return false;
  const r = s.round;
  if (
    s.balance + (r?.bet ?? 0) !==
    100000 + s.stats.reduce((n, a) => n + a[3], 0)
  )
    return false;
  if (r === null) return true;
  if (!r || !chip(r.bet) || !r.bet) return false;
  if (r.game === "dice")
    return (
      [4, 5, 6, 8, 9, 10].includes(r.point) &&
      [1, 2, 3].includes(r.left) &&
      Array.isArray(r.faces) &&
      r.faces.length === 2 &&
      r.faces.every((n) => int(n) && n >= 1 && n <= 6)
    );
  if (r.game === "roulette")
    return pockets.includes(r.number) && colors.includes(r.pick);
  if (
    r.game !== "blackjack" ||
    ![r.player, r.dealer, r.deck].every(Array.isArray)
  )
    return false;
  const cards = [...r.player, ...r.dealer, ...r.deck];
  return (
    cards.length === 52 &&
    new Set(cards).size === 52 &&
    cards.every((n) => chip(n) && n < 52) &&
    r.player.length >= 2 &&
    r.dealer.length === 2 &&
    score(r.player) < 21 &&
    score(r.dealer) < 21
  );
}
function finish(s, multiple, label) {
  const { game, bet } = s.round,
    net = Math.round(bet * multiple) - bet;
  s.balance += bet + net;
  s.high = Math.max(s.high, s.balance);
  const stats = s.stats[games.indexOf(game)];
  stats[net > 0 ? 0 : net < 0 ? 1 : 2]++;
  stats[3] += net;
  s.history.unshift([game, bet, net]);
  s.history.length = Math.min(20, s.history.length);
  s.round = null;
  return label + " · " + (net > 0 ? "+" : "") + money(net);
}
function roll(s, faces = [randomDie(), randomDie()]) {
  const r = s.round,
    total = faces[0] + faces[1];
  r.faces = faces;
  if (!r.point) {
    if ([7, 11].includes(total)) return finish(s, 2, "Natural");
    if ([2, 3, 12].includes(total)) return finish(s, 0, "Loss");
    r.point = total;
    r.left = 3;
  } else {
    if (total === r.point) return finish(s, 4, "Point matched");
    if (total === 7) return finish(s, 0, "Seven out");
    if (!--r.left) return finish(s, 1, "Refund");
  }
  return "Point " + r.point + " · " + r.left + " rolls left";
}
function blackjack(s, action) {
  const r = s.round;
  if (action === "Deal") {
    r.deck = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [r.deck[i], r.deck[j]] = [r.deck[j], r.deck[i]];
    }
    r.player = [r.deck.pop(), r.deck.pop()];
    r.dealer = [r.deck.pop(), r.deck.pop()];
    const p = score(r.player) === 21,
      d = score(r.dealer) === 21;
    if (p || d)
      return finish(
        s,
        p && d ? 1 : p ? 2.5 : 0,
        p && d ? "Push" : p ? "Blackjack" : "Dealer blackjack",
      );
    return "Your turn";
  }
  if (action === "Double Down") {
    s.balance -= r.bet;
    r.bet *= 2;
  }
  if (action !== "Stand") r.player.push(r.deck.pop());
  const p = score(r.player);
  if (p > 21) return finish(s, 0, "Bust");
  if (action === "Hit" && p < 21) return "Your turn";
  while (score(r.dealer) < 17) r.dealer.push(r.deck.pop());
  const d = score(r.dealer);
  return d === p
    ? finish(s, 1, "Push")
    : d > 21 || p > d
      ? finish(s, 2, d > 21 ? "Dealer bust" : "You win")
      : finish(s, 0, "Dealer wins");
}
function settleSpin(s) {
  const { number, pick } = s.round,
    c = color(number);
  return finish(s, c === pick ? (number ? 2 : 36) : 0, number + " " + c);
}
