# Backend Notes: 2026-11-13 (5)

**Re:** the special teams deep dive, the punting tables (`punting.punter_board`, `punting.flip_the_field`, `punt_defense.punt_coverage_board`).

Net punting mixes every outcome: fair catches, out-of-bounds punts, downed punts and the 20 taken off for a touchback. We want a cleaner "distance minus return" number, over **returned punts only**: how far the punt went, minus how far it came back, on the punts the opponent actually returned.

### Request

```text
special_teams_{season}_w{week}.json    (same file, rebuilt)
```

### Response: new keys

On every `punter_board` and `flip_the_field` row:

```text
returned_punts: integer       // his punts that were returned
returned_distance: number     // average punt distance on those punts
returned_net: number          // average (punt distance - return yards) on those punts
flip_returned_punts: integer  // the same three, for his punts from his own side of the 50 (the flip punts)
flip_returned_distance: number
flip_returned_net: number
```

On every `punt_coverage_board` row (team):

```text
returned_distance: number     // average punt distance on returned punts
returned_net: number          // average (punt distance - return yards) on returned punts
```

- **Returned punts only:** fair catches, out-of-bounds punts, downed punts, touchbacks and blocked punts are left out. A muffed punt the receiving team recovers counts as a return of its yards (often 0).
- No touchback adjustment: the number is distance minus return yards and nothing else.
- `null` when a punter has no returned punts.
- The existing `net` and `flip_net` stay as they are (the NCAA rule); these sit beside them.
