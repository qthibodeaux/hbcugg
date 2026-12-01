// The glossary — one source, two consumers.
//
// The Glossary tab renders this; every tooltip on the site reads from it. Add
// a term once and it shows up in both.
//
// Published metric definitions take precedence for the measures we compute.
// Other entries retain their attributed source.
//
// ONE MAPPING TO WATCH: GOP's "Stop Rate" is a DRIVE stat (drives ending in a
// punt or turnover). Ours is a RUSHING stat, so it maps to their "Stopped
// run" instead. Their drive-level version is carried separately, as a term we
// do not compute yet.
//
// `tier`: "core" gets a full card in the tab; "box" is plain counting
// vocabulary that only needs to answer a tooltip.
// `metric`: the hub key, where one exists — that is what pulls a term's real
// correlation with winning, its league leader and the league average.
// `status`: "real" or "mock" (a stand-in until the backend ships it).
// `math`: the definition as arithmetic — { num, den } renders as a fraction,
//   { expr } as a single line. Short enough to read on a tile.

const E = (term, def, opts = {}) => ({
  term,
  def,
  family: "core",
  tier: "core",
  source: "ours",
  status: "real",
  math: null,
  aliases: [],
  ...opts,
});

export const GLOSSARY = [
  // ── The core ideas ────────────────────────────────────────────────────────
  E("Expected Points Added", "EPA measures how much a play improves or worsens the offense’s scoring outlook. Expected Points is the estimated scoring value of a football situation, including down, yards needed and field position. EPA measures how that value changes because of the play.", {
    source: "gop", status: "real", aliases: ["epa"],
    short: "EPA",
    formula: "EPA = expected points after − expected points before",
    math: { expr: "EP after − EP before" },
    examples: [
      "Positive EPA helps the offense; negative EPA favors the defense.",
      "A gain can still have negative EPA if using a down leaves the offense in a worse situation.",
    ],
    learnMore: [
      { id: "baseline", label: "Where do Expected Points come from?", text: "A model uses historical football data to estimate the net scoring value of a situation. Down, distance and field position help describe it; other inputs depend on the model. An expectation can be a decimal or negative. It is not points already scored, a guarantee of a score, or a probability of winning." },
      { id: "gains", label: "Why can gaining yards lose value?", text: "The offense uses a down on each play. A gain that falls short can leave it in a worse situation, especially when third down becomes fourth down. Converting earns a fresh set of downs. The play’s published EPA reflects the full situation, not yardage alone." },
      { id: "defense", label: "How do I read defensive EPA?", text: "For defensive EPA allowed, lower is better. Negative EPA means the opposing offense lost scoring value on the play; positive means it gained value. A chart of value created by the defense may reverse those signs, so always read the label." },
      { id: "limits", label: "What does EPA leave out?", text: "EPA values the outcome of the whole play. It does not isolate how much credit belongs to the passer, receiver or blocking. Raw EPA also does not automatically adjust for opponent strength. Score, clock and late-game context still matter when interpreting a performance." },
    ],
  }),
  E("EPA / Play", "Total expected points added divided by plays, to measure offensive and defensive efficiency.", {
    source: "gop", status: "real", aliases: ["epa / play", "epa/play"],
  }),
  E("Adjusted EPA / Play", "EPA per play corrected for who a team played and when, by adjusting for opponent strength and home-field advantage.", {
    source: "gop", status: "real", aliases: ["net adj epa/play", "adj epa / play"],
  }),
  E("Net EPA / Play", "A team's offensive EPA minus defensive EPA allowed per play.", {
    source: "gop", status: "real", aliases: ["net epa/play"],
  }),
  E("EPA / Pass", "Expected points added per pass attempt. Positive means the average throw left the offense better off than the down and distance predicted.", {
    status: "real", family: "passing", aliases: ["epa / att", "epa / attempt", "epa/pass"],
  }),
  E("EPA / Rush", "Expected points added per carry.", {
    status: "real", family: "rushing", aliases: ["epa / rush", "epa/rush"],
  }),
  E("EPA / Drive", "Expected points added per possession.", {
    status: "real", family: "scoring", aliases: ["epa / drive"],
  }),
  E("Success Rate", "The share of plays gaining at least 50% of the yards needed on first down, 70% on second down, and 100% on third or fourth down.", {
    source: "ours", metric: "rushing.successRate",
    short: "SR%",
    definitionSource: "Published Team Analytics advanced notes and hub metric definitions",
    formula: "Success rate = successful plays / eligible plays × 100%",
    math: { num: "successful plays", den: "eligible plays" },
    examples: ["On 1st and 10, a gain of 5 yards is successful.", "On 2nd and 10, a gain of 7 yards is successful.", "On 3rd and 4, a gain of 3 yards is unsuccessful."],
    aliases: ["success rate", "sr", "sr%", "sucess rate", "succes rate", "offense success", "defense success", "rush success", "rush success allowed"],
  }),
  E("Net Success Rate", "A team's offensive success rate minus the success rate it allows on defense. A positive value means its offense succeeds more often than opposing offenses do against its defense.", {
    source: "ours",
    short: "Net SR",
    definitionSource: "Team Analytics net_success axis, using published offense and defense success_rate",
    math: { expr: "offensive success rate − defensive success rate allowed" },
    examples: ["If the offense succeeds on 45% of plays and the defense allows 38%, net success rate is +7 percentage points."],
    aliases: ["net success rate", "net success", "net sr", "net sr%"],
  }),
  E("Explosiveness", "Average expected points added on successful plays.", {
    source: "ours", status: "real", aliases: ["explosiveness"],
    definitionSource: "Published Team Analytics advanced notes",
    math: { num: "EPA on successful plays", den: "successful plays" },
  }),
  E("Explosive Play Rate", "The share of eligible plays that gain at least 12 yards on a run or 16 yards on a pass.", {
    source: "ours", status: "real", aliases: ["explosive rate", "explosive play", "explosive play rate"],
    definitionSource: "Published Team Analytics advanced notes",
    math: { num: "explosive plays", den: "eligible plays" },
  }),
  E("Havoc Rate", "The share of plays with a tackle for loss, sack, forced fumble, pass defensed, or interception. A play with multiple havoc events counts once.", {
    source: "ours", status: "real", family: "defense", aliases: ["havoc"],
    definitionSource: "Published Team Analytics advanced notes",
    math: { num: "plays with at least one havoc event", den: "eligible plays" },
  }),
  E("Front-Seven Havoc", "Havoc plays made by the defensive line and linebackers.", {
    status: "real", family: "defense", aliases: ["front-seven havoc"],
  }),
  E("Defensive-Back Havoc", "Havoc plays made by the secondary.", {
    status: "real", family: "defense", aliases: ["defensive-back havoc"],
  }),
  E("Garbage Time", "Plays run after a game is effectively decided, using score-margin thresholds by quarter.", {
    source: "gop", status: "real",
  }),

  // ── Rushing ───────────────────────────────────────────────────────────────
  E("Rush Opportunity", "Carries in which the offensive line “does its job” and produces at least four yards.", {
    source: "gop", family: "rushing", metric: "rushing.opportunityRate",
    aliases: ["opportunity rate"],
  }),
  E("Stuffed Run", "Rushing play where the runner is tackled at or behind the line of scrimmage.", {
    source: "gop", family: "rushing", metric: "rushing.stuffRate", aliases: ["stuff rate", "stuff"],
    math: { expr: "rush gain ≤ 0 yards" },
  }),
  E("Stopped Run", "Rushing play gaining zero to two yards.", {
    source: "gop", family: "rushing", metric: "rushing.stopRate", aliases: ["stop rate"],
  }),
  E("Power Run", "Runs on third or fourth down, two yards or less to go, that achieved a first down or touchdown.", {
    source: "gop", family: "rushing", metric: "rushing.powerStopRate",
    aliases: ["power success", "power stop rate", "power"],
  }),
  E("OL Line Yards", "Portion of rushes that are credited to the work of the offensive line. Yards lost count 1.2×, the first four yards in full, the fifth to tenth at half, and anything past ten not at all.", {
    source: "gop", status: "real", family: "rushing", aliases: ["line yards", "line yards / rush"],
    math: { num: "yards 0–4 ×1 · 5–10 ×½ · 11+ ×0", den: "carries" },
  }),
  E("Highlight Yards", "Portion of a given run that is credited only to the running back.", {
    source: "gop", status: "real", family: "rushing", aliases: ["highlight yards"],
    math: { num: "rush yards − line yards", den: "4+ yard carries" },
  }),
  E("Second-Level Yards", "Rushing yards earned between 5 and 10 yards past the line — the back beating the linebackers.", {
    status: "real", family: "rushing", aliases: ["second level", "second-level yards"],
  }),
  E("Open-Field Yards", "Rushing yards earned more than 10 yards past the line — the back beating the secondary.", {
    status: "real", family: "rushing", aliases: ["open field", "open-field yards"],
  }),
  E("TFL Rate", "The share of carries stopped for a loss of yardage.", {
    family: "rushing", metric: "rushing.tflRate", aliases: ["tfl rate"],
  }),
  E("Yards / Carry", "Rushing yards per attempt.", { family: "rushing", tier: "box", aliases: ["yards / carry", "avg"] }),

  // ── Passing ───────────────────────────────────────────────────────────────
  E("Completion Rate", "Share of attempts completed, counted off the play-by-play rather than the box score.", {
    family: "passing", metric: "passing.completionRate", aliases: ["completion rate", "completion allowed", "comp"],
  }),
  E("Yards / Attempt", "Yards gained per pass attempt.", {
    family: "passing", metric: "passing.ypa", aliases: ["yards / attempt", "yards / att", "ypa"],
  }),
  E("Pressure Rate", "How often the quarterback is pressured.", {
    family: "passing", metric: "passing.pressureRate", aliases: ["pressure rate", "press"],
  }),
  E("Average Depth of Target", "How far downfield the average throw travelled, measured from the line of scrimmage.", {
    status: "mock", family: "passing", aliases: ["adot", "average depth of target"],
  }),

  // ── Defense ───────────────────────────────────────────────────────────────
  E("Drive Stop Rate", "The percentage of a defense's drives that end in punts, turnovers or a turnover on downs. Not the same as our rushing Stop Rate.", {
    source: "gop", status: "mock", family: "defense", aliases: ["drive stop rate"],
  }),
  E("Tackle Share", "A defender's tackles plus half of their assists, as a share of the team's total.", {
    source: "gop", status: "mock", family: "defense", aliases: ["tackle share"],
  }),
  E("Total Tackles", "Unassisted plus assisted tackles.", { family: "defense", tier: "box", aliases: ["total tackles", "tackles"] }),
  E("Unassisted", "Tackles made alone.", { family: "defense", tier: "box", aliases: ["unassisted", "ua"] }),
  E("Assisted", "Tackles shared with a teammate.", { family: "defense", tier: "box", aliases: ["assisted"] }),
  E("Tackles For Loss", "Plays stopped behind the line of scrimmage.", { family: "defense", tier: "box", aliases: ["tfl"] }),
  E("Sacks", "Quarterback tackled behind the line on a pass attempt. Half credit is shared, so the number can be fractional.", {
    family: "defense", tier: "box", aliases: ["sacks"],
  }),
  E("QB Hurries", "Pressures that forced the quarterback off his spot without a sack.", { family: "defense", tier: "box", aliases: ["qb hurries"] }),
  E("Pass Break-ups", "Passes knocked down or defended without an interception.", { family: "defense", tier: "box", aliases: ["break-ups", "brup"] }),
  E("Forced Fumbles", "Fumbles caused by the defense.", { family: "defense", tier: "box", aliases: ["forced fumbles"] }),
  E("Fumbles Recovered", "Loose balls the defense came away with.", { family: "defense", tier: "box", aliases: ["fumbles recovered"] }),
  E("Takeaways", "Interceptions plus fumble recoveries.", { family: "defense", tier: "box", aliases: ["takeaways"] }),
  E("Blocked Kicks", "Punts, field goals or extra points blocked.", { family: "special", tier: "box", aliases: ["blocked kicks"] }),
  E("Safety", "A two-point score from tackling the offense in its own end zone.", { family: "defense", tier: "box", aliases: ["safeties"] }),
  E("Expected Turnovers", "What a team's turnover margin would be with exactly a 50% fumble recovery rate and average interception-to-pass-defensed ratios.", {
    source: "gop", status: "mock", family: "defense", aliases: ["expected turnovers"],
  }),
  E("Turnover Luck", "The difference between actual and expected turnover margins, converted to points.", {
    source: "gop", status: "real", family: "defense", aliases: ["turnover luck"],
  }),

  // ── Scoring & drives ──────────────────────────────────────────────────────
  E("Scoring Opportunity", "A drive with at least one snap inside the opponent's 40-yard line.", {
    source: "gop", status: "real", family: "scoring", aliases: ["scoring opportunities", "scoring opportunity"],
  }),
  E("Points / Opportunity", "Points scored per drive that reached the opponent's 40. Separates finishing from field position.", {
    status: "real", family: "scoring", aliases: ["pts / opportunity", "points / opportunity"],
  }),
  E("Available Yards %", "Calculated by dividing drive yards earned by available yards, measured from starting field position to end zone.", {
    source: "gop", status: "real", family: "scoring", aliases: ["available yards %"],
  }),
  E("Red Zone Trips", "Drives reaching the opponent's 20-yard line.", { family: "scoring", tier: "box", aliases: ["red zone trips"] }),
  E("Red Zone TD %", "Share of red-zone trips ending in a touchdown rather than a kick.", {
    family: "scoring", tier: "box", aliases: ["red zone td %", "red zone td", "red zone scores", "red zone fg"],
  }),
  E("Points / Game", "Points divided by games played.", { family: "scoring", tier: "box", aliases: ["points / game", "points", "touchdowns"] }),
  E("Scripted Drives", "A team's first two drives of each half, planned in advance before in-game adaptation.", {
    source: "gop", status: "mock", family: "scoring", aliases: ["scripted drives"],
  }),

  // ── Situational ───────────────────────────────────────────────────────────
  E("Early Down", "First and second down.", { source: "gop", family: "situational", aliases: ["early downs epa", "early down"] }),
  E("Late Down", "Third and fourth down.", { source: "gop", family: "situational", aliases: ["late down"] }),
  E("Standard Down", "First downs, second-and-7 or fewer, third-and-4 or fewer, and fourth-and-4 or fewer.", {
    source: "gop", status: "real", family: "situational", aliases: ["standard-down success", "standard down"],
  }),
  E("Passing Down", "Second-and-8 or more, third-and-5 or more, or fourth-and-5 or more, where passing is advantageous.", {
    source: "gop", status: "real", family: "situational", aliases: ["passing-down success", "passing down"],
  }),
  E("Third Downs Over Expected", "Third downs converted minus the expected conversion rate for that yardage distance.", {
    source: "gop", status: "mock", family: "situational", aliases: ["third downs over expected"],
  }),
  E("Average 3rd Down Distance", "Average yards to go on third down. Lower means the first two downs did their job.", {
    status: "real", family: "situational", aliases: ["avg 3rd distance", "average 3rd down distance"],
  }),
  E("Third Down Conversion", "Share of third downs converted into a first down or touchdown.", {
    family: "situational", tier: "box", aliases: ["3rd down", "3rd/4th success"],
  }),
  E("Fourth Down Conversion", "Share of fourth-down attempts converted.", { family: "situational", tier: "box", aliases: ["4th down"] }),
  E("Middle 8", "The last four minutes of the first half and the first four minutes of the second half.", {
    source: "gop", status: "mock", family: "situational", aliases: ["middle 8"],
  }),
  E("Seconds Per Play", "Game clock elapsed per offensive snap, measuring a coaching staff's tempo choices.", {
    source: "gop", status: "mock", family: "situational", aliases: ["seconds per play"],
  }),
  E("Situation-Neutral Pass Rate", "Pass rate counted only on snaps where the game is still in the balance.", {
    source: "gop", status: "mock", family: "situational", aliases: ["situation-neutral pass rate"],
  }),
  E("Time of Possession", "Average time of possession per game.", { family: "situational", tier: "box", aliases: ["time of possession"] }),
  E("First Downs", "First downs gained, split by rush, pass and penalty.", {
    family: "situational", tier: "box", aliases: ["first downs", "fd rushing", "fd passing", "fd penalty"],
  }),
  E("Penalties", "Penalties accepted against this team, with the yardage.", { family: "situational", tier: "box", aliases: ["penalties"] }),
  E("Fumbles", "Fumbles, with the number lost noted.", { family: "situational", tier: "box", aliases: ["fumbles"] }),

  // ── Field position ────────────────────────────────────────────────────────
  E("Average Start", "Average starting field position, as a spot on the field.", {
    status: "real", family: "special", aliases: ["average start", "avg start", "starting field position"],
  }),
  E("Net Field Position", "A team's average starting spot minus the spot it hands its opponent.", {
    status: "real", family: "special", aliases: ["net field position"],
  }),
  E("Net Punt Average", "Gross punt yards minus return yards allowed minus 20 yards for every touchback, divided by punts.", {
    source: "gop", status: "mock", family: "special", aliases: ["net punt average", "net"],
  }),

  // ── Special teams ─────────────────────────────────────────────────────────
  E("Punt Average", "Gross yards per punt.", { family: "special", tier: "box", aliases: ["punt avg", "punt average"] }),
  E("Inside 20", "Punts downed inside the opponent's 20-yard line.", { family: "special", tier: "box", aliases: ["inside 20"] }),
  E("Touchback", "A punt or kickoff that reached the end zone and came out to the 20 or 25.", { family: "special", tier: "box", aliases: ["touchbacks"] }),
  E("Fair Catch", "A punt caught with no return.", { family: "special", tier: "box", aliases: ["fair catches"] }),
  E("Field Goal %", "Field goals made as a share of attempts.", { family: "special", tier: "box", aliases: ["field goals", "fg long", "fg blocked"] }),
  E("Extra Points", "Point-after kicks made and attempted.", { family: "special", tier: "box", aliases: ["extra points"] }),
  E("Kick Return Average", "Yards per kickoff return.", { family: "special", tier: "box", aliases: ["kr avg", "kick returns", "kr touchdowns"] }),
  E("Punt Return Average", "Yards per punt return.", { family: "special", tier: "box", aliases: ["pr avg", "punt returns", "pr touchdowns"] }),
  E("Punts", "Punts attempted, with gross yardage.", { family: "special", tier: "box", aliases: ["punts", "punt yards", "punt long", "punts blocked"] }),

  // ── Player measures ───────────────────────────────────────────────────────
  E("Production Above Replacement", "What a player produced beyond what a freely available replacement at the same position would have.", {
    family: "player", aliases: ["par", "production above replacement"],
  }),
  E("Target Share", "A receiver's targets as a share of every target the team threw in the game.", {
    source: "gop", status: "mock", family: "player", aliases: ["target share"],
  }),
  E("First Down Share", "A player's first downs as a share of every first down the team earned by rush or reception.", {
    source: "gop", status: "mock", family: "player", aliases: ["first down share"],
  }),
  E("First Down + Touchdown Rate", "The share of a player's opportunities that ended in a first down or a touchdown.", {
    source: "gop", status: "mock", family: "player", aliases: ["first down + touchdown rate"],
  }),
  E("Scoring Opportunity Touches", "Player touches on snaps inside the opponent's 40-yard line and 20-yard line.", {
    source: "gop", status: "mock", family: "player", aliases: ["scoring opportunity touches"],
  }),
  E("DETMER", "Downfield Eventful Throwing Metric Encouraging Rippin' it — a measure of quarterback performance.", {
    source: "gop", status: "mock", family: "player", aliases: ["detmer"],
  }),
  E("Expected QBR", "An estimated version of ESPN's QBR, derived from historical data.", {
    source: "gop", status: "mock", family: "player", aliases: ["expected qbr"],
  }),

  // ── Game model ────────────────────────────────────────────────────────────
  E("Win Probability", "An instantaneous estimate of a team's chance of winning, updated after each play.", {
    source: "gop", status: "mock", family: "model", aliases: ["win probability", "wp%"],
  }),
  E("Win Probability Left On The Field", "The difference between optimal and actual fourth-down decisions, expressed as percentage points.", {
    source: "gop", status: "mock", family: "model", aliases: ["win probability left on the field"],
  }),
  E("Fourth Down Recommendation", "Guidance on whether to go for it, kick, or punt, based on win probability optimization.", {
    source: "gop", status: "mock", family: "model", aliases: ["fourth down recommendations"],
  }),
  E("Fourth-Down Agreement Rate", "The share of a head coach's fourth-down decisions that matched the model's recommendation.", {
    source: "gop", status: "mock", family: "model", aliases: ["fourth-down agreement rate"],
  }),
  E("Two-Point Try Recommendation", "Guidance on attempting or kicking, based on win probability optimization.", {
    source: "gop", status: "mock", family: "model", aliases: ["two-point try recommendations"],
  }),
  E("Team Rating", "Opponent-adjusted EPA per play, over every game with play-by-play, blended toward last season's final rating early in the year. The rating the Schools page ranks on.", {
    family: "model", aliases: ["team rating", "glory rating", "glory"],
  }),

  // ── Box-score vocabulary ──────────────────────────────────────────────────
  E("Attempts", "Pass or rush attempts, from the box score.", { tier: "box", family: "box", aliases: ["attempts", "completions"] }),
  E("Completion %", "Share of attempts completed, from the box score.", { tier: "box", family: "box", aliases: ["completion %"] }),
  E("Interceptions", "Passes thrown to the other team. In a Defense allowed column these are takeaways.", { tier: "box", family: "box", aliases: ["interceptions"] }),
  E("Long", "Longest single gain.", { tier: "box", family: "box", aliases: ["long"] }),
  E("Yards / Play", "Yards gained per snap.", { tier: "box", family: "box", aliases: ["yards / play", "plays", "total yards", "yards", "yards / game", "rushing yards", "passing yards"] }),
];

// Alias index — every label a grid might use, pointing at its entry.
const INDEX = (() => {
  const map = {};
  GLOSSARY.forEach((entry) => {
    [entry.term, ...entry.aliases].forEach((a) => {
      const k = String(a).toLowerCase();
      if (!map[k]) map[k] = entry;
    });
  });
  return map;
})();

/** Tooltip lookup. Keeps the older { text, mock } shape its callers expect. */
export const glossaryFor = (label) => {
  const entry = INDEX[String(label ?? "").toLowerCase()];
  if (!entry) return null;
  return { text: entry.def, mock: entry.status === "mock", entry };
};

export const glossaryEntry = (key) =>
  GLOSSARY.find((e) => e.term === key) ?? INDEX[String(key ?? "").toLowerCase()] ?? null;

export const GLOSSARY_FAMILIES = ["core", "rushing", "passing", "defense", "scoring", "situational", "special", "player", "model", "box"];

/** The ordinal a rank reads as: 1 → 1st, 22 → 22nd. */
export const ordinal = (n) => {
  if (!Number.isFinite(n)) return null;
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
};
