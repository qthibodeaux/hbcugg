# Backend Notes: 2026-11-12

**Re:** Game Preview scout poster, the quarterback box (`Game Preview Fetch Contract.md`, `away.quarterback` and `home.quarterback`).

### 1. Passing success rate for every quarterback in the preview

The quarterback box on the scout poster now shows his passing success rate next to yards per attempt and completion percentage. The only quarterback-level figure published today is `success_rate` in `stats/player-analytics/qb-map_{season}.json`, and that file lists only quarterbacks who meet its qualifying number of dropbacks. A starter who has not qualified, or a backup who is the preview's quarterback, shows a dash. We want the number on the preview itself, for whoever the preview names as the quarterback.

### Request

```text
GET game-center/game-preview/{season}/{game}.json    (unchanged)
```

### Response: two new keys on `away.quarterback` and `home.quarterback`

```text
passing_success_rate: number | null   // share of his dropbacks that were a success, 0 to 1, e.g. 0.4905
dropbacks: integer                    // the dropbacks that rate is over (an attempt or a sack; a scramble is a run)
```

- **Same figure** as `players[].success_rate` and `players[].dropbacks` in `qb-map_{season}.json` for the same player, same definition (50% of the distance on 1st down, 70% on 2nd, 100% on 3rd and 4th down), same garbage time rule.
- **No qualifying minimum.** Give the figure for every quarterback the preview names, whatever his dropbacks. `null` only when he has none.
- **Nothing else changes:** `line`, `air_yards` and `games_played` stay as they are. The poster reads `passing_success_rate` when it is there and falls back to the QB map until it is.
