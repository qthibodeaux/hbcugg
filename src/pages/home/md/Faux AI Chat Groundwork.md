# Faux AI chat groundwork

The first milestone is a chat lab that shows whether the concierge understood a fan's question and picked the right response. The live podcast is a good test. The host needs to get to a fact or a view while he keeps talking. His actual wording and what he needed on screen should guide the prompt set.

## What the engine needs to decide

The current lab already matches names, schools, Classics and football terms, resolves time references, and exposes matches, JSON contracts and a Bento preview. Use that as the starting point. Keep the dictionary and fuzzy matches as evidence for a decision, then evaluate what the fan wants to do with the matches. [Parser](../chat/fauxAiEngine.js) · [Lab and inspector](../chat/HomeFauxChatSection.js)

| Decision | What to capture in the inspector |
| --- | --- |
| What did they mean? | The operation, such as look up, compare, rank, explain, or request a view. Show canonical entity and measure IDs alongside the phrases that matched them. |
| What scope did they ask for? | Game, season, week, team, opponent, quarter, or other applicable filters. Mark values as explicit, inferred, or supplied by the lab clock. Resolve “next opponent” against a known team schedule and date. |
| Can we answer it? | The source and its coverage for that exact scope. Separate a valid zero from missing data, an empty result, or a request outside the supported scope. |
| What should the fan get? | A short factual answer, a focused clarification, a view suggestion, a known destination, or an explanation of what data is unavailable. A response can include a short answer and relevant optional views. |

Support fragments and fan shorthand alongside full questions. For instance, “AAMU drives vs Prairie View” and “show Alabama A&M's possessions against PVAMU” should converge when both resolve to the same game. A school, event edition, stat, or time period can be ambiguous just like a name. Ask one question about the missing detail when it would change the answer. When the fan has given enough detail, answer directly. Keep every explicit filter through lookup and rendering. A broader result can be offered as a labeled option when the requested result is unavailable.

## How a conversation should work

Use the same steps for a person, team, game, event, stat or view. The existing lab has quick answers, route suggestions and a separate game request path. Start by giving those paths a common set of response fields the chat can render consistently. [Current resolver](../chat/fauxAiEngine.js) · [Game requests](../chat/fauxAiGameRequest.js)

| Part of a request | What to look for |
| --- | --- |
| What the fan wants to do | Find a fact, find a moment, explain a term, compare, rank, open a view, or change a card. A fragment such as “Frye vs Texas Southern” can imply a player game line. |
| Who or what it is about | A canonical person, team, game, event edition, slate, drive or play. Look up nicknames and abbreviations alongside full names. Keep candidates when a phrase maps to more than one entity. |
| Which number or football concept | Passing yards, yards per carry, a turnover, a formation, a result, or a published attribute. Resolve fan language to a defined measure before looking up values. “Better rushing” could mean more yards, higher efficiency, or a stronger rushing matchup. |
| Which sample | Game, season, week, opponent, period, unit, split or peer set. Read explicit wording first, then relevant visible context. Show a scope label when a default changes what the number means. |
| Where the answer should go | A brief chat answer, a view on the stage, an added card, or a change to an identified card. Use the request verb and the visible target when deciding which action to propose. |

**Give each reply a clear job.** A direct answer leads with the fact and its scope. A clarification asks for one missing choice and keeps the rest of the request. A view or card action names the destination and the settings it will use. A coverage response identifies the missing fact or detail and offers the closest useful result with its own scope label. All four can use the same reply layout, with an optional source and one or two relevant actions.

**Make corrections and pivots ordinary.** If the chat asks “Which Classic?” the fan can pick a button or type “Bayou” and keep the year from the original request. “2025 instead” changes the year when the prior request is clear. A self-contained question about another game can start a new lookup while a clarification is open. Start by tracking the pending clarification and its captured scope. The open game and focused card already provide context for many short requests. Design broader conversation memory around examples that need it.

**Offer a next move related to the answer.** A player game line could offer the plays involving that player. An upcoming opponent could offer a matchup comparison. A leaderboard could offer a team filter or the underlying game lines. Generate the options from the resolved entity, the published data and the available views. A typed follow-up remains available at every step.

| Rehearsal | What it tests |
| --- | --- |
| “Frye vs Texas Southern” → “his longest run” | Player name plus opponent leads to a game line. The follow-up identifies a specific play within the same game. |
| “Who won the Classic in 2025?” → “Bayou” | A typed clarification fills in the event and preserves the explicit year. |
| “Who do we play next?” → “put them beside us” | Visible team context and a schedule can identify the opponent. The follow-up proposes a comparison using the resolved teams. |
| “Who led Week 10 in rushing?” → “just Southern” | Changing one filter keeps the stat and week. The data source must support the narrower result. |
| “NCCU Norfolk last two minutes” → “open the missed kick” | A short topic and period lead to a game sequence, then to a specific event. |
| “What does havoc mean?” → “show it for Prairie View this season” | A glossary answer can lead to a scoped stat when the measure is available. |

Use an LLM during development to draft plausible shorthand, paraphrases, corrections and changes of subject from the four recaps. Give the host’s actual phrasing priority and check the expected interpretation against the site’s vocabulary and data. Keep the rehearsal cases with expected subjects, filters, answers or actions. The site’s existing data continues to ground the facts and scope.

## How attributes connect the chat to components

| Layer | What it describes | Example |
| --- | --- | --- |
| Football data | Entity identity and relationships, measures, and earned attributes with supporting evidence | A QB belongs to a team in a season. Passing yards is a measure. Cardiac is an earned game attribute. |
| Component capabilities | Which subjects, measures, scopes and operations a view supports, what data it requires, and which details it can open | A passing grid answers where throws went. It needs location data with known depth bands and usable coverage for the selected sample. |
| View request | The concrete inputs for a proposed component or a future board action | Drives for Alabama A&M in one game, or a season comparison of Prairie View and another team by rushing efficiency. |

First check which views can answer the request with the available data. Then rank those views by how directly they answer it. A leaderboard sorts football results by a measure. A view selector ranks presentations by fit. Keep the reasons visible in the inspector. For “Where did the QB throw?” a passing grid is a strong fit. For “Who had more passing yards?” a two-value comparison is a stronger fit. A related view can be offered when its own data requirements are met. Reuse the repo's distinctions between game, player and season passing-grid contracts. [Passing Grid Architecture](../../game-center/md/Passing%20Grid%20Architecture.md)

## Starter prompt review

These are proposed expectations for lab review. Save the original wording, what the fan expected to see, what the engine produced, and what should change. Freeze the fixture season, week and date where those affect the outcome. Review a few moments from the live show when examples are available.

| Input | Expected behavior |
| --- | --- |
| “C. Peters” | Offer the plausible roster candidates with their schools. A supplied school can narrow the choice. |
| “Who won the 2025 Labor Day Classic?” | Resolve the event edition to a game and answer with the verified score. |
| “Who won the Classic?” | Ask which event if the phrase has several plausible matches. Ask for the edition when that is the remaining ambiguity. |
| “Jackson State Week 10 passing leaders” | Use a source that covers Jackson State for that week. If a conference top-N list omits the school, check a fuller board or explain the coverage gap. |
| “2026 Week 10 passing leaders” | Check 2026 Week 10 availability. Keep the source year and answer year aligned. |
| “AAMU drives vs PVAMU, fourth quarter” | Resolve the game and the Alabama A&M offense filter. Propose the Drives view with the quarter set, or ask for the season if several games fit. |
| “Compare Prairie View and Jackson State on rushing efficiency this season” | Resolve a common season and measure for both teams. Label any default measure, such as EPA per rush, or ask if the distinction matters to the answer. |
| “Where did Cam Peters throw against Alabama State in 2025?” | Propose a passing grid if the selected game has usable charted throws. A passing totals answer can still be available from its own source. |

## Build sequence

1. **Give the existing chat paths a common reply shape.** Start with a direct answer, a clarification, a proposed view, and a coverage gap. Exercise people, teams, events, games and stats in the same lab. Verify that the facts come from the requested scope and that equivalent wording produces equivalent results.
2. **Complete one clarification by click and by typing.** Keep the original request, resolve the missing choice and show the resulting answer. Test an explicit correction and a fresh topic while a clarification is open.
3. **Offer relevant next moves and preview component choices.** Use the capability fields above to propose a few existing views and show their inputs in the inspector. Verify transitions such as schedule to matchup, stat to play, and event edition to game.
4. **Connect view requests to board actions.** Use the same actions for chat and clicks. An add action creates a card instance with its own settings. Configure, focus, drill and remove target a specific instance. Verify one game and one comparison end to end before expanding the set.
5. **Extend conversation context and presentation with the next product examples.** Thread scope and memory can later supply references to previous entities or cards. Bento layout, breadcrumbs and the 16:9 stage can consume the board and view requests once their interaction and visual direction are defined.
