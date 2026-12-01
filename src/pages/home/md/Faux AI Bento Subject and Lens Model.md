# Faux AI Bento: Subject and Lens Model

**Date:** 2026-11-11 · **For:** the chat agent and the Bento agent · **Status:** proposal to align on before either side changes code
**Builds on:** [Faux AI Bento Agent Handoff](Faux%20AI%20Bento%20Agent%20Handoff.md), [Faux AI Chat and Bento Operating Model](Faux%20AI%20Chat%20and%20Bento%20Operating%20Model.md), [Faux AI and Bento Implementation Plan](Faux%20AI%20and%20Bento%20Implementation%20Plan.md)

## 1. Why this note exists

The first slice (Alabama A&M at Prairie View, Counting Stats to Third Downs to Drives to a drive's plays) proved the click paths. It also fixed the shape of a view around that one game:

```js
{ kind, gameId, offenseTeamId, period, situation, driveId, playId }
```

That shape can only describe a game, a team filter, a period, a situation and a drive. It cannot describe a week, a player, a matchup, a comparison or a ranking, and it has no room for "swap the opponent" or "where does this team rank in the 18". The behavior the host wants is broader than third downs: open any football thing, see what else it connects to, go deeper, step sideways, step back out, and bring in other teams and players as needed.

The host's idea, in his words: a subject knows its parents, its siblings, its cousins and its children, in the style of the attribute (Diablo style) keyword system we discussed. The data relations should be flexible. The visual presentation (see section 7) is a separate layer on top.

This document defines one vocabulary so chat, search, data and the board all talk about the same things.

## 2. Vocabulary

| Term | Meaning |
| --- | --- |
| **Subject** | A football thing that can be looked at: a week, a game, a team, a team in a game, a drive, a play, a player, a player in a game, a series of meetings. Identified by `{ type, id }`. |
| **Attributes** | The facts a subject carries (a drive has quarter, result, plays, yards, starting field position). Attributes are what relations and search are built on. |
| **Relations** | How a subject connects to others: **parent**, **children**, **siblings** (same type, same parent, ordered), **cousins** (same type, found by shared attributes, often under a different parent). |
| **Lens** | A way of looking at a subject: Counting Stats, Situations, Drives, Plays, Players, Advanced Stats, Leverage. A lens declares which subject types it accepts, what data it needs, what scope it takes and what it can open. |
| **Scope** | The filters that narrow what a lens shows: team side, period, situation, down and distance. Scope travels with navigation and can be narrowed on the way down. |
| **Slot** | A place in a compound subject that holds one subject. A matchup has two slots (team A, team B). Swapping changes the slot, not the lens or scope. |
| **Peer set** | The set of same-type subjects a subject is compared against: all 18 programs, a conference, a division, the opponents a team has faced. Used by rank and distribution lenses. |
| **Stage** | The main area. It shows one subject through one lens. |
| **Path** | The ordered steps from the root to what is on the stage. Drawn as the breadcrumb rail. |
| **Banner** | The identity header at the top of the stage. It is the nearest ancestor (or the subject itself) that has a banner renderer. |
| **Board** | A set of retained cards, each its own (subject, lens, scope). Independent settings per card. |

## 3. The data model

### 3.1 Subject reference

```js
{ type: "drive", id: "AAMUPVAMU07112026_D013" }
{ type: "game",  id: "aamupvamu26" }
{ type: "team",  id: "swacaamu", season: 2026 }
{ type: "teamGame", id: "aamupvamu26:swacaamu" }          // a team inside a game
{ type: "player", id: "PERS_00013343" }
{ type: "playerGame", id: "aamupvamu26:PERS_00013343" }
{ type: "week",  id: "2026-w10" }
{ type: "matchup", slots: [ { type: "team", id: "swacaamu", season: 2026 }, { type: "team", id: "swacpvamu", season: 2026 } ] }
```

Published IDs are used as they ship (`game_path_id`, `drive_id`, `play_id`, `person_id`, v5 `team_id`). Display ordinals are never identity.

### 3.2 Subject record (what the resolver returns)

```js
{
  ref,                       // { type, id }
  label,                     // "NCCU @ NSU"
  attrs: { quarter: 4, result: "TD", plays: 8, yards: 70, startYardLine: 25, scoreMargin: -1, ... },
  availability: { drives: true, plays: true, playerStats: true, preview: false },   // what data exists for this subject
  banner,                    // which banner renderer applies (or null: inherit from the nearest ancestor)
}
```

`attrs` is the keyword layer. A new attribute is one line in a type's attribute list, and it becomes searchable and usable in cousin queries immediately.

### 3.3 Relations

```js
relations(ref) -> {
  parent:   ref | null,
  children: { [lensId]: ref[] },              // plays of a drive, drives of a team-game, players of a game
  siblings: { items: ref[], index: number },  // ordered; prev and next come from here
  cousins:  (query) => ref[],                 // query: { where: { result: "TD", quarter: 4 }, within: "game" | "season" | "league" }
}
```

| Subject | Parent | Children | Siblings | Cousins (examples) |
| --- | --- | --- | --- | --- |
| week | season | games | other weeks | the same week in earlier seasons |
| game | week | team games, drives, plays, player games, scoring plays | other games that week | same matchup in earlier seasons, same opponent for either team |
| team (season) | conference or division | games, players, drives | other teams in the peer set | teams with a similar profile (shared attributes) |
| teamGame | game | drives, plays, player games | the other team in the game | the same team in other games |
| drive | teamGame | plays | previous and next drive (either team, game order) | drives sharing attributes: TD in the 4th, 70 or more yards, started inside the 10 |
| play | drive | none | previous and next play in the drive, then across drives | plays sharing down, distance, result |
| player | teamGame | games, plays involved | teammates at the position | same position elsewhere |
| playerGame | player and game | plays involved | the player's other games | |
| series | none | meetings | | |

Previous and next at any level is just a step along the sibling list. That covers the mock's "before | after" control for plays, drives, games in a week and weeks in a season.

### 3.4 Lens registry entry

Replaces `BENTO_VIEW_CAPABILITIES`. One entry per lens:

```js
{
  id: "situations",
  label: "Situations",
  accepts: ["game", "teamGame", "matchup"],          // subject types
  slots: 1,                                          // number of subject slots it needs (Counting Stats on a matchup: 2)
  needs: ["team_box", "play_by_play"],               // published fields; availability is computed from these
  scope: ["team", "period", "situation", "down", "distance"],
  opens: [ { lens: "plays", of: "children" }, { subject: "drive", via: "play.parent" } ],  // what a click can drill into
  presentations: { card: Component, focus: Component },
  describe: "Conversion and play breakdown by situation...",                               // read by chat to rank eligible views
}
```

Rules:
- The lens menu for a subject is **computed**: every lens whose `accepts` includes the type and whose `needs` are present in `availability`. No per-game hardcoding.
- Third Downs becomes one value of the `situation` scope on the Situations lens. It is no longer its own view kind and it is no longer the default for anything.
- `describe` and the capability fields are what chat reads to choose among eligible views. This is the same registry chat searches.

### 3.5 View request (the shared input from chat, clicks and quick adds)

```js
{
  subject: { type: "drive", id: "AAMUPVAMU07112026_D013" },
  lens: "plays",
  scope: { team: "swacaamu", period: "secondHalf", situation: null },
  peers: null,                       // only rank and distribution lenses use it
}

// A comparison: same lens, two slots, shared scope
{
  subject: { type: "matchup", slots: [ { type: "team", id: "swacaamu", season: 2026 }, { type: "team", id: "swacjsu", season: 2026 } ] },
  lens: "teamStats",
  scope: { period: "fullGame" },
}

// A ranking: one subject, one metric, one peer set
{
  subject: { type: "team", id: "swacaamu", season: 2026 },
  lens: "rank",
  scope: { side: "offense", metric: "success_rate" },
  peers: { set: "all18" },           // or "conference", "division", "opponents"
}
```

**Compatibility:** the old shape `{ kind, gameId, offenseTeamId, period, situation, driveId, playId }` keeps working through one normalize shim (listed in section 10). The existing tests and `fauxAiGameRequest.js` do not break.

## 4. Scope and inheritance

- A child inherits the parent's scope (game, team side, period, situation) and may narrow it. Opening a drive from the Second Half, Alabama A&M list keeps those filters on the path, so Back returns to the same filtered list.
- Widening is explicit ("both teams", "full game"). A request that names a different team, game or season escapes the current scope.
- A configuration change that invalidates a child (switching the team away from the one whose drive is open) returns focus to the updated parent. The reducer already does this for the first slice.
- Scope is separate from attributes. Scope narrows evidence on screen. Attributes describe the subject and drive search and cousins.

## 5. Navigation actions

| Action | Effect on the path (the rail) | Effect on the board |
| --- | --- | --- |
| `open(view)` | Replaces the whole path with the view's ancestors plus the subject | Focuses a matching card if one exists, else opens in focus without adding |
| `drill(view)` | Appends a step | None |
| `step(delta)` | Replaces the last step with its previous or next sibling (same lens and scope) | None |
| `cousin(query)` | Replaces the last step with a cousin, keeping the lens and scope | None |
| `swap(slot, ref)` | Keeps the path and the lens, changes what is in that slot of the matchup | If focused from a card, updates that card |
| `add(view)` | None | Adds a card with its own settings. The same subject can have several cards |
| `configure(card, settings)` | None | Changes only that card |
| `focus(card)` | Path starts at the card | None |
| `back()` | Pops one step; the filters are restored. From the root, returns to the board | None |
| `jump(index)` | Truncates the path to that step | None |
| `exit()` | Clears the path | Board unchanged |
| `keep()` | None | Adds the focused view as a retained card |
| `remove(card)` / `undo()` | None | Removes only that card; undo restores it |

`swap` and `add` are different on purpose. "Use Jackson State instead" is a swap. "Put Jackson State beside this" is an add. Chat should choose between them from the verb (the Operating Model table already separates them).

## 6. Comparison and ranking

### 6.1 Comparison

A matchup is a subject with slots. The lens declares how many slots it takes. Swapping team B for team C keeps the lens, the scope and the other slot. Two cards of the same lens hold independent slots, so changing one does not change the other. Chat must identify which card when two comparisons are open, using their labels.

Existing pieces that can become the comparison lens with props: `MatchupTab.js` (two teams), the game preview scout team stats (value and rank of 18 per stat), and the Team Analytics rank board and scatters (a team against all 18).

### 6.2 Ranking: "where does this team rank in the 18"

A rank lens takes one subject, one metric and a peer set. The peer set is explicit and shown on the card ("of 18", "of 12 SWAC").

**Data rule (the same one we already follow):** the page never derives a rank. A rank is read from a published field:
- `ranks_18` and `ranks_swac` in the Team Analytics and Deep Dive exports.
- `teams[].ranks.offense.*` and `ranks.defense.*` in `stats/team-analytics/advanced_{season}.json` (45 metrics per side, 1 is always best, competition ranking with ties shared).
- `stats.teams[team_id].fields.*.rank` in the game preview files (rank among `stats.ranked_teams`).

If a peer set has no published rank (division, "opponents faced"), the lens says so and offers the nearest published set. Asking the backend for a missing peer set is a data request, not a frontend computation. This is one of the data questions in section 11.

## 7. The stage (visual layer, from the host's mocks)

Three regions, always present:

1. **Chat window** on the left with the text box. Typing and clicking move the same stage and rail.
2. **Rail**, a narrow vertical breadcrumb of the path, for example `W9`, `NCCU @ NSU`, `DRIVE`. Clicking a step is `jump(index)`. The last step is the subject on the stage.
3. **Stage.** The banner persists at the top (the game header with scores, tabs and ticker). Below it, the content changes by subject and lens.

The host's three mocks, in order:
- **Game, Drives lens, both teams:** the two-team drive chart under the game banner.
- **Drives lens, one team:** that team's drive list under the same banner (the rail now ends in the team).
- **A single drive:** the drive's field strip, then the **lens menu** for that subject: previous and next drive, then Players, Situation, Stats, Advanced Stats, Taxonomy, Situational Information, Leverage Information and so on. That menu is exactly the computed list from section 3.4 for a drive. Its entries come from the registry, not from a hardcoded list.

Banner rule: the banner is the nearest ancestor (or the subject) that has one. Moving to a player brings that player's banner (the Player page header); moving back up to the game restores the game banner. The rail always shows the full path, so the host never loses where he is.

Presentation sizing stays with the stage wrapper (16:9 direction comes from the host later). Cards size to their slots.

## 8. What each subject offers (starting menu, driven by data)

| Subject | Lenses (when the data supports them) |
| --- | --- |
| week | Slate (games), Standings snapshot, Leaders, Results |
| game (final) | Summary, Counting Stats, Situations, Drives, Scoring, Play by Play, Players, Advanced Stats, Notable Performers |
| game (preview) | Matchup, Team Stats with ranks, Previous Meetings, Players to Watch, Injuries and Depth when published |
| team (season) | Profile, Schedule, Roster, Team Stats, Advanced Metric Rankings, Scatter position |
| teamGame | Drives, Situations, Players |
| drive | Plays, Players involved, Situation, Stats, Advanced Stats, Leverage, previous and next |
| play | Detail, Players involved, Situation, Leverage, previous and next |
| player | Profile, Season Stats, Game Log, Advanced, Heat or Pass Maps where charted |
| playerGame | Line, Plays involved, Charted maps where usable |

Availability by game state: a preview game has no drives or plays, so its menu holds the matchup, rank and meeting lenses. After the game, the menu grows without any code change. A game with a missing detail layer shows the total and says the breakdown is unavailable (the existing rule in the handoff).

## 9. Chat alignment

### 9.1 What chat resolves

Chat turns a request into a **view request** (section 3.5) plus an action (`open`, `add`, `swap`, `drill`, `step`, `back`...). It resolves the parts separately, as the Operating Model says:

| Piece | Where it comes from |
| --- | --- |
| Subject (which game, team, drive, player) | Entity resolution to a subject ref. Explicit names win. Otherwise the focused subject, then the rail, then the open game, then ask |
| Lens | The topic words ("third downs", "drives", "rank", "compare") mapped through each lens's `describe` and keywords |
| Scope | Period, team side, situation, down and distance, each resolved independently |
| Peer set | "in the league", "in the SWAC", "of the 18" |
| Action | The verb: show and focus, add, swap or use instead, zoom in and open, go back, next and previous |

New phrases that need no new code: "next drive", "the drive before that" (`step`), "same thing for Jackson State" (`swap` on the matchup slot), "how do they rank" (`rank` lens, peers all 18), "other drives like this" (cousin query on the drive's attributes).

### 9.2 Context order

1. Explicit entities in the request.
2. The focused subject and its scope (the card or stage the host is on).
3. The rail (the path above it).
4. The open game or slate.
5. Ask one clarifying question. When two cards could be the target, show their labels.

### 9.3 Search is attribute search

Search runs on `attrs`. "Their 99 yard drive", "the Q3 touchdown", "the late fumble" resolve to attribute queries over a type (`{ type: "drive", where: { yards: 99 } }`) and return candidate subject refs. Cousins use the same query engine. This is the keyword layer made concrete: one attribute catalog per subject type serves chat search, cousin links, lens menus and the inspector trace.

### 9.4 Inspector trace

Per turn, show the matched phrases and canonical IDs, the subject ref and where it came from (explicit, focused, rail, open game), the lens and why it fits, the scope values and their source, the peer set, the data fields used and their coverage, and the action taken. Distinguish an actual zero, a query with no events, and a data coverage gap.

### 9.5 Same board actions

Click, quick add and chat dispatch the same actions with the same refs. The fixture and the chat route each own local state with the same exported reducer (already the handoff's rule).

## 10. Ownership and migration

| Area | Owner |
| --- | --- |
| Subject types, relations, attribute catalogs, lens registry, reducer, stage, rail, banner, card renderers | Bento agent |
| Entity resolution to subject refs, intent and scope parsing, clarification, inspector, the Faux AI route and its fetching of published payloads | Chat agent |
| The view request shape, the action names, the lens registry (read by chat as its index) | Shared. Agree changes before either side depends on them |
| Published data and any missing peer sets, attributes or ranks | Backend, by request note |

Migration, in order, none of it breaking the first slice:
1. Add the new view shape and a normalize shim that maps the old shape to it (`countingStats` becomes lens `teamStats` on a game; `thirdDowns` becomes lens `situations` with `scope.situation = "thirdDown"`; `drives` and `driveDetail` map to the Drives and Plays lenses on teamGame and drive).
2. Replace the single `gameId` in board state with the path of subject refs. A one-game board is a path of length one.
3. Replace the five hardcoded kinds with the lens registry. Compute quick adds from it.
4. Add the subject types in the order of section 12.
5. Move the 978 line game adapter behind the game subject's resolver. Other types get their own.

Where the current code hardwires the old shape, for reference: `normalizeBentoView` falls back to `countingStats` for any unknown kind; `normalizeBentoView`, `isSameBentoView` and `formatBentoViewLabel` default `situation` to `thirdDown`; `getEligibleQuickAdds` lists each quick add by hand; board state holds one `gameId`; `drillInto` and the focus stack are typed to game views only.

## 11. Open decisions and data questions

- **Previous and next across levels:** should stepping past the last drive move to the first play of the next drive, or stop? Proposal: stop at the ends of the sibling list and offer the parent.
- **Banner swap:** when going from a drive to a player, swap the banner to the player's, or keep the game banner and add a player bar under it? Proposal: swap, and the rail restores the game banner on the way back.
- **Peer sets:** published ranks cover all 18 and the SWAC. Division and "opponents faced" ranks are not published. Do we ask the backend, or show only the published sets?
- **Cousin menu or chat only:** should the stage show a "similar drives" section, or should cousins appear only when asked in chat?
- **Attributes to publish:** which drive and play attributes (leverage, win probability change, start field position, series result) are published today and which need a backend request? The attribute catalog lists only what exists. Missing ones dash and are requested; they are not computed.
- **Historical and preview subjects:** a previous meeting and an upcoming game each need their own game ID. The labeled related view approach from the Operating Model stands.

## 12. First vertical slice

Prove the model on one walk, using the host's mocks:

1. **Week 9 slate** (week subject, Slate lens) opens a game from the list: `NCCU @ NSU`.
2. **Game, Drives lens, both teams** under the persistent banner. The rail shows `W9 / NCCU @ NSU`.
3. **Choose NCCU:** the team's drive list. The rail ends in the team.
4. **Open a drive:** the field strip and the computed lens menu. Step to the previous and next drive. The rail replaces the last step.
5. **Open Situations on that drive or the game** and narrow to Second Half. Back restores the filters.
6. **Matchup swap:** on a game's Counting Stats, swap the opponent. The lens and period stay; the other card on the board is untouched.
7. **Rank:** on a team, the rank lens against all 18 using published ranks.
8. **Player:** from a drive's players, open a player. The banner swaps and the rail grows. Back restores the game banner.
9. **Chat parity:** each of steps 3 to 8 reachable by typing the equivalent request, producing the same view request.

Acceptance: every step is reachable by click and by chat with identical view requests; Back restores prior filters; independent cards keep independent settings; a preview game shows a shorter, computed menu with no drive lens; an available total with missing detail stays readable and says the breakdown is unavailable.

## 13. Summary

One subject, many lenses, explicit scope, explicit slots and peer sets, relations from attributes. Click, quick add and chat all send the same view request. The data side publishes attributes and ranks; the page reads them and never derives them. The stage is chat, rail and a persistent banner over a changing lens.
