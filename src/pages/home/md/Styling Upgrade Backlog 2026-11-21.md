# Styling upgrade backlog (2026-11-21)

Older pages that have not caught up with the current look. Drawn from the screenshots in `inspo/11-21-styling`. For later consideration, not a sweep: upgrade a page when it is next touched.

**Hands off:** the page banners (giant italic title, faded word behind, purple or team gradient). They are right as they are.

## The current look, for reference

- Flat, solid surfaces from the theme tokens, separated by 1px hairlines. No glass, no translucent tints (AgentDesignBible 1c).
- Card label: small tracked caps with a colored dot in front ("• TEAM STATS").
- Purple is the brand accent, green and red mean better and worse, team colors carry identity.
- The export posters and editorial posters (How Saturday Was Won, Monday Recap, Player Spotlight, Deep Dive) are the most current examples.

## Items

| # | Issue | Where it shows | Fix direction |
| --- | --- | --- | --- |
| 1 | **Names cut off** with an ellipsis or broken mid word | Week Central ("Gram blin…", "Nort h…"), game banner ("MISSISSI…"), team page star card ("CORNEL… IV"), roster cards ("JEREM HUDSO"), team schedule ("Texas…", "Elizabe…"), standings ("BETHUNE…", "MISSISSIPPI VALL…"), Rosters Hub team buttons | One shared name rule: pick the name tier that fits (full, name, displayName, shortName per teams.json; last name for players) before ever truncating. Never break a word. |
| 2 | **Card labels in four styles** | dot (game pages), left bar (Schools, Rosters Hub, Game Team Stats tab), boxed red tag (Team Spotlight, Team Roster profile), plain | Dot label everywhere. |
| 3 | **Retired accent colors** still showing | orange "CLOSEST RACE" and "DIVISION TABLE" (Standings), orange "DIVISION BOARD" (Season Schedule), gold active card and gold labels (Week Central), gold and orange on Rosters Hub KPIs, gold ALL chip (Team Schedule) | Purple for brand moments, green for the highlight number. |
| 4 | **Glassy leftovers** (gradient tints over cards) | Game Center cards and leader cards, Week Central game rows, Conference Wiki tiles, Schools tiles, Standings KPI cards | Solid fill; team color as a solid bar or fill. |
| 5 | **White cards inside a dark page** | Team page KPI strip, Team Spotlight "Record Book" and "Stakes", Team Roster profile, Team Wiki "Tradition" and "Legacy" | Theme surfaces; let Light mode supply the light version. |
| 6 | **Number styling varies** | italic (Home, Standings, Week Central), fixed width (exports), plain (Team Stats tab) | Decide per piece, but within one page keep one treatment. |
| 7 | **Tiny tracked caps under big numbers** that are hard to read | Team page KPI subtitles, Rosters Hub KPI subtitles, Team Analytics hub tiles | Bigger, or drop them (no explainer copy). |
| 8 | **Big empty space in cards** | Game Center "Game of the Week", Team page "Previous Game", "Next Game" | Card sized to its content or given a visual. |
| 9 | **Data shown as zeros** that are really missing | Game Team Stats tab (Passing EPA 0.00 and similar) | Dash when the field is missing; check with backend if a field is not published. |

## Presentation (Faux AI stage)

No single visual north star. The data and the question being answered decide what each component looks like, as they did for Monday Recap and How Saturday Was Won. See the stage process in the coordination notes when it is agreed.
