# Backend Notes: 2026-11-13 (3)

**Re:** the special teams deep dive, `kickoff_coverage.coverage_board` (`special_teams_2026_w10.json`). Adds to `Backend Notes 2026-11-13 (2).md`.

Kick distance doesn't say where the ball goes. We want each team's kickoffs by where they land: in the end zone, inside the 5, inside the 10, and so on.

### Request

```text
special_teams_{season}_w{week}.json    (same file, rebuilt)
```

### Response: two new keys on every `coverage_board` row

```text
avg_landing_spot: number    // spot, receiving team's frame: where the kick came down or was fielded, on average;
                            // negative = in the end zone (-3 is 3 yards deep)
landing: {                  // every kickoff counted once, by where it came down or was fielded
  end_zone: integer,        // in the end zone: touchbacks and kicks fielded in the end zone
  inside_5: integer,        // the 1 to the 5
  inside_10: integer,       // the 6 to the 10
  r11_19: integer,          // the 11 to the 19
  r20_plus: integer,        // the 20 and beyond (squib, pooch)
  out_of_bounds: integer,
  onside: integer,
  unknown: integer          // no landing or catch spot in the feed
}
```

- **Every kickoff once:** the eight counts add up to `kickoffs`.
- **Same spot** the kick depth table and the kick return catch spot already use; when a kick isn't fielded, the spot where it came down (or touched).
- If the feed's landing spot is missing too often for a team to read the split, say how many are `unknown` per team; we'll show it.
