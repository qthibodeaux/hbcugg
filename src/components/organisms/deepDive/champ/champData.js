// SWAC Championship 2026, Alabama A&M at Prairie View, Dec 5. Hand copied from the backend's exploration report
// (parser4 zThinking/explorations/2026-12-01_swac_championship/SWAC_CHAMPIONSHIP_DEEP_DIVE.md). Nothing is computed
// here. `a` is Alabama A&M, `p` is Prairie View. Ranks are of 18. Several splits (downs, sequencing, drive deaths,
// Week 10, opponent norms, look alikes) were computed for that report and are not published backend files yet.

export const A = "swacaamu";
export const P = "swacpvamu";

export const META = { season: 2026, when: "Saturday, Dec 5 · 1:00 CT · ESPN2 · Panther Stadium", records: { a: "9-3 (6-2)", p: "7-5 (6-2)" } };

// [label, a, aRank, p, pRank, better: "a" | "p" | null]
export const TAPE = [
  ["Net adjusted EPA per play", "+0.109", 2, "+0.049", 8, "a"],
  ["Offense, adjusted", "+0.109", 2, "−0.016", 11, "a"],
  ["Defense, adjusted", "−0.000", 12, "−0.065", 2, "p"],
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

// [matchup, attacker line, defender line, edge: "a" | "p" | null]
export const MISMATCH = [
  ["Passes to running backs", "AAMU #4 EPA per target, 7.6 yards", "PV allows 84% caught (#17)", "a"],
  ["Havoc from defensive backs", "PV defense #1, 12.2%", "AAMU allows the most (#18)", "p"],
  ["Receiver catch rate", "PV receivers 76% (#1)", "AAMU allows 8.2 yards a target (#14)", "p"],
  ["Pass protection", "AAMU sacked 2.1% (#1)", "PV sack rate 5.6% (#16)", "a"],
  ["Pressure", "PV 20% of dropbacks (#3)", "AAMU allows 8.6% (#1)", null],
  ["Explosive runs", "AAMU 17.2% (#1)", "PV allows 9.3% (#2)", null],
  ["Late and close runs, AAMU", "68% success, 0 stuffs on 25", "PV allows 34% (#3)", null],
  ["Late and close runs, PV", "40% success (#14), 30% stuffed", "AAMU allows 33% (#2)", "a"],
  ["Punt returns", "PV 22.1 yards (#2, 7 returns)", "AAMU lets 42% go explosive (#14)", "p"],
  ["Kickoff coverage", "PV opponents start at 24.5 (#2)", "AAMU opponents start at 30.5 (#14)", "p"],
  ["Field goals", "PV 9 of 10", "AAMU 9 of 14, long 56", "p"],
];

// Deep completions (13+ air yards) per game: [label, side, count, yards]
export const DEEP = [
  ["AAMU offense", "a", 3.3, 101],
  ["Prairie View offense", "p", 2.9, 71],
  ["Allowed by AAMU", "a", 2.2, 65],
  ["Allowed by Prairie View", "p", 2.9, 89],
];
export const AIR = [
  ["Average throw, air yards", "8.9", "5.5"],
  ["Yards after catch per completion", "6.7", "3.9"],
];
export const BY_POSITION = [
  ["Receivers", "80% of targets, 54% caught (#12). PV allows 50% (#2)", "76% caught (#1). AAMU #13 in EPA per target allowed"],
  ["Tight ends", "9% of targets, #16 yards per target", "17% of targets, 35% in the red zone. AAMU covers them well"],
  ["Backs", "9.5% of targets, productive, at PV's weakest coverage", "18% of targets, #17 in EPA per target"],
];

// [label, a, aRank, p, pRank, better]
export const GROUND = [
  ["Line yards per carry", "3.40", 2, "2.87", 12, "a"],
  ["Stuffed, 0 or a loss", "16.5%", 3, "24.5%", 15, "a"],
  ["Stopped for 0 to 2", "26.3%", 2, "29.7%", 9, "a"],
  ["Short yardage success", "76%", 4, "74%", 6, "a"],
];
export const RUN_FACTS = [
  ["a", "51%+", "AAMU rush success in every win"],
  ["a", "47%", "Or worse in every loss"],
  ["p", "37%", "What Prairie View held them to in Week 10"],
  ["p", "31%", "Tevin Carter's share of Prairie View carries"],
];

export const KICKING = [
  ["Net punting", "33.7", 12, "37.0", 5, "p"],
  ["Field goals", "9 of 14", 11, "9 of 10", null, "p"],
  ["Punt return average", "", null, "22.1", 2, "p"],
  ["Opponent start after kickoffs", "30.5", 14, "24.5", 2, "p"],
];
export const FLAGS = [
  ["Accepted per game", "7.1", null, "8.0", null, "a"],
  ["Net yards per game", "+4", null, "−12", null, "a"],
  ["Defensive penalty yards per game", "38", 17, "34", 12, "p"],
  ["False starts", "16", null, "7", null, "p"],
  ["Holding", "11", null, "19", null, "a"],
  ["Pass interference", "8", null, "8", null, null],
];

// [situation, a run %, a note, p run %, p note]
export const DOWNS = [
  ["1st and 10", 57, "44% success", 57, "44% success"],
  ["First snap of a drive", 64, "", 60, ""],
  ["2nd and short", 50, "", 76, ""],
  ["3rd and 1 to 3", 80, "72% converted", 75, "58% converted"],
  ["3rd and 4 to 6", 32, "46% converted", 38, "59% converted"],
  ["3rd and 7+", 17, "29% converted", 26, "30% converted"],
];
export const NEXT_SNAP = [
  ["After a stuffed run", "Runs 43%", "46% success", "Runs 42%", "31% success"],
  ["After an incompletion", "Runs 38%", "42% success", "Runs 35%", "30% success"],
  ["After two incompletions", "Throws 89%", "9 snaps", "Too few", ""],
  ["After a run of 8+", "Runs again 61%", "", "Runs again 67%", ""],
  ["After an explosive play", "Runs 59%", "", "Runs 62%", ""],
];

export const CAUSES = ["Stuffed run", "2+ incompletions", "Sack", "Own penalty", "Turnover", "Failed 4th down"];
// Share of scoreless drives, by cause in CAUSES order: [label, side, scoreless drive rate, shares]
export const DRIVES = [
  ["AAMU offense", "a", 55, [20, 16, 2, 8, 19, 5]],
  ["Prairie View defense forces", "p", 75, [21, 10, 9, 13, 12, 16]],
  ["Prairie View offense", "p", 59, [24, 0, 9, 17, 19, 9]],
  ["AAMU defense forces", "a", 68, [17, 12, 18, 10, 21, 7]],
];

// [label, a, p, repeats]
export const WEEK10 = {
  score: { a: 10, p: 31 },
  rows: [
    ["Success rate", "31%", "44%", "Usually"],
    ["EPA per play without turnovers", "−0.08", "+0.30", "Yes"],
    ["Explosive plays", "4", "9", "Fairly"],
    ["3rd down", "4 of 13", "10 of 16", "Above PV's 45% norm"],
    ["Turnovers", "2", "2", "Luck"],
    ["EPA lost to turnovers", "−4.5", "−6.3", "Went against PV"],
    ["Missed field goals", "2", "0", "Partly"],
    ["Average start", "31.3", "27.6", "AAMU edge"],
    ["Penalties", "8 for 90", "7 for 65", ""],
  ],
};

// [opponent id, PV result, AAMU result]
export const COMMON = [
  ["swactsu", "W 52-14", "W 35-6"],
  ["swacgsu", "W 21-14", "W 61-31"],
  ["swacmvsu", "L 27-28", "W 51-19"],
  ["swacasu", "W 45-10", "W 31-28"],
];
// [question, closest ids, what happened]
export const ALIKE = [
  ["AAMU opponent with a defense most like Prairie View's", ["swacjsu", "swacmvsu", "swacasu"], "AAMU offense +0.10, +0.13, +0.19 EPA per play"],
  ["PV opponent with a defense most like AAMU's", ["swacmvsu", "swacasu", "swacuapb"], "PV offense −0.15 (loss), +0.20, −0.00"],
  ["AAMU opponent with an offense most like Prairie View's", ["swacjsu", "swacasu"], "AAMU defense gave up +0.14 both days"],
  ["PV opponent with an offense most like AAMU's", ["swacuapb"], "Very close match. PV held it to −0.20 and won 13-10"],
];

// [opponent id, record, EPA per play allowed against that offense's usual]
export const NORM = [
  ["swacmvsu", "3-9", -0.2],
  ["swactsu", "3-8", -0.19],
  ["swacgsu", "5-6", -0.18],
  ["swacfamu", "4-8", -0.14],
  ["swacbcu", "5-7", -0.07],
  ["swacjsu", "8-3", 0.12],
  ["meachu", "5-7", 0.15],
  ["swacasu", "7-5", 0.16],
  ["swacpvamu", "7-5", 0.18],
];

// Prairie View before and after the Oct 12 staff change, four games each.
export const SPLIT = [
  ["Offense EPA per play", "−0.08", "+0.13", true],
  ["Pass success", "37%", "43%", true],
  ["Sacks per dropback", "8.5%", "2.5%", true],
  ["Rush success", "47%", "42%", false],
  ["Runs stuffed", "22%", "27%", false],
  ["Defense EPA per play", "+0.04", "−0.05", true],
];
export const BREAKING = [
  ["a", "AAMU rush success", "51% or better", "47% or worse"],
  ["a", "AAMU defense EPA per play", "−0.13 average", "+0.13 average"],
  ["p", "PV offense EPA per play", "Break even or better", "−0.15 or worse"],
  ["p", "PV completion rate", "71% or better", "68% or worse"],
];

// [when AAMU has it, down, when PV has it]
export const WATCH = [
  ["Does the run gain 4+?", "1st and 10", "Do they throw instead of run?"],
  ["Shot play? Runs half the time", "2nd and short", "Run coming, 76%"],
  ["Run coming, 80%", "3rd and short", "Run likely, 75%"],
  ["Prairie View's soft spot", "3rd and 4 to 6", "Prairie View's best down"],
  ["PV allows 19%", "3rd and 7+", "AAMU allows 20%"],
  ["Does a back get a target?", "Red zone", "Look for the tight end"],
  ["Where does AAMU kick it?", "Punts", "Pressure and ball security"],
  ["AAMU false starts", "Before the snap", "Prairie View holding"],
];

// [side, name, position, line]
export const PEOPLE = [
  ["a", "Cornelious Brown IV", "QB", "156 of 274, 2,031 yards, 20 TD, 7 INT. Sacked 5 times"],
  ["a", "Kolton Nero", "RB", "86 carries, 587 yards, 8 TD"],
  ["a", "Jaylan Bean", "WR", "39 catches, 696 yards, 9 TD"],
  ["a", "D.J. Barber", "LB", "61 tackles, 3.5 sacks"],
  ["p", "Tevin Carter", "QB", "151 of 207, 1,347 yards, 12 TD. 456 rushing, 9 TD"],
  ["p", "Damien McDaniel", "WR", "40 catches, 424 yards"],
  ["p", "Malachi Williams", "", "5.5 TFL, 3 sacks, 10 stops on money downs"],
  ["p", "Eric Zachery", "DB", "6 pass breakups, 4 in the last three"],
  ["p", "Tyler Morehead", "", "4 hurries in the last three"],
];
