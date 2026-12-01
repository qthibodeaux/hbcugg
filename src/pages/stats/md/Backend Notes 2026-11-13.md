# Backend Notes: 2026-11-13

**Re:** the special teams deep dive, `special_teams_2026_w10.json` (`FRONTEND_SPEC.md`, `PRESENTATION.md`).

### Request

```text
special_teams_{season}_w{week}.json    (same file, rebuilt)
```

### 1. Kickoff coverage: what the coverage gives up on returns

`kickoff_coverage.coverage_board` has the average return allowed but not how far the longest one went, and nothing splits deep kicks from short ones by team. The squib question ("do teams that kick short more often cover worse?") needs both kinds of kick side by side for each team.

New keys on every `coverage_board` row:

```text
long_return_allowed: integer       // the longest kickoff return allowed
deep_returns_allowed: integer      // returns on kicks fielded at the 10 or closer
deep_avg_return_allowed: number    // average return on those
deep_avg_start_allowed: number     // spot, the opponent's start on those
short_returns_allowed: integer     // returns on kicks fielded past the 10 (squib, pooch)
short_avg_return_allowed: number
short_avg_start_allowed: number    // spot
```

- **Averages only.** No total return yards; `avg_return_allowed` stays as it is.
- **Fielded kicks only**, the same rule the board already uses: touchbacks, out-of-bounds kicks and fair catches are left out.
- Same deep / short line (the 10) as `kick_return.return_board`.

### 2. Kick return: the longest return, and two columns that look swapped

New key on every `kick_return.return_board` row and every `kick_returners` row:

```text
long_return: integer    // the longest kickoff return
```

**Check:** on `return_board`, `kickoffs_faced` is smaller than `returns` for most teams (UAPB 22 faced, 32 returns; FAMU 20 and 45; Alcorn 16 and 40). The two look swapped, or `kickoffs_faced` is counting something else. Please confirm which is which.

### 3. Punt coverage: one explosive rate that doesn't match

`punt_defense.punt_coverage_board`, NC Central: `explosives_allowed: 1` with `explosive_rate_allowed: 0` on 4 returns. Expected 0.25.

### 4. A 0-yard field goal

`field_goals.deciding_kicks`, Week 0, AAMU vs Howard, Q4 07:49: David Faulk, **0 yards**, Good. It reads like a PAT counted as a field goal. If it is a PAT, it doesn't belong on the deciding-kicks list.

### 5. Names

- **"Chris McMcKenna"** (Southern) on `kicker_board` and `out_of_bounds_kickers`: the "Mc" is doubled. His kicker-board row also has no counting line (dashes in every distance column).
- **Top plays tidbit:** "Andrew Abu-Akel 47 blocked, week 6, for FAMU against Bama State". The kick was Bama State's; the swing went to FAMU. Please word it so the kicking team is clear, e.g. "Bama State's 47-yard try, blocked by FAMU".
