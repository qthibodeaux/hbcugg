# Game preview: the quarterback is missing (2026-11-25)

## Request

The game preview's quarterback card (his line, Pass SR and passing grid) is blank on both current previews. Since the 2026-11-24 03:53 rebuild, both places it reads from are empty:

1. **`game-center/game-preview/2026/*.json`:** `away.quarterback` and `home.quarterback` are `null` in both files (`2026-11-28_swacgsu_at_swacsu`, `2026-12-05_swacaamu_at_swacpvamu`). Earlier previews filled them.
2. **`stats/team-analytics/player_usage_{season}.json`:** `teams[].leaders` is empty (`passing`, `rushing`, `receiving`, `pass_defense`, `run_defense` all `[]`) for all 18 teams, in every season file 2021 to 2026. Players also come through with `production_total`, `production_per_game` and every `usage` share `null`. The 2026-11-22 file had them. The preview falls back to `leaders.passing[0]` when it has no quarterback, so the card has nothing to show.

Please refill `quarterback` on each side of the preview files (same shape as before: `person_id`, `name`, `last_name`, `image_url`, `line { cmp, att, yds, td, int, sacks }`, `air_yards`, `passing_success_rate`). If the empty usage leaders are deliberate (PAR is being phased out), say what replaces them, and keep the preview's own `quarterback` filled so the card doesn't depend on them.

## Response

(2026-11-25, `999-frontendfeedback/RESPONSE_Backend_Notes_2026-11-25.md`) A full regen stopped twice between the roster export, which rewrites the player season file without PAR, and the PAR merge that fills it back; everything built in between had empty PAR fields. The regen is being completed and rebuilds `player_usage` and the previews; wait for the go-ahead before syncing. `quarterback` no longer depends on the usage leaders: it is the team's passer with the most attempts from `stats/counting/player_{season}.json`, same shape plus `games_played` and `dropbacks`. Usage leaders come back with the regen and still rank by PAR production.
