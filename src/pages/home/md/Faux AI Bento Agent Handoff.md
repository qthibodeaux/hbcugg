# Faux AI Bento agent handoff

Build the interactive Bento side of the Faux AI lab. The first goal is a board a host can operate entirely by clicking. The chat agent will connect typed requests to the same board actions after the click path works.

Use the [shared chat and Bento coordination file](Faux%20AI%20Chat%20and%20Bento%20Coordination.md) for requests, interface decisions and integration updates.

## Ownership and boundaries

| Bento agent owns | Chat agent owns |
| --- | --- |
| Board state and actions, card instances, quick adds, focus, filters, drill navigation and Back | Prompt parsing, football entity and intent resolution, clarification, chat replies and inspector output |
| Game evidence adapters needed by the first Bento views, plus reusable card renderers and their capability descriptions | The Faux AI route and its composition, selection and fetching of published payloads for that route, and the bridge from resolved chat requests to board actions |
| Component Lab variants and a fixture-driven click rehearsal | Files under `src/pages/home/chat/`, including `HomeFauxChatSection.js`, and changes to shared game query ownership if needed |

Put reusable Bento modules under `src/components/`. A proposed home is `src/components/organisms/fauxAiBento/`. Use the Component Lab for the individual cards, and the existing Page Lab for a whole-board rehearsal if the assembled experience needs it. Leave the shared Faux AI route mount to the chat agent. Read the working tree before editing and coordinate any change to an existing shared renderer, registry entry or adapter that another agent is editing.

**Visual language (2026-11-11):** new Bento surfaces are flat and solid, not glassy or translucent. See section 1c of the [Agent Design Bible](../../../../AgentDesignBible.md). The Bento board and cards were converted to flat solid surfaces on 2026-11-11.

Follow [AGENTS.md](../../../../AGENTS.md) and the [Agent Design Bible](../../../../AgentDesignBible.md). Edit inside `hbcugg1`, use UTF-8 without BOM, and keep the backend read-only. Use Chakra tokens and the existing team metadata. For new visual variants, use named exports under `src/components/organisms/test/`, real export-derived fixtures, and no fetching or page imports. Check registry imports and IDs before registration. Graduate the reviewed inner renderer with real props and retain the lab variant. Use `PageShell` and slots for the Bento grid. Keep card roots sized to their slots. Use local state, derived values and event handlers for interactions.

## What to build first

Use **Alabama A&M at Prairie View A&M, 2026 Week 10**, game path ID `aamupvamu26`. Prairie View won **31–10**. Start with the game header and Counting Stats on a board. A game-level quick add for **Drives** should always be easy to reach when the payload supports it. [Published game fixture](../../../../public/data/93-FE%20Docs/game-center/games/2026/aamupvamu26.json)

1. **Counting Stats path.** Open Third Downs from its row. Start with both teams and the full game. Select **Second Half**, then **Alabama A&M** or **Both Teams**. Each qualifying attempt should be able to open its drive, with the selected play highlighted if supported. Show game, team, period, clock, score, down and distance where applicable.
2. **Drives path.** Add Drives, focus the two-team chart, choose Alabama A&M, and open its Q3 touchdown drive. Show **3 plays, 17 yards and a TD**. List the three offensive snaps and label the extra point as a separate play-log entry. Keep the game and score visible in the focused presentation.
3. **Return and keep.** Back returns from a drive to the same filtered list. Exiting focus returns to the board and its cards. Allow the host to keep a useful drill view as a separate card or remove a card he has finished using. Removing one card should leave the other card instances intact.
4. **Check independent instances.** Keep one full-game Drives card and one Alabama A&M second-half Drives card. Change the period on one and verify that the other retains its settings. This is the first test of the independent settings the later comparison card will need.

Use the current Game Page as a reference for how the sections relate. Inspect the existing [Counting Stats panel](../../../components/game/page/summary/TeamStatsPanel.js), [Drives tab](../../../components/game/page/drives/DrivesTab.js), [Play by Play tab](../../../components/game/page/pbp/PlayByPlayTab.js), and [PageShell](../../../components/layouts/PageShell.js) before creating a new renderer. Reuse compatible pieces with props. Give focus a readable layout for the available space, with the stage wrapper controlling size. The host will supply final Bento, breadcrumb and 16:9 presentation direction separately.

## Integration seam to agree before wiring

Expose a board view that receives loaded game data, board state and a dispatch callback. Export the pure board transition function alongside it so the fixture and the chat route can each own local state with the same actions. Expose a small read of the active game and focused card scope for the chat agent. Keep the parser, network requests and route navigation outside the board renderer.

Use a plain resolved view request as the shared input. Here is the proposed starter shape:

```js
{
  kind: "thirdDowns",
  gameId: "aamupvamu26",
  offenseTeamId: null, // null means both teams
  period: "secondHalf",
}
```

- Starter view kinds are `countingStats`, `thirdDowns`, `drives` and `driveDetail`. Use `fullGame` and `secondHalf` for the first period controls. A drive detail request adds the published `driveId`. An optional `playId` identifies a play inside that drive.
- `openView(view)` focuses an exact matching card if present, or opens the view in focus without adding it to the board. `addCard(view)` adds a retained card instance with its own settings. The host can keep a focused child by adding that same view.
- `focusCard(cardId)`, `configureCard(cardId, settings)` and `removeCard(cardId)` operate on stable card instance IDs. The same game can have several card instances. A configuration change that invalidates a child should return focus to the updated parent.
- `drillInto(view)` appends a view to the current focus path. `goBack()` restores the prior step and its filters. `exitFocus()` returns to the board. A Back action from the root focus can return to the board as well.
- A quick add, row click or future chat request should pass the same resolved IDs and filters. The fixture can dispatch the example above from a test control to verify the integration seam without a chat dependency. If a change to the shape or action semantics is needed, agree it with the chat agent before either side depends on it.

For each starter view, record its required data, supported team and period filters, and available child actions in one small capability list or equivalent model. Use it to decide which quick adds or drill controls are available. This can later help the chat choose between eligible views. Keep the first list limited to the four views this slice exercises.

A future Live Show Recap preset can supply initial cards and suggested next views through those same actions. Keep cards directly reachable in any order so the host can skip a suggestion, focus a different topic, or return to a prior game.

## Data and acceptance checks

- The published full-game third-down counts are **Alabama A&M 4-of-13** and **Prairie View 10-of-16**. The audited fixture expectation for Q3 and Q4 is **Alabama A&M 3-of-7** and **Prairie View 7-of-11**. Keep the attempt list consistent with the displayed denominator. See the [implementation plan](Faux%20AI%20and%20Bento%20Implementation%20Plan.md) for the counting audit and coverage rules.
- Use published `drive_id` and `play_id` for drill identity. The existing [drive normalizer](../../../components/game/page/utils/normalizeDrives.js) generates display ordinals. The fixture’s Alabama A&M Q3 touchdown drive is `AAMUPVAMU07112026_D013`.
- Test the two click paths, both-team and single-team views, Back, exit focus, and independent settings. Test that a dispatched `openView` reaches the same second-half view as the Counting Stats click path.
- Test an available total with missing play detail. Keep the total readable and show that the play breakdown is unavailable. Check that keyboard users can activate the controls and return to the relevant parent control. Review the board at normal and compact widths.
- Run scoped lint and the relevant tests. Add focused coverage for new board transitions and evidence counting where existing tests cannot catch regressions. Check the Component Lab registry after adding the audition entry.

## Return to the chat agent

Share the board and transition export paths, fixture entry, final view and action shapes, one example of reading focused context, and the verified click paths. Call out any data gaps or changes from this handoff. The next slice is one editable team comparison beside the recap. It should use the same instance and configuration model after the first click paths are reviewed.

[Faux AI chat and Bento operating model](Faux%20AI%20Chat%20and%20Bento%20Operating%20Model.md)
