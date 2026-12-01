// SWAC Championship 2026 (V2), Alabama A&M at Prairie View, Dec 5.
// Every number comes directly from parser4/zThinking/explorations/2026-12-01_swac_championship/SWAC_CHAMPIONSHIP_DEEP_DIVE.md.
// Nothing is computed here. `a` = Alabama A&M (swacaamu), `p` = Prairie View (swacpvamu). Ranks are out of The 18.

export const A = "swacaamu";
export const P = "swacpvamu";

export const META = {
  season: 2026,
  date: "Saturday, Dec 5 · 1:00 PM CT",
  tv: "ESPN2 · Panther Stadium",
  stakes: "Winner faces South Carolina State in the Celebration Bowl",
  records: { a: "9-3 (6-2 SWAC)", p: "7-5 (6-2 SWAC)" },
  series: "PVAMU leads 2-0 since 2019",
  week10: "Week 10: PVAMU 31, AAMU 10",
};

export const COVER_FACTS = [
  { value: "31-10", label: "Week 10 rematch", sub: "Prairie View won at home", side: "p" },
  { value: "5-0", label: "PV since Oct 12", sub: "Unbeaten after staff change", side: "p" },
  { value: "51%+", label: "The AAMU hinge", sub: "Rush success in every win", side: "a" },
  { value: "#2 vs #2", label: "The main event", sub: "AAMU offense vs PV defense", side: null },
];

// Radar axes: [label, aRank, pRank] out of 18 (1 = best -> 100%, 18 = worst -> 6%)
export const RADAR_AXES = [
  ["Offense", 2, 11],
  ["Defense", 12, 2],
  ["Scoring", 2, 8],
  ["Turnovers", 1, 10],
  ["Field Pos", 10, 2],
  ["Success", 2, 5],
];

// Dual 18-slot rail: [label, aVal, aRank, pVal, pRank, better]
export const TAPE_RAILS = [
  ["Net adjusted EPA/play", "+0.109", 2, "+0.049", 8, "a"],
  ["Offense adjusted EPA", "+0.109", 2, "−0.016", 11, "a"],
  ["Defense adjusted EPA", "−0.000", 12, "−0.065", 2, "p"],
  ["Offense success rate", "46.0%", 2, "42.5%", 5, "a"],
  ["Defense success allowed", "34.2%", 2, "34.8%", 3, "a"],
  ["Points per game", "37.2", 2, "30.5", 8, "a"],
  ["Points allowed per game", "23.9", 5, "19.0", 2, "p"],
  ["Rush yards per game", "216", 4, "185", 9, "a"],
  ["Pass yards per game", "234", 2, "183", 9, "a"],
  ["Turnover margin", "+7", 1, "−1", 10, "a"],
  ["Own average start", "31.1", 10, "34.6", 2, "p"],
  ["Opponent average start", "32.4", 10, "26.9", 3, "p"],
];

// Tug-of-war mismatch board: [label, aText, pText, side ("a"|"p"|null), strength (1..17 rank gap)]
export const MISMATCH_TUG = [
  ["DB havoc", "AAMU allows most (#18)", "PV defense #1 (12.2%)", "p", 17],
  ["Pass protection", "AAMU sacked 2.1% (#1)", "PV sack rate 5.6% (#16)", "a", 15],
  ["Passes to backs", "AAMU #4 EPA, 7.6 yds (#3)", "PV allows 84% (#17), #15 EPA", "a", 13],
  ["Receiver catch rate", "AAMU allows 8.2 yds/tgt (#14)", "PV receivers 76% (#1)", "p", 13],
  ["Punt returns", "AAMU 42% explosive allowed (#14)", "PV 22.1 yds (#2, 7 ret)", "p", 12],
  ["Kickoff coverage", "AAMU opp start 30.5 (#14)", "PV opp start 24.5 (#2)", "p", 12],
  ["Late and close runs (PV)", "AAMU allows 33% (#2)", "PV 40% (#14), 30% stuffed (#18)", "a", 12],
  ["Field goals", "AAMU 9 of 14 (long 56)", "PV 9 of 10 reliable", "p", 7],
  ["Pressure rate", "AAMU allows 8.6% (#1)", "PV 20% of dropbacks (#3)", null, 0],
  ["Explosive runs", "AAMU 17.2% (#1)", "PV allows 9.3% (#2)", null, 0],
  ["Late and close runs (AAMU)", "68% success, 0 stuffs (25 att)", "PV allows 34% (#3)", null, 0],
];

// Field position & special teams
export const FIELD_POS = {
  aOwn: 31.1, aOwnRank: 10,
  aOpp: 32.4, aOppRank: 10,
  pOwn: 34.6, pOwnRank: 2,
  pOpp: 26.9, pOppRank: 3,
  aKoOpp: 30.5, aKoOppRank: 14,
  pKoOpp: 24.5, pKoOppRank: 2,
};

export const ST_COMPARE = {
  fg: { aMade: 9, aAtt: 14, aLong: 56, aRank: 11, pMade: 9, pAtt: 10 },
  punt: { aNet: 33.7, aRank: 12, pNet: 37.0, pRank: 5, pRetAvg: 22.1, pRetRank: 2, aRetExpAllowed: "42%" },
  penalties: {
    aPerGame: 7.1, pPerGame: 8.0,
    aNet: 4, pNet: -12,
    aDefYds: 38, aDefRank: 17, pDefYds: 34, pDefRank: 12,
    flags: [
      ["False starts", 16, 7],
      ["Holding", 11, 19],
      ["Pass interference", 8, 8],
    ],
  },
};

// Air game
export const AIR_DEPTH = {
  aAir: 8.9, aYac: 6.7, aYacRank: 4,
  pAir: 5.5, pYac: 3.9, pYacRank: 16,
  defYacRanks: { a: 13, p: 14 },
  deepPerGame: [
    { label: "AAMU offense", side: "a", count: 3.3, yds: 101 },
    { label: "Allowed by PV", side: "p", count: 2.9, yds: 89 },
    { label: "PV offense", side: "p", count: 2.9, yds: 71 },
    { label: "Allowed by AAMU", side: "a", count: 2.2, yds: 65 },
  ],
};

export const POS_ATTACK = [
  {
    pos: "Receivers",
    aSide: { verdict: "TOUGH", tone: "down", stat: "54% caught (#12)", detail: "80% of AAMU targets into PV allowing 50% (#2)" },
    pSide: { verdict: "ATTACK", tone: "up", stat: "76% caught (#1)", detail: "PV receivers vs AAMU #13 EPA per target allowed" },
  },
  {
    pos: "Tight Ends",
    aSide: { verdict: "QUIET", tone: "muted", stat: "9% share", detail: "Rarely used (#16 yards per target)" },
    pSide: { verdict: "RED ZONE", tone: "warn", stat: "35% RZ share", detail: "17% overall, though AAMU covers tight ends well (#2 to #4)" },
  },
  {
    pos: "Running Backs",
    aSide: { verdict: "ATTACK", tone: "up", stat: "7.6 yds (#3)", detail: "Only 9.5% share, but PV allows 84% caught (#17)" },
    pSide: { verdict: "AVOID", tone: "down", stat: "#17 EPA/tgt", detail: "18% of PV targets with bottom two efficiency" },
  },
];

// Ground game (min/max tuned to football ranges so #2 vs #12 gaps read visually)
export const GROUND_METRICS = [
  { label: "O-line push (line yds)", hint: "Higher is better", a: 3.40, aFmt: "3.40", aRank: 2, p: 2.87, pFmt: "2.87", pRank: 12, min: 2.4, max: 3.6, lowerBetter: false },
  { label: "Runs stuffed at line", hint: "0 or loss · Lower is better", a: 16.5, aFmt: "16.5%", aRank: 3, p: 24.5, pFmt: "24.5%", pRank: 15, min: 13, max: 27, lowerBetter: true },
  { label: "Stopped for 0 to 2 yds", hint: "Lower is better", a: 26.3, aFmt: "26.3%", aRank: 2, p: 29.7, pFmt: "29.7%", pRank: 9, min: 24, max: 32, lowerBetter: true },
  { label: "Short yardage runs", hint: "3rd/4th & short · Higher is better", a: 76, aFmt: "76%", aRank: 4, p: 74, pFmt: "74%", pRank: 6, min: 68, max: 80, lowerBetter: false },
];

export const GROUND_CONTEXT = {
  aFaces: "PV stuffs 19% (#10) · power allowed 74% (#10)",
  pFaces: "AAMU stuffs 21% (#8) · line yds allowed #2 · power 74% (#11)",
  qbRuns: [
    { side: "p", big: "31%", title: "Tevin Carter", detail: "Share of all Prairie View carries (456 yds, 9 TD)" },
    { side: "a", big: "68%", title: "Cornelious Brown IV", detail: "#1 QB rush success into PV's #1 QB run defense" },
  ],
  lanes: { aLeft: "8.0", aRight: "8.8", pAllowLeft: "5.1", pAllowRight: "5.8" },
};

// Self-scout & sequencing
export const PLAYCALL_DNA = [
  { down: "1st and 10", aRun: 57, aNote: "44% success (run 48% vs pass 39%)", pRun: 57, pNote: "44% success (pass 55% vs run 36%)" },
  { down: "Drive opener", aRun: 64, aNote: "", pRun: 60, pNote: "" },
  { down: "2nd and short", aRun: 50, aNote: "50/50 shot spot", pRun: 76, pNote: "Heavy run tell" },
  { down: "3rd and 1 to 3", aRun: 80, aNote: "72% converted", pRun: 75, pNote: "58% converted" },
  { down: "3rd and 4 to 6", aRun: 32, aNote: "46% converted (PV allows 62%)", pRun: 38, pNote: "59% converted (PV best down)" },
  { down: "3rd and 7+", aRun: 17, aNote: "29% converted (PV allows 19%)", pRun: 26, pNote: "30% converted (AAMU allows 20%)" },
];

export const SEQUENCING = [
  { trigger: "After a stuffed run", aCall: "43% run", aRes: "46% success (+0.63 EPA)", pCall: "42% run", pRes: "31% success", edge: "a" },
  { trigger: "After an incompletion", aCall: "38% run", aRes: "42% success", pCall: "35% run", pRes: "30% success", edge: "a" },
  { trigger: "After two incompletions", aCall: "89% throw", aRes: "9 snaps", pCall: "Too few", aRes2: "", pRes: "Small sample", edge: null },
  { trigger: "After a run of 8+ yards", aCall: "61% run again", aRes: "Stays on ground", pCall: "67% run again", pRes: "Stays on ground", edge: null },
  { trigger: "After an explosive play", aCall: "59% run again", aRes: "The tell", pCall: "62% run again", pRes: "The tell", edge: null },
];

// Drive autopsies
export const DRIVE_CAUSES = ["Stuffed", "2+ Inc", "Sack", "Penalty", "Turnover", "4th Down"];
export const DRIVE_MATCHUPS = {
  aOffVsPDef: {
    title: "AAMU Offense vs PV Defense",
    offRate: 55,
    defRate: 75,
    offShares: [20, 16, 2, 8, 19, 5],
    defShares: [21, 10, 9, 13, 12, 16],
    callout: "AAMU dies on stuffs (20%) and incompletions (16%). PV forces stuffs (21%) and 4th down stops (16%).",
  },
  pOffVsADef: {
    title: "PV Offense vs AAMU Defense",
    offRate: 59,
    defRate: 68,
    offShares: [24, 0, 9, 17, 19, 9],
    defShares: [17, 12, 18, 10, 21, 7],
    callout: "Stuffs (24%) and own penalties (17%) kill 41% of PV dead drives. Sacks kill 18% of AAMU opponents.",
  },
};

// Week 10 Skill vs Luck
export const WEEK10_SKILL = [
  { label: "Play success rate", a: "31%", p: "44%", aNum: 31, pNum: 44, max: 52, note: "Repeats" },
  { label: "Play value without turnovers (EPA)", a: "−0.08", p: "+0.30", aNum: -0.08, pNum: 0.30, max: 0.35, diverging: true, note: "Repeats" },
  { label: "Explosive plays", a: "4", p: "9", aNum: 4, pNum: 9, max: 11, note: "Fairly repeatable" },
];

export const WEEK10_NOISE = [
  { label: "3rd down rate", a: "4 of 13 (31%)", p: "10 of 16 (63%)", note: "Above PV's 45% norm: expect regression" },
  { label: "Turnover EPA lost", a: "−4.5 (2 TO)", p: "−6.3 (2 TO)", note: "Luck went against Prairie View" },
  { label: "Missed field goals", a: "2 missed", p: "0 missed", note: "Make both and it is still 31-16" },
  { label: "Average drive start", a: "Own 31.3", p: "Own 27.6", note: "AAMU had the better field position" },
  { label: "Penalties", a: "8 for 90 yds", p: "7 for 65 yds", note: "" },
];

export const WEEK10_UNTRIED = [
  { big: "5 of 6", label: "AAMU backs receiving", sub: "Nero and Perrilliat for 44 yards" },
  { big: "3 of 9", label: "Jaylan Bean targets", sub: "Held to 32 yards by PV secondary" },
  { big: "0", label: "AAMU deep completions", sub: "Shut out downfield all afternoon" },
  { big: "13", label: "Turner-Knox carries", sub: "Averaged under 2 in other PV games" },
];

// AAMU defense opponent-by-opponent
export const AAMU_DEF_NORM = [
  { id: "swacmvsu", record: "3-9", winning: false, delta: -0.20 },
  { id: "swactsu", record: "3-8", winning: false, delta: -0.19 },
  { id: "swacgsu", record: "5-6", winning: false, delta: -0.18 },
  { id: "swacfamu", record: "4-8", winning: false, delta: -0.14 },
  { id: "swacbcu", record: "5-7", winning: false, delta: -0.07 },
  { id: "swacjsu", record: "8-3", winning: true, delta: 0.12 },
  { id: "meachu", record: "5-7", winning: false, delta: 0.15 },
  { id: "swacasu", record: "7-5", winning: true, delta: 0.16 },
  { id: "swacpvamu", record: "7-5", winning: true, delta: 0.18 },
];

// Midseason shifts: PV Oct 12 staff change + AAMU without Jarel Williams
export const PV_SHIFT = [
  { label: "Offense EPA / play", before: "−0.08", after: "+0.13", delta: "+0.21", better: true },
  { label: "Pass success rate", before: "37%", after: "43%", delta: "+6%", better: true },
  { label: "Sacks per dropback", before: "8.5%", after: "2.5%", delta: "−6.0%", better: true },
  { label: "Defense EPA / play", before: "+0.04", after: "−0.05", delta: "−0.09", better: true },
  { label: "Rush success rate", before: "47%", after: "42%", delta: "−5%", better: false },
  { label: "Runs stuffed", before: "22%", after: "27%", delta: "+5%", better: false },
];

export const WILLIAMS_DROP = [
  { label: "Pass yards / game", withVal: 266, withoutVal: 171, unit: "yds", drop: "−95" },
  { label: "Deep yards / game", withVal: 129, withoutVal: 46, unit: "yds", drop: "−83" },
  { label: "Deep completions / game", withVal: 4.0, withoutVal: 2.0, unit: "", drop: "−2.0" },
  { label: "Pass success rate", withVal: 44, withoutVal: 34, unit: "%", drop: "−10%" },
];

// Prairie View game-by-game defense (from published stats/team-analytics/games_2026.json)
export const PV_DEF_LOG = [
  { wk: 1, id: "swactsu", score: "W 52-14", pts: 14, epa: 0.01, ppd: 1.08, succ: "37.7%", rushSucc: "48.8%", late: false },
  { wk: 4, id: "swacgsu", score: "W 21-14", pts: 14, epa: 0.03, ppd: 1.75, succ: "34.0%", rushSucc: "32.1%", late: false },
  { wk: 5, id: "swacmvsu", score: "L 27-28", pts: 28, epa: 0.12, ppd: 2.33, succ: "33.9%", rushSucc: "38.7%", late: false },
  { wk: 6, id: "swacsu", score: "L 14-28", pts: 28, epa: 0.00, ppd: 1.62, succ: "32.4%", rushSucc: "36.7%", late: false },
  { wk: 7, id: "swacalc", score: "W 41-38", pts: 38, epa: 0.19, ppd: 3.17, succ: "42.0%", rushSucc: "50.0%", late: false },
  { wk: 10, id: "swacaamu", score: "W 31-10", pts: 10, epa: -0.15, ppd: 0.83, succ: "30.5%", rushSucc: "37.0%", late: true },
  { wk: 11, id: "swacuapb", score: "W 13-10", pts: 10, epa: -0.20, ppd: 1.00, succ: "32.7%", rushSucc: "39.3%", late: true },
  { wk: 12, id: "swacasu", score: "W 45-10", pts: 10, epa: -0.12, ppd: 0.91, succ: "32.7%", rushSucc: "28.0%", late: true },
];

// Common opponents & look-alikes
export const COMMON_OPP = [
  { id: "swactsu", aScore: "W 35-6", aMargin: 29, pScore: "W 52-14", pMargin: 38, note: "PV pre-Oct 12" },
  { id: "swacgsu", aScore: "W 61-31", aMargin: 30, pScore: "W 21-14", pMargin: 7, note: "PV pre-Oct 12" },
  { id: "swacmvsu", aScore: "W 51-19", aMargin: 32, pScore: "L 27-28", pMargin: -1, note: "PV pre-Oct 12" },
  { id: "swacasu", aScore: "W 31-28", aMargin: 3, pScore: "W 45-10", pMargin: 35, note: "PV post-Oct 12" },
];

export const LOOK_ALIKES = [
  { q: "Closest defense to Prairie View", ids: ["swacjsu", "swacmvsu", "swacasu"], res: "AAMU offense: +0.10, +0.13, +0.19 EPA/play (none like Week 10's −0.16)" },
  { q: "Closest defense to AAMU", ids: ["swacmvsu", "swacasu", "swacuapb"], res: "PV offense: −0.15 (loss), +0.20, −0.00" },
  { q: "Closest offense to Prairie View", ids: ["swacjsu", "swacasu"], res: "AAMU defense allowed +0.14 EPA/play in both games" },
  { q: "Closest offense to AAMU", ids: ["swacuapb"], res: "Very close match. PV defense held them to −0.20 and won 13-10" },
];

// Two game plans
export const GAME_PLANS = {
  a: {
    call: [
      "Run on 1st down (48% success vs 39% pass). Ride Nero (384 yds, 6 TD last 3).",
      "Throw to the backs. PV's weakest coverage; worked 5 of 6 in Week 10.",
      "Take deep shots. PV allows 89 deep yards per game.",
      "Attack 3rd and 4 to 6 where PV allows 62% conversions.",
      "Run on 3rd and short (80% tendency, 72% conversion).",
    ],
    avoid: [
      "3rd and long (PV allows just 19%).",
      "Punting into open grass. Kick directional or out of bounds.",
      "Pre-snap false starts (16 on the year).",
    ],
    defense: [
      "Stuff the first run and force Carter into obvious passing downs.",
      "Hunt sacks. Sacks kill 18% of opponent drives, AAMU's top killer.",
      "Tackle McDaniel on contact and make Prairie View stack plays.",
    ],
  },
  p: {
    call: [
      "Throw on 1st and 10 (55% success vs 36% running, yet PV runs 57%).",
      "Feed Damien McDaniel (21 catches, 250 yds in last 3 games).",
      "Live in 3rd and 4 to 6 where PV converts 59%.",
      "Target tight ends in the red zone (35% target share).",
      "Stay aggressive on punt returns against AAMU's leaky coverage.",
    ],
    avoid: [
      "Checkdowns to running backs (#17 EPA per target).",
      "Falling behind the chains (30% next-snap success after incompletion).",
      "Drive-killing holding flags (19 accepted).",
    ],
    defense: [
      "Win 1st down against Nero. Push Brown into 3rd and long.",
      "Disguise the secondary. #1 DB havoc vs #18 havoc allowed.",
      "Tighten coverage on running backs and keep the deep safety honest.",
    ],
  },
};

// Three paths & breaking points
export const PATHS = {
  a: [
    { num: "01", title: "Run the ball", check: "Halftime check: 50%+ rush success" },
    { num: "02", title: "Win turnovers by 2+", check: "Halftime check: at least 1 takeaway" },
    { num: "03", title: "Third quarter surge", check: "Halftime check: within one score (+44 Q3 margin)" },
  ],
  p: [
    { num: "01", title: "Strangle the run", check: "Q1 check: AAMU rush success under 45%" },
    { num: "02", title: "Win hidden yards", check: "Halftime check: return past 50 or opp inside 25" },
    { num: "03", title: "Efficient Carter", check: "Halftime check: 70%+ completions, zero sacks" },
  ],
};

export const BREAKING_POINTS = [
  { side: "a", metric: "AAMU rush success", win: "51% or better", loss: "47% or worse" },
  { side: "a", metric: "AAMU defense EPA / play", win: "−0.13 average", loss: "+0.13 average" },
  { side: "p", metric: "PV offense EPA / play", win: "0.00 or better", loss: "−0.15 or worse" },
  { side: "p", metric: "PV completion rate", win: "71% or better", loss: "68% or worse" },
];

// Stars, QB Duel, All-SWAC
export const QB_DUEL = {
  a: { name: "Cornelious Brown IV", line: "156/274 · 2,031 yds · 20 TD · 7 INT", note: "Sacked only 5 times · Last 3: 58%, 3 TD, 3 INT" },
  p: { name: "Tevin Carter", line: "151/207 · 1,347 yds · 12 TD · 7 INT", note: "456 rush yds, 9 TD · Last 3: 75%, 4 rush TD" },
  bars: [
    ["Pass yards", 2031, 1347, "2,031", "1,347"],
    ["Passing TD", 20, 12, "20", "12"],
    ["Completion %", 56.9, 72.9, "56.9%", "72.9%"],
    ["Sacks taken", 5, 16, "5 (2.1%)", "Improved to 2.5%"],
  ],
};

export const PLAYMAKERS = [
  { side: "a", name: "Kolton Nero", pos: "RB", big: "587 yds", line: "86 carries, 8 TD · 384 yds & 6 TD in last 3" },
  { side: "a", name: "Jaylan Bean", pos: "WR", big: "696 yds", line: "39 catches, 9 TD · Main target without Williams" },
  { side: "a", name: "D.J. Barber", pos: "LB", big: "61 tkl", line: "3.5 sacks · Run-stop anchor, 1st Team All-SWAC" },
  { side: "p", name: "Damien McDaniel", pos: "WR", big: "40 rec", line: "424 yards · 21 catches in the last 3 games" },
  { side: "p", name: "Malachi Williams", pos: "DEF", big: "10 stops", line: "5.5 TFL, 3 sacks · 10 crucial-down stops" },
  { side: "p", name: "Eric Zachery", pos: "DB", big: "6 PBU", line: "4 pass breakups in the last 3 · Draws Bean" },
  { side: "p", name: "Tyler Morehead", pos: "DL", big: "4 hurries", line: "4 hurries in the last 3 · Top pass rusher" },
];

export const HONORS = {
  aFirst: 6,
  aNames: "Crenshaw (OL), Bean (WR), Barber (LB), N. Johnson (DB), Hudson-Davis (DB), Faulk (K)",
  pFirst: 0,
  pSecond: 5,
  pNote: "Five second-team picks, zero first-team. Tevin Carter left off both lists.",
};

// Red Team & Prediction Ledger
export const RED_TEAM = {
  aCase: "Better offense (#2 vs #11), #1 pass protection, +7 turnovers, #3 defense on competitive snaps. Week 10 was their only negative EPA game.",
  aAttack: "Defense padded stats on losing teams. Lost Jarel Williams, and Brown has 3 TD and 3 INT in his last three.",
  pCase: "Home field, 5-0 since Oct 12, #2 adjusted defense, huge return edge, reliable kicker, already won 31-10.",
  pAttack: "Offense is still middling (#9 competitive), run game dipped after Oct 12, negative penalty margin, 13-10 escape vs UAPB.",
  survives: "Prairie View's defense and special teams are real. AAMU's offensive ceiling is real. The game turns on AAMU running the ball.",
};

export const LEDGER = [
  { num: 1, claim: "AAMU rush success decides it: 50%+ win, under 45% loss", conf: "medium" },
  { num: 2, claim: "Prairie View converts fewer than 10 of 16 third downs (under 55%)", conf: "high" },
  { num: 3, claim: "Prairie View defensive backs record 5+ havoc plays", conf: "low" },
  { num: 4, claim: "AAMU takes 1 sack or none", conf: "medium" },
  { num: 5, claim: "AAMU running backs catch 5 or more passes", conf: "low" },
  { num: 6, claim: "Special teams swings 7+ points toward Prairie View", conf: "low" },
  { num: 7, claim: "Final margin is 8 points or fewer", conf: "medium" },
  { num: 8, claim: "Winner: Prairie View by about a field goal", conf: "low", pick: true },
];

// Plain-English companion tidbit for each poster (shown outside the exported PNG).
export const POSTER_NOTES = {
  cover: {
    what: "A rematch of Week 10 (PVAMU 31-10) for the SWAC title and a Celebration Bowl berth against South Carolina State.",
    why: "This is a classic clash of strengths: AAMU's #2 adjusted offense against Prairie View's #2 adjusted defense, with Prairie View unbeaten (5-0) since its Oct 12 staff change.",
  },
  "radar-tape": {
    what: "The radar shows each team's overall shape among The 18 (further out is better); the rails on the right plot both teams on the exact same #18-to-#1 line.",
    why: "The wider the bar between the two dots, the bigger the mismatch. AAMU owns offense and turnovers; Prairie View owns adjusted defense and starting field position.",
  },
  "mismatch-tug": {
    what: "Every offense stat paired directly against the opponent's matching defense stat, pulling toward whoever holds the bigger rank advantage.",
    why: "This is the cheat sheet for Saturday. Prairie View's #1 DB havoc vs AAMU's #18 havoc allowed is the sharpest mismatch on the board, while AAMU's pass protection and passes to backs are its cleanest counters.",
  },
  "field-position": {
    what: "Where each team's drives begin on average (solid dot) compared to where their opponents start (open dot), plus kicking and penalty margins.",
    why: "Prairie View gains +7.7 hidden yards per drive before a play is even snapped, while AAMU is at −1.3. Over a 12-drive title game, that is nearly an entire football field of free yards.",
  },
  "air-war": {
    what: "How far each quarterback throws downfield (air yards), how many yards receivers add after the catch (YAC), and which position groups have green lights.",
    why: "AAMU stretches the field vertically and after the catch, while Prairie View relies on high-percentage throws to wideouts. Watch whether AAMU finally feeds its running backs against PV's #17 RB coverage.",
  },
  "ground-hinge": {
    what: "The top bar shows AAMU's on-schedule run rate in wins vs losses; the four cards below compare offensive line push, stuffed runs, and short-yardage conversions.",
    why: "There is zero overlap in AAMU's season: 51%+ rush success equals a win, 47% or lower equals a loss. Prairie View held them to 37% in Week 10, so stopping Kolton Nero early is the whole game.",
  },
  tendencies: {
    what: "Left: how often each team runs vs passes on key downs. Right: what each offense actually calls on the very next snap after a stuff, incompletion, or big play.",
    why: "Self-scouting exposes tells. Prairie View runs 76% on 2nd and short, both teams run right back after an explosive play (59% and 62%), and Prairie View's next snap drops to 30% success after an incompletion.",
  },
  "drive-autopsy": {
    what: "Top rings show how often drives end with zero points. The bar charts put how an offense usually stalls right next to how the opposing defense usually kills drives.",
    why: "When BOTH bars spike together, that is the collision point. Stuffed runs (20% & 21%) are where AAMU's offense meets PV's defense, while turnovers (19% & 21%) and AAMU's pass rush (18% sack-kills) threaten Prairie View.",
  },
  week10: {
    what: "Separates the repeatable skill numbers from the noisy luck numbers in Prairie View's 31-10 Week 10 win.",
    why: "AAMU cannot write Week 10 off as a fluke: Prairie View lost more EPA on turnovers and started with worse field position, yet still dominated play-to-play. The only thing likely to cool off is PV's 10-of-16 third-down rate.",
  },
  "aamu-defense": {
    what: "Each bar shows how opponents performed against AAMU compared to their own season average. Green (left) means AAMU held them down; red (right) means they beat their norm.",
    why: "This explains why AAMU ranks #3 in raw defense but #12 schedule-adjusted: they feasted on losing teams, while every winning-record opponent (Jackson State, Bama State, Prairie View) moved the ball better than usual.",
  },
  "midseason-shifts": {
    what: "Side-by-side before-and-after splits for Prairie View's Oct 12 playcaller change and AAMU's passing offense without injured receiver Jarel Williams.",
    why: "Neither team is the same squad from September. Prairie View's passing and pass protection surged after Oct 12 (sacks dropped from 8.5% to 2.5%), while AAMU's deep passing yardage was cut by nearly two thirds without Williams.",
  },
  "pv-lockdown": {
    what: "Prairie View's defense across all eight SWAC play-by-play games (plus its Week 8 win over East Texas A&M), highlighting the sharp drop in November.",
    why: "Through Week 7, Prairie View never posted a negative defensive EPA game and gave up 38 to Alcorn. Over its last four games (19, 10, 10, 10 points allowed), it held AAMU, UAPB, and Bama State to 10 points each and 1.00 points per drive or less.",
  },
  "common-foes": {
    what: "Scores and victory margins against four shared SWAC opponents, plus each team's closest statistical mirror on the other's schedule.",
    why: "Prairie View's shaky common-opponent games (like losing to MVSU) came before Oct 12; after the change they beat Bama State 45-10. And against UAPB (the closest mirror to AAMU's offense), PV won a 13-10 rock fight.",
  },
  "game-plans": {
    what: "An offensive and defensive call sheet built directly from the matchup data for both sidelines.",
    why: "It boils 10 games of numbers into Saturday's chess match: AAMU needs 1st-down runs, RB targets, and deep shots; Prairie View needs to throw on 1st down, feed Damien McDaniel, and stay out of behind-the-chains spots.",
  },
  "paths-breaking": {
    what: "Three concrete win recipes for each team with exact 1st-quarter and halftime checkpoints, plus the season-long win/loss breaking points.",
    why: "Use this while watching on Saturday: if AAMU is above 50% rush success and within one score at halftime (their +44 third quarter looms), they are in the driver's seat. If Carter is at 70%+ with zero sacks, Prairie View is.",
  },
  "stars-honors": {
    what: "Head-to-head quarterback comparison, seven key impact players to track, and the All-SWAC First Team split.",
    why: "Cornelious Brown IV brings downfield volume and clean pockets; Tevin Carter brings 75% recent accuracy and 9 rushing TDs. And with 6 First-Team All-SWAC picks for AAMU vs 0 for Prairie View, bulletin-board fuel is real.",
  },
  "red-team-ledger": {
    what: "The strongest case for each team immediately stress-tested by its biggest flaw, followed by eight pre-kickoff predictions graded after Saturday.",
    why: "Good analysis commits before kickoff. The model's full-season rating favors AAMU (#2 vs #8), but the matchup, home field, and post-Oct 12 form give Prairie View a slight coin-flip edge by about a field goal.",
  },
};

