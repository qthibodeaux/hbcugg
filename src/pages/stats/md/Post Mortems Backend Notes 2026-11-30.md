# Post Mortems: Backend Notes (2026-11-30)

From the frontend, after building Morgan's ten infographics (Stats > Deep Dive > Post Mortems).

## 1. Two ratings that disagree on one poster

**Request:** The Season shows two numbers that read as the same thing:
- The headline team rating: Morgan **#18 of 18** (adj net EPA per play, −0.138, this season only).
- The week by week line (`rating_weeks`): Morgan **14th** after Week 13.

Per the data file, the line is the predictive rating, shrunk and blended with 2025, when Morgan was #9. Readers will see #18 and 14th side by side.

What we need (user picked this 11-30; the predictive line is off the poster): a week by week series of the **descriptive** rating (the one behind #18), season to date after each week, league games only. The final week must equal the headline (Morgan #18, −0.138). Weeks before the team's first league game stay empty.

In each `data/{team}.json`, a table named `rating_to_date`:

| Week | Rank | Rating |
|---|---|---|
| 8 | 16 | -0.120 |
| ... | | |
| 13 | 18 | -0.138 |

(Example values only.) The frontend draws the line as soon as the table is there.

**Response:** Done 12-01. `rating_to_date` in each data file (descriptive, season to date, last week equals the headline). In `team_ratings_2026.json` at the next run.

## 2. Conference only per game numbers

**Request:** The Season has a per game table, for and against: points, yards, yards per play, rushing, passing, 3rd down and turnovers. Each value is ranked within the conference. We build it from `0-data/counting/team_2026.json`, which counts league games (games between two of our 18).

For Morgan all five league games were MEAC games, so the table is right. For teams that played a league game outside their conference (Howard vs AAMU, the SWAC/MEAC Challenge, any other cross conference games), it would not be conference only.

What we need: the same counting block for **conference games only**, per team, with games played. Either a new tier in the counting file or a block in each post mortem data file.

**Response:** Done 12-01. `counting_conference` and `counting_conference_block` in each data file (Howard: 5 conference games, AAMU out). A `conference` block on each team in `counting/team_2026.json` at the next run; the frontend ranks within the conference from it then.

## 3. The 18's value on every ranked measure

**Request:** Every ranked row on the posters now shows the team's value, the value for our 18 as a group ("The 18"), and the rank. The "League avg" column in the data files fills that slot for passing, rushing, receiving, the line, rush and pass defense and discipline. These sections have ranks but no 18 value (the cell is blank):

- Special teams: field goal, kickoff, kick return, punt, punt return, PAT and two point, special teams overall
- Drives: drive profile, by field position, by score state, by leverage, by response
- Downs: offense and defense (standard, passing, 3rd, 4th, red zone, goal to go, two minute, middle 8)
- Passing: pass success on 3rd down, in the red zone, in the two minute drill

What we need: the same "League avg" cell filled for those rows (the 18 pooled, the same way the other sections do it), in each `data/{team}.json`.

**Response:** Done 12-01. Every ranked row has the 18's value (pooled where the row has n, the mean of the 18 where it doesn't). The two concentration rows stay blank (unranked). "Drives with trigger" and "stack total" are dead rows: drop them.

## 4. Line yards and highlight yards on each rush

**Request:** The Run Game page will show every rush in its lane (left, middle, right) as a dot at its yards gained, losses in red, with each dot split into its line yards and highlight yards. The ledger has the lane totals (loss yards, line yards on gains, highlight yards on gains), but the play by play has neither per rush, and the direction is only in the play text ("rush middle for 5 yards").

What we need, on each rush in the game pages' `play_by_play`:
- `rush_direction`: left, middle or right (the same call the lane totals use)
- `line_yards` and `highlight_yards` for that carry (the same formula as the totals, so a lane's rushes add up to its row)

The user wants to wait for this rather than build a version without it.

**Response:** Built 12-01. `rush_direction`, `loss_yards`, `line_yards`, `highlight_yards` on every charted rush; lands on the game pages with the next payload rebuild (Dec 6 or the Dec 18 regen). A lane's rushes add up to its row.

## 5. A season penalty profile per team

**Request:** Each game page has a full `penalty_profile` (discipline overview, situational flags, drive impact, penalty identity, officiating environment). The season files only have penalties per game and penalty yards per game. The post mortems want a season penalty page per team, and adding games up on the frontend would mean computing rates ourselves.

What we need: the same `penalty_profile` blocks for each team's season, league games only, with the rank among our 18 on each measure (and the 18's value), the way the October SWAC penalties export did it:
- discipline overview (accepted, yards, per 100 plays, pre snap against live ball, drawn, net)
- situational flags (3rd down, 4th down, red zone, clutch, false starts on 3rd down, holding on passing downs, automatic first downs given and gained)
- drive impact (drives with a penalty, killed, extended)
- penalty identity (types with counts, offense and defense)
- the crews (tightness, how one sided)

**Response:** Done 12-01. `penalty_ranks`, `penalty_discipline_overview`, `penalty_situational_flags`, `penalty_drive_impact`, `penalty_officiating_environment`, `penalty_types`, `penalty_identity` in each data file. The season total includes special teams snaps, so the unit discipline rows (offense and defense snaps only) won't add up to it.

## 6. A game rating for each game

**Request:** A "how they played each game" chart: each game as a dot, wins and losses colored, the season average marked. `team-analytics/games_2026.json` has each game's raw EPA per play, offense and defense, but not opponent adjusted.

What we need: each team's adjusted net EPA per play for every league game (the per game version of the team rating), in `games_2026.json` or the post mortem data files.

**Response:** Done 12-01. `game_ratings` in each data file. Mark the season with the plays weighted mean of the games printed with them (Morgan net −0.168), not the headline (−0.138), which the fit shrinks.
