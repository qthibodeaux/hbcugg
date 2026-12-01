# Faux AI chat and Bento operating model

Start with what the host **could ask or try** while he is talking. He might type a fragment, click a stat he sees, or open a drive straight from the board. Chat, quick adds and card controls are three ways to reach the same football information. The lab should prove those decisions and transitions before the board needs a final layout.

## What the four shows establish

| Observed behavior | What the product needs to support |
| --- | --- |
| One show reads team totals, names the players behind them, then checks drives. In the same show, Prairie View starts with the drive chart. | Start from a score, team stat, player, drive or play. Let the next step depend on the topic. |
| The Sippin’ panel starts with remembered moments like a punt return or a late fumble and later returns to the same game through a different player or topic. | Find a play from partial clues. Keep an easy route back to the game or slate. |
| The coach explicitly wants down and distance alongside the score when discussing a play. | Carry the clock, score and situation into the evidence view where those fields are recorded. |
| SWAC Talk compares pregame player predictions and team benchmarks with actuals, then looks for a turning point. | Treat the dated expectation and the game result as separate inputs. Give the host a way to see the plays behind the comparison. |
| Coach’s Corner jumps from an upcoming matchup to previous meetings or a whole historical slate. One panelist stops to look up a remembered result. | Resolve game, series, event edition and slate as distinct scopes. Make a previous meeting or upcoming opponent reachable from the current game. |
| A guest asks for time per possession. Other hosts cite numbers that disagree with the game exports. | Accept specific requests beyond the preset cards. State which definition, date cutoff and source produced the answer. |

[Weekend Reflections](Live%20Show%20Game%20Recap%20Flow.md) · [Sippin’ on Sundays](Sippin%20Live%20Show%20Recap%20Flow.md) · [SWAC Talk and Coach’s Corner](SWAC%20Talk%20and%20Coaches%20Corner%20Recap%20Flow.md)

## 1. Flexible chat

**Resolve the pieces of the request separately.** A turn can name a game or team, ask for a measure or event, narrow it to a situation, and say what to do with the result. The host can omit pieces the current workspace already supplies. Words like “late,” “third downs,” “the 99-yard drive,” and “the return that put them up ten” should resolve to structured filters or candidate events when the data supports them.

### Listen for intent, topic and scope

These are examples of how a request could be phrased. The same intent can be expressed as a verb, a question or a fragment.

| What the host might say | What it signals |
| --- | --- |
| “Show,” “pull up,” “let me see,” “third downs” | Open the relevant view or answer with a short summary and a way into the detail. The topic can carry the request on its own. |
| “Who,” “how many,” “what was the score,” “did they convert” | Give the player, number, result or yes/no answer first, with its scope. |
| “What happened after,” “how did they close it out,” “what changed” | Find an event anchor or time range and show the surrounding plays, drives or scoring sequence. Offer the evidence behind a possible explanation. |
| “Compare,” “versus,” “how did they stack up,” “who had more” | Resolve two subjects and compare the requested measure on a common basis. |
| “Only,” “after,” “before,” “in the third,” “on third-and-long” | Apply a filter to the request or current view. Resolve the period, event, down or distance independently of the operation. |
| “Add,” “put that beside this,” “keep this one too” | Add a view as its own card. Use the focused view as the reference for “this” when it is clear. |
| “Switch,” “swap,” “use Jackson State instead,” “take that off” | Change or remove a particular card. Show its label in a clarification when several cards fit. |
| “Zoom in,” “open that drive,” “go back” | Focus, drill into a child, or return to the prior view with its filters. |

| What the host enters | What the engine should resolve or do |
| --- | --- |
| `AAMU PV Week 10` | Open the matching completed game when the season is known from the workspace or lab clock. Ask for the year if several plausible meetings remain. |
| `third downs` with that game open | Show both teams’ conversion counts and offer the attempts behind them. A named team narrows the lookup to that team. |
| `add AAMU drives after halftime` | Use the open game, resolve Alabama A&M as the offense, apply the second-half filter, and add a Drives view with those settings. |
| `show the plays on their Q3 touchdown drive` with Alabama A&M Drives focused | Use the visible team and game if they identify one drive. If multiple drives fit, offer clock and result choices. |
| `Prairie View vs their next opponent, rushing efficiency` | Use the named team and the relevant schedule date to find the opponent. Use a labeled measure when a default makes sense or offer choices such as yards per carry and EPA per rush when the choice matters. |
| `where did the QB throw` versus `who had more passing yards` | Resolve the first to a passing map if charting is usable. Resolve the second to a comparison on a common time scope. |
| `did this happen before` without a clear target | Ask whether the host means the comeback, the punt return, or another visible event. A focused card can sometimes resolve the reference. |

**Use visible context and label it.** Explicit teams, years and filters take precedence. For a new question, use the open game when it supplies a clear subject. For a request tied to the focused card, use that card’s visible team and filters. If two cards could be the target of “change the opponent,” show their matchup labels and ask which one. Keep a direct request for a different matchup able to escape the current focus. Current workspace context is enough to test this behavior before designing thread memory.

### Rehearse “show 3rd downs after halftime”

Read “show” as a view request, “3rd downs” as the situation, and “after halftime” as the time filter. Then look for a game anchor. Normalize “third down,” “3rd down” and their plurals to the same football concept. The request should lead with the conversion count and the matching attempts, with a click from any attempt to its drive. Keep the definition of an eligible attempt consistent with the number shown. For this regulation game, the time filter is Q3 and Q4. Define how overtime appears in the filter when a game reaches it.

| What is on screen | How to handle the same prompt |
| --- | --- |
| Alabama A&M–Prairie View game overview | Use that game and show both offenses. Label the matchup and the second-half filter. |
| Alabama A&M Drives focused within that game | Carry Alabama A&M’s offense into the view and show the active filter. “Both teams” widens it explicitly. |
| A single game selected in a weekly slate | Use the selected game and make the matchup visible in the answer. |
| A slate with several games and no selection, or a season dashboard with no game | Ask “Which game?” Offer relevant matchups when the current slate provides them. “After halftime” supplies the period. The matchup still needs to be resolved. |

**Give the quickest useful response.** A factual question gets a fact first. “Show” or “focus” can take the host to the view, and “add” can place it on the board. Offer a few related actions beside the answer when they help. Clarify the one decision that would change the result. If a requested split or chart is unavailable, identify the missing piece and offer an adjacent view only when its scope is clear.

**Make the lab trace the decision.** Show the matched phrases and canonical IDs, the operation, the selected game or time cutoff, where each scope value came from, the data used, and why the proposed view fits. Distinguish an actual zero, a query with no matching events, and a data coverage gap. Keep the host-facing response shorter than the inspector trace.

## 2. Flexible Bento

Use the same logical structure as the site’s game pages. Start with an overview, then make Counting Stats, Advanced Stats, Player Stats, Drives, Scoring and Play by Play easy to reach. The board can keep several of those views available at once, with independent settings for each. A card already on the board can be focused directly. A related card from chat or a quick add can enter with its filters filled in.

**The board should support this flow on its own.** With a game open, the host can click the third-down row in Counting Stats, choose a team or both teams, select the second half, and open any attempt in its drive. Those controls should produce the same scoped view as the chat example. Make the current game, team and period readable in the view, and give the host a way to change each applicable filter there. On the Drives side, give him a direct path from the two-team chart to a team, then to a drive and its plays. He can use the chart while speaking and pick up typing whenever the next question is easier to express in words.

| Action | Behavior |
| --- | --- |
| **Add** | Create a card with a specific subject and scope. Show a short list of likely adds for the current view, plus a way to browse or request another one. If the exact view is already on the board, offer to focus it. |
| **Configure** | Change the subject, time range or measures on that card. A team comparison can swap an opponent without changing the open game or another comparison. |
| **Focus** | Give one card the available stage space and use its focused presentation. Keep enough game identity on screen to tell viewers what they are seeing. |
| **Drill** | Open a supported child view from a card or row. The child inherits the relevant game, team and filters and can narrow them further. |
| **Go back** | Restore the prior view and its filters. Leaving focus returns to the board and its cards. |
| **Keep or remove** | Keep a useful drill-down as a separate card for side-by-side use, or remove a card when it is finished. Give removal an undo path for live use. |
| **Open another game** | Make the new game explicit. Show when a card is about the original game and when it is a comparison or evidence from another matchup. |

**Example on air.** Open Alabama A&M–Prairie View at Counting Stats. Use `+ Drives` for the two-team chart, focus it, select Alabama A&M, and open the Q3 touchdown drive. Show **3 plays, 17 yards and a touchdown**, then the individual plays. The breadcrumb can take the host back to the Alabama A&M list or the two-team view. He can also type `show AAMU Q3 touchdown drive vs Prairie View` and reach the same view. If he asks to add Prairie View versus its next opponent, create a comparison with its own teams, season and metrics. The game board remains available while that comparison is in use.

### Let the subject determine the next useful views

| Current view | Child or related view | What travels with the action |
| --- | --- | --- |
| Counting Stats → third-down row | Matching attempts, then their drives | Game, offense, period and the conversion definition behind the row |
| Both teams’ drives | One team → one drive → plays and key stats | Game ID, offense team ID and then drive ID |
| Player game line | That player’s carries, targets, or charted passing locations | Player ID, role, game, any period filter and sample coverage |
| Scoring sequence | A return, turnover or subsequent possession | Game ID, play or possession ID and score context |
| Matchup or result | Next opponent, previous meetings, standings snapshot | Team IDs, reference date or game, and requested season or series scope |
| Comparison card | Change opponent, measures or time scope | That card’s ID and the settings being changed |

## Component attributes are how the engine chooses a view

Describe a small number of existing views by what they can do. A component entry should say what subjects, measures and scopes it accepts, which source or data shape it requires, whether it has compact and focused presentations, and which child views it can open. For example, Drives can accept both teams or one offense and open a specific drive. A passing map needs charted throws and compatible depth bands. An aggregate stat row can open supporting plays when the underlying play filter matches its denominator.

Check compatibility and coverage before ranking views. Then choose the view that answers the request most directly and offer related views as secondary options. A leaderboard ranks results by a football measure. The concierge ranks eligible views by fit. A quick add, a typed request and a clicked row can all produce the same resolved view request. Where a renderer already fits, reuse it. A focused layout can present the same data with a different hierarchy or more room. [Passing grid contracts](../../game-center/md/Passing%20Grid%20Architecture.md) · [Existing matchup component](../../../components/organisms/stats/analyticsTabs/MatchupTab.js)

## Optional Live Show Recap preset

Treat Live Show Recap as a starting setup the host can curate. It could open a game or slate, place a few starting cards on the board, and offer one or two useful next looks. Use the four shows to choose those starting cards and suggestions. A box-score recap might suggest a player or drive. A close finish might suggest the scoring sequence. The host can choose one, skip ahead, add his own view, or jump to another game.

Use the same view requests and board actions in and out of the preset. The open game and the focused card supply the relevant scope. A new matchup or filter in the host's request takes precedence. Rehearse starting from the curated recap, jumping directly to a drive in another game, and returning to the original board. Also rehearse the same requests without the preset, including short forms such as “third downs after the break.”

## How to prove it in stages

1. **Chat lab and question review.** Build a small matrix from all four shows. For each prompt, record expected subject, scope, first response, evidence and one useful next view. Pair full questions with shorthand and compare the results. Include a wrong-year case, an ambiguous entity or card, and a missing-data case. The current lab already shows matcher output, data contracts and a preview. Use it to check decisions before adding a full board. [Current lab](../chat/HomeFauxChatSection.js)
2. **One game with working drill paths.** Use Alabama A&M–Prairie View to prove the board controls on their own. Open third downs from Counting Stats, set team and half, and open a play in its drive. Also prove Drives → team → drive → plays. Then use direct chat to reach the same filtered views. Check that a breadcrumb returns with the prior filter intact and that exiting focus restores the board.
3. **One cross-game and one comparison path.** Reopen a game from the slate through a different topic. Add Prairie View versus its next opponent and change one setting without affecting the recap. Exercise two open comparisons so the engine has to identify the right card before changing it.
4. **Widen capability coverage after reviewing failures.** Add new phrases, filters or view descriptions when rehearsal prompts show where they are needed. Use representative historical, upcoming and thin-data games to check which actions can be offered. The layout, breadcrumb styling, 16:9 presentation behavior and threaded memory can be designed with the host’s next examples.

## Open product choices

- **When should chat move the stage?** Start with explicit verbs like “show,” “focus,” and “add” doing what they say. A factual answer can offer a view button. Test whether the host also wants a one-click option that stages an answer before showing it.
- **How should cross-game focus work?** Try a clearly labeled related view first. A historical game or a preview can use its own game ID even when the host reached it from the current game. Test when it feels natural to keep that view beside the recap and when it feels better to switch games.
- **Which scope shortcuts are worth defining?** Start with requests the shows demonstrate, such as “after the touchdown,” “last two minutes,” and “last time they played.” “Late,” “big plays,” and “rushing efficiency” may need a labeled default or a short choice.
- **How much depth works on air?** Test a few common quick adds, an editable comparison, and an evidence view before deciding how many controls belong on each card. Check whether the host can read the key fact and get back to the recap while still speaking.

The existing lab reparses individual turns and renders a Bento wireframe from the chosen intent. The operating model above is proposed behavior to rehearse, with [Faux AI Chat Groundwork](Faux%20AI%20Chat%20Groundwork.md) as the starting point.
