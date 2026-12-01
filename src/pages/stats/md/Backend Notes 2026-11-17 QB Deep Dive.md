# QB deep dive: publish request (2026-11-17)

## Request

The Quarterbacks subject on Stats > Deep Dive is built and running on a local copy of `zThinking/explorations/2026-11-17_qb_deep_dive/TABLES.md`. Two asks.

### 1. Per passer passing grid (new, needed first)

The Passers posters (MEAC, SWAC East, SWAC West: every qualified passer as a card) show each passer's own 3x3 passing grid. No per passer grid exists yet; the only grid published is the team one (SWAC, Week 8).

Same bands as the team grid: short under 4 air yards, medium 4 to 12, deep over 12; left, middle, right. Season to date, garbage time in, every passer with 50+ dropbacks (the 22 on the board).

Per passer:

```json
{
  "person_id": "PERS_00007631",
  "name": "Jaylon Tolbert",
  "team_id": "swacalc",
  "grid": [
    { "depth": "deep", "direction": "left", "attempts": 0, "completions": 0, "yards": 0, "touchdowns": 0,
      "success_rate": 0.0, "epa_per_attempt": 0.0, "air_yards": 0, "yac": 0 }
  ]
}
```

Nine cells per passer, `depth` one of deep / medium / short, `direction` one of left / middle / right. Interceptions stay off the cells (the feed has no lane on them).

### 2. Publish the QB tables

Please publish the kept TABLES.md tables so the posters stop reading the copy. Suggested home: `stats/production/passing/{season}.json`, refreshed weekly, the per passer grids in the same file. Keep the column names TABLES.md uses. Team as our v5 id (`swacalc`), each passer with `person_id`.

Read now:

| Group | Tables |
|---|---|
| The Leaderboard | EPA per dropback (qualified), box line, total EPA, TD to INT |
| Passers | box line, EPA per dropback, aDOT, per passer grid (ask 1) |
| How They Throw | aDOT, YAC per completion, depth x lane league grid, best QB in each depth band, interceptions by depth, each QB's interceptions, biggest YAC plays, receivers' YAC by QB |
| Situations | 3rd down by distance, with the league rates (every 3rd down dropback, 3rd and 7+); red zone and goal to go; two minute drill; opening drive; drive after a giveaway |
| Clutch | win chance added, biggest single throws by win chance, 4th quarter or OT one score game, go ahead TD passes and winning drives |
| Legs | QB runners, share of the team's run game, total EPA passing and running with both ranks |

Read next round: game to game spread, best and worst games, last 3 vs before, against top / middle / bottom pass defenses (with the league tier rows), every passer by team, starters by week, first year transfers, 2025's top 10 and where they are, league by season.

## Response

(backend fills in)
