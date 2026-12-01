// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > the sections of a game on the stage, and reading a request for one.
//
//   summary    the launcher: a few compact tiles, each a way into a section
//   scoring    the scoring plays, as a table
//   team       Team Stats: the Offensive Breakdown slide
//   advanced   Advanced Stats: win probability, EPA and the efficiency metrics
//   drives     both teams' drive charts
//   away | home  a team's boxscore slide (players)
//
// `readGameSection(text, header)` is pure and string only: it returns the section a request names, or null.
// A team named beside "players" or "boxscore" picks that team; otherwise the away team.
// ─────────────────────────────────────────────────────────────────────────────

export const GAME_SECTIONS = [
  { id: "summary", label: "Summary" },
  // "info": the all-in-one Game Summary screen, opened from the title screen's big button. ("summary" is the title screen.)
  { id: "info", label: "Game Summary" },
  { id: "scoring", label: "Scoring" },
  { id: "team", label: "Team Stats" },
  { id: "advanced", label: "Advanced Stats" },
  { id: "drives", label: "Drives" },
  { id: "spot-info", label: "Game Info" },
];

const SECTION_LABELS = { summary: "Summary", info: "Game Summary", "spot-scoring": "Scoring Spotlight", "spot-wp": "Win Probability", "spot-epa": "Expected Points", "spot-info": "Game Info", "spot-counting": "Counting Stats", "spot-advanced": "Advanced Stats", scoring: "Scoring", team: "Team Stats", advanced: "Advanced Stats", drives: "Drives" };

export const sectionLabel = (section, header) => {
  if (SECTION_LABELS[section]) return SECTION_LABELS[section];
  if (section === "away") return `${header?.away?.shortName ?? "Away"} Players`;
  if (section === "home") return `${header?.home?.shortName ?? "Home"} Players`;
  return "Summary";
};

const has = (text, words) => words.some((w) => text.includes(w));
const GENERIC = ["state", "university", "college", "a&m"];
// The full name, the short name, the mascot and each distinctive word of the name ("bethune", "grambling").
const teamWords = (t) => {
  const full = String(t?.name || "").toLowerCase();
  const parts = full.split(" ").filter((w) => w.length >= 5 && !GENERIC.includes(w));
  return [full, t?.shortName, t?.mascot, ...parts].map((w) => String(w || "").toLowerCase()).filter((w) => w.length >= 3);
};

export const readGameSection = (input, header) => {
  const text = String(input ?? "").toLowerCase();
  if (!text.trim()) return null;
  if (has(text, ["boxscore", "box score", "players", "player stats", "passing", "rushing", "receiving", "quarterback"])) {
    const homeNamed = header && has(text, teamWords(header.home));
    const awayNamed = header && has(text, teamWords(header.away));
    return homeNamed && !awayNamed ? "home" : "away";
  }
  if (has(text, ["scoring", "scoring plays", "score summary", "the scores", "touchdowns"])) return "scoring";
  if (has(text, ["win prob", "win chance", "swing"])) return "spot-wp";
  if (has(text, ["expected points", "epa"])) return "spot-epa";
  if (has(text, ["game info", "venue", "stadium", "kickoff", "kick off", "attendance", "crowd", "weather", "officials", "referee"])) return "spot-info";
  if (has(text, ["counting"])) return "spot-counting";
  if (has(text, ["advanced", "metrics", "success rate", "efficiency"])) return "spot-advanced";
  if (has(text, ["game flow"])) return "advanced";
  if (has(text, ["drive"])) return "drives";
  if (has(text, ["team stats", "offense", "breakdown", "stats"])) return "team";
  if (has(text, ["summary", "overview", "game page"])) return "summary";
  return null;
};
