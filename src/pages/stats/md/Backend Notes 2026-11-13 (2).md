# Backend Notes: 2026-11-13 (2)

**Re:** the special teams deep dive, `kickoff_coverage.coverage_board` (`special_teams_2026_w10.json`). Follows `RESPONSE_backend_notes_2026-11-13.md`.

The kickoff coverage section is now two tables: the kicks themselves (distance, touchbacks, out of bounds, squibs, where the opponent starts on every kick, onside) and the coverage on returned kicks. Three numbers are missing, and one word means two things.

### Request

```text
special_teams_{season}_w{week}.json    (same file, rebuilt)
```

### Response: three new keys on every `coverage_board` row

```text
touchbacks: integer              // kickoffs that went for touchbacks (the count behind touchback_rate)
avg_start_all: number            // spot: the opponent's average start on every kickoff, touchbacks (the 25) and out-of-bounds kicks (the 35) included
explosive_rate_allowed: number   // 0 to 1: explosives_allowed / fielded
```

- `avg_start_allowed` / `avg_start_fielded` stay as they are; `avg_start_all` sits beside them.
- Onside kicks: leave them out of `avg_start_all` (they aren't a coverage kick), or say in the column meaning if they're in.

### One word, two meanings: "short"

On the same board, `short_kick_rate` is "fielded at the 20 or beyond (squib / pooch)", but `short_returns_allowed` and the other `short_*` columns are "fielded past the 10". A kick fielded at the 15 is short in one column and not the other.

Please pick one line for "short" across the board and the kick return section, or rename one of them (for example `squib_rate` for the 20+ share), and say which line each column uses in its `meaning`.
