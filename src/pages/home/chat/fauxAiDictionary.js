import teamsData from "../../../data/teams.json";

/**
 * Pure Dictionary, Classics Registry, Temporal Rules & Keyword Web
 * for the HBCU GridIron Glory Faux AI Engine.
 * Maps natural user language, slang, typos, football concepts, relative dates,
 * classics, and team aliases to canonical hubs, routes, data contracts,
 * Quick Punchy Answers, and Full Dashboard Bento blueprints.
 */

// 1. STOP WORDS (ignored during intent scoring, preserved in raw tokens & cleanedText)
export const STOP_WORDS = new Set([
    "i", "want", "to", "see", "the", "show", "me", "what", "waht", "wat", "wht", "whats",
    "are", "is", "who", "whos", "how", "many", "can", "you", "give", "find", "lookup",
    "pull", "up", "tell", "about", "for", "in", "on", "at", "of", "and", "or", "with",
    "a", "an", "please", "hey", "yo", "let", "lets", "get", "check", "out", "their", "his",
    "they", "them", "have", "has", "did", "does", "do", "was", "were", "be", "mean", "means",
    "define", "definition", "explain", "meaning"
]);

// 2. ACTIVE CLOCK / WEEK SIMULATOR PRESETS (For testing "today", "this week", "last week", "next week", Bye Weeks)
export const ACTIVE_CLOCK_PRESETS = [
    {
        id: "2025-w8-wed",
        shortLabel: "Wk 8 · Wed Oct 15 (Mid-Week)",
        label: "2025 Season · Week 8 (Wed, Oct 15, 2025 — Mid-Week)",
        season: 2025,
        week: 8,
        date: "2025-10-15",
        dayLabel: "Wed, Oct 15, 2025"
    },
    {
        id: "2025-w8-sat",
        shortLabel: "Wk 8 · Sat Oct 18 (Game Day)",
        label: "2025 Season · Week 8 (Sat, Oct 18, 2025 — Game Day)",
        season: 2025,
        week: 8,
        date: "2025-10-18",
        dayLabel: "Sat, Oct 18, 2025"
    },
    {
        id: "2025-w6-sat",
        shortLabel: "Wk 6 · Sat Oct 4 (SU Bye Week)",
        label: "2025 Season · Week 6 (Sat, Oct 4, 2025 — Southern Bye Week)",
        season: 2025,
        week: 6,
        date: "2025-10-04",
        dayLabel: "Sat, Oct 4, 2025"
    },
    {
        id: "2025-w14-sat",
        shortLabel: "Wk 14 · Sat Nov 29 (Bayou Classic)",
        label: "2025 Season · Week 14 (Sat, Nov 29, 2025 — Bayou Classic)",
        season: 2025,
        week: 14,
        date: "2025-11-29",
        dayLabel: "Sat, Nov 29, 2025"
    },
    {
        id: "2025-w15-sat",
        shortLabel: "Wk 15 · Sat Dec 6 (SWAC Title)",
        label: "2025 Season · Week 15 (Sat, Dec 6, 2025 — SWAC Championship)",
        season: 2025,
        week: 15,
        date: "2025-12-06",
        dayLabel: "Sat, Dec 6, 2025"
    },
    {
        id: "2026-w1-wed",
        shortLabel: "2026 Wk 1 · Wed Sep 2",
        label: "2026 Season · Week 1 (Wed, Sep 2, 2026 — Upcoming Slate)",
        season: 2026,
        week: 1,
        date: "2026-09-02",
        dayLabel: "Wed, Sep 2, 2026"
    }
];

export const DEFAULT_ACTIVE_CLOCK = ACTIVE_CLOCK_PRESETS[0];

// 3. HBCU CLASSICS, RIVALRIES & TITLE GAMES REGISTRY (Backed by real 2025 schedule facts)
export const CLASSICS_CATALOG = [
    {
        id: "labor-day-classic",
        name: "Labor Day Classic",
        aliases: ["labor day classic", "labor day game", "pvamu vs tsu", "tsu vs pvamu"],
        teamIds: ["swacpvamu", "swactsu"],
        week2025: 1,
        date2025: "2025-08-30",
        venue: "Shell Energy Stadium (Houston, TX)",
        route2025: "/game/W1pvamutsu",
        winnerExportId: "swacpvamu",
        winnerName: "Prairie View A&M",
        loserName: "Texas Southern",
        winnerScore: 22,
        loserScore: 21,
        summaryNote: "Prairie View A&M edged Texas Southern 22–21 at Shell Energy Stadium in Houston to open the 2025 SWAC West slate."
    },
    {
        id: "bayou-classic",
        name: "Bayou Classic",
        aliases: ["bayou classic", "the bayou classic", "southern vs grambling", "grambling vs southern"],
        teamIds: ["swacsu", "swacgsu"],
        week2025: 14,
        date2025: "2025-11-29",
        venue: "Caesars Superdome (New Orleans, LA)",
        route2025: "/game/W14sugsu",
        winnerExportId: "swacsu",
        winnerName: "Southern",
        loserName: "Grambling State",
        winnerScore: 28,
        loserScore: 27,
        summaryNote: "Southern defeated Grambling State 28–27 in a one-point thriller inside the Caesars Superdome in Week 14."
    },
    {
        id: "magic-city-classic",
        name: "Magic City Classic",
        aliases: ["magic city classic", "magic city", "asu vs aamu", "aamu vs asu", "bama state vs aamu"],
        teamIds: ["swacasu", "swacaamu"],
        week2025: 9,
        date2025: "2025-10-25",
        venue: "Legion Field (Birmingham, AL)",
        route2025: "/game/W9aamuasu",
        winnerExportId: "swacasu",
        winnerName: "Alabama State",
        loserName: "Alabama A&M",
        winnerScore: 56,
        loserScore: 13,
        summaryNote: "Alabama State rolled past Alabama A&M 56–13 at Legion Field in Birmingham for its 4th consecutive Magic City Classic victory."
    },
    {
        id: "soul-bowl",
        name: "The Soul Bowl (Capital City Classic)",
        aliases: ["soul bowl", "the soul bowl", "capital city classic", "alcorn vs jsu", "jsu vs alcorn", "alcorn vs jackson state"],
        teamIds: ["swacjsu", "swacalc"],
        week2025: 13,
        date2025: "2025-11-22",
        venue: "Veterans Memorial Stadium (Jackson, MS)",
        route2025: "/game/alcjsu25",
        winnerExportId: "swacjsu",
        winnerName: "Jackson State",
        loserName: "Alcorn State",
        winnerScore: 27,
        loserScore: 21,
        summaryNote: "Jackson State held off Alcorn State 27–21 at Veterans Memorial Stadium in Week 13."
    },
    {
        id: "florida-classic",
        name: "Florida Blue Florida Classic",
        aliases: ["florida classic", "the florida classic", "famu vs bcu", "bcu vs famu", "famu vs bethune"],
        teamIds: ["swacbcu", "swacfamu"],
        week2025: 13,
        date2025: "2025-11-22",
        venue: "Camping World Stadium (Orlando, FL)",
        route2025: "/game/W13famubcu",
        winnerExportId: "swacbcu",
        winnerName: "Bethune-Cookman",
        loserName: "Florida A&M",
        winnerScore: 38,
        loserScore: 34,
        summaryNote: "Bethune-Cookman defeated rival Florida A&M 38–34 at Camping World Stadium in Orlando."
    },
    {
        id: "state-fair-classic",
        name: "State Fair Classic",
        aliases: ["state fair classic", "cotton bowl classic", "pvamu vs grambling", "grambling vs pvamu"],
        teamIds: ["swacpvamu", "swacgsu"],
        week2025: 5,
        date2025: "2025-09-27",
        venue: "Cotton Bowl / Dallas, TX",
        route2025: "/game/W5gsupvamu",
        winnerExportId: "swacpvamu",
        winnerName: "Prairie View A&M",
        loserName: "Grambling State",
        winnerScore: 28,
        loserScore: 13,
        summaryNote: "Prairie View A&M defeated Grambling State 28–13 in Dallas during Week 5."
    },
    {
        id: "orange-blossom-classic",
        name: "Orange Blossom Classic",
        aliases: ["orange blossom classic", "obc", "howard vs famu", "famu vs howard"],
        teamIds: ["meachu", "swacfamu"],
        week2025: 1,
        date2025: "2025-08-30",
        venue: "Hard Rock Stadium (Miami Gardens, FL)",
        route2025: "/game/W0hufamu",
        winnerExportId: "meachu",
        winnerName: "Howard",
        loserName: "Florida A&M",
        winnerScore: 10,
        loserScore: 9,
        summaryNote: "Howard edged Florida A&M 10–9 at Hard Rock Stadium in Miami Gardens in Week 1."
    },
    {
        id: "southern-heritage-classic",
        name: "Southern Heritage Classic",
        aliases: ["southern heritage classic", "memphis classic", "alcorn vs uapb", "uapb vs alcorn"],
        teamIds: ["swacuapb", "swacalc"],
        week2025: 5,
        date2025: "2025-09-27",
        venue: "Simmons Bank Liberty Stadium (Memphis, TN)",
        route2025: "/game/alcuapb25",
        winnerExportId: "swacuapb",
        winnerName: "Arkansas-Pine Bluff",
        loserName: "Alcorn State",
        winnerScore: 24,
        loserScore: 20,
        summaryNote: "Arkansas-Pine Bluff topped Alcorn State 24–20 at Simmons Bank Liberty Stadium in Memphis."
    },
    {
        id: "gulf-coast-challenge",
        name: "Gulf Coast Challenge",
        aliases: ["gulf coast challenge", "mobile classic", "jsu vs aamu", "aamu vs jsu"],
        teamIds: ["swacjsu", "swacaamu"],
        week2025: 6,
        date2025: "2025-10-04",
        venue: "Ladd-Peebles Stadium (Mobile, AL)",
        route2025: "/game/W6jsuaamu",
        winnerExportId: "swacjsu",
        winnerName: "Jackson State",
        loserName: "Alabama A&M",
        winnerScore: 57,
        loserScore: 24,
        summaryNote: "Jackson State defeated Alabama A&M 57–24 at Ladd-Peebles Stadium in Mobile."
    },
    {
        id: "morgan-howard-classic",
        name: "Morgan–Howard Classic",
        aliases: ["morgan howard classic", "morgan-howard classic", "howard vs morgan", "morgan vs howard"],
        teamIds: ["meachu", "meacmsu"],
        week2025: 9,
        date2025: "2025-10-25",
        venue: "Greene Stadium (Washington, DC)",
        route2025: "/game/W9msuhu",
        winnerExportId: "meachu",
        winnerName: "Howard",
        loserName: "Morgan State",
        winnerScore: 33,
        loserScore: 27,
        summaryNote: "Howard defeated rival Morgan State 33–27 at Greene Stadium in Week 9."
    },
    {
        id: "turkey-day-classic",
        name: "Turkey Day Classic",
        aliases: ["turkey day classic", "asu vs tuskegee", "tuskegee classic"],
        teamIds: ["swacasu"],
        week2025: 14,
        date2025: "2024-11-28",
        venue: "ASU Stadium (Montgomery, AL)",
        route2025: "/teams/alabama-state/wiki",
        winnerExportId: "swacasu",
        winnerName: "Alabama State",
        loserName: "Tuskegee",
        winnerScore: 34,
        loserScore: 6,
        summaryNote: "The Turkey Day Classic (first played in 1924) is the nation's oldest Black college football classic; ASU defeated Tuskegee 34–6 in the 100th milestone edition."
    },
    {
        id: "swac-championship",
        name: "2025 SWAC Championship Game",
        aliases: ["swac championship", "swac title game", "swac champ game", "who won the swac", "swac champion"],
        teamIds: ["swacpvamu", "swacjsu"],
        week2025: 15,
        date2025: "2025-12-06",
        venue: "Veterans Memorial Stadium (Jackson, MS)",
        route2025: "/game/W15pvamujsu",
        winnerExportId: "swacpvamu",
        winnerName: "Prairie View A&M",
        loserName: "Jackson State",
        winnerScore: 23,
        loserScore: 21,
        summaryNote: "Prairie View A&M upset Jackson State 23–21 on the road in Jackson to capture the 2025 SWAC Championship."
    },
    {
        id: "celebration-bowl",
        name: "Celebration Bowl (HBCU National Championship)",
        aliases: ["celebration bowl", "hbcu national championship", "national championship", "scsu vs pvamu", "pvamu vs scsu"],
        teamIds: ["meacscsu", "swacpvamu"],
        week2025: 16,
        date2025: "2025-12-13",
        venue: "Mercedes-Benz Stadium (Atlanta, GA)",
        route2025: "/game/W16scsupvamu",
        winnerExportId: "meacscsu",
        winnerName: "South Carolina State",
        loserName: "Prairie View A&M",
        winnerScore: 40,
        loserScore: 38,
        summaryNote: "South Carolina State outlasted Prairie View A&M in a 4OT thriller (38–38 end of regulation / 4OT classic) at Mercedes-Benz Stadium in Atlanta to claim the 2025 HBCU National Title."
    }
];

// 3b. THE HBCU GRIDIRON GLORY ANALYTICS & SCENARIO ENCYCLOPEDIA
// Original, platform-specific definitions covering our Why & Glory Engine, Situational Scenarios,
// Offensive & Defensive Spatial Grids, Roster Hub Intelligence, Coaching Analytics, and HBCU Culture.
export const METRIC_GLOSSARY = [
    // ─── I. PROPRIETARY GLORY & WHY ENGINE ──────────────────────────────────────
    {
        id: "glory-score",
        category: "GLORY ENGINE",
        name: "Glory Rating (0–100)",
        shortTitle: "GLORY RATING (0–100)",
        ghostText: "GLORY",
        persona: "The 5-Pillar Standard",
        aliases: [
            "glory", "glory score", "glory rating", "qb glory", "why glory", "why engine",
            "glory grades", "glory band", "5 pillars", "five pillars"
        ],
        formula: "IMPACT (30%) • DISRUPTION (22%) • EXECUTION (20%) • CONTEXT (20%) • CONSISTENCY (8%)",
        definition: "GridIron Glory's signature 0–100 composite grade. Unlike raw box-score totals that reward stat-padding in blowouts, Glory weighs five distinct pillars—adjusting every snap for opponent defensive strength, leverage downs, and sample-size shrinkage (k=6).",
        scenario: "A QB who throws for 195 yards with three 3rd-and-long conversions against Jackson State's top-ranked front grades higher in Glory than a 340-yard stat-pad in garbage time.",
        benchmark: "ELITE BAND: 75+ • STRONG: 62–74 • SWAC/MEAC MEAN: 54.5 • WEAK: <45",
        route: "/glory",
        targetIntentId: "PLAYERS_GLORY_SPOTLIGHT",
        relatedTerms: ["what is par", "what is why engine", "what is execution pillar"]
    },
    {
        id: "why-engine",
        category: "GLORY ENGINE",
        name: "The 'Why' Causal Engine & Cause Buckets",
        shortTitle: "THE 'WHY' ENGINE",
        ghostText: "WHY",
        persona: "The Causal Autopsy",
        aliases: [
            "why engine", "cause buckets", "why factors", "causal engine", "top driver",
            "top detractor", "hype persona", "game autopsy"
        ],
        formula: "9 CAUSE BUCKETS: SITUATIONAL • SUSTAINABILITY • DEFENSIVE WALL • SELF-INFLICTED • CONSISTENCY • EXPLOSIVENESS • COACHING • FIELD POSITION • EXTERNAL",
        definition: "Our post-game and season diagnostic engine that answers WHY a team won or lost. It ranks 18 underlying factors by net point delta and assigns a signature Persona (e.g., 'The Chain-Movers', 'The Ball Hawks', 'The Architect') to the decisive edge.",
        scenario: "When a team outgains an opponent by 120 yards but loses, the Why Engine isolates 'Self-Inflicted Damage' (Turnover Margin + Red Zone Meltdown) as the #1 detractor.",
        benchmark: "STRONG DRIVER: ≥ +1.2 IMPACT SCORE • FATAL DRAG: ≤ -1.5 IMPACT SCORE",
        route: "/glory",
        targetIntentId: "PLAYERS_GLORY_SPOTLIGHT",
        relatedTerms: ["what is glory score", "what is self inflicted damage", "what is predictability index"]
    },
    {
        id: "par",
        category: "GLORY ENGINE",
        name: "Points Above Replacement (PAR)",
        shortTitle: "POINTS ABOVE REPLACEMENT",
        ghostText: "PAR",
        persona: "The True Value Ledger",
        aliases: [
            "par", "par rank", "points above replacement", "par score", "par rating",
            "avg par", "par per game", "par/g", "replacement level"
        ],
        formula: "PAR = PLAYER NET SCORING VALUE − SWAC/MEAC REPLACEMENT STARTER BASELINE",
        definition: "Quantifies how many net scoreboard points an individual player adds over a full season compared to a replacement-level HBCU starter at the exact same position group.",
        scenario: "Allows direct cross-position value comparison—measuring whether a lockdown boundary cornerback adds more points to winning than a 900-yard rushing back.",
        benchmark: "1ST-TEAM ALL-CONF: +14.0 PAR • IMPACT STARTER: +6.0 PAR • REPLACEMENT: 0.0 PAR",
        route: "/players",
        targetIntentId: "PLAYERS_GLORY_SPOTLIGHT",
        relatedTerms: ["what is glory score", "what is epa", "what is success rate"]
    },

    // ─── II. CHAIN-MOVING & SCORING VALUE METRICS ───────────────────────────────
    {
        id: "success-rate",
        category: "CHAIN SUSTAINABILITY",
        name: "Success Rate (SR%)",
        shortTitle: "SUCCESS RATE (SR%)",
        ghostText: "SR%",
        persona: "The Chain-Movers",
        aliases: [
            "success rate", "sucess rate", "succes rate", "sr", "sr%", "play success",
            "play success rate", "scrimmage success", "staying on schedule", "on schedule"
        ],
        formula: "1ST DOWN: ≥50% OF YTG • 2ND DOWN: ≥70% OF YTG • 3RD/4TH DOWN: 100% OF YTG",
        definition: "The heartbeat of offensive sustainability. Measures the percentage of snaps that keep the offense 'on schedule' ahead of the chains, filtering out misleading 1-play fluke bombs.",
        scenario: "1st & 10 → 5+ yds is a Success. 2nd & 8 → 6+ yds is a Success. 3rd & 4 → 3 yds is a Failure because it forces a punt or 4th down.",
        benchmark: "HBCU ELITE: 45.0%+ • SWAC/MEAC AVG: 39.4% • STALLED OFFENSE: <34.0%",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is early down success", "what is epa", "what is third down efficiency"]
    },
    {
        id: "epa",
        category: "SCORING VALUE",
        name: "Expected Points Added (EPA)",
        shortTitle: "EXPECTED POINTS ADDED",
        ghostText: "EPA",
        persona: "The Scoreboard Economist",
        aliases: [
            "epa", "expected points", "expected points added", "epa per play", "epa/play",
            "net epa", "epa per dropback", "pass epa", "rush epa"
        ],
        formula: "EPA = EP(AFTER PLAY) − EP(BEFORE PLAY) BASED ON DOWN, DISTANCE & YARD LINE",
        definition: "Translates raw yardage into real scoreboard points. Every yard is not created equal: EPA prices each snap by how much it changes the offense's mathematical probability of scoring on that drive.",
        scenario: "A 5-yard run on 3rd & 4 at the opponent's 25-yard line adds +1.85 EPA (extends a scoring drive); a 5-yard run on 3rd & 15 at your own 20 loses -0.45 EPA (concedes a punt).",
        benchmark: "CHAMPIONSHIP OFFENSE: +0.15 EPA/PLAY • LOCKDOWN DEFENSE: -0.10 EPA/PLAY",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is success rate", "what is leverage weighted success", "what is par"]
    },
    {
        id: "early-down-success",
        category: "CHAIN SUSTAINABILITY",
        name: "Early-Down Efficiency (1st & 2nd Down)",
        shortTitle: "EARLY-DOWN EFFICIENCY",
        ghostText: "1ST&2ND",
        persona: "The Chain-Movers",
        aliases: [
            "early down", "early downs", "early down success", "early down efficiency",
            "first down efficiency", "1st and 2nd down", "staying ahead of chains"
        ],
        formula: "SUCCESS RATE ON 1ST & 2ND DOWN SNAPS ONLY",
        definition: "Measures how effectively an offense avoids 3rd-and-long traps by winning 1st and 2nd down. In SWAC/MEAC play, 74% of drives that convert at least two 1st downs without facing 3rd & 7+ result in points or flipped field position.",
        scenario: "An offense averaging 2nd & 4 can keep its entire run/RPO playbook open; an offense averaging 3rd & 9 becomes one-dimensional pass bait.",
        benchmark: "ELITE RHYTHM: 47%+ EARLY-DOWN SR • DANGER ZONE: <36%",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is success rate", "what is third down distance", "what is predictability index"]
    },
    {
        id: "yards-per-play",
        category: "CHAIN SUSTAINABILITY",
        name: "Yards Per Play (YPP)",
        shortTitle: "YARDS PER PLAY (YPP)",
        ghostText: "YPP",
        persona: "The Blur",
        aliases: [
            "ypp", "yards per play", "yds per play", "yds/play", "offensive pop",
            "yards per snap"
        ],
        formula: "TOTAL SCRIMMAGE YARDS (PASS + RUSH, NET OF SACKS) ÷ TOTAL SCRIMMAGE PLAYS",
        definition: "Tempo-neutral measure of raw offensive firepower per snap, stripping away pace-of-play distortions between fast hurry-up teams and slow huddle teams.",
        scenario: "A slow-tempo team scoring 28 points on 52 plays (6.4 YPP) is far more lethal per snap than an up-tempo offense needing 88 plays to gain the same yardage (4.1 YPP).",
        benchmark: "ELITE POP: 6.0+ YPP • SWAC/MEAC AVG: 5.1 YPP • FLAT-FOOTED: <4.4 YPP",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is explosive play rate", "what is success rate", "what is ypa"]
    },

    // ─── III. SITUATIONAL & LEVERAGE SCENARIOS ──────────────────────────────────
    {
        id: "third-down-efficiency",
        category: "MONEY DOWN SCENARIO",
        name: "3rd Down Efficiency & Avg Distance-to-Go",
        shortTitle: "3RD DOWN & DISTANCE",
        ghostText: "3RD",
        persona: "The Chain-Movers",
        aliases: [
            "3rd down", "third down", "third down efficiency", "3rd down conversion",
            "money down", "third down distance", "3rd down distance", "avg distance to go"
        ],
        formula: "3RD DOWN CONVERSIONS ÷ ATTEMPTS (PAIRED WITH AVG YARDS-TO-GO ON 3RD DOWN)",
        definition: "Evaluates drive-extending execution on the 'Money Down' alongside the average distance faced. Our model always pairs 3rd Down % with Average Yards-to-Go because 3rd & 2 and 3rd & 11 are completely different football scenarios.",
        scenario: "Converting 46% on 3rd down when your average distance is 3rd & 5.2 is sustainable; converting 45% via low-probability 3rd & 12 scrambles will regress.",
        benchmark: "ELITE CONVERSION: 44%+ • IDEAL AVG DISTANCE: ≤ 6.2 YDS TO GO",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is early down success", "what is short yardage", "what is fourth down aggression"]
    },
    {
        id: "fourth-down-aggression",
        category: "COACHING & LEVERAGE",
        name: "4th Down Go Rate & Aggression Over Expected",
        shortTitle: "4TH DOWN AGGRESSION",
        ghostText: "4TH",
        persona: "The Architect",
        aliases: [
            "4th down", "fourth down", "4th down go rate", "aggression over expected",
            "going for it", "fourth down goes", "4th down conversion", "coaching aggression"
        ],
        formula: "GO RATE IN PLUS TERRITORY (OPP 49 TO RED ZONE) WITH ≤4 YARDS TO GO",
        definition: "Tracks how often a coaching staff keeps the offense on the field in mathematically advantageous 4th-and-short situations rather than surrendering possession for minimal net punt yardage.",
        scenario: "Going for 4th & 2 at the opponent's 38-yard line carries +6.4% win probability over punting into the end zone for a 18-yard net gain.",
        benchmark: "AGGRESSIVE ARCHITECT: +12% OVER EXPECTED • CONSERVATIVE: PUNTING ON 4TH & ≤2 MIDFIELD",
        route: "/coaches",
        targetIntentId: "COACHES_ECOSYSTEM_HUB",
        relatedTerms: ["what is predictability index", "what is halftime adjustment", "what is short yardage"]
    },
    {
        id: "red-zone-efficiency",
        category: "SCORING FINISHING",
        name: "Red Zone Efficiency & TD Finishing Rate",
        shortTitle: "RED ZONE FINISHING",
        ghostText: "RZ%",
        persona: "The Finishers",
        aliases: [
            "red zone", "redzone", "red zone efficiency", "red zone td", "red zone scoring",
            "inside the 20", "finishing drives", "points per trip", "goal line"
        ],
        formula: "SCORING TRIPS (AND TD TRIPS) ÷ TOTAL DRIVES CROSSING THE OPPONENT 20-YARD LINE",
        definition: "Measures an offense's ability to cash in deep penetrations inside the opponent's 20-yard line—specifically separating 7-point touchdowns from 3-point field goal settlements or empty turnovers.",
        scenario: "Settling for three field goals instead of touchdowns inside the 15-yard line leaves 12 points on the grass—the #1 cause of upsets when a favorite outgains an underdog.",
        benchmark: "ELITE FINISHING: 85%+ SCORING / 64%+ TD RATE • MELTDOWN: <68% SCORING",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is bend dont break", "what is short yardage", "what is why engine"]
    },
    {
        id: "short-yardage-success",
        category: "TRENCH SCENARIO",
        name: "Short-Yardage & Power Success Rate",
        shortTitle: "SHORT-YARDAGE POWER",
        ghostText: "PWR",
        persona: "The Wall",
        aliases: [
            "short yardage", "short yardage success", "power success", "power success rate",
            "3rd and short", "4th and short", "goal line", "trench push", "and short"
        ],
        formula: "CONVERSION % ON 3RD/4TH DOWN WITH 1–2 YARDS TO GO + GOAL-LINE SNAPS (≤2 YD LINE)",
        definition: "Pure physical trench test. When everyone in the stadium knows a run is coming with 1 or 2 yards to gain, can the offensive line generate vertical displacement, or does the defensive front build a wall?",
        scenario: "Converting 3rd & 1 on the ground keeps clock-bleeding 4th-quarter drives alive; getting stuffed forces desperate punts.",
        benchmark: "BULLDOZER TRENCHES: 74%+ CONVERSION • STUFFED FRONT: <58%",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is stuffed run rate", "what is opportunity rate", "what is red zone"]
    },
    {
        id: "bend-dont-break",
        category: "DEFENSIVE SCENARIO",
        name: "Bend-Don't-Break Index (Defensive Red Zone Clamp)",
        shortTitle: "BEND-DON'T-BREAK",
        ghostText: "CLAMP",
        persona: "The Defensive Wall",
        aliases: [
            "bend dont break", "bend don't break", "defensive red zone", "points per drive allowed",
            "goal line stand", "red zone defense", "defensive wall"
        ],
        formula: "YARDS ALLOWED PER DRIVE VS. POINTS ALLOWED PER SCORING OPPORTUNITY INSIDE THE 25",
        definition: "Measures how fiercely a defense tightens once the field shrinks inside its own 25-yard line—forcing field goals, missed kicks, or 4th-down stops after surrendering between-the-20s yardage.",
        scenario: "A defense that gives up 380 yards but holds the opponent to 1-for-5 on Red Zone touchdowns wins the game in the compressed-field zone.",
        benchmark: "ELITE CLAMP: <3.4 PTS PER TRIP INSIDE 20 • BROKEN WALL: >5.1 PTS/TRIP",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is red zone", "what is havoc rate", "what is turnover margin"]
    },

    // ─── IV. PASSING, RUSHING & SPATIAL GRIDS ───────────────────────────────────
    {
        id: "pass-3x3-grid",
        category: "SPATIAL PASSING",
        name: "3×3 Pass Direction & Depth Heat Map",
        shortTitle: "3×3 PASS HEAT MAP",
        ghostText: "3×3",
        persona: "The Aerial Cartographer",
        aliases: [
            "3x3", "pass grid", "pass heat map", "passing heat map", "target depth",
            "short medium deep", "left middle right", "pass zones", "throwing map"
        ],
        formula: "3 DEPTHS (SHORT <10 • MEDIUM 10–19 • DEEP 20+ YDS) × 3 LANES (LEFT • MIDDLE • RIGHT)",
        definition: "Our 9-zone spatial passing matrix in Stat Lab and Deep Dive. Breaks down a quarterback's and receiver room's completion %, yards per attempt, and EPA across every sector of the field.",
        scenario: "Exposes whether a QB only throws outside-the-numbers hitches (Short Left/Right) or attacks the intermediate MOF (Medium Middle 10–19 yds).",
        benchmark: "DEEP SHOT (20+ YDS) CONF AVG: 36% COMP • INTERMEDIATE MOF ELITE: 62%+ COMP",
        route: "/stats/deep-dive",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is ypa", "what is pressure rate", "what is qb glory"]
    },
    {
        id: "rush-direction-zones",
        category: "SPATIAL RUSHING",
        name: "1×3 Rush Direction Lanes & Stuffed/Opportunity Rates",
        shortTitle: "RUSH LANES & STUFF RATE",
        ghostText: "LANES",
        persona: "The Ground Architect",
        aliases: [
            "rush lanes", "rushing lanes", "left middle right rushing", "stuffed",
            "stuffed rate", "stuffed carries", "opportunity rate", "opportunity carries",
            "yards per carry", "ypc"
        ],
        formula: "STUFFED: ≤0 YDS GAINED • OPPORTUNITY CARRY: ≥4 YARDS GAINED • EXPLOSIVE: ≥10 / ≥20 YDS",
        definition: "Splits every rushing attempt across Left, Middle, and Right creases while isolating offensive line blocking (Stuffed Rate ≤0 yds and Opportunity Rate ≥4 yds) from running back breakaway creation.",
        scenario: "An RB averaging 3.6 YPC behind an O-line with a 28% Stuffed Rate may still be elite if he turns his clean creases into 15+ yard chunk runs.",
        benchmark: "CLEAN CREASES: <16% STUFFED / 48%+ OPPORTUNITY RATE (≥4 YDS)",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is short yardage", "what is explosive play rate", "what is havoc rate"]
    },
    {
        id: "explosive-play-rate",
        category: "BIG PLAY THREAT",
        name: "Explosive Play Rate (Chunk Plays)",
        shortTitle: "EXPLOSIVE PLAY RATE",
        ghostText: "BOOM",
        persona: "The Lightning Bolt",
        aliases: [
            "explosive", "explosive play", "explosive plays", "explosive rate",
            "chunk plays", "big plays", "explosive drives", "20 yard plays"
        ],
        formula: "RUSHING SNAPS ≥10 YARDS (AND ≥20 YDS) + PASSING SNAPS ≥15 YARDS (AND ≥25 YDS) ÷ TOTAL PLAYS",
        definition: "Share of offensive snaps that generate instant chunk yardage. Sustaining 14-play drives in college football is difficult due to holding flags and missed assignments—explosive plays bypass the grind.",
        scenario: "In our 2025 SWAC/MEAC dataset, drives containing at least one explosive play score points 63% of the time vs. just 14% for drives with zero chunk plays.",
        benchmark: "LIGHTNING OFFENSE: 13.5%+ EXPLOSIVE RATE • LACKING POP: <8.5%",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is yards per play", "what is pass 3x3 grid", "what is negative play rate"]
    },

    // ─── V. DEFENSIVE DISRUPTION, TURNOVERS & SELF-INFLICTED DAMAGE ─────────────
    {
        id: "havoc-rate",
        category: "DEFENSIVE DISRUPTION",
        name: "Defensive Havoc Rate & Negative Play Rate",
        shortTitle: "DEFENSIVE HAVOC RATE",
        ghostText: "HAVOC",
        persona: "The Disruptors",
        aliases: [
            "havoc", "havoc rate", "defensive havoc", "disruption rate", "tfl",
            "tackles for loss", "negative play rate", "negative plays", "negative drives"
        ],
        formula: "HAVOC = (TFL + SACKS + FORCED FUMBLES + INT + PASS BREAKUPS) ÷ DEFENSIVE SNAPS",
        definition: "Measures how frequently a defense destroys an offensive play behind the line of scrimmage or attacks the football in the air. A single TFL or sack drops an offense's drive scoring probability by more than half.",
        scenario: "Putting an offense in 2nd & 14 via a 1st-down TFL forces predictable dropbacks where pass rushers can pin their ears back.",
        benchmark: "SWAC/MEAC ELITE FRONT: 14.5%+ HAVOC RATE • PASSIVE DEFENSE: <9.0%",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is pressure rate", "what is turnover margin", "what is bend dont break"]
    },
    {
        id: "pressure-rate",
        category: "PASS RUSH",
        name: "Pass Rush Pressure Rate & Sack Rate",
        shortTitle: "PASS RUSH PRESSURE",
        ghostText: "PRESS",
        persona: "The Disruptors",
        aliases: [
            "pressure", "pressure rate", "pass rush", "pass rush pressure", "hurries",
            "sack rate", "qb pressure", "sacks", "clean pocket"
        ],
        formula: "PRESSURE % = (SACKS + QB HURRIES + FORCED SCRAMBLES) ÷ PASS DROPBACKS",
        definition: "Captures how often the defensive front collapses the pocket on pass dropbacks. Across SWAC/MEAC quarterbacks in 2025, completion percentage drops by 21.4% and interception rate triples when pressured.",
        scenario: "Even when a pass rusher doesn't record a box-score sack, forcing an early back-foot throw on 3rd & 7 creates an incompletion or pick.",
        benchmark: "ELITE PASS RUSH: 32%+ PRESSURE • CLEAN POCKET O-LINE: <19% ALLOWED",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is havoc rate", "what is pass 3x3 grid", "what is qb glory"]
    },
    {
        id: "turnover-margin",
        category: "POSSESSION SWING",
        name: "Turnover Margin & Turnover Point Swing",
        shortTitle: "TURNOVER SWING",
        ghostText: "TAKE",
        persona: "The Ball Hawks",
        aliases: [
            "turnover", "turnovers", "turnover margin", "turnover swing", "takeaways",
            "giveaways", "ball hawks", "interceptions", "fumbles", "self inflicted"
        ],
        formula: "TAKEAWAYS (INT + FUMBLES RECOVERED) − GIVEAWAYS (WEIGHTED BY FIELD POSITION EPA)",
        definition: "Tracks net possession theft and the resulting scoreboard swing. Every turnover steals a possession from one sideline and gifts starting field position to the other—averaging a 4.2-point EPA swing per event.",
        scenario: "A pick-six or a fumble lost inside your own 25-yard line is an instant 7-to-10 point swing that can erase three quarters of yardage dominance.",
        benchmark: "BALL HAWK TIER: +1.0/GM (+11 SEASON) • SELF-INFLICTED NIGHTMARE: -1.0/GM",
        route: "/game-center",
        targetIntentId: "GAMECENTER_STANDINGS_RACE",
        relatedTerms: ["what is why engine", "what is hidden yardage", "what is penalty impact"]
    },

    // ─── VI. OFFICIATING, FIELD POSITION & COACHING TENDENCIES ──────────────────
    {
        id: "penalty-impact",
        category: "DISCIPLINE & FLAGS",
        name: "Penalty Impact & Drive Disruption by Flags",
        shortTitle: "PENALTY DRIVE DISRUPTION",
        ghostText: "FLAGS",
        persona: "The Disciplinarians / The Ghosts",
        aliases: [
            "penalty", "penalties", "flags", "penalty impact", "drive disruption flags",
            "officiating", "referee crew", "penalty leverage", "undisciplined"
        ],
        formula: "STALLED OFFENSIVE DRIVES (HOLDING / FALSE START) + EXTENDED OPPONENT DRIVES (DPI / ROUGHING)",
        definition: "Separates harmless 5-yard flags from drive-killing or drive-extending leverage penalties. Tracked both by team discipline and by officiating crew tendencies in our Officials Hub.",
        scenario: "A 10-yard offensive holding penalty on 1st & 10 drops drive conversion odds from 68% to 22%; a defensive pass interference on 3rd & 12 gifts an automatic 1st down.",
        benchmark: "DISCIPLINED: <45 PENALTY YDS/GM • HIGH-FLAG CREW: 16+ FLAGS PER GAME",
        route: "/officials",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is hidden yardage", "what is why engine", "what is consistency"]
    },
    {
        id: "hidden-yardage",
        category: "SPECIAL TEAMS & FIELD",
        name: "Hidden Yardage & Starting Field Position",
        shortTitle: "HIDDEN YARDAGE",
        ghostText: "FIELD",
        persona: "The Field Flippers",
        aliases: [
            "hidden yardage", "field position", "starting field position", "avg start field position",
            "long field drives", "short field", "special teams", "net punt"
        ],
        formula: "(TEAM AVG STARTING YARD LINE − OPP AVG STARTING YARD LINE) × TOTAL DRIVES",
        definition: "The invisible yardage won or lost between offensive series via punt exchanges, kick returns, touchbacks, and 4th-down stops. Starting at your own 38 instead of your own 22 over 12 drives equals +192 'free' yards.",
        scenario: "A team winning the starting field position battle by +8 yards per drive only needs 62 yards to score a touchdown while the opponent must march 78 yards.",
        benchmark: "DOMINANT FIELD EDGE: OWN 34+ AVG START • PINNED DEEP: OWN 23 OR WORSE",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is turnover margin", "what is penalty impact", "what is fourth down aggression"]
    },
    {
        id: "predictability-index",
        category: "COACHING TENDENCIES",
        name: "Predictability Index & Halftime Adjustment Score",
        shortTitle: "COACHING TENDENCIES",
        ghostText: "CHESS",
        persona: "The Architect",
        aliases: [
            "predictability", "predictability index", "halftime adjustment", "second half adjustment",
            "run pass tendency", "play calling", "coaching style", "performance variance", "consistency"
        ],
        formula: "RUN/PASS ENTROPY BY DOWN & DISTANCE + 2ND-HALF EPA DELTA VS. 1ST-HALF BASELINE",
        definition: "Evaluates play-calling disguise and locker-room adjustments. Predictability Index measures whether an offense telegraphs run on 1st & 10 or pass on 2nd & long; Halftime Adjustment measures 3rd-quarter EPA surge.",
        scenario: "If an offense runs the ball 84% of the time on 1st & 10, opposing linebackers trigger downhill immediately—creating a high Predictability penalty.",
        benchmark: "UNPREDICTABLE MIX: 48–55% BALANCED ENTROPY • ELITE 2H ADJUSTMENT: +0.18 EPA DELTA",
        route: "/coaches",
        targetIntentId: "COACHES_ECOSYSTEM_HUB",
        relatedTerms: ["what is fourth down aggression", "what is why engine", "what is early down success"]
    },

    // ─── VII. ROSTER INTELLIGENCE & HBCU CULTURE ────────────────────────────────
    {
        id: "roster-portal-intelligence",
        category: "ROSTER INTELLIGENCE",
        name: "Transfer Portal Rate, Tier Breakdown & Veterans %",
        shortTitle: "ROSTER & PORTAL INTEL",
        ghostText: "PORTAL",
        persona: "The Roster Builders",
        aliases: [
            "transfer rate", "transfer portal", "portal rate", "transfer tier", "p4 transfer",
            "g5 transfer", "fcs transfer", "juco", "veterans", "veteran pct", "upperclassmen",
            "experience score", "continuity"
        ],
        formula: "TRANSFER % (P4 • G5 • FCS • D2 • JUCO) + UPPERCLASS/VETERAN SHARE (JR • SR • GR)",
        definition: "Roster Hub's blueprint for how each of the 18 SWAC/MEAC programs is constructed—tracking whether a roster is built through high-school developmental continuity or immediate transfer portal infusions.",
        scenario: "Compares a veteran transfer-heavy contender (45%+ portal share with P4/G5 bounce-backs) against a homegrown upperclass developmental pipeline.",
        benchmark: "SWAC/MEAC AVG PORTAL SHARE: ~34% • VETERAN-HEAVY ROSTER: 55%+ JR/SR/GR",
        route: "/rosters",
        targetIntentId: "SCHOOLS_ROSTER_BREAKDOWN",
        relatedTerms: ["what is physical z-score", "what is recruiting pipeline", "what is par"]
    },
    {
        id: "roster-physical-geography",
        category: "ROSTER INTELLIGENCE",
        name: "Physical Z-Score Outliers & Recruiting Pipeline Miles",
        shortTitle: "SIZE Z-SCORES & PIPELINES",
        ghostText: "Z-SCORE",
        persona: "The Freaks & Pipelines",
        aliases: [
            "z-score", "z score", "size vs conference", "bmi", "body type", "physical outliers",
            "recruiting distance", "in state pct", "recruiting hotspots", "pipeline"
        ],
        formula: "Z = (POSITION GROUP AVG WEIGHT/HEIGHT − CONF MEAN) ÷ CONF STD DEV • HAVERSINE MILES FROM CAMPUS",
        definition: "Measures how a team's position groups stack up physically against the 18-team HBCU average (Z-Scores for Height, Weight, and BMI) alongside the geographic radius of their recruiting footprint.",
        scenario: "Identifies whether a team fields a +1.4 Z-Score massive offensive line recruited nationally (750+ avg miles) or speed-built local talent (<180 miles).",
        benchmark: "TRENCH GIANT UNIT: +1.0 Z-SCORE • LOCAL PIPELINE: >60% IN-STATE / <250 MILES",
        route: "/rosters/breakdown",
        targetIntentId: "SCHOOLS_ROSTER_BREAKDOWN",
        relatedTerms: ["what is transfer rate", "what is short yardage", "what is par"]
    },
    {
        id: "fifth-quarter-classics",
        category: "HBCU HERITAGE",
        name: "The Fifth Quarter & HBCU Classic Neutral-Site Culture",
        shortTitle: "FIFTH QUARTER & CLASSICS",
        ghostText: "5TH QTR",
        persona: "The Pageantry & Tradition",
        aliases: [
            "fifth quarter", "5th quarter", "zero quarter", "battle of the bands",
            "hbcu classic", "what is a classic", "celebration bowl", "swac meac"
        ],
        formula: "ZERO QUARTER FANFARE → HALFTIME FIELD SHOW → FIFTH QUARTER STAND BATTLE",
        definition: "In HBCU football, the game never ends when the 4th-quarter clock hits 0:00. The 'Fifth Quarter' is the post-game showdown where both marching bands face off in the stands trade-for-trade, while Classics turn neutral-site NFL/bowl stadiums into cultural homecomings.",
        scenario: "From the 68,000+ at the Bayou Classic in the Superdome and the Magic City Classic in Birmingham to the Celebration Bowl in Atlanta for the HBCU National Title.",
        benchmark: "18 PROGRAMS (12 SWAC + 6 MEAC) • 100+ YEARS OF CLASSIC TRADITION",
        route: "/schools/wiki",
        targetIntentId: "SCHOOLS_WIKI_TRADITIONS",
        relatedTerms: ["Who won the Bayou Classic?", "What is Alcorn's band name?", "Who won the Celebration Bowl?"]
    },

    // ─── VIII. GRANULAR PILLARS, PASS/RUN EFFICIENCY & GAME-STATE SCENARIOS ────
    {
        id: "glory-five-pillars",
        category: "GLORY ARCHITECTURE",
        name: "The 5 Glory Pillars & Confidence Shrinkage (k=6)",
        shortTitle: "5 GLORY PILLARS & SHRINKAGE",
        ghostText: "PILLAR",
        persona: "The Glory Standard",
        aliases: [
            "glory pillars", "five pillars", "5 pillars", "execution pillar", "impact pillar",
            "disruption pillar", "context pillar", "consistency pillar", "shrinkage", "confidence shrinkage"
        ],
        formula: "EXECUTION (20–30%) + IMPACT (25–30%) + DISRUPTION (20–22%) + CONTEXT (10–20%) + CONSISTENCY (8–15%)",
        definition: "Every Glory Score is built on five non-overlapping pillars: Execution (down-to-down efficiency), Impact (scoring & chunk value), Disruption (havoc/sack avoidance or creation), Context (opponent & leverage adjustment), and Consistency (low game-to-game variance), stabilized by empirical Bayes shrinkage (k=6 games).",
        scenario: "A backup QB who goes 4-for-4 for 80 yards in one appearance has his raw 98.0 grade pulled toward the SWAC/MEAC conference mean (54.52) via k=6 shrinkage until he logs starter volume.",
        benchmark: "SHRINKAGE PRIOR: 54.52 CONF MEAN (k=6 GAMES) • FULL WEIGHT AT 8+ STARTS",
        route: "/players",
        targetIntentId: "PLAYERS_GLORY_SPOTLIGHT",
        relatedTerms: ["what is qb glory", "what is par", "what is why engine"]
    },
    {
        id: "ypa-air-yards-passing",
        category: "PASSING EFFICIENCY",
        name: "Yards Per Attempt (YPA), Completion % & Deep Shot Rate",
        shortTitle: "YPA & VERTICAL PASSING",
        ghostText: "YPA",
        persona: "The Air Raid / Vertical Threat",
        aliases: [
            "ypa", "yards per attempt", "completion percentage", "completion pct", "comp pct",
            "deep ball", "deep pass", "vertical passing", "pass efficiency", "passing efficiency",
            "yards per completion", "ypc"
        ],
        formula: "YPA = TOTAL PASSING YARDS ÷ PASS ATTEMPTS (COMBINING COMP % × YARDS PER COMPLETION)",
        definition: "The foundational measure of passing efficiency. Completion percentage alone can be inflated by 2-yard bubble screens; Yards Per Attempt (YPA) rewards quarterbacks who push the ball downfield into the Intermediate (10–19) and Deep (20+) tiers while protecting accuracy.",
        scenario: "A QB completing 72% on swing passes at 5.4 YPA stalls out on 12-play drives, whereas a QB at 63% and 8.6 YPA flips the field in three throws.",
        benchmark: "SWAC/MEAC ELITE PASSER: 8.2+ YPA & 62%+ COMP • DINK-AND-DUNK: <6.0 YPA",
        route: "/stats/deep-dive",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is pass 3x3 grid", "what is pressure rate", "what is qb glory"]
    },
    {
        id: "pass-defense-shutdown",
        category: "COVERAGE DEFENSE",
        name: "Pass Defense Efficiency & Lockdown Coverage",
        shortTitle: "PASS DEFENSE EFFICIENCY",
        ghostText: "LOCK",
        persona: "The Shutdown",
        aliases: [
            "pass defense", "pass defense efficiency", "the shutdown", "coverage", "secondary",
            "db lockdown", "pass breakups", "pbu", "interception rate", "opp comp pct"
        ],
        formula: "OPP PASS EPA/DROPBACK + PASS BREAKUP RATE (PBU + INT ÷ TARGETS) + DEEP 20+ DENIAL",
        definition: "Evaluates how effectively a secondary erases throwing windows, forces tight-window incompletions, and caps vertical 20+ yard shots. Powers 'The Shutdown' persona in our Why & Glory Engine.",
        scenario: "When a defense holds an opponent under 52% completion and zero deep completions over 20 yards, the opposing offense becomes one-dimensional.",
        benchmark: "THE SHUTDOWN TIER: <52% OPP COMP & <5.8 OPP YPA • VULNERABLE SECONDARY: >7.8 YPA",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is pressure rate", "what is havoc rate", "what is turnover margin"]
    },
    {
        id: "run-defense-wall",
        category: "FRONT SEVEN DEFENSE",
        name: "Run Defense Efficiency & Line-of-Scrimmage Wall",
        shortTitle: "RUN DEFENSE WALL",
        ghostText: "WALL",
        persona: "The Wall",
        aliases: [
            "run defense", "run defense efficiency", "the wall", "stopping the run",
            "rush defense", "yards per carry allowed", "ypc allowed", "front seven"
        ],
        formula: "OPP RUSH SUCCESS RATE + DEFENSIVE STUFF RATE (≤0 YDS) + SHORT-YARDAGE STOP %",
        definition: "Measures how a defensive front seven controls the line of scrimmage—resetting the line backwards on early downs and slamming the door on 3rd & short. Powers 'The Wall' persona in our Why & Glory Engine.",
        scenario: "Holding an opponent to 2.8 yards per carry and a 26% defensive stuff rate forces their quarterback into 3rd & 8+ passing situations all afternoon.",
        benchmark: "THE WALL TIER: <3.3 YPC ALLOWED & 24%+ STUFFS • LEAKY FRONT: >4.8 YPC ALLOWED",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is stuff rate", "what is short yardage", "what is havoc rate"]
    },
    {
        id: "scoring-drives-mix",
        category: "DRIVE OUTCOMES",
        name: "Scoring Drives %, Drive Result Mix & 3-and-Out Rate",
        shortTitle: "DRIVE RESULT MIX",
        ghostText: "DRIVES",
        persona: "The Finishers",
        aliases: [
            "scoring drives", "drive efficiency", "three and out", "3 and out", "3-and-out",
            "stalled drives", "drive mix", "points per drive", "ppd"
        ],
        formula: "SCORING DRIVES % = (TD DRIVES + FG DRIVES) ÷ TOTAL OFFENSIVE DRIVES (EXCL. END-OF-HALF KNEELS)",
        definition: "Breaks down every offensive possession into its terminal outcome: Touchdown, Field Goal Attempt, Punt (including 3-and-Outs), Turnover, or Turnover on Downs.",
        scenario: "Avoids misleading total-yardage stats: an offense that goes 3-and-out on 40% of its possessions leaves its defense exhausted on the field for 36+ minutes of game clock.",
        benchmark: "ELITE OFFENSE: 42%+ SCORING DRIVES & <20% 3-AND-OUT • STALLED: >35% 3-AND-OUT",
        route: "/stats",
        targetIntentId: "STATLAB_PASSING_RUSHING",
        relatedTerms: ["what is red zone efficiency", "what is success rate", "what is explosive play rate"]
    },
    {
        id: "leverage-garbage-time",
        category: "GAME-STATE CONTEXT",
        name: "Leverage Weighting, Clutch Snaps & Garbage-Time Filter",
        shortTitle: "LEVERAGE & GARBAGE TIME",
        ghostText: "CLUTCH",
        persona: "The Closer",
        aliases: [
            "garbage time", "leverage", "high leverage", "clutch", "win probability",
            "wp", "fourth quarter", "4th quarter", "close game", "one score game"
        ],
        formula: "COMPETITIVE WIN PROBABILITY FILTER (SCORE MARGIN ≤16 IN 3Q, ≤11 IN 4Q)",
        definition: "Separates competitive football from stat-padding when a game is already decided. Snaps in 1-score 4th-quarter situations receive maximum leverage weight in Glory and PAR; 4th-quarter snaps up or down by 28+ points Against backups are down-weighted as Garbage Time.",
        scenario: "Throwing for 140 yards against prevent defense down 38–7 in the final 6 minutes does not boost a quarterback's Glory Score or PAR.",
        benchmark: "HIGH LEVERAGE: 1-SCORE MARGIN IN 2H/OT • GARBAGE TIME: >24 PT MARGIN IN 4Q",
        route: "/game-center",
        targetIntentId: "PLAYERS_GLORY_SPOTLIGHT",
        relatedTerms: ["what is par", "what is qb glory", "what is third down efficiency"]
    },
    {
        id: "tiebreaker-standings-logic",
        category: "STANDINGS & TITLE RACE",
        name: "SWAC/MEAC Tiebreaker Trace, Magic Number & Games Back",
        shortTitle: "TIEBREAKER & TITLE MATH",
        ghostText: "TITLE",
        persona: "The Contenders",
        aliases: [
            "tiebreaker", "tiebreakers", "games back", "magic number", "clinch",
            "elimination", "head to head", "division race", "standings math"
        ],
        formula: "1. HEAD-TO-HEAD → 2. DIVISION RECORD → 3. COMMON OPPONENTS → 4. CONF POINT DIFFERENTIAL",
        definition: "Game Center Standings doesn't just sort by win percentage—it runs the official SWAC East/West and MEAC multi-team tiebreaker cascade and outputs a human-readable Tiebreaker Trace explaining why Team A holds the #1 seed over Team B.",
        scenario: "When two teams finish 6–2 in conference play, our Tiebreaker Trace immediately flags the head-to-head winner (e.g., Jackson State's tiebreaker edge or SC State's 5–0 MEAC sweep).",
        benchmark: "SWAC: EAST CHAMPION VS WEST CHAMPION → MEAC vs SWAC IN CELEBRATION BOWL",
        route: "/game-center/standings",
        targetIntentId: "GAMECENTER_STANDINGS_RACE",
        relatedTerms: ["What is South Carolina State's record?", "Who won the Celebration Bowl?", "what is fifth quarter"]
    }
];

// 3C. FOOTBALL VERNACULAR INDEX — Translates everyday fan shorthand into canonical leaderboard & counting stats
//     e.g., "Week 10 passing leaders" -> Passing Yards (passing_yards) for Week 10
//     e.g., "leading rushers"         -> Rushing Yards (rushing_yards)
//     e.g., "most picks"              -> Interceptions (interceptions)
export const FOOTBALL_VERNACULAR_INDEX = [
    // ─── PLAYER LEADERBOARDS (OFFENSE) ──────────────────────────────────────────
    {
        id: "vernacular_passing_yards",
        entityScope: "PLAYER",
        shortLabel: "PASSING YARDS",
        vernacularRule: "In football vernacular, 'passing leaders' or 'top passers' without a specific rate qualifier always defaults to gross Passing Yards (YDS).",
        leadersCategoryId: "passing",
        weeklyBoardId: "passing_yards",
        seasonBoardId: "passing_yards",
        unitWeekly: "YDS",
        unitSeason: "YDS",
        ghostText: "PASS",
        phrases: [
            "passing leaders", "pass leaders", "passing yard leaders", "passing yards leaders",
            "leading passers", "top passers", "most passing yards", "who leads in passing",
            "passing leader", "top qb", "top qbs", "qb leaders", "air leaders", "most pass yards"
        ],
        conceptTrigger: { statTag: "stat:passing", requiresLeaderTag: true },
        relatedQueries: ["Week 10 rushing leaders", "Week 10 receiving leaders", "2025 passing leaders"]
    },
    {
        id: "vernacular_rushing_yards",
        entityScope: "PLAYER",
        shortLabel: "RUSHING YARDS",
        vernacularRule: "In football vernacular, 'rushing leaders' or 'leading rushers' defaults to Rushing Yards (YDS) on the ground.",
        leadersCategoryId: "rushing",
        weeklyBoardId: "rushing_yards",
        seasonBoardId: "rushing_yards",
        unitWeekly: "YDS",
        unitSeason: "YDS",
        ghostText: "RUSH",
        phrases: [
            "rushing leaders", "rush leaders", "rushing yard leaders", "rushing yards leaders",
            "leading rushers", "top rushers", "most rushing yards", "who leads in rushing",
            "rushing leader", "ground leaders", "top running backs", "rb leaders", "most rush yards"
        ],
        conceptTrigger: { statTag: "stat:rushing", requiresLeaderTag: true },
        relatedQueries: ["Week 10 passing leaders", "Week 10 receiving leaders", "2025 rushing leaders"]
    },
    {
        id: "vernacular_receiving_yards",
        entityScope: "PLAYER",
        shortLabel: "RECEIVING YARDS",
        vernacularRule: "In football vernacular, 'receiving leaders' or 'top receivers' defaults to Receiving Yards (YDS), whereas 'most catches' maps to Receptions (REC).",
        leadersCategoryId: "receiving",
        weeklyBoardId: "receiving_yards",
        seasonBoardId: "receiving_yards",
        unitWeekly: "YDS",
        unitSeason: "YDS",
        ghostText: "REC",
        phrases: [
            "receiving leaders", "receiving yard leaders", "receiving yards leaders",
            "leading receivers", "top receivers", "top wideouts", "wr leaders",
            "most receiving yards", "who leads in receiving", "receiving leader"
        ],
        conceptTrigger: { statTag: "stat:receiving", requiresLeaderTag: true },
        relatedQueries: ["Week 10 reception leaders", "Week 10 passing leaders", "2025 receiving leaders"]
    },
    {
        id: "vernacular_receptions",
        entityScope: "PLAYER",
        shortLabel: "RECEPTIONS (CATCHES)",
        vernacularRule: "In football vernacular, 'most catches' or 'reception leaders' maps to total Receptions (REC) rather than receiving yardage.",
        leadersCategoryId: null,
        weeklyBoardId: "receptions",
        seasonBoardId: "receptions",
        unitWeekly: "REC",
        unitSeason: "REC/G",
        ghostText: "CATCH",
        phrases: [
            "reception leaders", "receptions leaders", "most receptions", "most catches",
            "catch leaders", "leading in catches", "who has the most catches"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 receiving leaders", "Week 10 passing leaders", "2025 receiving leaders"]
    },
    {
        id: "vernacular_total_offense",
        entityScope: "PLAYER",
        shortLabel: "TOTAL OFFENSE YARDS",
        vernacularRule: "In football vernacular, 'total offense leaders' combines a player's Passing Yards + Rushing Yards.",
        leadersCategoryId: null,
        weeklyBoardId: "total_offense",
        seasonBoardId: "total_offense",
        unitWeekly: "YDS",
        unitSeason: "YDS/G",
        ghostText: "TOT",
        phrases: [
            "total offense leaders", "total yards leaders", "most total yards",
            "dual threat leaders", "all offense leaders"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 passing leaders", "Week 10 all-purpose leaders", "2025 passing leaders"]
    },
    {
        id: "vernacular_all_purpose",
        entityScope: "PLAYER",
        shortLabel: "ALL-PURPOSE YARDS",
        vernacularRule: "In football vernacular, 'all-purpose leaders' combines Rushing + Receiving + Kick/Punt Return Yards.",
        leadersCategoryId: null,
        weeklyBoardId: "all_purpose",
        seasonBoardId: "all_purpose",
        unitWeekly: "YDS",
        unitSeason: "YDS/G",
        ghostText: "ALL",
        phrases: [
            "all purpose leaders", "all-purpose leaders", "all purpose yards",
            "all-purpose yards leaders", "most all purpose yards"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 rushing leaders", "Week 10 receiving leaders", "Week 10 touchdown leaders"]
    },
    {
        id: "vernacular_touchdowns",
        entityScope: "PLAYER",
        shortLabel: "TOUCHDOWNS SCORED",
        vernacularRule: "In football vernacular, 'touchdown leaders' or 'most TDs' maps to non-passing Touchdowns Scored (Rushing + Receiving + Return TDs).",
        leadersCategoryId: null,
        weeklyBoardId: "touchdowns",
        seasonBoardId: "touchdowns",
        unitWeekly: "TD",
        unitSeason: "TD/G",
        ghostText: "TD",
        phrases: [
            "touchdown leaders", "td leaders", "most touchdowns", "most tds",
            "scoring leaders", "who scored the most touchdowns"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 rushing leaders", "Week 10 receiving leaders", "Week 10 passing leaders"]
    },

    // ─── PLAYER LEADERBOARDS (DEFENSE) ──────────────────────────────────────────
    {
        id: "vernacular_tackles",
        entityScope: "PLAYER",
        shortLabel: "TOTAL TACKLES",
        vernacularRule: "In football vernacular, 'tackle leaders' or 'leading tacklers' defaults to Total Tackles (Solo + Assisted).",
        leadersCategoryId: "tackles",
        weeklyBoardId: "tackles",
        seasonBoardId: "tackles",
        unitWeekly: "TKL",
        unitSeason: "TKL",
        ghostText: "TKL",
        phrases: [
            "tackle leaders", "tackles leaders", "leading tacklers", "top tacklers",
            "most tackles", "who leads in tackles", "tackling leaders"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 sack leaders", "Week 10 tfl leaders", "Week 10 interception leaders"]
    },
    {
        id: "vernacular_tfl",
        entityScope: "PLAYER",
        shortLabel: "TACKLES FOR LOSS (TFL)",
        vernacularRule: "In football vernacular, 'TFL leaders' tracks Tackles For Loss behind the line of scrimmage.",
        leadersCategoryId: null,
        weeklyBoardId: "tackles_for_loss",
        seasonBoardId: "tackles_for_loss",
        unitWeekly: "TFL",
        unitSeason: "TFL/G",
        ghostText: "TFL",
        phrases: [
            "tfl leaders", "tackles for loss leaders", "most tfls",
            "most tackles for loss", "leading in tfl"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 sack leaders", "Week 10 tackle leaders", "what is havoc rate"]
    },
    {
        id: "vernacular_sacks",
        entityScope: "PLAYER",
        shortLabel: "DEFENSIVE SACKS",
        vernacularRule: "In football vernacular, 'sack leaders' or 'pass rush leaders' defaults to quarterback Sacks (SCK).",
        leadersCategoryId: "sacks",
        weeklyBoardId: "sacks",
        seasonBoardId: "sacks",
        unitWeekly: "SCK",
        unitSeason: "SCK",
        ghostText: "SACK",
        phrases: [
            "sack leaders", "sacks leaders", "most sacks", "leading sackers",
            "pass rush leaders", "who leads in sacks", "top pass rushers"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 tfl leaders", "Week 10 tackle leaders", "Week 10 interception leaders"]
    },
    {
        id: "vernacular_interceptions",
        entityScope: "PLAYER",
        shortLabel: "INTERCEPTIONS (PICKS)",
        vernacularRule: "In football vernacular, 'interception leaders', 'pick leaders', or 'ball hawks' maps to defensive Interceptions (INT).",
        leadersCategoryId: "interceptions",
        weeklyBoardId: "interceptions",
        seasonBoardId: "interceptions",
        unitWeekly: "INT",
        unitSeason: "INT",
        ghostText: "INT",
        phrases: [
            "interception leaders", "interceptions leaders", "int leaders",
            "pick leaders", "most interceptions", "most picks", "who leads in interceptions"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 pass breakup leaders", "Week 10 sack leaders", "Week 10 tackle leaders"]
    },
    {
        id: "vernacular_pbu",
        entityScope: "PLAYER",
        shortLabel: "PASS BREAKUPS (PBU)",
        vernacularRule: "In football vernacular, 'PBU leaders' tracks deflected passes in coverage.",
        leadersCategoryId: null,
        weeklyBoardId: "pass_breakups",
        seasonBoardId: "pass_breakups",
        unitWeekly: "PBU",
        unitSeason: "PBU/G",
        ghostText: "PBU",
        phrases: [
            "pass breakup leaders", "pbu leaders", "most pass breakups", "most pbus"
        ],
        conceptTrigger: null,
        relatedQueries: ["Week 10 interception leaders", "Week 10 sack leaders", "what is pass defense efficiency"]
    },

    // ─── TEAM LEADERBOARDS ──────────────────────────────────────────────────────
    {
        id: "vernacular_team_scoring_offense",
        entityScope: "TEAM",
        shortLabel: "TEAM SCORING OFFENSE",
        vernacularRule: "In football vernacular, 'best scoring offense' or 'highest scoring team' maps to Points Per Game (PTS/G).",
        leadersCategoryId: null,
        weeklyBoardId: "points",
        seasonBoardId: "points_per_game",
        unitWeekly: "PTS",
        unitSeason: "PTS/G",
        ghostText: "PTS",
        phrases: [
            "best scoring offense", "highest scoring team", "most points per game",
            "team scoring leaders", "top scoring team", "top scoring offense"
        ],
        conceptTrigger: null,
        relatedQueries: ["best scoring defense", "2025 passing leaders", "2025 rushing leaders"]
    },
    {
        id: "vernacular_team_scoring_defense",
        entityScope: "TEAM",
        shortLabel: "TEAM SCORING DEFENSE",
        vernacularRule: "In football vernacular, 'best scoring defense' or 'stingiest defense' maps to lowest Points Allowed Per Game.",
        leadersCategoryId: null,
        weeklyBoardId: "points_allowed",
        seasonBoardId: "points_allowed_per_game",
        unitWeekly: "PTS ALLOWED",
        unitSeason: "PTS/G ALLOWED",
        ghostText: "DEF",
        phrases: [
            "best scoring defense", "fewest points allowed", "stingiest defense",
            "best defense in the swac", "top scoring defense"
        ],
        conceptTrigger: null,
        relatedQueries: ["best scoring offense", "2025 sack leaders", "2025 tackle leaders"]
    }
];

// 4. EXTRA SCHOOL ALIASES & SLANG (Merged with teams.json fields)
const CUSTOM_TEAM_ALIASES = {
    alcorn: [
        "alcorn", "alcorn state", "alcorns", "alcn", "swacalc", "swacalc25", "braves", "lorman",
        "the hill", "sounds of dyn-o-mite", "dynomite", "sod", "spinks", "casem", "mcnair"
    ],
    "alabama-am": [
        "aamu", "alabama a&m", "alabama am", "bama a&m", "bama am", "swacaamu", "swacaamu25", "normal",
        "louis crews", "marching maroon", "mmw", "stallworth", "mathis", "aqeel glass"
    ],
    "alabama-state": [
        "alabama state", "bama state", "bama st", "swacasu", "swacasu25", "hornets", "montgomery",
        "mighty marching hornets", "mmh", "hornet stadium"
    ],
    "bethune-cookman": [
        "bcu", "bethune", "bethune cookman", "bethune-cookman", "cookman", "swacbcu", "swacbcu25",
        "wildcats", "daytona", "marching wildcats", "the pride"
    ],
    "florida-am": [
        "famu", "florida a&m", "florida am", "swacfamu", "swacfamu25", "rattlers", "tallahassee",
        "bragg", "marching 100", "the 100", "orange and green"
    ],
    "jackson-state": [
        "jsu", "jackson state", "jackson st", "jackson", "j-state", "jstate", "swacjsu", "swacjsu25",
        "jkst", "thee", "sonic boom", "veterans memorial", "vet"
    ],
    mvsu: [
        "mvsu", "mississippi valley", "valley", "valley state", "delta devils", "swacmvsu", "swacmvsu25",
        "itta bena", "rice-totten", "mean green", "jerry rice"
    ],
    pvam: [
        "pvamu", "pvam", "pv", "prairie view", "prairie view a&m", "prairie view am", "swacpvamu", "swacpvamu25",
        "panthers", "marching storm", "panther stadium", "blackshear", "swacpvam"
    ],
    pvamu: [
        "pvamu", "pvam", "pv", "prairie view", "prairie view a&m", "prairie view am", "swacpvamu", "swacpvamu25",
        "panthers", "marching storm", "panther stadium", "blackshear", "swacpvam"
    ],
    southern: [
        "southern", "southern university", "southerns", "su", "swacsu", "swacsu25", "jaguars", "jags",
        "baton rouge", "mumford", "human jukebox", "jukebox", "dancing dolls"
    ],
    "texas-southern": [
        "tsu", "texas southern", "txso", "swactsu", "swactsu25", "houston", "ocean of soul", "shell energy"
    ],
    uapb: [
        "uapb", "pine bluff", "arkansas pine bluff", "arkansas-pine bluff", "swacuapb", "swacuapb25",
        "golden lions", "lions", "m4", "simmons bank"
    ],
    grambling: [
        "gsu", "grambling", "grambling state", "gram", "g-men", "gmen", "swacgsu", "swacgsu25",
        "eddie robinson", "world famed"
    ],
    "delaware-state": [
        "dsu", "delaware state", "delaware st", "del state", "meacdsu", "meacdsu25", "dover", "approaching storm"
    ],
    howard: [
        "hu", "howard", "bison", "meachu", "meachu25", "greene stadium", "showtime", "the mecca", "mecca"
    ],
    "morgan-state": [
        "msu", "morgan", "morgan state", "morgan st", "bears", "meacmsu", "meacmsu25", "baltimore",
        "hughes stadium", "magnificent marching machine", "the den"
    ],
    nccu: [
        "nccu", "nc central", "north carolina central", "central", "eagles", "meacnccu", "meacnccu25",
        "durham", "soundmachine", "okelly-riddick", "riddick"
    ],
    "norfolk-state": [
        "nsu", "norfolk", "norfolk state", "norfolk st", "spartans", "meacnsu", "meacnsu25",
        "dick price", "spartan legion"
    ],
    "sc-state": [
        "scsu", "sc state", "south carolina state", "south carolina st", "carolina state",
        "meacscsu", "meacscsu25", "orangeburg", "dawson stadium", "marching 101", "the 101", "deacon jones"
    ]
};

// Build canonical school lookup web from teams.json + custom aliases
export const SCHOOL_WEB = teamsData.teams.map((team) => {
    const custom = CUSTOM_TEAM_ALIASES[team.id] || [];
    const cleanExportId = (team.exportId || "").replace(/25$/, "");
    const autoAliases = [
        team.id,
        team.exportId,
        cleanExportId,
        team.name,
        team.shortName,
        team.displayName,
        team.bannerShort,
        team.teamAbbrev,
        team.mascot,
        team.city,
        team.stadium,
        team.wiki?.band?.name,
        team.wiki?.marching_band?.bandName,
        team.wiki?.marching_band?.bandNickname
    ]
        .filter(Boolean)
        .map((s) => s.toLowerCase().trim());

    const baseAliases = Array.from(new Set([...autoAliases, ...custom]));
    // Expand plural/possessive-stripped forms ("south carolina states", "alabama states", "jackson states")
    const expandedAliases = [...baseAliases];
    baseAliases.forEach((a) => {
        if (a.endsWith(" state")) {
            expandedAliases.push(`${a}s`);
        }
    });
    const allAliases = Array.from(new Set(expandedAliases));

    return {
        exportId: cleanExportId || team.exportId,
        v5TeamId: cleanExportId || team.exportId,
        id: team.id,
        name: team.name,
        shortName: team.displayName || team.shortName || team.name,
        abbrev: team.bannerShort || team.shortName || team.teamAbbrev,
        mascot: team.mascot,
        conference: team.conference,
        division: team.division,
        city: team.city,
        state: team.state,
        location: team.location,
        founded: team.founded,
        enrollment: team.enrollment,
        colors: team.colors,
        logo: team.logo,
        stadium: team.stadium,
        stadiumCapacity: team.stadiumCapacity,
        bandName: team.wiki?.marching_band?.bandName || team.wiki?.band?.name || "Marching Band",
        bandNickname: team.wiki?.marching_band?.bandNickname || team.wiki?.band?.nickname || null,
        signatureSong: team.wiki?.marching_band?.signatureSelection || team.wiki?.band?.signatureSelection || null,
        aliases: allAliases,
        rawTeam: team
    };
});

// 5. FOOTBALL, TEMPORAL & SITE SYNONYM ENGINE (Maps natural phrases/words -> canonical tags)
export const CONCEPT_SYNONYMS = [
    // Relative Temporal Tags
    {
        tag: "temporal:today",
        category: "Relative Time",
        label: "Today / Tonight",
        terms: ["today", "tonight", "play today", "playing today", "game today", "games today"]
    },
    {
        tag: "temporal:this_week",
        category: "Relative Time",
        label: "This Week / Weekend",
        terms: ["this week", "this weekend", "this saturday", "current week", "play this week"]
    },
    {
        tag: "temporal:last_week",
        category: "Relative Time",
        label: "Last Week / Previous Game",
        terms: [
            "last week", "last weekend", "previous game", "last game", "who did they just play",
            "just play", "just played", "most recent game", "win last week", "won last week",
            "score last week", "play last week"
        ]
    },
    {
        tag: "temporal:next_week",
        category: "Relative Time",
        label: "Next Week / Next Opponent",
        terms: [
            "next week", "next weekend", "next game", "who do they play next", "play next",
            "next opponent", "upcoming game", "who is next"
        ]
    },
    // Narrow Quick-Fact Tags
    {
        tag: "fact:result",
        category: "Quick Fact Inquiry",
        label: "Game Winner / Final Score",
        terms: [
            "who won", "did they win", "did .* win", "win", "won", "beat", "defeat", "defeated",
            "final score", "what was the score", "score of", "winner"
        ]
    },
    {
        tag: "fact:band",
        category: "Quick Fact Inquiry",
        label: "Marching Band Fact",
        terms: [
            "band", "band name", "marching band", "halftime", "fifth quarter", "5th quarter",
            "drum major", "dancers", "dance team", "flag line", "signature song", "fanfare",
            "human jukebox", "sonic boom", "marching 100", "marching storm", "ocean of soul",
            "sounds of dyn-o-mite", "dynomite", "world famed", "marching 101", "approaching storm",
            "showtime", "magnificent marching machine", "soundmachine", "spartan legion", "m4"
        ]
    },
    {
        tag: "fact:stadium",
        category: "Quick Fact Inquiry",
        label: "Stadium & Venue Fact",
        terms: [
            "stadium", "stadium name", "where do they play", "home field", "capacity",
            "stadium capacity", "how many seats", "surface", "turf", "grass", "mumford",
            "bragg", "veterans memorial", "spinks", "blackshear", "panther stadium", "shell energy",
            "louis crews", "eddie robinson stadium", "dawson stadium", "dick price", "greene stadium"
        ]
    },
    {
        tag: "fact:record",
        category: "Quick Fact Inquiry",
        label: "Season Record Fact",
        terms: [
            "record", "overall record", "conference record", "what was their record",
            "how many wins", "win loss", "season record"
        ]
    },
    {
        tag: "fact:identity",
        category: "Quick Fact Inquiry",
        label: "School Motto, Founding & Traditions",
        terms: [
            "mascot", "motto", "founded", "when was", "colors", "school colors",
            "fight song", "chant", "chants", "team walk", "tailgate", "enrollment"
        ]
    },
    // Broad Football / Hub Concepts
    {
        tag: "stat:passing",
        category: "Football Concept",
        label: "Passing Offense",
        terms: [
            "passing", "passer", "passers", "pass", "qb", "quarterback", "quarterbacks",
            "throw", "throwing", "air", "air yards", "comp", "completion", "completions",
            "completion pct", "comp%", "ypa", "yards per attempt", "interceptions", "picks",
            "pass td", "passing touchdowns", "pocket", "dropback", "dropbacks", "3x3", "pass grid"
        ]
    },
    {
        tag: "stat:rushing",
        category: "Football Concept",
        label: "Rushing Offense",
        terms: [
            "rushing", "rusher", "rushers", "rush", "run", "running", "ground",
            "rb", "running back", "backs", "carries", "ypc", "yards per carry",
            "rush yards", "rushing yards", "rush td", "rushing touchdowns"
        ]
    },
    {
        tag: "stat:receiving",
        category: "Football Concept",
        label: "Receiving & Targets",
        terms: [
            "receiving", "receiver", "receivers", "wr", "wide receiver", "wideout",
            "tight end", "te", "catches", "receptions", "targets", "receiving yards"
        ]
    },
    {
        tag: "stat:defense",
        category: "Football Concept",
        label: "Defense, Havoc & Pressure",
        terms: [
            "defense", "defensive", "tackles", "tackler", "tfl", "tackles for loss",
            "sack", "sacks", "pass rush", "pressure", "hurries", "havoc", "disruption",
            "bend dont break", "db", "defensive back", "linebacker", "lb", "dl", "defensive line",
            "forced fumbles", "pbu", "pass breakup"
        ]
    },
    {
        tag: "stat:situational",
        category: "Contextual Engine",
        label: "Situational & Advanced EPA",
        terms: [
            "epa", "expected points", "success rate", "efficiency", "3rd down", "third down",
            "4th down", "fourth down", "red zone", "redzone", "short yardage", "hidden yardage",
            "field position", "turnovers", "turnover", "turnover swing", "takeaways", "giveaways",
            "special teams", "punt", "kickoff", "field goal", "explosive", "heat map", "heatmap"
        ]
    },
    {
        tag: "engine:glory",
        category: "Contextual Engine",
        label: "Why & Glory Rating Engine",
        terms: [
            "glory", "qb glory", "why engine", "par", "par rank", "rating", "grade",
            "production score", "execution", "impact", "consistency", "star impact"
        ]
    },
    {
        tag: "modifier:leaders",
        category: "Modifier",
        label: "Leaderboard / Top Ranked",
        terms: [
            "leading", "leader", "leaders", "top", "best", "most", "highest", "number one",
            "#1", "first", "rankings", "ranked", "leaderboard", "who leads", "stat leaders"
        ]
    },
    {
        tag: "hub:roster",
        category: "Schools / Roster Hub",
        label: "Team Roster & Depth",
        terms: [
            "roster", "rosters", "starting", "starters", "starter", "depth", "depth chart",
            "lineup", "players", "squad", "unit", "position group", "composition", "active players"
        ]
    },
    {
        tag: "roster:transfers",
        category: "Schools / Roster Hub",
        label: "Transfer Portal Intelligence",
        terms: [
            "transfer", "transfers", "portal", "transfer rate", "newcomers", "juco",
            "p4", "g5", "fcs transfer", "previous school", "incoming", "transfer impact"
        ]
    },
    {
        tag: "roster:experience",
        category: "Schools / Roster Hub",
        label: "Experience & Class Balance",
        terms: [
            "experience", "veterans", "veteran", "upperclass", "upperclassmen", "underclassmen",
            "freshman", "freshmen", "sophomore", "junior", "senior", "seniors", "graduate",
            "grad", "redshirt", "class year", "class pyramid", "class timeline", "continuity"
        ]
    },
    {
        tag: "roster:geography",
        category: "Schools / Roster Hub",
        label: "Geographic Recruiting Pipeline",
        terms: [
            "geography", "geographic", "hometown", "home state", "in-state", "in state",
            "out of state", "out-of-state", "pipeline", "recruiting", "hotspots",
            "distance", "miles", "local", "regional", "national", "where are they from", "map"
        ]
    },
    {
        tag: "roster:physical",
        category: "Schools / Roster Hub",
        label: "Physical Profile & Size Z-Scores",
        terms: [
            "physical", "size", "height", "weight", "tallest", "shortest", "heaviest",
            "lightest", "bmi", "body type", "z-score", "comparatives", "outliers", "biggest", "how big"
        ]
    },
    {
        tag: "hub:schedule",
        category: "Game Center",
        label: "Schedule & Slate",
        terms: [
            "schedule", "schedules", "games", "game", "slate", "calendar", "matchups",
            "matchup", "opponents", "opponent", "play", "playing", "when do they play"
        ]
    },
    {
        tag: "filter:home",
        category: "Schedule Filter",
        label: "Home Venue Filter",
        terms: ["home", "home games", "at home", "hosting", "host"]
    },
    {
        tag: "filter:away",
        category: "Schedule Filter",
        label: "Away / Road Venue Filter",
        terms: ["away", "away games", "road", "road games", "travel", "visiting"]
    },
    {
        tag: "filter:next_prev",
        category: "Schedule Filter",
        label: "Next / Previous / Last 5 Window",
        terms: ["next", "next game", "upcoming", "look ahead", "previous", "last", "last 5", "recent", "results", "final"]
    },
    {
        tag: "hub:standings",
        category: "Game Center",
        label: "Standings & Title Race",
        terms: [
            "standings", "standing", "title race", "division", "swac east", "swac west",
            "meac", "swac", "win pct", "tiebreaker", "games back", "1st place", "first place"
        ]
    },
    {
        tag: "hub:week_central",
        category: "Game Center",
        label: "Week Central & Weekly Slate",
        terms: [
            "week central", "week 0", "week 1", "week 2", "week 3", "week 4", "week 5",
            "week 6", "week 7", "week 8", "week 9", "week 10", "week 11", "week 12",
            "week 13", "week 14", "week 15", "week 16", "weekly", "schedule board", "conference slate"
        ]
    },
    {
        tag: "hub:wiki",
        category: "Schools / Wiki Hub",
        label: "School Wiki, Bands, Rivals & Traditions",
        terms: [
            "wiki", "history", "founded", "motto", "tradition", "traditions", "band",
            "marching band", "halftime", "fifth quarter", "5th quarter", "drum major",
            "dancers", "dance team", "flag line", "chant", "chants", "fight song",
            "tailgate", "team walk", "stadium", "capacity", "attendance", "turf", "grass",
            "rivalry", "rivalries", "rival", "rivals", "classic", "classics", "soul bowl",
            "magic city classic", "bayou classic", "turkey day classic", "labor day classic",
            "celebration bowl", "championship", "championships", "alumni", "hall of fame", "retired numbers"
        ]
    },
    {
        tag: "hub:coaches",
        category: "People / Coaches Hub",
        label: "Coaches Ecosystem & Staff Context",
        terms: [
            "coach", "coaches", "head coach", "hc", "staff", "coordinator", "coaching tree",
            "stability", "movement", "hires", "departures", "carousel", "tenure",
            "position production context", "style", "tremaine jackson", "chennis berry",
            "eddie robinson", "marino casem"
        ]
    },
    {
        tag: "hub:officials",
        category: "People / Officials Hub",
        label: "Officials, Crews & Penalty Leverage",
        terms: [
            "official", "officials", "referee", "referees", "refs", "umpire", "crew",
            "crews", "line judge", "back judge", "flags", "penalties", "penalty"
        ]
    },
    {
        tag: "hub:statlab",
        category: "Stat Lab",
        label: "Stat Lab & Custom Chart Builder",
        terms: [
            "stat lab", "statlab", "chart", "plot", "graph", "scatter", "compare",
            "comparison", "vs", "versus", "custom", "build a chart", "correlation", "analytics"
        ]
    },
    {
        tag: "mode:dashboard",
        category: "Response Mode Trigger",
        label: "Explicit Full Dashboard Request",
        terms: [
            "dashboard", "full schedule", "full roster", "starting roster", "depth chart",
            "breakdown", "compare", "comparison", "stat lab", "statlab", "leaderboard",
            "standings", "title race", "heat map", "3x3", "transfer portal rate", "all home games",
            "home games"
        ]
    }
];

// 6. CANONICAL HUB & INTENT BLUEPRINTS (Aligned with hbcugg1 routes!)
export const INTENT_BLUEPRINTS = [
    {
        id: "GAMECENTER_TEAM_SCHEDULES",
        hub: "Game Center · Team Schedules",
        sectionOwner: "TeamSchedulePage / TeamIndividualSchedulePage",
        route: "/game-center/team",
        requiredTags: ["hub:schedule", "temporal:today", "temporal:this_week", "temporal:last_week", "temporal:next_week", "fact:result"],
        boostWithTeam: true,
        dataContracts: [
            "/data/1-game center/current_exports/team_schedules/team_schedules_2025.json",
            "/data/1-game center/current_exports/team_schedules/team_schedules_2026.json"
        ],
        bentoPreview: [
            "SchoolBanner (Oversized Editorial Headline + Ghost Word)",
            "TeamScheduleSlateCard (Filtered by Home / Away / Conf / Next / Last 5)",
            "ConferenceRecordLast5Card",
            "NextGameLookAheadCard"
        ],
        tangentialHubs: ["GAMECENTER_STANDINGS_RACE", "SCHOOLS_WIKI_TRADITIONS", "GAMECENTER_WEEK_CENTRAL"]
    },
    {
        id: "GAMECENTER_STANDINGS_RACE",
        hub: "Game Center · Standings Race",
        sectionOwner: "StandingsPage / GameCenterMicroHubPage",
        route: "/game-center/standings",
        requiredTags: ["hub:standings", "fact:record"],
        boostWithTeam: false,
        dataContracts: [
            "/data/1-game center/current_exports/standings_race/standings_race_2025.json",
            "/data/1-game center/current_exports/hub/game_center_hub_2025.json"
        ],
        bentoPreview: [
            "GameCenterBanner (STANDINGS RACE)",
            "DivisionLeaderCard (SWAC East, SWAC West, MEAC Top 3)",
            "TitleRaceProgressCard (With Tiebreaker Trace)",
            "TurnoverSwingCard"
        ],
        tangentialHubs: ["GAMECENTER_WEEK_CENTRAL", "GAMECENTER_TEAM_SCHEDULES", "GAMECENTER_HUB"]
    },
    {
        id: "GAMECENTER_WEEK_CENTRAL",
        hub: "Game Center · Week Central",
        sectionOwner: "WeekCentralPage / ConferenceSlatePage",
        route: "/game-center/week",
        requiredTags: ["hub:week_central"],
        boostWithTeam: false,
        dataContracts: [
            "/data/1-game center/current_exports/week_central/week_central_2025.json",
            "/data/1-game center/current_exports/schedule_board/season_schedule_board_2025.json"
        ],
        bentoPreview: [
            "WeekCentralBanner",
            "FeaturedGameStrip (Final / Preview Tiles)",
            "WeeklyKpiSummaryStrip",
            "GameOfTheWeekSpotlight"
        ],
        tangentialHubs: ["GAMECENTER_STANDINGS_RACE", "GAMECENTER_HUB", "STATLAB_PASSING_RUSHING"]
    },
    {
        id: "SCHOOLS_ROSTER_BREAKDOWN",
        hub: "Schools · Roster Intelligence Hub",
        sectionOwner: "RostersPage & TeamRosterHubPage",
        route: "/rosters",
        requiredTags: ["hub:roster", "roster:transfers", "roster:experience", "roster:geography", "roster:physical"],
        boostWithTeam: true,
        dataContracts: [
            "/data/2-schools/roster_hub_2025.json",
            "/data/3-players/player_seasons_2025.json",
            "/data/3-players/players_hub_2025.json"
        ],
        bentoPreview: [
            "SchoolBanner (Roster Identity)",
            "FourBlockKpiStrip (AVG PAR · Active Roster · Transfer Rate % · Veterans %)",
            "ClassTimelinePyramidCard (Fr / So / Jr / Sr / Gr)",
            "GeographicPipelineMapCard (In-State vs Out-of-State + Hotspots)",
            "StarImpactPlayerCard"
        ],
        tangentialHubs: ["PLAYERS_GLORY_SPOTLIGHT", "COACHES_ECOSYSTEM_HUB", "SCHOOLS_TEAM_DIRECTORY"]
    },
    {
        id: "PLAYERS_GLORY_SPOTLIGHT",
        hub: "Players & Glory Rating Engine",
        sectionOwner: "PlayersPage & GloryPage",
        route: "/players",
        requiredTags: ["engine:glory", "modifier:leaders", "stat:passing", "stat:rushing", "stat:receiving", "stat:defense"],
        boostWithTeam: false,
        dataContracts: [
            "/data/3-players/players_hub_2025.json",
            "/data/7-glory/qb_glory_2025.json",
            "/data/7-glory/why_glory_2025.json",
            "/data/6-stat lab/counting/season_stats.json"
        ],
        bentoPreview: [
            "PlayerHeroBanner (With PAR Rank Gauge)",
            "StarImpactCard (Player Avy + Stat Line + PAR/G)",
            "PassingOrRushingProductionBars (Comp %, Yds/Gm, TD/Gm, Rank of 18)",
            "HavocSpatialOrPassHeatMap (3x3 Direction Grid)"
        ],
        tangentialHubs: ["STATLAB_PASSING_RUSHING", "SCHOOLS_ROSTER_BREAKDOWN", "GAMECENTER_TEAM_SCHEDULES"]
    },
    {
        id: "SCHOOLS_WIKI_TRADITIONS",
        hub: "Schools · Conference & Program Wiki",
        sectionOwner: "SchoolsWikiPage & SchoolWikiDetailPage",
        route: "/schools/wiki",
        requiredTags: ["hub:wiki", "fact:band", "fact:stadium", "fact:identity"],
        boostWithTeam: true,
        dataContracts: [
            "src/data/teams.json (wiki, marching_band, gameday, athletics, history)"
        ],
        bentoPreview: [
            "SchoolBanner (Motto & Founding)",
            "MarchingBandSpotlightCard (Band Name, Style, Signature Selection, Audio)",
            "StadiumAndGamedayTraditionCard (Team Walk, Tailgate Food, Chants)",
            "RivalriesAndClassicsSeriesCard (Head-to-Head Record & Last Result)"
        ],
        tangentialHubs: ["SCHOOLS_TEAM_DIRECTORY", "GAMECENTER_TEAM_SCHEDULES", "SCHOOLS_ROSTER_BREAKDOWN"]
    },
    {
        id: "COACHES_ECOSYSTEM_HUB",
        hub: "Coaches Ecosystem Hub",
        sectionOwner: "CoachesPage & TeamCoachesPage",
        route: "/coaches",
        requiredTags: ["hub:coaches"],
        boostWithTeam: true,
        dataContracts: [
            "/data/4-coaches/coaches_hub_payload_2025.json",
            "/data/4-coaches/coach_position_impact_by_school_season.json"
        ],
        bentoPreview: [
            "HeadCoachSpotlightCard (Name, Tenure, Net EPA YoY)",
            "StaffStabilityAndMovementCard",
            "PositionProductionContextCard (Labeled: Contextual Staff Season · Non-Causal)",
            "TeamStyleTendenciesCard (Run/Pass Rates, 4th Down Go Rate)"
        ],
        tangentialHubs: ["SCHOOLS_ROSTER_BREAKDOWN", "STATLAB_PASSING_RUSHING", "SCHOOLS_TEAM_DIRECTORY"]
    },
    {
        id: "STATLAB_PASSING_RUSHING",
        hub: "Stats Hub & Stat Lab",
        sectionOwner: "StatsPage & StatLabPage",
        route: "/stats",
        requiredTags: ["hub:statlab", "stat:situational", "stat:passing", "stat:rushing", "stat:defense"],
        boostWithTeam: false,
        dataContracts: [
            "/data/6-stat lab/counting/team_stats.json",
            "/data/6-stat lab/counting/season_stats.json",
            "/data/1-game center/current_exports/games/2025/{game_path_id}.json"
        ],
        bentoPreview: [
            "PassingProductionCard (Comp %, YPA, Pressure Breakdown, Red Zone)",
            "Pass3x3HeatMapGrid / Rush1x3ZoneGrid",
            "SituationalEfficiencyCard (3rd Down Conversion, 4th Down Go, Hidden Yardage)",
            "InteractiveComparisonChartBuilder"
        ],
        tangentialHubs: ["PLAYERS_GLORY_SPOTLIGHT", "GAMECENTER_STANDINGS_RACE", "COACHES_ECOSYSTEM_HUB"]
    },
    {
        id: "SCHOOLS_TEAM_DIRECTORY",
        hub: "Schools · Team Profile Hub",
        sectionOwner: "TeamProfilePage",
        route: "/teams",
        requiredTags: [],
        boostWithTeam: true,
        dataContracts: [
            "src/data/teams.json",
            "/data/2-schools/roster_hub_2025.json",
            "/data/1-game center/current_exports/team_schedules/team_schedules_2025.json"
        ],
        bentoPreview: [
            "SchoolBanner (PRAIRIE VIEW A&M Style Full Header)",
            "FourBlockKpiStrip (AVG PAR · ROSTER · TRANSFER RATE · VETERANS)",
            "ConferenceRecordAndLast5Card",
            "PreviousAndNextGameCards",
            "StarImpactPlayerCard + HeadCoachCard + PassingProductionCard"
        ],
        tangentialHubs: ["SCHOOLS_ROSTER_BREAKDOWN", "GAMECENTER_TEAM_SCHEDULES", "SCHOOLS_WIKI_TRADITIONS"]
    },
    {
        id: "GAMECENTER_HUB",
        hub: "Game Center Hub",
        sectionOwner: "GameCenterPage",
        route: "/game-center",
        requiredTags: [],
        boostWithTeam: false,
        dataContracts: [
            "/data/1-game center/current_exports/hub/game_center_hub_2025.json"
        ],
        bentoPreview: [
            "GameCenterBanner (GAME CENTER)",
            "TopFeaturedGameTiles (4-Card Strip: Final & Preview)",
            "LatestGameResultsRail",
            "DivisionLeadersTrio (SWAC West · SWAC East · MEAC)",
            "GameOfTheWeek + LookAhead + TitleRace + BiggestMover + TurnoverSwing"
        ],
        tangentialHubs: ["GAMECENTER_STANDINGS_RACE", "GAMECENTER_WEEK_CENTRAL", "PLAYERS_GLORY_SPOTLIGHT"]
    }
];

export const QUICK_TEST_PROMPTS = [
    {
        category: "⚡ Vernacular ('Week 10 passing leaders')",
        prompt: "Week 10 passing leaders"
    },
    {
        category: "⚡ Abbrev Name ('Cam Peters')",
        prompt: "Cam Peters"
    },
    {
        category: "⚡ Glossary: Success Rate ('waht is success rate')",
        prompt: "waht is success rate"
    },
    {
        category: "⚡ Glossary: Why Engine & Personas",
        prompt: "explain the why engine"
    },
    {
        category: "⚡ Glossary: Bend Don't Break",
        prompt: "what does bend dont break mean"
    },
    {
        category: "⚡ Glossary: 3x3 Pass Grid",
        prompt: "what is the 3x3 pass grid"
    },
    {
        category: "⚡ Abbrev Name ('Cam Peters')",
        prompt: "Cam Peters"
    },
    {
        category: "⚡ Player Typo ('jauylon toblert')",
        prompt: "jauylon toblert"
    },
    {
        category: "⚡ Classic Winner (Quick Fact)",
        prompt: "Who won the Labor Day Classic?"
    },
    {
        category: "⚡ Band Fact (Quick Fact)",
        prompt: "What is Alcorn's band name?"
    },
    {
        category: "⚡ Relative: Last Week",
        prompt: "Did Southern win last week?"
    },
    {
        category: "⚡ Relative: Play Today?",
        prompt: "Who does Southern play today?"
    },
    {
        category: "📊 Roster Hub + Typo (Full Bento)",
        prompt: "show me alcorns starting roster and transfer portal rate"
    },
    {
        category: "📊 Team Dashboard (Full Bento)",
        prompt: "pull up prairie view a&m dashboard with coach, last 5, and passing production"
    },
    {
        category: "📊 StatLab Compare (Full Bento)",
        prompt: "compare scsu vs pvamu 3rd down efficiency, pressure rate, and pass heat map"
    }
];
