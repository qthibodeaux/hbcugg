# Backend Notes — 2026-11-29

Target file: `public/data/93-FE Docs/game-center/games/{season}/{game_path_id}.json`

---

## 1. Expected Points Before / After on `play_by_play[]`

### Request
Add `ep_before` and `ep_after` (offensive perspective, matching `epa`) to each play in `play_by_play[]`.

### Expected Response Shape
```json
{
  "play_id": "...",
  "epa": -0.16,
  "ep_before": 1.73,
  "ep_after": 1.57
}
```

### Rules
- `ep_before` and `ep_after` are numbers (rounded to 2 decimal places) or `null` when `epa` is `null`.
- Both use the original offense's perspective, consistent with `epa` (`ep_after - ep_before ≈ epa`).
- Do not populate on `no_play` / `nullified` rows.

---

## 2. Official Box-Score Parity on `team_box[team_id]`

### Request
Add the missing team-level counting blocks to `team_box[team_id]` so team statistics match the official NCAA/Sidearm PDF box score.

### Expected Response Shape
```json
"team_box": {
  "swacgsu": {
    "first_downs": {
      "total": 18,
      "rushing": 9,
      "passing": 9,
      "penalty": 0
    },
    "rush_yards_gained": 173,
    "rush_yards_lost": 20,
    "fumbles": 1,
    "fumbles_lost": 0,
    "punting": {
      "attempts": 2,
      "yards": 110,
      "avg": 55.0,
      "inside_20": 0,
      "fifty_plus": 2,
      "touchbacks": 1,
      "fair_catches": 0
    },
    "kickoffs": {
      "attempts": 5,
      "yards": 304,
      "avg": 60.8,
      "touchbacks": 1
    },
    "returns": {
      "punt": { "attempts": 0, "yards": 0, "avg": null, "touchdowns": 0 },
      "kickoff": { "attempts": 5, "yards": 196, "avg": 39.2, "touchdowns": 1 },
      "interception": { "attempts": 0, "yards": 0, "touchdowns": 0 },
      "fumble": { "attempts": 1, "yards": 0, "touchdowns": 0 }
    },
    "red_zone_scores": 1,
    "red_zone_chances": 2,
    "pat_made": 2,
    "pat_attempts": 3
  }
}
```

### Rules
- Keep all existing `team_box[team_id]` fields unchanged (additive only).
- Use `null` for averages when `attempts === 0`.
- `red_zone_scores` counts both TDs and FGs scored on red-zone trips; `red_zone_chances` matches `advanced_team[team_id].red_zone_opportunities`.
- `pat_made` / `pat_attempts` cover extra-point kicks only (2-point tries remain in existing `two_point_successes` / `two_point_attempts`).
