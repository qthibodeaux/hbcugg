# Backend Notes: 2026-11-13 (4)

**Re:** the special teams deep dive, `punting.flip_the_field` (`special_teams_2026_w10.json`).

The flip-the-field table judges a punter by where the opponent starts after his punts from his own side of the 50. Without where he punted from, a punter kicking from his own 45 and one kicking from his own 15 look the same. We want the snap spot and the gross average next to the net.

### Request

```text
special_teams_{season}_w{week}.json    (same file, rebuilt)
```

### Response: two new keys on every `flip_the_field` row (and the same pair on `punter_board`)

```text
flip_avg_snap_spot: number   // spot, punting team's frame: the average line of scrimmage on his flip punts (31 = own 31)
flip_gross: number           // gross average on those same punts
```

- **Same punts** as `flip_punts`, `flip_net` and `flip_opp_start`: punts from his own side of the 50, blocked punts left out (the NCAA rule the board already uses).
- If it's quick, the same pair for the pin table would help too: `pin_avg_snap_spot`, `pin_gross` on `pin_them_deep` rows.
