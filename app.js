// ===== INSTELLINGEN =====
const FIREBASE_CONFIG = { databaseURL: "https://kerststage-familiespel-2026-default-rtdb.europe-west1.firebasedatabase.app" }; // plak hier je Firebase-config (zie README.md). null = demo-modus (enkel deze browser)
const PIN = "1234";           // pincode voor begeleiders
const TEAMS = "ABCDEFGHIJ".split("").map(l => "Team " + l);   // standaardnamen
const teamName = (state, t) => (state["name_" + t] || "").trim() || TEAMS[t];   // naam ingegeven via teams.html
const RANK_STEP = 5;          // tijdspelen: per rang 5 punten extra (traagste = 0)

// type: count = aantal binnen 5' (optellen) | dist = afstand (optellen) | time = tijd (rangschikking)
const GAMES = [
  ["Geblinddoekt fles in roos", "count"], ["Bekertoren maken", "count"], ["Dodgeball", "count"],
  ["Cup a cup", "count"], ["Verste fles", "dist"], ["Menselijke slinger", "time"],
  ["Ballon naar overkant", "time"], ["Eiland hopping", "time"], ["Bottleflip", "count"], ["Handbal slinger", "count"],
];

// ===== OPSLAG (Firebase of demo) =====
const Store = (() => {
  let state = {}, cbs = [];
  const emit = () => cbs.forEach(f => f(state));
  if (FIREBASE_CONFIG) {
    firebase.initializeApp(FIREBASE_CONFIG);
    const ref = firebase.database().ref("scores");
    ref.on("value", s => { state = s.val() || {}; emit(); });
    return { on: f => cbs.push(f), set: (k, v) => v === null || v === "" ? ref.child(k).remove() : ref.child(k).set(v), live: true };
  }
  const load = () => { state = JSON.parse(localStorage.getItem("scores") || "{}"); emit(); };
  window.addEventListener("storage", load);
  return {
    on: f => { cbs.push(f); load(); },
    set: (k, v) => { if (v === null || v === "") delete state[k]; else state[k] = v; localStorage.setItem("scores", JSON.stringify(state)); emit(); },
    live: false,
  };
})();

// ===== BEREKENING =====
// Geeft per team de punten voor spel g.
function gamePoints(state, g) {
  const type = GAMES[g][1];
  if (type !== "time") return TEAMS.map((_, t) => Number(state[`g${g}_${t}`]) || 0);
  const res = new Array(TEAMS.length).fill(0);
  // enkel teams met een ingegeven tijd; traagste = 0, elke rang +5 (gelijke tijd = gelijke rang)
  const rows = TEAMS.map((_, t) => ({ t, v: parseFloat(state[`g${g}_${t}`]) })).filter(r => !isNaN(r.v));
  rows.sort((a, b) => b.v - a.v);
  rows.forEach((r, i) => {
    let pos = i;
    while (pos > 0 && rows[pos - 1].v === r.v) pos--;
    res[r.t] = pos * RANK_STEP;
  });
  return res;
}
function totals(state) {
  const sum = TEAMS.map(() => 0), tim = TEAMS.map(() => 0);
  GAMES.forEach((g, i) => gamePoints(state, i).forEach((p, t) => (g[1] === "time" ? tim : sum)[t] += p));
  return TEAMS.map((n, t) => ({ name: teamName(state, t), sum: sum[t], tim: tim[t], total: sum[t] + tim[t] })).sort((a, b) => b.total - a.total);
}
function boardHTML(state) {
  const rows = totals(state);
  return `<table class="board"><tr><th>#</th><th>Team</th><th>Aantal &amp; afstand</th><th>Tijdspelen</th><th>Totaal</th></tr>` +
    rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r.name.replace(/</g, "&lt;")}</td><td>${r.sum}</td><td>${r.tim}</td><td><b>${r.total}</b></td></tr>`).join("") + `</table>`;
}
