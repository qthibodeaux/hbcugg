import { useQuery } from "@tanstack/react-query";
import { fetchJson, FE_DOCS_BASE } from "../../../utils/gameCenterPayloads";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Team Stats Benchmark Resolver
//
// Pulls ONLY real published season averages from `93-FE Docs`:
//   - The 18 Avg        -> `shared/league_avg_{season}.json` (already passed in as `leagueAvg`)
//   - Team Season Avg   -> `stats/counting/team_{season}.json` + `stats/team-analytics/advanced_{season}.json` + `stats/counting/penalties_{season}.json`
//   - Opp Allowed Avg   -> opponent's `defense` block in those exact same files
//
// Returns `null` for any metric without an exact published counterpart (never fabricates).
// ─────────────────────────────────────────────────────────────────────────────

const indexByTeam = (doc) => {
  const list = Array.isArray(doc?.teams) ? doc.teams : Object.values(doc?.teams ?? {});
  return Object.fromEntries(list.filter((t) => t?.team_id).map((t) => [t.team_id, t]));
};

export const useSeasonTeamBenchmarks = (season) => {
  const yr = season ?? 2026;
  const { data } = useQuery({
    queryKey: ["gpt-team-benchmarks", yr],
    queryFn: async () => {
      const [counting, advanced, penalties] = await Promise.all([
        fetchJson(`${FE_DOCS_BASE}/stats/counting/team_${yr}.json`).catch(() => null),
        fetchJson(`${FE_DOCS_BASE}/stats/team-analytics/advanced_${yr}.json`).catch(() => null),
        fetchJson(`${FE_DOCS_BASE}/stats/counting/penalties_${yr}.json`).catch(() => null),
      ]);
      return {
        counting: indexByTeam(counting),
        advanced: indexByTeam(advanced),
        penalties: indexByTeam(penalties),
      };
    },
    staleTime: Infinity,
    retry: false,
  });
  return data ?? null;
};

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const perGame = (total, games) => (num(total) != null && num(games) > 0 ? total / games : null);
const ratio = (a, b) => (num(a) != null && num(b) > 0 ? a / b : null);
const laVal = (leagueAvg, key) => num(leagueAvg?.keys?.[key]?.avg);

// Helper to resolve a single team's offensive season avg & opponent's defensive allowed avg.
const resolveTeamSide = (benchKey, teamId, oppId, benchmarks) => {
  const tc = benchmarks?.counting?.[teamId];
  const oc = benchmarks?.counting?.[oppId];
  const ta = benchmarks?.advanced?.[teamId];
  const oa = benchmarks?.advanced?.[oppId];
  const tp = benchmarks?.penalties?.[teamId];

  const tG = tc?.games;
  const oG = oc?.games;
  const taG = ta?.games;
  const oaG = oa?.games;

  switch (benchKey) {
    // ── Total Offense ──
    case "total_yards":
      return { team: num(tc?.offense?.totals?.avg_g), opp: num(oc?.defense?.totals?.avg_g) };
    case "plays_offense":
      return { team: perGame(tc?.offense?.totals?.plays, tG), opp: perGame(oc?.defense?.totals?.plays, oG) };
    case "yards_per_play":
      return { team: num(tc?.offense?.totals?.avg_p), opp: num(oc?.defense?.totals?.avg_p) };
    case "points_per_drive":
      return { team: num(ta?.offense?.points_per_drive), opp: num(oa?.defense?.points_per_drive) };
    case "epa_total":
      return { team: perGame(ta?.offense?.total_epa, taG), opp: perGame(oa?.defense?.total_epa, oaG) };
    case "epa_per_play":
      return { team: num(ta?.offense?.epa_per_play), opp: num(oa?.defense?.epa_per_play) };
    case "success_rate":
      return { team: num(ta?.offense?.success_rate), opp: num(oa?.defense?.success_rate) };
    case "explosive_rate":
      return { team: num(ta?.offense?.explosive_rate), opp: num(oa?.defense?.explosive_rate) };

    // ── Passing ──
    case "pass_yards":
      return { team: num(tc?.offense?.passing?.avg_g), opp: num(oc?.defense?.passing?.avg_g) };
    case "pass_ypa":
      return { team: num(tc?.offense?.passing?.avg_a), opp: num(oc?.defense?.passing?.avg_a) };
    case "pass_tds":
      return { team: perGame(tc?.offense?.passing?.td, tG), opp: perGame(oc?.defense?.passing?.td, oG) };
    case "pass_comp_pct":
      return { team: num(tc?.offense?.passing?.pct), opp: num(oc?.defense?.passing?.pct) };
    case "pass_ypc":
      return {
        team: ratio(tc?.offense?.passing?.yds, tc?.offense?.passing?.cmp),
        opp: ratio(oc?.defense?.passing?.yds, oc?.defense?.passing?.cmp),
      };
    case "ints_thrown":
      return { team: perGame(tc?.offense?.passing?.int, tG), opp: perGame(oc?.defense?.passing?.int, oG) };
    case "sacks_allowed":
      return { team: perGame(tc?.defense?.defense?.sacks, tG), opp: perGame(oc?.offense?.defense?.sacks, oG) };
    case "pass_sr":
      return { team: num(ta?.offense?.success_rate_pass), opp: num(oa?.defense?.success_rate_pass) };
    case "pass_epa":
      return { team: num(ta?.offense?.epa_per_pass), opp: num(oa?.defense?.epa_per_pass) };

    // ── Rushing ──
    case "rush_yards":
      return { team: num(tc?.offense?.rushing?.avg_g), opp: num(oc?.defense?.rushing?.avg_g) };
    case "rush_att":
      return { team: perGame(tc?.offense?.rushing?.att, tG), opp: perGame(oc?.defense?.rushing?.att, oG) };
    case "ypc":
      return { team: num(tc?.offense?.rushing?.avg), opp: num(oc?.defense?.rushing?.avg) };
    case "rush_tds":
      return { team: perGame(tc?.offense?.rushing?.td, tG), opp: perGame(oc?.defense?.rushing?.td, oG) };
    case "rush_sr":
      return { team: num(ta?.offense?.success_rate_rush), opp: num(oa?.defense?.success_rate_rush) };
    case "stuff_rate":
      return { team: num(ta?.offense?.stuff_rate), opp: num(oa?.defense?.stuff_rate) };
    case "line_yards":
      return { team: num(ta?.offense?.line_yards), opp: num(oa?.defense?.line_yards) };
    case "highlight_yards":
      return { team: num(ta?.offense?.highlight_yards), opp: num(oa?.defense?.highlight_yards) };
    case "rush_epa":
      return { team: num(ta?.offense?.epa_per_rush), opp: num(oa?.defense?.epa_per_rush) };

    // ── Conversions & Red Zone ──
    case "third_down":
      return { team: num(tc?.offense?.conversions?.third?.pct), opp: num(oc?.defense?.conversions?.third?.pct) };
    case "fourth_down":
      return { team: num(tc?.offense?.conversions?.fourth?.pct), opp: num(oc?.defense?.conversions?.fourth?.pct) };
    case "rz_td_rate":
      return { team: num(ta?.offense?.red_zone_td_rate), opp: num(oa?.defense?.red_zone_td_rate) };
    case "rz_trips":
      return { team: perGame(tc?.offense?.conversions?.red_zone?.att, tG), opp: perGame(oc?.defense?.conversions?.red_zone?.att, oG) };
    case "rz_ppo":
      return { team: num(ta?.offense?.points_per_opportunity), opp: num(oa?.defense?.points_per_opportunity) };
    case "third_dist":
      return { team: num(ta?.offense?.third_down_distance), opp: num(oa?.defense?.third_down_distance) };

    // ── Drives & Field Position ──
    case "drives":
      return { team: perGame(ta?.offense?.drives, taG), opp: perGame(oa?.defense?.drives, oaG) };
    case "avg_start":
      return { team: num(ta?.offense?.average_start), opp: num(oa?.defense?.average_start) };
    case "top":
      return { team: num(tc?.offense?.misc?.top_avg), opp: num(oc?.defense?.misc?.top_avg) };
    case "punts":
      return { team: perGame(tc?.offense?.kicking?.punting?.no, tG), opp: perGame(oc?.defense?.kicking?.punting?.no, oG) };

    // ── Pressure, Turnovers & Penalties ──
    case "sacks_made":
      return { team: perGame(tc?.offense?.defense?.sacks, tG), opp: perGame(oc?.defense?.defense?.sacks, oG) };
    case "penalties":
      return { team: num(tp?.accepted_per_game) ?? perGame(tc?.offense?.misc?.pen, tG), opp: null };
    case "havoc_forced":
      return { team: num(ta?.defense?.havoc_rate), opp: num(oa?.offense?.havoc_rate) };
    case "pen_drawn":
      return { team: num(tp?.drawn?.accepted_per_game), opp: null };
    case "net_pen_yds":
      return { team: num(tp?.net_yards_per_game), opp: null };

    default:
      return { team: null, opp: null };
  }
};

// Map semantic benchKey -> `shared/league_avg_{season}.json` key ("The 18 Avg").
const LEAGUE_AVG_KEY = {
  total_yards: "team_box.total_yards",
  plays_offense: "team_box.plays_offense",
  yards_per_play: "team_box.yards_per_play",
  points_per_drive: "team_box.points_per_drive",
  epa_total: "advanced_team.epa_total",
  epa_per_play: "advanced_team.epa_per_play",
  success_rate: "advanced_team.success_rate",
  explosive_rate: "advanced_team.explosive_rate_yardage",
  pass_yards: "team_box.pass_yards",
  pass_ypa: "team_box.yards_per_pass_attempt",
  pass_tds: "team_box.pass_touchdowns",
  pass_comp_pct: "team_box.pass_completion_pct",
  pass_ypc: "passing_splits.total.yards_per_completion",
  ints_thrown: "team_box.interceptions_thrown",
  sacks_allowed: "team_box.sacks_allowed",
  sack_yards_allowed: "team_box.sack_yards_allowed",
  pass_sr: "splits.passing.total.success_rate",
  rush_yards: "team_box.rush_yards",
  rush_att: "team_box.rush_attempts",
  ypc: "team_box.yards_per_carry",
  rush_tds: "team_box.rush_touchdowns",
  expl_runs: "rushing_splits.total.explosive_carries",
  rush_sr: "rushing_splits.total.success_rate",
  stuff_rate: "advanced_team.stuff_rate",
  line_yards: "advanced_team.line_yards_per_rush",
  highlight_yards: "advanced_team.highlight_yards_per_rush",
  rush_epa: "rushing_splits.total.epa_per_play",
  third_down: "team_box.third_down_conversion_rate",
  fourth_down: "team_box.fourth_down_go_conversion_rate",
  rz_td_rate: "advanced_team.red_zone_td_rate",
  rz_trips: "advanced_team.red_zone_opportunities",
  rz_ppo: "advanced_team.red_zone_points_per_opportunity",
  third_dist: "team_box.third_down_avg_distance",
  drives: "team_box.drives_offense",
  scoring_drives: "team_box.scoring_drives",
  avg_start: "team_box.avg_start_field_position",
  quality_drive: "advanced_team.quality_drive_rate",
  expl_drives: "team_box.explosive_drives",
  neg_drives: "team_box.negative_drives",
  long_drives: "team_box.long_field_drives",
  turnovers: "team_box.turnovers_committed",
  to_margin: "team_box.turnover_margin",
  sacks_made: "team_box.sacks_made",
  penalties: "penalty_profile.discipline_overview.accepted_count",
  to_forced: "team_box.turnovers_forced",
  sack_yards_made: "team_box.sack_yards_made",
  havoc_forced: "advanced_team.havoc_rate_forced",
  pen_drawn: "penalty_profile.discipline_overview.drawn_count",
  net_pen_yds: "penalty_profile.discipline_overview.net_penalty_yards",
};

export const resolveRowBenchmarks = (benchKey, { awayId, homeId, leagueAvg, benchmarks }) => {
  if (!benchKey) return { league: null, awayTeam: null, homeTeam: null, awayOpp: null, homeOpp: null };
  const league = LEAGUE_AVG_KEY[benchKey] ? laVal(leagueAvg, LEAGUE_AVG_KEY[benchKey]) : null;
  const away = resolveTeamSide(benchKey, awayId, homeId, benchmarks);
  const home = resolveTeamSide(benchKey, homeId, awayId, benchmarks);
  return {
    league,
    awayTeam: away.team,
    homeTeam: home.team,
    awayOpp: away.opp,
    homeOpp: home.opp,
  };
};

// Format benchmark values cleanly to match the row's unit.
export const formatBenchVal = (v, kind = "dec1") => {
  if (typeof v !== "number" || !Number.isFinite(v)) return "—";
  switch (kind) {
    case "int":
      return Math.abs(v) >= 100 ? String(Math.round(v)) : v.toFixed(1);
    case "dec1":
      return v.toFixed(1);
    case "dec2":
      return v.toFixed(2);
    case "signed1":
      return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}`;
    case "signed2":
      return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}`;
    case "pct":
      return `${Math.round(v * 100)}%`;
    case "own":
      return `Own ${Math.round(v)}`;
    case "yds":
      return `${Math.round(v)} yds`;
    case "top": {
      const m = Math.floor(v / 60);
      const s = Math.round(v % 60);
      return `${m}:${String(s).padStart(2, "0")}`;
    }
    default:
      return v.toFixed(1);
  }
};

// Format delta (gameVal - benchVal) + polarity (respecting `lowerIsBetter`).
export const formatDelta = (gameVal, benchVal, kind = "dec1", lowerIsBetter = false) => {
  if (typeof gameVal !== "number" || !Number.isFinite(gameVal) || typeof benchVal !== "number" || !Number.isFinite(benchVal)) {
    return null;
  }
  const diff = gameVal - benchVal;
  const eps = kind === "dec2" || kind === "signed2" ? 0.005 : kind === "pct" ? 0.005 : 0.05;
  const isZero = Math.abs(diff) < eps;
  const sign = isZero ? "" : diff > 0 ? "+" : "−";
  const abs = Math.abs(diff);

  let body;
  switch (kind) {
    case "int":
    case "own":
    case "yds":
      body = abs >= 10 ? String(Math.round(abs)) : abs.toFixed(1);
      break;
    case "dec1":
    case "signed1":
      body = abs.toFixed(1);
      break;
    case "dec2":
    case "signed2":
      body = abs.toFixed(2);
      break;
    case "pct":
      body = `${Math.round(abs * 100)}%`;
      break;
    case "top": {
      const m = Math.floor(abs / 60);
      const s = Math.round(abs % 60);
      body = `${m}:${String(s).padStart(2, "0")}`;
      break;
    }
    default:
      body = abs.toFixed(1);
  }

  const good = !isZero && (lowerIsBetter ? diff < 0 : diff > 0);
  const bad = !isZero && !good;

  return {
    text: `${sign}${body}`,
    color: good ? "var(--gg-pos)" : bad ? "var(--gg-neg)" : "text.muted",
    good,
    bad,
  };
};
