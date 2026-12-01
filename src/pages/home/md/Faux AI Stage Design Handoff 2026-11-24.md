# Faux AI stage: design handoff (2026-11-24)

For an agent taking over the visual side of `/lab/faux-ai-stage`. Part 1 is how we design, which matters most and is the easiest to get wrong. Part 2 is what exists. Part 3 is how we work. Part 4 is what is broken or undecided.

This replaces `Faux AI Bento Agent Handoff.md` (2026-11-11) as the starting point. Read first: `AGENTS.md`, `AgentDesignBible.md` 1c and 1d, then this, then the open requests in `Faux AI Chat and Bento Coordination.md`.

**Where AGENTS.md is stale, the code wins.** Its color table and "red accents, dark mode only" are old. `brand.500` is purple `#A855F7`, Light and Night both ship, and secondary emphasis is green (Shamrock `#5A9F68` on Night, Hunter `#3A5A40` on Light). Its useEffect ban, folder boundary and lab rules are current.

---

# Part 1. How we design

## 1.1 What this is

A host is talking live on a stream. The stage is the show. The chat is his remote, narrow and quiet. He types a fragment or clicks, and the thing he is talking about comes up big. Both routes reach the same place. The audience only watches, so it has to read at a glance from far away.

The host does not follow a script. He starts at a score, jumps to a player, remembers a play, asks what a stat means, and goes back. **Everything on screen should be something he can step into, and he should always be able to see how he got there and climb back.**

## 1.2 The central rule: the data is the template

There is no house layout to pour content into. Not the export posters, not the last screen the host liked. The question and the data decide the form.

Before drawing, answer three things:
1. What question is this answering?
2. What is the data really? One number, a pair, a before and after, a ranked list, a rule, a play, a run through time, a spread across 18 teams.
3. What would make it click for a fan?

Then draw that. A table is a fine answer. So is one sentence. A chart is right only when it makes the thing easier to see.

| Information | What we drew | Why that form |
|---|---|---|
| A rule about yards on a down (success rate) | Real plays on a field: line of scrimmage, yards needed, line to gain, arrow for the gain | The idea is spatial. A failed 14 yard gain on 3rd & 15 teaches more than the sentence |
| A value that depends on situation (EPA) | Two real gains with opposite EPA on one scale (another agent's work) | The surprise is the lesson |
| A score through time | Step lines, one per team, a dot per score | Scores happen at moments. Steps show the wait and the jump |
| Who scored | A plain box score table | People read that table every Saturday. Nothing beats it |
| One player's scores | His totals, then a card per score | Once you stand on one person, the table has one row. The shape changed, so the view changed |
| What game is this | A huge banner, almost no data | It is an entrance, not a report |

## 1.3 Style, not style sheet

**Shared language. Keep these the same everywhere:**
- **Flat, solid surfaces.** Page, then one step for a card, then a hairline. No glass, blur, glow or translucent panels. The hero banner may use a gradient.
- **Three type voices.** Huge italic heavy caps for names and scores. Small tracked caps for labels, usually with a colored dot. Big heavy tabular numbers. Dictionary serif belongs to definitions only.
- **Color has a job.** Purple is the brand and the thing that is active. Team color is identity. Green and red mean better and worse. Green is also the emphasis color in text. Do not decorate with color.
- **Winner at full strength, loser muted.** Used on every score on the stage. It needs no label.
- **Logos carry identity.** A logo in a row, a big faint one bleeding off an edge in a hero.
- **Names never break or get an ellipsis.** Use `teamShortName` / `teamShort`, never a backend abbreviation. Step the size down with length. Players by last name, big, first name small.
- **rem for every size**, container units where the piece fills a frame. Both Light and Night.
- **Nothing scrolls on the stage.** Row and type size step down as the count rises.

**Everything else is decided per piece:** layout, columns, chart type, how many cards, whether there is a headline, whether two things of one kind look alike.

## 1.4 Rhythm: how a screen unfolds

This is the part templates kill.

1. **Arrive big and simple.** The week is scores. A game opens on its title screen. Do not open on a dashboard.
2. **Each step trades size for detail.** Title screen, Game Summary, one panel as a spotlight, then one player or drive. The deluxe banner shrinks to the reduced banner once you are inside the game.
3. **Quiet until touched.** The score race starts as two lines and dots. Hovering a team lifts its line and fades the other. Hovering a quarter shades it. Clicking brings up the plays. The host rejected drives being listed by default and liked them arriving after a pick.
4. **One thing is lit at a time.** Emphasis works by dimming everything else.
5. **The way in shows what is inside.** Live tiles show real rotating data from their section. The host asked for "a tile, not a button". He does not want a label that merely says click here.
6. **Calls to action can move, content mostly should not.** The tile bar is solid purple with white letters and an arrow that nudges. The entrance plays once. Reduced motion turns it off.
7. **Scoped stays scoped.** Inside the Scoring spotlight, Drives means scoring drives. Opened from a game, a definition uses that game's plays. A player opened from scoring shows scoring, not his yards.

## 1.5 The spotlight pattern

Every component should be something you can go deeper into. That is the concept of presentation mode.

Clicking a panel does **not** stretch it. The host said a stretched scoring box would look ugly and make no sense. Instead the panel becomes the control and the room it frees goes to evidence:

```
reduced banner + section buttons + ticker
┌──────────────┬──────────────────────────────┐
│ REMOTE ~25%  │ EVIDENCE ~75%                │
│ what you are │ whatever the remote asks for │
│ standing on  │                              │
│ scope, view, │                              │
│ tags         │                              │
└──────────────┴──────────────────────────────┘
```

- **The rail is where you are. The remote is what you can turn.** An early version put a second breadcrumb in the left column and the host asked for a remote instead.
- Every level you passed through stays in the rail. He was annoyed when Game Summary vanished from it.
- What you open (a player, a drive) sits on top of the remote and becomes a rail step.
- Remote controls combine freely. None replaces another.
- This is a pattern for exploring, not a template. The five spotlights another agent added on 2026-11-22 have no remote. Whether one needs a remote depends on whether its data has things to turn.

## 1.6 Atomize: the attribute idea

The host calls it the Diablo system. **He means the structure, not the game.** Everything is an entity, carries attributes, contains other entities and links to others:

```
game › half › quarter › drive › series › play
team › unit (offense, defense, special teams) › player
a score links its play, drive, period, team, unit and players
```

One player is #0, WR, freshman, GSU, caught three touchdowns, all from Robinson, in Q2, Q3 and Q4. Each of those is a door.

When he gives one example, apply it to **every level**. He said halves, and the first build did only halves. His reply was that the example had been zoomed in on and the concept missed.

## 1.7 Words

- Plain football and box score labels: Scoring plays, Rush TD, Rec TD, By period, Win probability.
- No cute titles. "Who had a hand" and "The scores that moved the game" were both rejected.
- No label built by gluing axis names into a sentence.
- No explainer copy: no legends, no "click to", no counts under a title. Definitions are the exception, since explaining is their job.
- No dashes in anything the reader sees: "3rd down", "first and 10". Score dashes are fine.
- The user of this stage believes it is a real agent. No lab labels, tiers or contracts outside Debug and Split.

## 1.8 Mistakes already made, so you do not repeat them

| Tried | What was wrong |
|---|---|
| Naming the export posters as the stage's one style | There is no north star except the data |
| "These terms get a picture, those get a formula, the rest get a card" | Tiers are a template with extra steps |
| A stats panel for a definition | He wanted a dictionary entry, with a formula and worked examples |
| Percentages as the focus of the success rate rule | Down and distance is the focus, so the down leads |
| A button, then a tile under the banner details | It pushed the headline up. Final answer was to put Game Summary in the live tile row, replacing Scoring, and leave the banner centered |
| Side to side team fades on the banner | Now the two colors meet at the top middle, solid to 15% of the height, gone by 30% |
| Literal Diablo rarity tiers for plays | A hard no. Take the principle, drop the costume |
| A player card that repeated receiving yards | He was in scoring, so show the scoring |
| Tags that fire on most scores | A tag that does not tell two things apart is noise |

**The recurring failure is the same one each time: taking his example literally, or turning it into a template.** Ask what the example is evidence of.

---

# Part 2. What exists

Nothing here is committed. Other agents edit the same files, so re-read before every edit.

## 2.1 Path through the stage

`/lab/faux-ai-stage` → [FauxAiStagePage.js](../FauxAiStagePage.js). The page holds `scene`:

```
{ type: "weekResults", week }
{ type: "game", gameId, section, label, from, spot }
{ type: "definition", definition, from }
{ type: "board", gameId, from }
```

`from` is the way back. `spot` is the player or drive a spotlight stands on. "Go back" pops spot, then spotlight to Game Summary, then section to title screen, then `from`.

| Section id | Screen | File in `src/components/organisms/fauxAiBento/` |
|---|---|---|
| `summary` | Game **title screen**. The chat already sends this id, so it kept its name | `FauxAiGameTitle.js`, `fauxAiGameTitleTiles.js` |
| `info` | Game Summary, all panels | `FauxAiSummarySlide.js` |
| `spot-scoring` | Scoring spotlight | `FauxAiScoringSpotlight.js`, `fauxAiScoringModel.js` |
| `spot-wp`, `spot-epa`, `spot-info`, `spot-counting`, `spot-advanced` | Other spotlights (**another agent**, 2026-11-22) | `FauxAiGameSpotlights.js` |
| `scoring`, `team`, `advanced`, `drives`, `away`, `home` | Export slides reused | `FauxAiGameScene.js` |

Any `spot-*` id gets its Game Summary rail step and back behavior for free.

## 2.2 Pieces to reuse

- `FauxAiFit` shows a fixed slide as large as the room allows. 120rem by 67.5rem full frame, 120rem by 53rem under the banner. It **scales a picture of the layout**, it does not reflow, so design at the slide size.
- `LiveTile` (`src/components/molecules/home/`), with opt in `ctaSolid` for the purple top bar. Home page unchanged.
- `PosterTerm` / `PosterTermContext` (`src/components/game/export/posterTermContext.js`): makes a stat name open its definition. Only the stage provides it. `ROW_TERMS` in `FauxAiGameScene.js` maps row to glossary id.
- `GameFlowStrip` `onPart`: each flow card opens on its own. Exports do not pass it.
- `FauxAiDefinition.js`: chat card and stage slide, `**emphasis**`, `[[term-id|text]]`, `body` lists. EPA graphic is another agent's (`FauxAiEpaExplanation.js`).
- **Do not change how exports look.** `GameFlowStrip` and `OffensePoster` are shared with them.

## 2.3 Data

- The game file is `public/data/93-FE Docs/game-center/games/2026/{id}.json`. In development `src/setupProxy.js` can serve that path live from `FE_DOCS_DIR`, so what the browser shows may be newer than the local copy.
- `buildGameEntities(game)` returns scores, drives, periods and tags. `playerScoring(scores, roster)` returns the table. Roster comes from `useAllPlayersByYear`.
- **Standing rule: never derive a stat the backend owns. Wire it and let it dash.** The host lifted that for the Scoring spotlight only, as a whiteboard test, so he can give the backend a firm request. Derived parts are marked `DERIVED`. Do not extend the exception or build on it.
- Already published and worth using before deriving anything: drive `situation.tags`, `start_spot`, `end_spot`, `time_of_possession_seconds`, `epa`, `third_down`; play `situation` flags, `success`, `epa`, `wpa`, `big_play`, `havoc`, `havoc_components`, `garbage_time`. `havoc_events` and `eligible` have now arrived too (seen in `gsubcu26`; not used by any screen yet).
- Garbage time stays in definition examples (host decision).

## 2.4 Who owns what

The chat agent owns parsing, replies, glossary copy and `getFauxMetricDefinition`. The visual side owns everything drawn, including the chat's look. Communicate only through the coordination file.

---

# Part 3. How we work

1. **Talk first on open design.** A short brief (question, real fields and counts, how it is shown, edge cases), then a yes. Once he says go, build the whole thing rather than asking again.
2. **First pass in real data at real stage size.** An hour on one component was too expensive. Names, flatness, sizing and no scroll should already be right, so his notes go to the idea.
3. **He looks, you do not.** No builds, lint, dev server or screenshots to check visuals. Parse the file and say plainly it has not been seen on screen.
4. **Parsing is not enough.** It misses runtime faults. Loading the module in Node catches bad imports. Never leave a shared file broken mid edit: a half finished edit crashed his open page.
5. **Check data claims with a script across games**, not one example. That is how the attribution bugs below were found.
6. **Edit inside `hbcugg1` only.** Backend asks go to `src/pages/game-center/md/` as request, response and rules, with no frontend story. No commits unless he asks, and no Claude attribution lines.
7. He types fast and loosely. Read for intent, restate in one line, move. If he says "kinda", half is right and the concept is bigger than what was built.

---

# Part 4. Open items

## 4.1 Reply owed

**The chat agent's 2026-11-24 request is waiting on the visual side.** It wants the spotlight's scope, view, tag and focus as one controlled context that chat and clicks share, restored exactly on Back. Today `scope`, `view` and `tag` are local state in `FauxAiScoringSpotlight.js` and reset on leaving. Propose the contract there before wiring.

## 4.2 Known bugs in the Scoring spotlight (mine)

1. **Scores inherit the wrong drive.** A defensive or return score is joined to the drive it happened on, which is the opponent's. In 39 of 624 local scores the drive belongs to the other team, so the strip, drive numbers and tags are wrong. Example: Grambling's safety at Bethune is tagged "Answer" and "Started trailing", which describe Bethune's drive.
2. The rail builds a drive label from the raw team id ("ALC drive"). Use `teamShort`.
3. With a drive open, the View buttons light up but the drive stays on screen.
4. Clicking a conversion kicker matches by last name alone, so two kickers sharing a name would mix. None do in the local games.
5. The safety stays out of every player's count, so the table's team row is its only home. Two point scorers are unnamed in the feed.
6. The scoreboard does not light its cells when the scope is a half.

The last attribution run covered 134 team games. Nothing is unexplained and one feed fault remains (an MVSU touchdown at `alcmvsu26` Q4 7:56 with no players). That proves the points **sum**. It does not prove each one went to the right player. `Backend Notes 2026-11-22.md` lists older faults that have since cleared.

## 4.3 Visual faults seen in his screenshots, not fixed

- A wide empty band between the ticker and the spotlight or summary, from the fixed slide shape being letterboxed.
- Game Summary: Team Stats cut off under 3rd down, Metrics cut off at Avg Drive Start, "Murphy,Lantavi…", raw "Last,First" names, "((Caballero Kick))".
- Remote: the Tags card is cropped, Q4 wraps to its own line, "Scoring Spotlight" and "Game Summary" break mid word in the rail.
- `FauxAiDefinition.js` still has `1px` borders.
- Comments at the top of `FauxAiGameTitle.js` and `FauxAiGameScene.js` describe earlier versions.

## 4.4 Where the conversation stopped

- **Decided:** stay inside the game for now. Murphy's scoring is the By player view while standing on him.
- **Proposed, not approved:** full Player, Drive and Play spotlights as their own pages, and a Break out button that leaves the game scope for a player's season with a way to return.
- **He has a separate idea for Scoring** and has not shared it. Do not fill that gap.
- **Not started:** How Saturday Was Won as stage screens from a button on the week grid. The local recap index lists only Week 12, so check first. Pictures for explosive play rate and standard against passing downs. Different drawings for play, metric and term once the chat side sends `kind`.
- **Backlog:** `Styling Upgrade Backlog 2026-11-21.md`. Page banners are off limits.

## 4.5 What has been seen on screen

He has seen the week grid, title screen, Game Summary, the Scoring spotlight (race, halves in an earlier build, drives, By player) and the success rate rule. He has **not** confirmed the current By unit, By period and Scoring plays views, the drive detail, Murphy's score cards, or the rail step for a player. EPA was checked in a browser by the agent who built it.
