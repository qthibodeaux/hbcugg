# Backend Notes: 2026-11-21

**Re:** Week Recap (`Week Recap Fetch Contract.md`). Every game carries its own story.

The Faux AI stage opens a week as a grid of game cards, one card per game. Each card needs its own narrative: a short tag that says why the game mattered, the number behind it, one sentence, and the moments behind it so the host can open them. Today the recap's `items` tell the week's best stories, but a game with no item has nothing to say. We want every game told, inside the same week file.

### 1. A story on every game

### Request

```text
GET game-center/week-recap/{season}/{week}.json    (unchanged)
GET game-center/week-recap/index.json              (unchanged)
```

### Response: two new keys on every `games[]` entry

```text
GAME = {
  ...                                    // unchanged
  story: STORY                           // the game's lead story, the one the card shows. Required on every game
  stories: []STORY                       // every story the game has, ranked, the lead first. 1 to 5
}

STORY = {
  id: string                             // stable within the week; the same id when the story is also in items[]
  kind: string                           // a kind from the contract's table, or a new one listed below
  tag: string                            // 2 to 4 words, the card's hook: "Overtime Winner", "Won It Anyway", "The Swing"
  stat: { display: string, label: string }   // the big number: "OT", "95%", "8/11", "BLK"
  headline: string                       // one sentence that tells it
  score: float                           // the backend's rank; the frontend only sorts by it
  team_ids: string[]                     // 1 or 2, the team the story is about first
  person_id: string | null               // PERS_ id when a player is the story
  moment: MOMENT | null                  // where it happened, when it is one play or one drive
}

MOMENT = {
  play_id: string | null                 // the play_id in the game file's play_by_play
  drive_id: string | null                // the drive_id in the game file's drive_summary
  quarter: integer                       // 5 and up for overtime
  clock: string                          // "0:00", "10:16"
  score_before: { away: integer, home: integer }
  score_after: { away: integer, home: integer }
}
```

### New kinds the games need

| kind | When | `stat` example |
|---|---|---|
| `out_played` | The loser won the play by play (net success edge below 0) | "-4.8%" success rate |
| `wire_to_wire` | The winner led the whole game | "60:00" in front |
| `blowout` | Decided early; say when it was out of reach | "Q2" out of reach |
| `defense` | A defense's best day (havoc, three and outs, takeaways) | "26%" havoc |
| `streak` | A series or season streak kept or ended | "4" straight |
| `stakes` | What the result did to the race | "61%" chance at first |

The existing kinds (`performance`, `wp_swing`, `comeback`, `swing_play`, `special_teams`, `situational`, `game_result`, `record_book`, `movie_finish`, `big_number`) can all be a game's story.

### Rules

| Field | Rule |
|---|---|
| Coverage | Every final between two of the 18 has a `story`. A quiet game still gets its best fact; there is no empty card. |
| One source | A story that also makes the week's `items[]` is the same object with the same `id`. |
| `tag` | 24 characters or fewer, title case, prints as is. Different from the game's other tags. |
| Copy | No dashes in any sentence ("3rd down", not "3rd-down"). Team names in copy use the poster short names (J State, Del State, Valley, Bama A&M); never "Texas So". |
| `moment` | Only when the story is one play or one drive, and only with ids that exist in that game's file. Otherwise `null`. |
| Ids | `team_id` v5, the 18 only. |
| Cadence | Every week of 2026 published (the index lists only Weeks 9 and 10 today; Week 11 is missing), and each new week in the same run as its game files. |

### 2. Upcoming games, same shape (next, when the preview side is ready)

The stage will open the coming week the same way. A preview card needs the same `story` and `stories`, told forward: what is at stake, the matchup to watch, the streak on the line. Same STORY shape with `moment: null`. Proposed home is a week preview file, `game-center/week-preview/{season}/{week}.json`, with `games[]` keyed by the schedule id. Tell us if you would rather put it somewhere else.

### 3. Mark each play's havoc and explosive events in the game file

**Re:** the game file's `play_by_play`. The stage shows definitions with real plays from the game on screen ("what is a havoc play" lists that game's havoc plays; "havoc rate" marks them among all the snaps). The game file publishes `advanced_team.{team}.havoc_rate_forced`, but no play says whether it was one of the havoc plays behind that rate. We want the plays marked so what we show adds up to the published rate exactly.

### Request

```text
GET game-center/games/{season}/{game}.json    (unchanged)
```

### Response: new keys on every `play_by_play[]` entry

```text
havoc: boolean                         // this play counts in the defense's havoc_rate_forced
havoc_events: []{                      // every havoc event on the play; empty when havoc is false
  type: "tfl" | "sack" | "forced_fumble" | "pass_defensed" | "interception"
  player_id: string | null             // PERS_ id of the defender credited
}
explosive: boolean                     // this play counts in explosive_rate_yardage (12+ yard run, 16+ yard pass)
eligible: boolean                      // this play is in the denominator of those rates
```

| Field | Rule |
|---|---|
| Same count | For each team, plays with `havoc: true` over plays with `eligible: true` equals the published `havoc_rate_forced`; the same for `explosive` and `explosive_rate_yardage`. |
| One play, one count | A play with several havoc events is one havoc play, with every event listed. |
| `big_play` | Unchanged. If it already means the same as `explosive`, say so and we will read `big_play` instead. |
| Older games | Every published game file that has play by play, not only new weeks. |

[Week Recap Fetch Contract](Week%20Recap%20Fetch%20Contract.md)
