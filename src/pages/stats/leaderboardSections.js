// Leaderboards — which boards make up each selectable section on /stats/player and
// /stats/team. A section is one poster: its boards are the columns. `season` and `week` are
// board ids in stats/leaderboards/{season}/season.json and week_{n}.json. A section with no
// boards in the chosen range doesn't show. `pool` reads the week file's "what stood out" boards.

export const PLAYER_SECTIONS = {
  offense: [
    { id: "yards", label: "Passing · Rushing · Receiving", title: "Offensive Leaders", photos: true, season: ["passing_yards", "rushing_yards", "receiving_yards"], week: ["passing_yards", "rushing_yards", "receiving_yards"] },
    { id: "overall", label: "Total · All-Purpose · Receptions", title: "Overall Leaders", season: ["total_offense", "all_purpose", "receptions"], week: ["total_offense", "all_purpose", "receptions"] },
    { id: "scoring", label: "Points · Touchdowns", title: "Scoring Leaders", season: ["points", "touchdowns"], week: ["touchdowns"] },
    // The "what stood out" boards: one magazine-style poster each, top 3.
    { id: "yac", label: "Yards After Catch", title: "Yards After the Catch", season: [], week: ["yards_after_catch"], pool: true, editorial: true },
    { id: "big", label: "20+ Plays", title: "Plays of 20+ Yards", season: [], week: ["big_plays"], pool: true, editorial: true },
    { id: "conversions", label: "3rd & 4th Conversions", title: "3rd & 4th Down Conversions", season: [], week: ["third_fourth_conversions"], pool: true, editorial: true },
    { id: "winchance", label: "Win Chance", title: "Win Chance Added", season: [], week: ["game_changers"], pool: true, editorial: true },
  ],
  defense: [
    { id: "core", label: "Tackles · Sacks · Interceptions", title: "Defensive Leaders", season: ["tackles", "sacks", "interceptions"], week: ["tackles", "sacks", "interceptions"] },
    { id: "disruption", label: "TFL · Pass Breakups", title: "Disruption Leaders", season: ["tackles_for_loss", "pass_breakups"], week: ["tackles_for_loss", "pass_breakups"] },
  ],
};

// The same boards ship in the season file and in every week file.
const both = (ids) => ({ season: ids, week: ids });

export const TEAM_SECTIONS = [
  { id: "offense", label: "Scoring · Yards · Per Play", title: "Team Offense", season: ["points_per_game", "yards_per_game", "yards_per_play"], week: ["points", "yards", "yards_per_play"] },
  { id: "defense", label: "Points · Yards · Per Play Allowed", title: "Team Defense", season: ["points_allowed_per_game", "yards_allowed_per_game", "yards_per_play_allowed"], week: ["points_allowed", "yards_allowed"] },
  { id: "run_pass", label: "Rushing · Passing", title: "Run & Pass Offense", season: ["rush_yards_per_game", "pass_yards_per_game"], week: ["rush_yards", "pass_yards"] },
  { id: "run_pass_d", label: "Rush · Pass Defense", title: "Run & Pass Defense", season: ["rush_yards_allowed_per_game", "pass_yards_allowed_per_game"], week: ["rush_yards_allowed", "pass_yards_allowed"] },
  { id: "third", label: "3rd Down", title: "3rd Down", season: ["third_down_pct", "third_down_pct_allowed"], week: ["third_down_conversion", "third_down_conversion_allowed"] },
  { id: "redzone", label: "Red Zone", title: "Red Zone", season: ["red_zone_score_pct", "red_zone_score_pct_allowed"], week: [] },
  { id: "chances", label: "Scoring Chances", title: "Scoring Chances", season: ["points_per_opportunity", "points_per_opportunity_allowed"], week: [] },
  { id: "epa", label: "EPA", title: "EPA Per Play", season: ["epa_per_play", "epa_per_play_allowed"], week: [] },
  { id: "adj_epa", label: "Adjusted EPA", title: "Adjusted EPA", season: ["adj_epa_per_play", "adj_epa_per_play_allowed"], week: [] },
  { id: "success", label: "Success Rate", title: "Success Rate", season: ["success_rate", "success_rate_allowed"], week: [] },
  { id: "explosive", label: "Explosive Plays", title: "Explosive Plays", season: ["explosive_rate", "explosive_rate_allowed"], week: [] },
  { id: "margins", label: "Turnovers · Penalties", title: "Margins", season: ["turnover_margin_per_game", "penalty_yards_per_game"], week: [] },
  { id: "havoc", label: "Havoc · Sacks", title: "Havoc", season: ["havoc_rate", "sack_rate"], week: [] },
  { id: "protection", label: "Havoc · Sacks Allowed", title: "Protection", ...both(["havoc_rate_allowed", "sack_rate_allowed"]) },
  { id: "td_drives", label: "Touchdown Drives", title: "Touchdown Drives", ...both(["td_rate", "td_rate_allowed"]) },
  { id: "per_drive", label: "Points Per Drive", title: "Points Per Drive", ...both(["points_per_drive", "points_per_drive_allowed"]) },
  { id: "dropback", label: "Yards Per Dropback", title: "Yards Per Dropback", ...both(["yards_per_dropback", "yards_per_dropback_allowed"]) },
  { id: "run_rate", label: "Run Rate", title: "Run Rate", ...both(["run_rate", "run_rate_faced"]) },
  { id: "field_position", label: "Field Position", title: "Starting Field Position", ...both(["average_start", "average_start_allowed"]) },
  { id: "third_distance", label: "3rd Down Distance", title: "3rd Down Distance", ...both(["third_down_distance", "third_down_distance_forced"]) },
  { id: "third_long", label: "3rd & Long", title: "3rd & Long", ...both(["third_long_conversion", "third_long_conversion_allowed"]) },
  { id: "explosive_run", label: "Explosive Runs", title: "Runs of 10+ Yards", ...both(["explosive_rate_rush_10", "explosive_rate_rush_10_allowed"]) },
  { id: "explosive_pass", label: "Explosive Passes", title: "Passes of 20+ Yards", ...both(["explosive_rate_pass_20", "explosive_rate_pass_20_allowed"]) },
  { id: "three_out", label: "3 & Outs", title: "3 & Outs", ...both(["three_and_out_rate", "three_and_outs_forced_rate"]) },
  { id: "negative", label: "Negative Plays", title: "Negative Plays", ...both(["negative_play_rate", "negative_play_rate_forced"]) },
];

// Column headings where the file's label is too long for a poster column.
export const BOARD_LABELS = {
  third_down_pct: "3rd Down Offense",
  third_down_pct_allowed: "3rd Down Defense",
  red_zone_score_pct: "Red Zone Offense",
  red_zone_score_pct_allowed: "Red Zone Defense",
  points_per_opportunity: "Points / Chance",
  points_per_opportunity_allowed: "Points / Chance Allowed",
  adj_epa_per_play: "Adj. EPA / Play",
  adj_epa_per_play_allowed: "Adj. EPA / Play Allowed",
  epa_per_play: "EPA / Play",
  epa_per_play_allowed: "EPA / Play Allowed",
  turnover_margin_per_game: "Turnover Margin / Game",
  penalty_yards_per_game: "Penalty Yards / Game",
  third_down_conversion: "3rd Down Offense",
  third_down_conversion_allowed: "3rd Down Defense",
  havoc_rate_allowed: "Havoc Allowed",
  sack_rate_allowed: "Sack Rate Allowed",
  td_rate: "TD Drive Rate",
  td_rate_allowed: "TD Drives Allowed",
  points_per_drive: "Points / Drive",
  points_per_drive_allowed: "Points / Drive Allowed",
  yards_per_dropback: "Yards / Dropback",
  yards_per_dropback_allowed: "Yards / Dropback Allowed",
  run_rate: "Run Rate",
  run_rate_faced: "Opponent Run Rate",
  average_start: "Avg Drive Start",
  average_start_allowed: "Opponent Drive Start",
  third_down_distance: "Avg 3rd Down Distance",
  third_down_distance_forced: "Opponent 3rd Down Distance",
  third_long_conversion: "3rd & Long Offense",
  third_long_conversion_allowed: "3rd & Long Defense",
  explosive_rate_rush_10: "10+ Yard Run Rate",
  explosive_rate_rush_10_allowed: "10+ Yard Runs Allowed",
  explosive_rate_pass_20: "20+ Yard Pass Rate",
  explosive_rate_pass_20_allowed: "20+ Yard Passes Allowed",
  three_and_out_rate: "3 & Out Rate",
  three_and_outs_forced_rate: "3 & Outs Forced",
  negative_play_rate: "Negative Play Rate",
  negative_play_rate_forced: "Negative Plays Forced",
};

// The team boards carry no unit, so the poster names what each number is.
export const TEAM_UNITS = {
  points_per_game: "PTS/G", points_allowed_per_game: "PTS/G",
  yards_per_game: "YDS/G", yards_allowed_per_game: "YDS/G",
  rush_yards_per_game: "YDS/G", rush_yards_allowed_per_game: "YDS/G",
  pass_yards_per_game: "YDS/G", pass_yards_allowed_per_game: "YDS/G",
  yards_per_play: "YDS/PLAY", yards_per_play_allowed: "YDS/PLAY",
  penalty_yards_per_game: "YDS/G", turnover_margin_per_game: "PER G",
  points_per_opportunity: "PTS", points_per_opportunity_allowed: "PTS",
  points: "PTS", points_allowed: "PTS",
  points_per_drive: "PTS", points_per_drive_allowed: "PTS",
  yards_per_dropback: "YDS", yards_per_dropback_allowed: "YDS",
  third_down_distance: "YDS", third_down_distance_forced: "YDS",
  average_start: "YD LINE", average_start_allowed: "YD LINE",
  yards: "YDS", yards_allowed: "YDS", rush_yards: "YDS", rush_yards_allowed: "YDS", pass_yards: "YDS", pass_yards_allowed: "YDS",
};

// How a team board's value prints; the team boards carry no unit. Everything else: one decimal
// on season boards, as sent on week boards.
const PCT = new Set(["third_down_pct", "third_down_pct_allowed", "red_zone_score_pct", "red_zone_score_pct_allowed", "success_rate", "success_rate_allowed", "explosive_rate", "explosive_rate_allowed", "havoc_rate", "sack_rate",
  "third_down_conversion", "third_down_conversion_allowed", "havoc_rate_allowed", "sack_rate_allowed", "td_rate", "td_rate_allowed", "run_rate", "run_rate_faced",
  "third_long_conversion", "third_long_conversion_allowed", "explosive_rate_rush_10", "explosive_rate_rush_10_allowed", "explosive_rate_pass_20", "explosive_rate_pass_20_allowed",
  "three_and_out_rate", "three_and_outs_forced_rate", "negative_play_rate", "negative_play_rate_forced"]);
const TWO_DP = new Set(["points_per_opportunity", "points_per_opportunity_allowed", "points_per_drive", "points_per_drive_allowed"]);
const SIGNED_3 = new Set(["epa_per_play", "epa_per_play_allowed", "adj_epa_per_play", "adj_epa_per_play_allowed"]);

export const formatTeamValue = (id, v) => {
  if (v == null) return "—";
  if (PCT.has(id)) return `${(v * 100).toFixed(1)}%`;
  if (SIGNED_3.has(id)) return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(3)}`;
  if (id === "turnover_margin_per_game") return `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}`;
  return Number.isInteger(v) ? String(v) : Number(v).toFixed(TWO_DP.has(id) ? 2 : 1);
};
