# Backend Notes: 2026-11-22

**Re:** the game file's `scoring_plays` and `play_by_play`. The Faux AI stage credits every point in a game to a player or to the team (a scoring table that has to sum to the final). Across the 50 local 2026 game files, two games do not add up, and scoring plays name players inconsistently.

### 1. Scoring plays that do not sum to the final

| Game | Team | Scoring plays sum | Final |
|---|---|---|---|
| `alcmvsu26` | ALCN | 51 | 52 |
| `dsunsu26` | DSU | 38 | 36 |
| `dsunsu26` | NSU | 31 | 33 |

The DSU and NSU gap is the same 2 points on each side, so a two point play looks credited to the wrong team.

### 2. A touchdown with no players on its play

`alcmvsu26`, Q4 7:56, MVSU touchdown: the scoring play's line is only "TD" and its `play_by_play` row has an empty `players` list.

### 3. Name every scorer, as ids, on every scoring play

### Request

```text
GET game-center/games/{season}/{game}.json    (unchanged)
```

### Response: new keys on every `scoring_plays[]` entry

```text
scorer_id: string | null          // PERS_ id of the player who scored: the runner, the receiver, the returner, the kicker on a field goal
passer_id: string | null          // PERS_ id of the passer on a passing touchdown
try: {                            // the try after a touchdown, or null
  kind: "kick" | "two_point" | "defensive_two_point"
  good: boolean
  player_id: string | null        // the kicker, or the player who scored the two points
} | null
unit: "offense" | "defense" | "special_teams"   // the unit that scored
```

| Field | Rule |
|---|---|
| Ids | `PERS_` ids, the same ids as `play_by_play[].players[].player_id` and the season roster. Today a try kicker is only a last name in the text ("(Caballero Kick)"), and a fumble return TD tags no returner on its play (the scorer is the tackler or the player who forced it). |
| Two point plays | One shape for all of them. Today a two point conversion arrives either inside `extra` ("(2-Pt Conversion)", no player) or as its own `TWO_POINT` scoring play. |
| `unit` | Safety on a kick or punt is special teams; an interception or fumble return is defense. |
| Same total | For each team, the scoring plays sum to the team's final score. |
