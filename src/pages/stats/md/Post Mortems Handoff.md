# Post Mortems: Handoff (2026-12-01)

The 2026 season post mortems: one "issue" per team, a magazine of 15 pages, on **Stats > Deep Dive > Post Mortems** (`/stats/deep-dive`, subject "Post Mortems"). Teams go from the lowest rated up. **Morgan State (#18) and Howard (#17) are built.** The next teams come in the order the backend writes them.

Read `AGENTS.md` first. Every rule there applies (folder boundary, no `useEffect`, rem not px, no dashes in copy, team names through teams.json). Then read **`Deep Dive and Post Mortems Playbook.md`** in this folder: how to choose charts, the visual language, and the new direction (12-01). The user wants each issue built as **departments** (standard sections) plus **features** (one bespoke page per backend thread), not the same 15 page layout for every team. The page list below is what Morgan and Howard have today.

---

## Where everything is

| What | Where |
|---|---|
| The dive (team chips, page chips, Export) | `src/components/organisms/deepDive/postMortems/PostMortemDive.js` |
| Teams and pages registry, per team settings | `.../postMortems/pmTeams.js` |
| Shared parts (Frame, page size, rank strips, Board, PlayerTable, FieldGrid, tiles) | `.../postMortems/pmKit.js` |
| Cover | `.../postMortems/coverPoster.js` |
| Season, Game by Game | `.../postMortems/seasonPosters.js` |
| Passing, Receiving, Rushing (team pages) | `.../postMortems/offensePosters.js` |
| Rush Defense, Pass Defense, Special Teams | `.../postMortems/defensePosters.js` |
| QB Rankings, Receivers, Rushers, Defensive Players (player pages) | `.../postMortems/playerPosters.js` |
| Drives Downs Discipline, Year Over Year | `.../postMortems/outlookPosters.js` |
| Registered on the page | `src/pages/stats/DeepDiveStatsPage.js` |
| Data, one file per team | `src/data/postmortems/{team}.json` |
| Data builder | `scripts/postmortems/build_pm.py` |
| Cover photos | `public/pics/{msu,hu,...}/` |
| Open asks to the backend | `src/pages/stats/md/Post Mortems Backend Notes 2026-11-30.md` |

## The pages (same 15 for every team, in this order)

1. **Cover.** Photo backdrop, HBCUGG masthead, "{Team} Edition", four cover lines, headline.
2. **Season.** The only page with the full header. It has:
   - colored stat tiles
   - the team rating explained (offense minus defense)
   - splits
   - the per game table for and against, ranked in the conference
   - the game strip
   - SP+ in the FCS
   - homecoming and the biggest crowd
3. **Game by Game.** Two columns:
   - Outside games, compact, with Game on Paper numbers.
   - League games as big cards: win chance line, box score strip, leaders, and a "Turning point" band on one game.
4. **Passing.** Team numbers, the QB cards, the passing board, passing by depth, two minute and red zone, the pass chart.
5. **QB Rankings.** Each QB against the qualified QBs of our 18, about 15 ranked rows with a slot strip. It's on trial; the user may drop it.
6. **Receiving.** The team page.
7. **Receivers.** Players: spotlight cards plus a top 10 table.
8. **Rushing.** The team page: runs by direction, the rushing board, the offensive line.
9. **Rushers.** Lead back, a top 10 table, carries by direction.
10. **Rush Defense.**
11. **Pass Defense.**
12. **Defensive Players.** Spotlights, tackles, sacks and passes defended.
13. **Special Teams.**
14. **Drives, Downs and Discipline.** Includes the coaching staff.
15. **Year Over Year and Returning Production.** Slope charts, production by class, newcomers, transfers, freshmen.

Every page is **8.5 × 11: 87.5rem × 113.25rem** (1400 × 1812). The body scales down to fit when its content is taller (`FitBody` in pmKit), so a page that shrinks a lot needs rework, not more content.

## Adding a team (the routine)

1. **The backend writes the team** in `parser4/zThinking/explorations/2026-11-30_postmortems/`: `POSTMORTEM_{team}.md` (the story), `data/{team}.json` and `.md`, and `data/{team}_ledger.md`. Wait for those; never write in parser4.
2. **Build the data:** from the hbcugg1 folder, `python scripts/postmortems/build_pm.py {team_id}` (for example `swacmvsu`). It reads parser4 and the published game pages, read only, and writes `src/data/postmortems/{team_id}.json`. It prints the league games' win chance ranges; check them against the backend's data file.
3. **Register the team** in `pmTeams.js`: import the JSON and add a `PM_TEAMS` entry with its `cfg`:
   - `cover`:
     - `headline`: positive, short.
     - `issue`: "Issue N of 18".
     - `photo`, and `cutout` if there is one.
     - for a portrait photo with no cutout: `subject: true`, `photoPosition`, and `linesSide: "left" | "right"` (put the lines on the empty side).
     - `lines`: four `{ value, text }`. Positive only, and every value must be in the team's data; read numbers from the JSON where you can.
   - `turn`: `{ game: "<game file id>", label: "Turning point", text }`. The game that turned the season, from the backend's story. Before and after records are computed.
4. **Read the backend's POSTMORTEM_{team}.md** for the threads, the turning point and cover line ideas. Offer the user cover line options before picking.
5. **Things to check** (Howard taught us each one):
   - **Cross conference league games.** The per game table and the league section then read "Against our 18". Conference only numbers are pending (backend ask 2).
   - **Event names joined with "|".** The builder keeps the first name.
   - **Overtime.** The game feed tags OT snaps as Q4, and their win chances are unreliable. Don't quote a win chance from an OT snap.
   - **Backend ledger tables that differ by team.** Always look a table up by its full title (the "5. Legs" mistake).
6. **Verify:** the user does the visual check. Lint only what you touch:
   ```
   node node_modules/eslint/bin/eslint.js src/components/organisms/deepDive/postMortems/
   ```
   Don't run builds or start dev servers.

## Rules the user set (keep all of them)

**Data**
- Detailed stats come from **our 18 only** (league games).
- Outside games appear only as results and margins, plus Game on Paper's team numbers on the outside game rows, labeled "Numbers from Game on Paper". SP+ appears only on Season ("SP+ in the FCS" and the SP+ national rank tile). No Game on Paper player lines anywhere.
- If a backend aggregate mixes in outside games, ask the backend. Don't work around it.
- **Never derive a stat** the backend hasn't published (for example per rush line yards; see ask 4). Summing published counts is fine (pass chart cells into passing by depth).
- **"The 18"**, never "league" or "league avg", in anything a reader sees.

**Words**
- Plain football terms for every title and label: "Target share", "Pass chart", "Tackles", "Runs by direction". Never phrases like "Where the targets went" or "Who made the stops".
- No dashes in sentences; scores and records like 6‑6 are fine.
- **No transfer origins** ("From Monroe University") anywhere. Player lines are position and class only.
- **Cover and highlights stay positive.**
- No explainer copy on charts. The one exception is the single line defining the team rating on Season, which the user asked for.

**Layout**
- Magazine pages, not small square cards: some tall columns, real charts.
- Team stats and player stats on **separate pages** for each unit. The QBs are the exception: Passing carries the QB cards; QB Rankings is the optional second page.
- Player sections are **top 10 tables**, with the bar as the last column (`PlayerTable`).
- Rank strips run **worst on the left, best on the right**.
- A bar must draw the number printed with it (the lane bars draw yards per carry, not carries).
- Two columns in a row end at the same height; the shorter side is cut to fit, never stretched with empty space.
- Big numbers must fit their boxes (`fitRem` in pmKit); nothing spills behind the next box.
- Colors are the team's (`inkOf`, `colorsOf`). Purple only on the HBCUGG wordmark. Every page follows Light and Night, except the cover, which is a photo and reads the same in both.
- The full header is on Season only; every other page uses the slim one-line header, which steps its type down for long titles.

## Photos

- The user drops photos in `public/pics/{team}/`.
- A wide action shot works as the backdrop under a cutout. A tall portrait works full bleed on its own (`subject: true`).
- For a cutout, a separate agent made a transparent PNG; it ate parts of the white jersey. We rebuilt it by aligning it back to the original photo and filling from it (`public/pics/msu/qb_cutout_fixed.png`). Check any cutout on a dark background before using it.
- Never name the person in a photo unless the user says who it is.

## Open items

- **Backend asks 1 to 4** are in the notes file, all still waiting on a response:
  1. **Season to date team rating by week (`rating_to_date`).** Until it lands, Season's game strip shows the games without a rating line. `build_pm.py` passes the table through when it appears.
  2. **Conference only per game numbers.**
  3. **The 18's value on special teams, drives and downs rows.** Those boards show a dash in "The 18" for now.
  4. **Per rush `rush_direction`, `line_yards`, `highlight_yards`.** The rush lane dot chart waits for this; the user chose to wait rather than build without it.
- **Howard** hasn't had the user's page by page pass yet.
- **QB Rankings** is on trial.
- **`hu1.jpg`**, the Howard huddle, isn't used yet. It could open an inside page.

## Status 12-01 (end of session): FAMU and Valley in progress

- **Data built** (not registered in `pmTeams.js` yet, so not on the page): `src/data/postmortems/swacfamu.json`, `swacmvsu.json`. The builder now also writes, for every team:
  - `the18`: each published team profile metric for all 18 teams, keyed `unit.key`: `[team, value, rank]`
  - per league game `lines` (passing, rushing, receiving) and `rushes` (every carry's yards)
  - `kicking`: the team's kickers, plus deciding and blocked kicks from `special-teams-kicking`
  - `game_ratings` plus `game_ratings_mean`, and `penalties` (the season profile)
  - files are written compact
- **New chart kit, built and not used yet:** `postMortems/featureKit.js`:
  - `Dots18`, `Scatter18`, `RankWall`, `CarryBars`
  - `WinLine`, `Moment`, `GameStory`
  - `BoxStrip` (seasonPosters.js) and `Slopes` (outlookPosters.js) are exported for reuse.
- **Next:** write `famuFeatures.js` and `mvsuFeatures.js` (features per the playbook, Part 7). Give `PM_TEAMS` entries a `pages` list so each team picks its own departments and features, and make `PostMortemDive` use `team.pages`.
  - Valley has no single lead back (three way split), so skip the Rushers page for it.
  - FAMU has no turning point game. Its key games are the Bama State comeback (`famuasu26`, low 4%) and the rival win over Valley (`mvsufamu26`), which Valley's issue tells from its side.
  - Valley's comebacks are `pvamumvsu26` (low 3%) and `mvsutsu26` (low 2%). The missed 42 yard tying kick at FAMU is in `kicking.deciding` (week 11).
- **Covers:** waiting on photos from the user.

## Status 12-02: FAMU and Valley built on departments plus features

- **Each team has its own page list** (`pages` in `PM_TEAMS`, `pmTeams.js`); `PostMortemDive` shows only that team's pages. Morgan and Howard keep the shared 15 (`SHARED`).
- **FAMU** (Issue 3): the departments (Cover, Season, Game by Game, Receivers, Defensive Players, Drives, Year Over Year) plus five features in `famuFeatures.js`:
  - **Armond Parker, Freshman:** game log, the Bama State comeback from 4%, the Florida Classic sidebar.
  - **No Ground Floor:** a wall of #18s, every carry by yards, dots of the 18 for EPA per carry, the backfield, offense slopes.
  - **Better, and Silent:** a scatter of the 18 (pressure rate against EPA per dropback allowed), defense slopes, coverage against pass rush, playmakers.
  - **The Kicking Game, Split in Two:** field goals and punts against extra points, the kickers, blocks both ways, net punting dots.
  - **The Rivals:** FAMU 16, Valley 13.
- **Valley** (Issue 4): the same departments, no Rushers page (a three way backfield), plus five features in `mvsuFeatures.js`:
  - **Two Valleys:** SP+ flat at 18th against our season to date rank, each league game's rating as a dot with the season average, the outside games from Game on Paper.
  - **Josh Brown's Comebacks:** PVAMU from 3%, TSU from 2%.
  - **The Defense Got Real:** slopes, top 5 ranks, runs stuffed dots, havoc table.
  - **The Kicks That Cost Them:** a field showing the opponents' start at their own 38, the bottom ranks, net punting dots, missed deciding kicks.
  - **The Game That Got Away:** the FAMU game from Valley's side.
- **Covers:** logo fallback until the user's photos arrive; positive lines in `cfg.cover`.
- **Not yet reviewed by the user.** No turning point band for either team: their stories don't have one.
- **Superseded the same day** by the magazine structure below. The feature pages above are no longer in FAMU's or Valley's page lists.

---

## End of day 12-02: where FAMU and Valley stand, and what's next

**Don't change anything listed under "Built and approved" without the user asking.** The user's rule from today: new work is **additive**. Never drop or replace a page or section that already worked; ask before cutting anything (memory: `feedback_add_dont_replace.md`).

### Decisions the user made today

- **Every page must look like a magazine.** That means:
  - columns of different heights and a lead visual with sidebars
  - story tiles, team colors, logos as data points
  - not equal grids of square cards
- **Structure: a team page and a players page for each unit.** Morgan and Howard keep their original 15 page format (`SHARED` in `pmTeams.js`); don't migrate them.
- **Page cap: 20 per team.**
  - Drives and Downs, Penalties and Year Over Year may end up combined into 2 or 3 pages. The user wants to see them first.
  - A team can add a page or two its story needs (Valley's "Ratings").
- **Titles: basic football terms only.** "Passing", "Rushing and the Line", "Special Teams". No sassy or editorial titles inside the issue ("No Ground Floor" and "Two Valleys" were rejected). The cover headline can be editorial, and positive.
- **The game of the year on Game by Game is picked from the data.**
- **Quarterbacks:** draw a second QB whenever he took real snaps (injuries and benchings are common). The rule is at least 40 attempts or a quarter of the team's attempts. Never guess. This is special to QBs; the other players pages graph more players.
- **Big Games page: retired.** Tagging a game "Homecoming" didn't say why it mattered. Its job moved into Game by Game's reason lines.
- **When a page is too full,** it fits by laying out wider and scaling down to the full width (`FitBody` in `pmKit.js`, built 12-02). It must never shrink with side padding, and content must never be cut just to make it fit.

### Built and approved (FAMU 17 pages, Valley 18)

The page lists are in `pmTeams.js` (`pages`):

- **FAMU:** Cover, Season, Game by Game, Passing, Quarterbacks, Receiving, Receivers, Rushing and the Line, Rushers, Rush Defense, Pass Defense, Defensive Players, Special Teams, Special Teams Players, Drives and Downs, Penalties, Year Over Year.
- **Valley:** the same, plus Ratings after Game by Game.

The magazine pages are in `magazinePages.js`. The user called them "phenomenal" and "gold":

- **Game by Game (`MagGames`):**
  - **The season arc:** each league game's adjusted rating (backend `game_ratings`) as a bar, green wins and red losses, with the season average line from `game_ratings_mean` (not the headline). Opponent logos and scores sit underneath.
  - **The game of the year, large:** win chance line plus numbered moments (`cfg.feature`). FAMU: Bama State, back from 4%. Valley: PVAMU, back from 3%.
  - **Every other league game as a card:**
    - a **reason line** from its own numbers: comeback, lead lost, classic with crowd, turnover battle, rushing yards given up or gained, margin
    - the **score by quarter** (Us and Opp, OT as a fifth column)
    - a box score: yards, rushing, passing, turnovers
    - a win chance line
  - **Outside games** as a strip at the bottom, with Game on Paper's deserved win.
- **Team pages (Passing, Receiving, Rushing and the Line, Rush Defense, Pass Defense, Special Teams)** follow one pattern:
  1. Story tiles: the lead player's number, plus the unit's two best ranks and its worst, picked from the 18's ranks.
  2. A logo scatter of the 18 (the team's logo big and ringed, crosshairs at the middle of the pack), beside "Compared to the 18". That board shows each measure with a logo strip from worst to best.
  3. **Everything the old pages had:**
     - pass chart, passing by depth, pass success by situation
     - position matrix, target share against the 18, targets by zone with names
     - runs by direction, every carry by yards gained, the offensive line board (without the five measures already on the comparison board)
     - 4th quarter one score board, runs allowed by direction
     - passes allowed by zone, havoc by zone, coverage by position
     - all six special teams units with ranks, blocked kicks both ways
  4. Game by game dumbbells (ours against theirs, the numbers in their own right column).
- **Quarterbacks (`MagQuarterbacks`):**
  - QB cards with the 3x3 pass chart
  - a passing yards game log
  - ranks among the qualified QBs of the 18, with marker strips
  - an optional signature game (`cfg.qbMoment`; Valley: Brown at TSU, back from 2%)

### Next: bring the remaining pages up to the magazine look

**Do this only after the user OKs it, and build one page first for review: Receivers.**

The pages still in the older card style are Season, Receivers, Rushers, Defensive Players, Special Teams Players, Drives and Downs, Penalties, Year Over Year, and the Quarterbacks page's lower half.

What was proposed (the user hasn't approved specifics):
- **Players pages:**
  - The top player gets a big feature card: his number large in team color over a faint logo.
  - Two or three spotlight tiles follow, then the top 10 table with the bar last (keep it).
  - A player level scatter: the team's players as dots in team color, the 18's other qualifiers in grey. The 18's player values would need the published production files (receivers, rushers) or the counting player file. Check what's there before asking the backend.
- **Season:** story tiles (record, rating, SP+), the splits as small bars against the 18, the season to date rating line (backend `rating_to_date`, now in the data) across the page.
- **Drives and Downs:** points per drive as dumbbells against the 18, the downs as a heat table colored by rank.
- **Penalties:** types as bars, "when they happened" as a strip board against the 18 (backend `penalties`, already in the data).
- **Year Over Year:** the rank changes as a dumbbell board, and production by class as stacked bars with new players marked.

### The visual language that won (use it everywhere)

From `inspo/11-21-styling` (How Saturday Was Won, the D line poster):
- team logos as the data points
- dumbbells
- big colored numbers over a faint logo
- "before → after" rank tables with a colored delta
- short bold reason lines
- flat panels

On colors:
- team primary for the team, grey for the field
- green and red for better and worse
- purple only on the HBCUGG wordmark

The parts live in `unitPages.js` (`StoryTile`, `StripBoard`, `GameDumbbells`, `RankChanges`) and `featureKit.js` (`Scatter18`, `Dots18`, `RankWall`, `CarryBars`, `WinLine`, `Moment`, `GameStory`).

### Cover photos

**Done 12-02.** The user supplied lassoed PNGs; all were checked clean on a dark background.
- **FAMU:** `famu/famu_cutout.png` (#11 and #8 handshake) over `famu/famu.jpg`.
- **Valley:** `valley/valley123_cutout.png` (#4 in the visor) over `valley/valley1.jpg`.
- **Placement:** wide cutouts use `cfg.cover.cutoutBox` (w, h, right, bottom) to sit on the right above the headline. Tall ones stand from the bottom edge, as Morgan's does.
- **Spares for inside pages:** `valley1_cutout.png` (#35 smiling), `valley12_cutout.png` (coach with #57), `famu/qg_cutout.png` (the Florida Classic luncheon speaker).

The notes below are from before the photos arrived:

- **Valley:**
  - Backdrop: `public/pics/valley/valley1.jpg` (the sideline celebration).
  - Cutout: #4 from `valley/valley123.jpg`; the user is lassoing it.
  - `valley12.jpg` (coach with #57) is for an inside page.
- **FAMU:** the photos are weak for a cover.
  - `famu/famu.jpg` (players celebrating, only 878 × 426) works as a blurred backdrop.
  - `famu/qg.jpg` (a man at the Florida Classic luncheon podium) is sharp but not football; it's the fallback, full bleed like Howard's (`subject: true`).
  - The user may find a bigger action shot to lasso.
- Check every cutout on a dark background before using it. The Morgan cutout had to be rebuilt.

### Data (`scripts/postmortems/build_pm.py`)

- **Writes compact JSON.** It now also carries:
  - `the18`: every team profile metric for all 18 teams
  - each league game's `lines`, `rushes`, `box` and `quarters`
  - `kicking`: kickers, deciding and blocked kicks
  - `game_ratings` and `game_ratings_mean`
  - `penalties`
  - `conf_box`, from the backend's conference only block
  - `rating_to_date`
- **Fixed 12-02:**
  - the QB lines dropped thousands ("1,613" read as 1)
  - two word divisions ("SWAC East")
  - a Morgan only line in the builder
- **Backend asks 1 to 6 are answered** (see the notes file).
  - Still waiting: per rush `rush_direction`, `line_yards` and `highlight_yards` on the game pages (Dec 6 or Dec 18) for a run lane dot chart.
  - The conference rank chips on Howard's per game table fill in once the backend's next run publishes every team's conference block.
- **Not available:**
  - receiver 3x3 catch grids (arrive with the Dec 18 rebuild)
  - running back grids (would be a new backend ask)
  - blocking numbers for individual linemen (none published)

### Small known issues

- **Valley's QB name:** listed as "Joshua Brown" in the QB table and "Josh Brown" in the game lines. The QB card's "Led W4, …" line matches by full name, so it's blank for Valley; matching by last name would fix it.
- **Event names arrive in caps** ("KICK OUT CANCER - PINK OUT"); the reason lines print them as given.
- **FAMU's head coach is missing** from the backend's coach file (the backend logged it).
- **Unused but kept in the code:** FAMU's and Valley's earlier feature pages (`famuFeatures.js`, `mvsuFeatures.js`), Big Games and the "vs the 18" pages (`unitPages.js`). Reuse the parts; don't put the pages back in a team's list without asking.
