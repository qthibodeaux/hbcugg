// ─────────────────────────────────────────────────────────────────────────────
// SWAC Championship 2026 Deep Dive Data (Alabama A&M at Prairie View A&M)
//
// Sourced verbatim from the 2026-12-01 SWAC Championship deep-dive analysis
// (published 2026 files + computed splits). Keeps every chapter structured for
// zero-scroll broadcast slides inside `/lab/faux-ai-gpt`.
// ─────────────────────────────────────────────────────────────────────────────

export const SWAC_CHAMP_PREVIEW_ID = "2026-12-05_swacaamu_at_swacpvamu";

export const SWAC_CHAMP_DATA = {
  awayId: "swacaamu",
  homeId: "swacpvamu",
  meta: {
    title: "SWAC Championship 2026",
    subtitle: "Winner advances to the Celebration Bowl vs South Carolina State",
    date: "Saturday, Dec 5 · 1:00 PM CT",
    tv: "ESPN2",
    venue: "Panther Stadium · Prairie View, TX",
    awayRecord: "9–3 (6–2 SWAC)",
    homeRecord: "7–5 (6–2 SWAC)",
    rematchLine: "Week 10 Rematch: PVAMU 31, AAMU 10 · Series since 2019: PVAMU 2–0",
  },

  headlines: [
    {
      num: "01",
      title: "AAMU's run game is the hinge",
      body: "Every AAMU win had a rush success rate of 51% or better. Every loss was 47% or worse. Prairie View held them to 37% in Week 10.",
      chapter: "tape",
      sub: "breaking",
      tag: "Breaking Point",
    },
    {
      num: "02",
      title: "Week 10 was not luck",
      body: "Prairie View lost MORE value on turnovers than AAMU (−6.3 vs −4.5 EPA) and still won by 21. Non-turnover EPA was +0.30 vs −0.08.",
      chapter: "rematch",
      sub: "week10",
      tag: "Rematch Audit",
    },
    {
      num: "03",
      title: "Prairie View changed on Oct 12",
      body: "After dropping to 2–5, PV changed offensive play-callers (Clifford Fedd). They are 5–0 since — sacks fell from 8.5% to 2.5%.",
      chapter: "rematch",
      sub: "intangibles",
      tag: "Oct 12 Shift",
    },
    {
      num: "04",
      title: "AAMU lost a deep threat",
      body: "WR Jarel Williams is reportedly out (shoulder). Without him, AAMU's passing fell from 266 to 171 yds/g and deep yards from 129 to 46.",
      chapter: "rematch",
      sub: "intangibles",
      tag: "Injury Impact",
    },
    {
      num: "05",
      title: "PV's soft spot: backs in the pass game",
      body: "PV allows 84% catch rate (#17) to RBs. AAMU targets backs under 10% of the time — yet went 5-for-6 to backs in Week 10.",
      chapter: "mismatches",
      sub: "board",
      tag: "Top Mismatch",
    },
    {
      num: "06",
      title: "AAMU's #3 defense padded on weak teams",
      body: "Raw #3 EPA drops to #12 schedule-adjusted. AAMU allowed more than normal to all three winning-record opponents (JSU, ASU, PV).",
      chapter: "rematch",
      sub: "reality",
      tag: "Reality Check",
    },
  ],

  taleOfTape: [
    { label: "Net Adjusted EPA / Play", aVal: "+0.109", aRank: 2, hVal: "+0.049", hRank: 8, winner: "away" },
    { label: "Offense Adjusted EPA", aVal: "+0.109", aRank: 2, hVal: "−0.016", hRank: 11, winner: "away" },
    { label: "Defense Adjusted EPA", aVal: "−0.000", aRank: 12, hVal: "−0.065", hRank: 2, winner: "home" },
    { label: "Offense Success Rate", aVal: "46.0%", aRank: 2, hVal: "42.5%", hRank: 5, winner: "away" },
    { label: "Defense Success Allowed", aVal: "34.2%", aRank: 2, hVal: "34.8%", hRank: 3, winner: "away" },
    { label: "Points / Game (For / Against)", aVal: "37.2 / 23.9", aRank: 2, hVal: "30.5 / 19.0", hRank: 2, winner: "even" },
    { label: "Rush Yards / Game", aVal: "216", aRank: 4, hVal: "185", hRank: 9, winner: "away" },
    { label: "Pass Yards / Game", aVal: "234", aRank: 2, hVal: "183", hRank: 9, winner: "away" },
    { label: "Turnover Margin", aVal: "+7", aRank: 1, hVal: "−1", hRank: 10, winner: "away" },
    { label: "Avg Drive Start (Own / Opp)", aVal: "31.1 / 32.4", aRank: 10, hVal: "34.6 / 26.9", hRank: 2, winner: "home" },
  ],

  competitiveNote: "Competitive snaps only (garbage time removed): AAMU Offense #4, AAMU Defense #3, PVAMU Offense #9, PVAMU Defense #6 in EPA/play. PV's defense looks less dominant without garbage time.",

  breakingPoints: [
    { team: "away", metric: "AAMU Rush Success Rate", wins: "51% or better", losses: "47% or worse", note: "PV held AAMU to 37% in Week 10 — the single sharpest hinge in the game." },
    { team: "away", metric: "AAMU Defense EPA / Play", wins: "−0.13 average", losses: "+0.13 average", note: "Massive 0.26 EPA/play cliff between wins and losses." },
    { team: "home", metric: "PVAMU Offense EPA / Play", wins: "Break-even or better", losses: "−0.15 or worse", note: "PV doesn't need fireworks — just avoid negative-EPA stalls." },
    { team: "home", metric: "PVAMU Completion Rate", wins: "71% or better", losses: "68% or worse", note: "Tevin Carter hit 75% over PV's last three wins." },
  ],

  lastThreeForm: [
    {
      team: "away",
      title: "Alabama A&M · Last 3 Games",
      bullets: [
        "RB Kolton Nero surging: 53 carries, 384 yards, 6 TD over the last three.",
        "RB Perrilliat stalled: 20 carries, 67 yards, 8 stuffs.",
        "QB Cornelious Brown IV: 58% completions, 3 TD, 3 INT without WR Jarel Williams.",
      ],
    },
    {
      team: "home",
      title: "Prairie View · Last 3 Games",
      bullets: [
        "QB Tevin Carter locked in: 75% completions and 4 rushing TDs.",
        "WR Damien McDaniel: 21 catches, 250 yards in the last three.",
        "RB Bingmon & Kuykendall stuffed on 17 of 50 carries — run game slipped since Oct 12.",
      ],
    },
  ],

  mismatches: [
    { edge: "Passes to Running Backs", attacker: "AAMU: #4 EPA/tgt, 7.6 yds (#3)", defender: "PV: 84% catch allowed (#17), #15 EPA", favor: "away", badge: "AAMU BIG" },
    { edge: "DB Havoc Rate", attacker: "PV Def: #1 (12.2% DB havoc)", defender: "AAMU Off: #18 (most DB havoc allowed)", favor: "home", badge: "PV BIG" },
    { edge: "Receiver Catch Rate", attacker: "PV WRs: 76% catch rate (#1)", defender: "AAMU Def: 8.2 yds/tgt allowed (#14)", favor: "home", badge: "PV EDGE" },
    { edge: "Pass Protection vs Sacks", attacker: "AAMU OL: 2.1% sack rate (#1)", defender: "PV Def: 5.6% sack rate (#16)", favor: "away", badge: "AAMU EDGE" },
    { edge: "Late & Close Rushing (PV)", attacker: "PV Off: 40% SR (#14), 30% stuffed (#18)", defender: "AAMU Def: 33% SR allowed (#2)", favor: "away", badge: "AAMU EDGE" },
    { edge: "Punt Returns", attacker: "PV Ret: 22.1 yds/ret (#2)", defender: "AAMU Cov: 42% explosive allowed (#14)", favor: "home", badge: "PV EDGE" },
    { edge: "Kickoff Field Position", attacker: "PV Cov: opp starts Own 24.5 (#2)", defender: "AAMU Cov: opp starts Own 30.5 (#14)", favor: "home", badge: "PV EDGE" },
    { edge: "Field Goal Reliability", attacker: "PV: 9 of 10 FGs", defender: "AAMU: 9 of 14 FGs (long 56)", favor: "home", badge: "PV EDGE" },
    { edge: "Explosive Runs", attacker: "AAMU: 17.2% (#1)", defender: "PV Def: 9.3% allowed (#2)", favor: "even", badge: "STRENGTH vs STRENGTH" },
    { edge: "Pressure Rate", attacker: "PV Def: 20% dropbacks (#3)", defender: "AAMU OL: 8.6% allowed (#1)", favor: "even", badge: "STRENGTH vs STRENGTH" },
  ],

  attackSplits: {
    air: {
      headline: "AAMU pushes downfield (8.9 aDOT) & gets YAC (#4); PV completes 76% to WRs (#1) with short throws (5.5 aDOT).",
      rows: [
        { label: "Deep Completions / G (13+ air)", away: "3.3 · 101 yds", home: "2.9 · 71 yds" },
        { label: "Deep Allowed / G", away: "2.2 · 65 yds", home: "2.9 · 89 yds" },
        { label: "Avg Air Yards (aDOT)", away: "8.9 yds", home: "5.5 yds" },
        { label: "YAC / Completion", away: "6.7 yds (#4)", home: "3.9 yds (#16)" },
        { label: "WR Targets vs Coverage", away: "54% (#12) vs PV 50% (#2)", home: "76% (#1) vs AAMU #13 EPA" },
        { label: "RB Targets vs Coverage", away: "9.5% share vs PV #17 cov", home: "18% share · #17 EPA (avoid)" },
      ],
    },
    ground: {
      headline: "AAMU owns Line Yards (#2) & Low Stuffs (#3); both offenses win short-yardage power runs (76% / 74%).",
      rows: [
        { label: "Line Yards / Carry", away: "3.40 (#2)", home: "2.87 (#12)" },
        { label: "Stuff Rate (0 or loss)", away: "16.5% (#3)", home: "24.5% (#15)" },
        { label: "Stopped Rate (0–2 yds)", away: "26.3% (#2)", home: "29.7% (#9)" },
        { label: "Power Success (Short Ydg)", away: "76% (#4)", home: "74% (#6)" },
        { label: "QB Run Profile", away: "Brown: 68% SR (#1) vs PV #1 def", home: "Carter: 31% of PV carries" },
        { label: "Outside Lanes (L / R YPC)", away: "8.0 L · 8.8 R", home: "Allows 5.1 L · 5.8 R" },
      ],
    },
    special: {
      headline: "Prairie View holds the hidden-yards edge: #1 ST EPA, #2 punt returns, #2 kickoff coverage, 9/10 FGs.",
      rows: [
        { label: "Special Teams EPA Rank", away: "#11", home: "#1" },
        { label: "Punt Return Avg", away: "Allows 42% explosive (#14)", home: "22.1 yds/ret (#2)" },
        { label: "Net Punting Avg", away: "33.7 yds (#12)", home: "37.0 yds (#5)" },
        { label: "Opp Avg Start on Kickoffs", away: "Own 30.5 (#14)", home: "Own 24.5 (#2)" },
        { label: "Field Goals", away: "9 / 14 (Long 56 · Faulk)", home: "9 / 10 (Reliable)" },
      ],
    },
    penalties: {
      headline: "AAMU holds a +16 net penalty-yard edge per game (+4 vs −12); PV holding flags kill drives.",
      rows: [
        { label: "Accepted Flags / Game", away: "7.1", home: "8.0" },
        { label: "Penalty Yards / Game", away: "69 yds", home: "78 yds" },
        { label: "Net Penalty Yards / Game", away: "+4 yds", home: "−12 yds" },
        { label: "Top Fouls", away: "False Start (16) · Hold (11) · PI (8)", home: "Hold (19) · PI (8) · FS (7)" },
        { label: "Defensive Penalty Yds / G", away: "38 yds (#17)", home: "34 yds (#12)" },
      ],
    },
  },

  gamePlans: {
    away: {
      title: "As Alabama A&M's Coordinators",
      call: [
        "Run on 1st down (48% SR vs 39% pass) — feed Kolton Nero (384 yds, 6 TD last 3).",
        "Throw to the backs — PV's weakest coverage; went 5-of-6 in Week 10.",
        "Take deep shots — PV yields 89 deep yds/g.",
        "Attack 3rd & 4–6 (PV allows 62%) and RUN on 3rd & short (80% tendency, 72% conv).",
      ],
      avoid: [
        "3rd & long (PV allows just 19%).",
        "Punting to PV's returner in open grass — kick directional or out of bounds.",
        "Pre-snap false starts (16 on the season).",
      ],
      defense: [
        "Stuff PV's 1st-down run and force Tevin Carter into obvious passing downs.",
        "Hunt sacks — a sack in the final series causes 18% of opponent dead drives.",
        "Tackle Damien McDaniel immediately after the catch; make PV stack plays.",
      ],
    },
    home: {
      title: "As Prairie View's Coordinators",
      call: [
        "Throw on 1st & 10 — PV passes succeed 55% vs 36% on runs (despite running 57%).",
        "Feed the receivers — Damien McDaniel first (21 catches, 250 yds last 3).",
        "Attack 3rd & 4–6 (59% conversion rate) and target TEs in the red zone (35% RZ share).",
        "Stay aggressive on punt returns — AAMU coverage yields 42% explosive returns.",
      ],
      avoid: [
        "Checkdowns to running backs (#17 EPA/target).",
        "Falling behind the chains — PV succeeds just 30% after an incompletion, 31% after a stuff.",
      ],
      defense: [
        "Take away AAMU's 1st-down run; force Brown into 3rd & long (19% allowed).",
        "Disguise the secondary — PV is #1 in DB havoc vs AAMU's #18 allowed.",
        "Clean up RB pass coverage and keep the deep safety honest.",
      ],
    },
  },

  selfScout: {
    downs: [
      { sit: "1st & 10", away: "Runs 57% (44% SR)", home: "Runs 57% (44% SR)" },
      { sit: "1st Snap of Drive", away: "Runs 64%", home: "Runs 60%" },
      { sit: "2nd & Short", away: "Runs 50% (50/50 shot)", home: "Runs 76%" },
      { sit: "3rd & 1–3", away: "Runs 80% (72% conv)", home: "Runs 75% (58% conv)" },
      { sit: "3rd & 4–6", away: "Throws 68% (46% conv)", home: "Throws 62% (59% conv)" },
      { sit: "3rd & 7+", away: "Throws 83% (29% conv)", home: "Throws 74% (30% conv)" },
    ],
    sequencing: [
      { after: "After a stuffed run", away: "Runs 43% · 46% SR (+0.63 EPA recovery)", home: "Runs 42% · 31% SR" },
      { after: "After an incompletion", away: "Runs 38% · 42% SR", home: "Runs 35% · 30% SR" },
      { after: "After a run of 8+ yds", away: "Runs again 61%", home: "Runs again 67%" },
      { after: "After an explosive play", away: "Runs 59% (back to ground)", home: "Runs 62% (back to ground)" },
    ],
  },

  driveAutopsies: [
    { cause: "Stuffed run in last series", aOff: "20%", hDef: "21%", hOff: "24%", aDef: "17%" },
    { cause: "2+ incompletions", aOff: "16%", hDef: "10%", hOff: "0%", aDef: "12%" },
    { cause: "Sack in last series", aOff: "2%", hDef: "9%", hOff: "9%", aDef: "18%" },
    { cause: "Offensive penalty", aOff: "8%", hDef: "13%", hOff: "17%", aDef: "10%" },
    { cause: "INT or Fumble", aOff: "19%", hDef: "12%", hOff: "19%", aDef: "21%" },
    { cause: "Failed 4th down", aOff: "5%", hDef: "16%", hOff: "9%", aDef: "7%" },
  ],

  redTeam: {
    away: {
      best: "Far better offense (#2 adj vs #11), dominant run game, #1 pass protection, +7 turnover margin, and #3 defense on competitive snaps. Week 10 was their only negative-EPA game all year.",
      attack: "Raw defense was inflated by losing teams. Their lone bad day came against the one defense built to match them. WR Jarel Williams is out, and Brown has 3 TD / 3 INT over his last three.",
    },
    home: {
      best: "Home field, 5–0 since the Oct 12 staff change, #2 adjusted defense, #1 special teams, proven kicker (9/10), and they already beat AAMU by 21.",
      attack: "Offense is still middling (#9 competitive). The run game got worse after Oct 12 (27% stuffed). Net −12 penalty yds/g, and their 5-game streak includes a 13–10 escape.",
    },
    survives: "PV's defense and special teams are real. AAMU's offensive ceiling is real. The title turns on whether AAMU can run the ball.",
  },

  week10: [
    { metric: "Success Rate", away: "31%", home: "44%", repeats: "Usually repeats" },
    { metric: "Non-Turnover EPA / Play", away: "−0.08", home: "+0.30", repeats: "Repeats — decisive" },
    { metric: "Explosive Plays", away: "4", home: "9", repeats: "Fairly repeatable" },
    { metric: "3rd Down Conversions", away: "4 of 13", home: "10 of 16 (63%)", repeats: "Above PV norm (45%)" },
    { metric: "Turnovers (EPA Lost)", away: "2 (−4.5)", home: "2 (−6.3)", repeats: "Luck hurt PV more" },
    { metric: "Missed Field Goals", away: "2", home: "0", repeats: "Partly" },
    { metric: "Avg Field Position", away: "Own 31.3", home: "Own 27.6", repeats: "AAMU had better field" },
  ],

  commonOpponents: [
    { opp: "Texas Southern", away: "W 35–6", home: "W 52–14" },
    { opp: "Grambling", away: "W 61–31", home: "W 21–14" },
    { opp: "MVSU", away: "W 51–19", home: "L 27–28" },
    { opp: "Alabama State", away: "W 31–28", home: "W 45–10" },
  ],

  aamuDefOpponents: [
    { opp: "MVSU (3–9)", diff: -0.20, winning: false },
    { opp: "Texas Southern (3–8)", diff: -0.19, winning: false },
    { opp: "Grambling (5–6)", diff: -0.18, winning: false },
    { opp: "FAMU (4–8)", diff: -0.14, winning: false },
    { opp: "Bethune-Cookman (5–7)", diff: -0.07, winning: false },
    { opp: "Jackson State (8–3)", diff: 0.12, winning: true },
    { opp: "Howard (5–7)", diff: 0.15, winning: false },
    { opp: "Alabama State (7–5)", diff: 0.16, winning: true },
    { opp: "Prairie View (7–5)", diff: 0.18, winning: true },
  ],

  intangibles: {
    pvShift: [
      { metric: "Offense EPA / Play", before: "−0.08", after: "+0.13" },
      { metric: "Pass Success Rate", before: "37%", after: "43%" },
      { metric: "Sacks / Dropback", before: "8.5%", after: "2.5%" },
      { metric: "Rush SR / Stuffed", before: "47% / 22%", after: "42% / 27%" },
      { metric: "Defense EPA / Play", before: "+0.04", after: "−0.05" },
    ],
    williamsSplit: [
      { metric: "Pass Yards / Game", withW: "266", withoutW: "171" },
      { metric: "Deep Comp / Yds", withW: "4.0 / 129", withoutW: "2.0 / 46" },
      { metric: "Pass Success Rate", withW: "44%", withoutW: "34%" },
    ],
    notes: [
      "Rest: Both teams had last weekend off — 2 full weeks of prep.",
      "3rd Quarter: AAMU's +44 third-quarter margin is their best quarter.",
      "All-SWAC 1st Team: AAMU landed 6 (Crenshaw, Bean, Barber, N. Johnson, Hudson-Davis, Faulk); PV had 5 2nd-team picks and 0 1st-team.",
    ],
  },

  peopleToWatch: [
    { team: "away", name: "Cornelious Brown IV", pos: "QB", line: "156/274 · 2,031 yds · 20 TD · 7 INT", why: "Sacked only 5 times all season." },
    { team: "away", name: "Kolton Nero", pos: "RB", line: "86 car · 587 yds · 8 TD", why: "Hot hand (384 yds last 3) & receiving weapon." },
    { team: "away", name: "Jaylan Bean", pos: "WR", line: "39 rec · 696 yds · 9 TD", why: "Primary target without Jarel Williams." },
    { team: "away", name: "D.J. Barber", pos: "LB", line: "61 tackles · 3.5 sacks", why: "Run-stop anchor & All-SWAC 1st Team." },
    { team: "home", name: "Tevin Carter", pos: "QB", line: "151/207 · 1,347 yds · 12 TD · 456 rush (9 TD)", why: "75% comp last 3; his legs score in the red zone." },
    { team: "home", name: "Damien McDaniel", pos: "WR", line: "40 rec · 424 yds", why: "Surging — 21 catches, 250 yds in last 3 games." },
    { team: "home", name: "Malachi Williams", pos: "DEF", line: "5.5 TFL · 3 sacks · 10 crucial stops", why: "Shows up on money downs." },
    { team: "home", name: "Eric Zachery", pos: "DB", line: "6 PBU (4 in last 3)", why: "Shadow matchup with Jaylan Bean." },
    { team: "home", name: "Tyler Morehead", pos: "DL", line: "4 QB hurries in last 3", why: "Tests AAMU's #1 pass protection." },
  ],

  gameDay: {
    paths: {
      away: [
        { title: "1. Run the football", check: "Halftime check: AAMU rush success ≥ 50%." },
        { title: "2. Win turnovers by +2", check: "Halftime check: At least 1 takeaway." },
        { title: "3. Third-quarter surge", check: "Halftime check: Within one score at the break (+44 Q3 margin)." },
      ],
      home: [
        { title: "1. Strangle the run", check: "Q1 check: Hold AAMU rush success under 45%." },
        { title: "2. Win hidden yards", check: "Halftime check: Return past midfield or pin AAMU inside Own 25." },
        { title: "3. Efficient Tevin Carter", check: "Halftime check: 70%+ completions and 0 sacks." },
      ],
    },
    watchSheet: [
      { down: "1st & 10", away: "Does the run gain 4+?", home: "Do they throw instead of run?" },
      { down: "2nd & Short", away: "Shot play? (50/50)", home: "Run coming (76%)" },
      { down: "3rd & Short", away: "Run coming (80%)", home: "Run likely (75%)" },
      { down: "3rd & 4–6", away: "PV's soft spot (62%)", home: "PV's best down (59%)" },
      { down: "3rd & 7+", away: "PV allows 19%", home: "AAMU allows 20%" },
      { down: "Red Zone", away: "Target a running back?", home: "Look for the tight end" },
      { down: "Punts / Flags", away: "Directional punt · False starts", home: "Return pressure · Holding" },
    ],
    ledger: [
      { num: 1, claim: "AAMU rush success decides it: 50%+ wins, under 45% loses", conf: "MEDIUM" },
      { num: 2, claim: "Prairie View converts under 55% on 3rd down (regression from 10/16)", conf: "HIGH" },
      { num: 3, claim: "Prairie View's DBs record at least 5 havoc plays", conf: "LOW" },
      { num: 4, claim: "Alabama A&M allows 1 sack or fewer", conf: "MEDIUM" },
      { num: 5, claim: "AAMU running backs catch 5+ passes", conf: "LOW" },
      { num: 6, claim: "Special teams swings 7+ points toward Prairie View", conf: "LOW" },
      { num: 7, claim: "Final margin is 8 points or fewer (one-score game)", conf: "MEDIUM" },
      { num: 8, claim: "PICK: Prairie View wins by ~3 points (close to a coin flip)", conf: "LOW" },
    ],
    debate: [
      { side: "away", speaker: "Bulldogs", line: "You're talking about one Saturday. We average 450 yards. Nobody sacks us. We take the ball away." },
      { side: "home", speaker: "Panthers", line: "That Saturday was us. You scored ten." },
      { side: "away", speaker: "Bulldogs", line: "You lost the turnover value that day and got lucky on third down." },
      { side: "home", speaker: "Panthers", line: "Take out every turnover and we still outplayed you by a mile. And you had the better field position." },
      { side: "away", speaker: "Bulldogs", line: "Our defense is top three." },
      { side: "home", speaker: "Panthers", line: "Against whom? The three winning teams you played all did better than usual." },
      { side: "away", speaker: "Bulldogs", line: "Run game. If we're over fifty percent, you can't stop us." },
      { side: "home", speaker: "Panthers", line: "If. We held you to thirty-seven." },
      { side: "away", speaker: "Bulldogs", line: "Our backs caught five of six against you. This time it's ten." },
      { side: "home", speaker: "Panthers", line: "...Now that one worries us." },
    ],
  },
};
