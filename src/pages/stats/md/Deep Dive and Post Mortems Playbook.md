# Deep Dives and Post Mortems: The Playbook (2026-12-01)

The handover for the next agent. It covers how the Deep Dive section works, how a dive is coded, how charts are chosen, the visual language, how to work with this user and the backend, and where the post mortems stand. Read it all before writing a line, then read the files it points to.

Read first: `AGENTS.md` (project rules), `AgentDesignBible.md` section 1d ("the data is the template"), then this, then `Post Mortems Handoff.md` and `Post Mortems Backend Notes 2026-11-30.md` in this folder.

---

## Part 1. What the Deep Dive section is

**Stats > Deep Dive** (`/stats/deep-dive`, `src/pages/stats/DeepDiveStatsPage.js`) is where the season gets told through **export posters**: images made for posting (X, Instagram) and for the site. The page banner picks a **subject**; each subject is a self contained "dive" component.

Current subjects (in `SUBJECTS`):

| Subject | Component folder | Data copy in `src/data/` |
|---|---|---|
| Receivers | `deepDive/receivers/` | `receiverDeepDive2026W9.json` |
| Monday Recap | `deepDive/mondayRecap/` | `mondayRecap2026W10.json` |
| Player Spotlight | `deepDive/playerSpotlight/` | (its own) |
| Special Teams | `deepDive/specialTeams/` | `specialTeamsDive2026W10.json` |
| Quarterbacks | `deepDive/quarterbacks/` | `qbDive2026W11.json` |
| Final Stretch | `deepDive/finalStretch/` | `finalStretch2026.json` |
| Maps | `deepDive/maps/` | `mapsDive2026.json` |
| Bayou Classic (preview) | `deepDive/bayou/` (bayouPosters) | `bayouClassic2026.json` |
| Bayou Classic Recap | `deepDive/bayou/` (recapPosters) | `bayouRecap2026.json` |
| Post Mortems | `deepDive/postMortems/` | `postmortems/{team}.json` |

There's also an older Deep Dive mode inside **Team Analytics > Charts** (`deepDive/DeepDiveCharts.js`: D line, PVAMU profile, SWAC penalties, passing grid, rushing lanes, pass defense, rank board). When the user says "the team analytics deep dive" they mean **Stats > Deep Dive**, not this. New work goes on the Stats page.

**Every dive has the same skeleton**, and that is the only thing that's standard:
1. A **data copy** in `src/data/`, a reshaped copy of a backend export (never computed by us). It's written by a small builder script, now kept in `scripts/` (see `scripts/postmortems/build_pm.py`). Older dives used throwaway scratch scripts; don't lose a builder again.
2. A **kit** file for that dive's shared parts: frame, panels, palette helpers, formatters.
3. **Poster files**: one component per poster, each `({ pal, innerRef, ... }) => <Frame …>`.
4. A **view** (`XDive.js`):
   - **Chips:** group chips, then poster chips (and for post mortems, team chips).
   - **Export:** an `ExportCardButton`.
   - **Preview:** a zoomed copy of the poster.
   - **Export copy:** a **hidden full size copy** off screen (`position="fixed" left="-1250rem"`) that the export reads from `innerRef`.

**Exports.** `src/components/organisms/stats/ExportCardButton.js` uses `html-to-image` (`toPng`) on the hidden copy. Filenames follow `{dive}-{season}-{id}-{scheme}.png`. Images must be same origin (put photos in `public/pics/...`). Cross site images break the PNG.

**Palette.** `paletteOf(scheme)` from `src/components/molecules/export/posterPalette.js`, with `scheme` from `useColorScheme()`. Keys:

| Key | Use |
|---|---|
| `bg`, `panel`, `ink` | page, panel, text |
| `fg` | an "r,g,b" string, used through `fgOf(pal)(alpha)` |
| `brand` | purple |
| `up`, `down` | green and red |
| `orange` | historically named; it's **green** now |

Every poster follows **Light and Night**. A photo cover is the one exception.

**Wordmark.** `ExportWordmark` (HBCU in ink, GG in purple) sits on top of every export. No footers, no "source:" lines, no subtitles under the wordmark. The user calls that the "AI flyer" look.

---

## Part 2. How to code a poster

**Hard rules from AGENTS.md and the user, all enforced:**
- **No `useEffect`.** Use `useMountEffect` (one time setup, for example a `ResizeObserver`), `useMemo`, or event handlers.
- **rem for every size**, including posters (px / 16). SVG `viewBox` units are fine; font sizes inside SVG use px strings because SVG needs them, which is the accepted exception.
- **Team identity comes from `teams.json`:**
  - `nameOf(id)` (= `teamShortName`: "Morgan St", "Del State", "Bama A&M", "Valley", "Bethune"; never "Texas So")
  - `teamName(id)` (full name)
  - `inkOf(id)` (= `teamAccent`, readable in both schemes)
  - `teamLogo(id)`
  - `teamMeta(id).colors` (primary and secondary)

  Never hardcode a team's color or name.
- **Edit only inside `hbcugg1`.** parser4 is read only. Backend requests are md notes in `src/pages/**/md/`.
- **UTF-8, no BOM.**
- **Don't run builds and don't start the dev server.** The user compiles and looks. Linting the files you touched is fine:
  `node node_modules/eslint/bin/eslint.js <path>`
  When the dev server shows a stale error after a multi-step edit, touch the file (a comment change) so it re-lints.
- **Write files with the Write tool or Python scripts.** Bash heredocs break on apostrophes ("didn't", "team's"). When an edit has quotes, write the script to the scratchpad and run it.

**Patterns that work (see `postMortems/pmKit.js` for the newest versions):**
- **Frame:** owns the page size, the header and the body. It takes `innerRef` for export.
- **Fixed page size.** Post mortems are magazine pages, **8.5 × 11 = 87.5rem × 113.25rem**. `FitBody` scales the body down when content runs taller: it measures in `useMountEffect` with a `ResizeObserver`. Heavy shrinking means the page needs redesign, not more cramming. The inner flex has `minH="100%"` so columns can stretch to fill.
- **`fitRem(base, value, fits)`:** a big number steps its type size down when it's longer than its box holds. Use it on every number in a small box. Nothing may spill behind the next box.
- **Rank visuals:** `RankChip` (green to red by rank) and `RankStrip` (18 slots, **worst on the left, best on the right**).
- **`Board`:** measure, value, **"The 18"** value, strip, chip.
- **`PlayerTable`:** a **top 10 table**, player then stat columns, with **the bar as the last column**.
- **`FieldGrid`:** 3 × 3 depth by lane, deep on top.
- **`Spark` / `WinLine` / `WinChart`:** win chance lines. Our side above 50%, theirs below, clipped areas in each team's ink. Pre snap `wp_pre` from game pages, flipped by offense. Tries and no plays are excluded. Overtime snaps are mislabeled Q4 in the feed and have unreliable chances: never quote a win chance from an OT snap.
- **`ColorTile`:** a colored stat tile with the number again as a faint ghost, like the school page's KPI row.
- **Equal height columns:** use `alignItems="stretch"`, then let one panel `flex="1"` so its rows share the extra height. The tighter column sets the height. Cut content to fit; never stretch a column with empty space under it (the maps rule: the map sets the row height).

---

## Part 3. How to choose a chart: the data decides

This is the part the user cares about most, and the easiest to get wrong.

**1. The data is the template.** There is no master layout. Each poster starts from its **question** ("did the run game fail everywhere or just short yardage?") and the **shape of the data** that answers it (a list of 10 ranks? a distribution of 400 carries? two seasons per measure? one game's every snap?). The shape picks the face:

| Data shape | Face that fits |
|---|---|
| One number that matters | Big number, plain label, maybe its rank strip |
| A few measures with ranks | Board with strips and chips |
| Many ranks all at one end | A "wall" of rank chips, so the wall itself is the point |
| The team among the 18 on one measure | Dots of all 18 on a line, the team picked out (shows distance, not just place) |
| Two measures at once across the 18 | Scatter (quadrants), the team labeled |
| This year against last year, many measures | Slope chart, labels spread so ties don't overlap |
| A season game by game | Strip or game log grid (games down, stats across, cells shaded), or small multiples |
| One game's story | Win chance line with numbered moments |
| Where on the field | Field diagram (drive starts, red zone, kicks by distance), 3 × 3 grid, run lanes |
| Who produced it | Top 10 table with bar last, or a share stack |
| Every carry or kick | Distribution (strip, histogram), losses in red |
| A two sided story | Mirrored ledger (good side, bad side) |

**2. Don't template.** The biggest correction the user gave: "you templated the first setup directly onto the second". A shared kit is fine; a shared **layout** is not. Howard should not look like Morgan with the numbers swapped. Two teams with different seasons get different pages.

**3. Magazine structure** (the post mortem direction the user just set; it applies to big dives generally):
- **Departments:** the same sections in every issue, so readers know where things are (cover, contents, season at a glance, the numbers, the roster, the back page). Consistent but compact.
- **Features:** one per backend story thread, each **designed for its data**. This is where pages differ completely from team to team. A team's story ("No Ground Floor", "Josh Brown's Comebacks") becomes a feature page, not a row inside a generic unit page.
- **Layout:** columns of different heights, tall 1 × 2 panels, a lead visual with sidebars. Not a grid of equal squares. "Everything is so nice and square" was a complaint.

**4. One question per poster, many panels on a tall page** is fine (an infographic). Formats vary by piece: never carry one piece's format call forward to the next.

**5. References are data, not style.** Outside graphics (`inspo/found/`: "how they played each game", multi year rank changes, EPA by run gap, rating change, and others) tell us *which stats to show*. Always draw in HBCUGG style; never copy their look.

**6. Atomize.** An idea should be offered at every entity level it fits: game, half, quarter, team, unit, player, drive, series, play.

**7. A bar draws the number printed with it.** The run lanes once had bars showing carries under a yards per carry number, and the user called it confusing. Fixed so the bar is yards per carry and carries are the small line. Check every chart for this mismatch.

**8. Look at `inspo/`:**
- `inspo/11-21-styling/`: screenshots of every page and our best exports. "How Saturday Was Won" and the Monday Recap are the gold standard for a dense, beautiful infographic page.
- `inspo/found/`: chart ideas.
- Our own dives are the best reference for our visual language: Monday Recap, Receivers, Maps, Bayou.

---

## Part 4. The visual language

**Surfaces and color**
- **Flat, solid surfaces.** No glass, no translucent blur cards.
- **Team colors carry each poster** (`inkOf`, `colorsOf`). **Purple appears only on the HBCUGG wordmark.** Green and red (`pal.up`, `pal.down`) mean good and bad, used consistently.

**Type and numbers**
- **Type:** big italic black numbers with tight tracking, uppercase labels with letter spacing (`caps`), tabular numbers (`tab`). Headlines in heavy italic uppercase.
- **Big, readable numbers.** Stats, not sentences.
- **Headers:**
  - Post mortems: a full header on the Season page only (logo large, team name huge, segment in team color, primary and secondary color stripe). A slim one line header elsewhere that steps its size down for long titles.
  - Don't copy the school page banner. Be "inspired by how big and beautiful it is", and keep everything on the palette so Light mode is light.

**Words** (the user reads every label)
- **Plain football terms** for every title and label: "Target share", "Pass chart", "Tackles", "Runs by direction", "Turning point". Never "AI like" phrasings ("Where the targets went", "Who made the stops", "The verdict").
- **One plain word per concept** on charts (for example "Ungood"; "Lopsided" was rejected). Never glue axis names into sentences.
- **No dashes in sentences.** Write "3rd down", "3rd and long", "two point". Scores and records like 6‑6 and 20‑26 are fine.
- **"The 18"**, never "league" or "league average", in anything a reader sees. The backend's "league" means games between two of our 18.
- **No transfer origins** ("From Monroe University") anywhere. Player lines are position and class.
- **No explainer copy:** no footnotes, legends, encoding hints or count subtitles. The chart reads bare. One short definition is acceptable when the user asks "what is that?" (the team rating line).
- **Positive tone** on covers and highlights. Inside pages can be frank about ranks, but cover lines and headlines stay positive.
- **Don't name a person in a photo** unless the user says who it is.

---

## Part 5. Data rules

- **Every number is the backend's.** Copy published values; never compute a stat the backend hasn't published. Summing published counts is allowed: pass chart cells by depth, or a box score from game pages. Rates, adjusted numbers and per play splits are not: wire the field, let it show a dash, and ask the backend.
- **Our 18 only** for detailed stats (games between two of our 18). Outside games appear as results and margins.
- **Game on Paper and SP+** only add color to the season story, and are named where they appear ("Numbers from Game on Paper", "SP+ in the FCS"). Never mix them into our charts. No Game on Paper player lines.
- **Look ledger tables up by their full title.** Tables with similar titles differ by team (the "5. Legs" bug read the wrong table for Howard).
- **What's published and readable** (read only) in `parser4/92-frontend/`:
  - `1-game center/games/2026/{game}.json`: every game page, with play by play, `team_box`, `advanced_team`, `penalty_profile`, `special_teams`, `time_of_possession`, `win_probability`.
  - `0-data/team-analytics/{advanced,games,spatial,hub}_2026.json`: all 18 teams, season and per game.
  - `0-data/team-profile/2026/{team}.json`: all 18 teams.
  - `0-data/special-teams-kicking/2026.json`: kickers, field goals by distance, deciding, swing and blocked kicks, kickoffs, punts, each team's game log.
  - `0-data/special-teams-situations/2026.json`: backed up, inside the 5, late and close, all against competitive.
  - `0-data/counting/team_2026.json` and `player_2026.json`.
  - `0-data/series`, `three-and-outs`, `third-and-long`.
- **Backend asks** go in a notes md (house format: **Request** and **Response** only, no frontend forensics). The six post mortem asks in `Post Mortems Backend Notes 2026-11-30.md` were answered 12-01 (the backend's reply is `parser4/999-frontendfeedback/RESPONSE_Post_Mortems_Backend_Notes_2026-11-30.md`). In the data files now, and read by `build_pm.py`:
  - `rating_to_date`: the season line on Season draws itself
  - `counting_conference_block`: conference only per game
  - the 18's value on every ranked row
  - the season penalty profile: `penalty_*` tables, in the built file as `penalties`
  - `game_ratings` with the plays weighted season mean: use it for "how they played each game", marking the season with the mean, not the headline

  Per rush `rush_direction` / `line_yards` / `highlight_yards` arrive on the game pages with the Dec 6 or Dec 18 run; the rush lane dot chart can be built then.
- **`npm run sync:data`** only after the backend says go.

---

## Part 6. Working with this user

- **Confirm before coding on open ended design work.** Propose (what each page shows, which chart, why), wait for a go, then build. When they say "build all of it and we'll adjust", do that, and make first passes fast.
- **The user does every visual check.** Don't screenshot or self verify in a browser. After a change, say exactly what moved and what to look at, and say plainly that you didn't look at it.
- **They give feedback in screenshots, page by page.** Fix exactly what's circled, then look for the same problem elsewhere ("for both", "this goes for every section") and fix it everywhere.
- **Answer the question asked.** A question ("why is 7.0 smaller than 4.3?") gets the reason and the fix, not a redesign.
- **When there are options, give a short list with your pick,** and ask with the question tool only when the answer changes what you build.
- **Keep replies plain:** what changed, any decisions or caveats, what's next. No code dumps.
- **Save durable rules to memory** (the user's preferences, not session details).

---

## Part 7. Post mortems: state and next steps

- **Built:** Morgan State (#18) and Howard (#17), 15 pages each (see `Post Mortems Handoff.md` for files, the page list, the build routine and photos). Both were built on one shared layout, which the user now wants replaced.
- **New direction (agreed in principle 12-01):** departments plus features.
  - **Departments** (standard): Cover, Contents (cover lines with page numbers), Season at a Glance, The Numbers (compact boards), The Roster (top 10 tables, returning production), back page 2027.
  - **Features** (bespoke): one page per backend thread, each designed for its data.
- **Next teams:** FAMU (`swacfamu`) and Valley (`swacmvsu`). Their stories are in `parser4/zThinking/explorations/2026-11-30_postmortems/POSTMORTEM_{team}.md`. Photos are coming from the user. The features already sketched (propose these to the user, don't assume):
  - **FAMU:**
    - "Armond Parker, Freshman": a game log of his starts, the Bama State comeback from 4%, the Florida Classic sidebar.
    - "No Ground Floor": a wall of #18 rank chips and every carry's result.
    - "Better, and Silent": a scatter of the 18, pressure rate against EPA allowed, plus the #17 to #6 jump.
    - "The Kicking Game, Split in Two": a mirrored ledger, field goals by distance against extra points.
    - "The Rivals": FAMU 16, Valley 13, shared with Valley's issue from the other side.
  - **Valley:**
    - "Two Valleys": SP+ last every week against our #3 defense.
    - "Josh Brown's Comebacks": paired win chance lines from 3% and 2%, and his share of the offense.
    - "The Defense Got Real": the slope, the middle 8, Javieane Stevens.
    - "The Kicks That Cost Them": the opponent start at their own 38 on a field, the two FAMU misses marked.
- **Not every story has a "turning point".** Each team's backend story has its own kind of key moment (a hinge game, a comeback, a rivalry, a game that got away). Pick the feature from the story, don't force a slot.
- **Special teams and situations** can go much deeper using the published special teams files (Part 5). **Penalties** need ask 5 before a season page.
- **Open questions for the user:**
  - Rebuild Morgan and Howard in the new structure, or start the structure with FAMU and Valley?
  - Is it OK to read the 18 teams' published files for dots of the 18 (read only)? I asked; the user hadn't answered yet.
