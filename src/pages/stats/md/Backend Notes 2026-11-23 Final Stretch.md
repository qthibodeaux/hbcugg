# Final stretch deep dive: publish request (2026-11-23)

## Request

The Final Stretch subject on Stats > Deep Dive is built on a local copy of `zThinking/explorations/2026-11-23_final_stretch` (`output/final_stretch_2026.json`, `MORE_TABLES.md`, `LEADERS.md`). If it stays, please publish it so the posters can read it instead of the copy. Suggested home: `stats/production/final-stretch/{season}.json`.

Updated 2026-11-24 for the corrected tables (no before and after, no PAR).

1. **Teams:** `final_stretch_2026.json`, stretch only (offense, defense, record).
2. **Finishes:** the four MORE_TABLES tables (QB changes, last 3 vs the rest, close games, against top / middle / bottom), every row with `team_id` (v5). Today some team columns are names ("Howard", "Southern") and some are abbreviations.
3. **Leaderboards:** the LEADERS tables with player and team tables under separate keys. In `output/leaders_2026.json` the team tables overwrite the player tables of the same title ("Passing yards per game"), so the frontend parsed LEADERS.md. Players with `person_id`; single game rows with the game as fields (`week`, `opponent_team_id`, `home_away`, `result`, `score`).
4. **Player impact:** `impact_2026.json` as is (every table, all three windows and the five single game, drive and play tables), values as numbers, players with `person_id`, games as fields, the by game columns as arrays (null where he is not named).
5. **Endings:** `endings_2026.json`, with the number split into `value`, `stat` and `rank`, and the player split into `name` and his counts.

Team fields read: `adj_epa_per_play`, `success_rate`, `three_and_out_rate`, `third_down_distance`, `third_down_conversion`, `third_long_share`, `third_long_conversion`, `explosive_rate`, `points_per_drive`, `power_success`, `power_attempts`, `stuff_rate` (offense and defense).

## Response

(backend fills in)
