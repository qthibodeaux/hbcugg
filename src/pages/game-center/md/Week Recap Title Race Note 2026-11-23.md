# Week recap: title race section (note, 2026-11-23)

The "How Saturday Was Won" poster's bottom right panel was meant to be dynamic: the race while one is open, the
champions once it is decided. For now it is a hot edit.

- Through Week 11: the backend's `race` item (one division's race, `RacePanel`).
- From Week 12 of 2026: every race is decided, so the panel is a 2 x 2 of champions (`ChampionsPanel`): SWAC East
  AAMU, SWAC West PVAMU, MEAC SC State, and the SWAC Championship matchup (AAMU vs PVAMU). Typed into
  `CHAMPIONS` in `src/components/game/recap/weekRecap/recapModel.js` from the Game Center hub standings.

To do (future): drive it from data. Show each open race, and switch a division to its champion once its race is
decided; the championship tile from the published schedule (site, date, result once played). Likely a backend ask:
a `champions` (or `decided`) flag per division in the recap or the standings.
