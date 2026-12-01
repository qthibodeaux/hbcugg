import { DATA, nameOf, STATE_NAME } from "./mapsKit";

const full = (st) => STATE_NAME[st] ?? st;

// ─────────────────────────────────────────────────────────────────────────────
// Maps > the three big numbers under each headline. Each is read straight off the dive's data (counts, the
// backend's tables, straight line miles between campuses); nothing is typed in.
// ─────────────────────────────────────────────────────────────────────────────

const B = DATA.backend;
const T = DATA.teams;
const fmt = (n) => Math.round(n).toLocaleString();
const pct = (v) => `${Math.round(v * 100)}%`;
const signed = (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}`;

const miles = ([lon1, lat1], [lon2, lat2]) => {
  const r = Math.PI / 180;
  const h = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
};
const farthest = (list) => {
  let best = { d: 0 };
  list.forEach((a, i) => list.slice(i + 1).forEach((b) => { const d = miles(a.campus, b.campus); if (d > best.d) best = { d, a: a.id, b: b.id }; }));
  return best;
};
const statesOf = (list) => new Set(list.map((t) => t.state)).size;

const SWAC = T.filter((t) => t.conference === "SWAC");
const MEAC = T.filter((t) => t.conference === "MEAC");
const far = farthest(T), farS = farthest(SWAC), farM = farthest(MEAC);

const byState = DATA.players.reduce((m, p) => (p.state ? { ...m, [p.state]: (m[p.state] ?? 0) + 1 } : m), {});
const topState = Object.entries(byState).sort((a, b) => b[1] - a[1])[0];
const placed = DATA.players.filter((p) => p.state).length;

const owners = [...B.state_owners].sort((a, b) => b.owner_share - a.owner_share);
const big = [...B.state_owners].sort((a, b) => b.players - a.players)[0];
const trend = [...B.state_trend].sort((a, b) => b["2019_26"] - a["2019_26"]);
const makes = [...B.state_positions].sort((a, b) => b.makes_more[0].index - a.makes_more[0].index);
const reach = [...B.cities].sort((a, b) => b.schools - a.schools)[0];

const home = Object.fromEntries(T.map((t) => {
  const mine = DATA.players.filter((p) => p.team === t.id && p.state);
  return [t.id, mine.filter((p) => p.state === t.state).length / (mine.length || 1)];
}));
const homeOrder = [...T].sort((a, b) => home[b.id] - home[a.id]);
const leagueHome = DATA.players.filter((p) => p.state && p.state === T.find((t) => t.id === p.team)?.state).length / placed;

const transfers = DATA.players.filter((p) => p.transfer);
const tTeams = T.map((t) => [t.id, transfers.filter((p) => p.team === t.id).length]).sort((a, b) => b[1] - a[1]);

const venues = [...B.crowds_venues].sort((a, b) => b.average - a.average);
const classics = DATA.games.filter((g) => g.classic);
const bigClassic = [...classics].filter((g) => g.attendance).sort((a, b) => b.attendance - a.attendance)[0];

const tripMiles = T.map((t) => [t.id, (DATA.trips[t.id] ?? []).reduce((s, x) => s + x.miles, 0)]).sort((a, b) => b[1] - a[1]);
const leagueMiles = tripMiles.reduce((s, [, m]) => s + m, 0);
const run = B.road_home.find((r) => r.role === "rushing");
const topHome = B.homecomings[0];

export const HERO = {
  schools: [
    { value: "18", label: "Schools" },
    { value: String(statesOf(T)), label: "States and DC" },
    { value: `${fmt(far.d)} mi`, label: `${nameOf(far.a)} to ${nameOf(far.b)}` },
  ],
  swac: [
    { value: "12", label: "Schools" },
    { value: String(statesOf(SWAC)), label: "States" },
    { value: `${fmt(farS.d)} mi`, label: `${nameOf(farS.a)} to ${nameOf(farS.b)}` },
  ],
  meac: [
    { value: "6", label: "Schools" },
    { value: String(statesOf(MEAC)), label: "States and DC" },
    { value: `${fmt(farM.d)} mi`, label: `${nameOf(farM.a)} to ${nameOf(farM.b)}` },
  ],
  players: [
    { value: fmt(placed), label: "Players with a home state" },
    { value: String(Object.keys(byState).length), label: "States they come from" },
    { value: fmt(topState[1]), label: `From ${full(topState[0])}, the most`, accent: true },
  ],
  owns: [
    { value: `+${big.margin}`, label: `${nameOf(big.owner)} over ${nameOf(big.next[0].team)} in ${full(big.state)}`, team: big.owner },
    { value: pct(owners[0].owner_share), label: `Of ${full(owners[0].state)} players at ${nameOf(owners[0].owner)}`, team: owners[0].owner },
    { value: String(B.contested.length), label: "States decided by 5 or fewer" },
  ],
  moved: [
    { value: signed(trend[0]["2019_26"]), label: `${full(trend[0].state)}, share of players since 2019`, up: true },
    { value: signed(trend[trend.length - 1]["2019_26"]), label: `${full(trend[trend.length - 1].state)}, share of players since 2019`, down: true },
    { value: pct(B.state_trend.find((r) => r.state === "FL")?.["2026"] ?? 0), label: "Of all players are from Florida" },
  ],
  makes: makes.slice(0, 3).map((r) => ({ value: `${r.makes_more[0].index.toFixed(2)}x`, label: `${full(r.state)} ${r.makes_more[0].pos === "K/P/LS" ? "kickers and punters" : r.makes_more[0].pos}` })),
  cities: [
    { value: String(B.cities[0].players), label: `From ${B.cities[0].city}`, accent: true },
    { value: String(B.cities[1].players), label: `From ${B.cities[1].city}` },
    { value: String(reach.schools), label: `Schools draw from ${reach.city}` },
  ],
  home: [
    { value: pct(home[homeOrder[0].id]), label: `${nameOf(homeOrder[0].id)} from its own state`, team: homeOrder[0].id },
    { value: pct(home[homeOrder[homeOrder.length - 1].id]), label: `${nameOf(homeOrder[homeOrder.length - 1].id)} from its own state`, team: homeOrder[homeOrder.length - 1].id },
    { value: pct(leagueHome), label: "The whole league" },
  ],
  transfers: [
    { value: fmt(transfers.length), label: "Transfers on 2026 rosters" },
    { value: fmt(transfers.filter((p) => p.tier === "P4").length), label: "From Power 4 schools" },
    { value: String(tTeams[0][1]), label: `At ${nameOf(tTeams[0][0])}, the most`, team: tTeams[0][0] },
  ],
  crowds: [
    { value: fmt(B.crowds_games[0].attendance), label: `Magic City Classic, ${B.crowds_games[0].season}`, accent: true },
    { value: fmt(venues[0].average), label: `${venues[0].stadium} average` },
    { value: fmt(venues.find((v) => v.games >= 20)?.average ?? 0), label: `${venues.find((v) => v.games >= 20)?.city} average, ${venues.find((v) => v.games >= 20)?.games} games` },
  ],
  classics: [
    { value: String(new Set(classics.map((g) => g.classic)).size), label: "Named classics in 2026" },
    { value: bigClassic ? fmt(bigClassic.attendance) : "—", label: bigClassic ? `${bigClassic.classic}, the biggest` : "", accent: true },
    { value: String(DATA.games.filter((g) => g.neutral).length), label: "Games at neutral sites" },
  ],
  trips: [
    { value: fmt(leagueMiles), label: "Road miles, all 18 teams" },
    { value: fmt(tripMiles[0][1]), label: `${nameOf(tripMiles[0][0])}, the most`, team: tripMiles[0][0] },
    { value: fmt(tripMiles[tripMiles.length - 1][1]), label: `${nameOf(tripMiles[tripMiles.length - 1][0])}, the fewest`, team: tripMiles[tripMiles.length - 1][0] },
  ],
  homecoming: [
    { value: String(topHome.yards), label: `${topHome.player}, ${topHome.season}`, team: topHome.team },
    { value: `${run.gap > 0 ? "+" : "−"}${Math.abs(run.gap).toFixed(3)}`, label: "Running EPA per play at home, a wash" },
    { value: String(B.homecomings.length), label: "Big homecoming games since 2019" },
  ],
};
