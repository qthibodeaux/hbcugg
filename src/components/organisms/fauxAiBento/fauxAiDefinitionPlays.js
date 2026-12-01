// ─────────────────────────────────────────────────────────────────────────────
// Faux AI definitions > real plays for the success rate picture.
//
// `pickSuccessRatePlays(game)` takes a published game file and returns up to four real snaps that teach the
// rule together: a clean success, a gain that still falls short of what its down needs, a small gain that
// counts, and a long gain on a late down that still misses. It uses the game's own published `success` flag,
// and keeps a play only when that flag agrees with the rule, so the picture never contradicts the data.
// Pure: no React, no fetching.
// ─────────────────────────────────────────────────────────────────────────────

export const SUCCESS_SHARE = { 1: 0.5, 2: 0.7, 3: 1, 4: 1 };

export const yardsNeeded = (down, distance) => Math.round(distance * (SUCCESS_SHARE[down] ?? 1) * 10) / 10;

const SCRIMMAGE = new Set(["RUSH", "PASS"]);

const clock = (c) => String(c ?? "").replace(/^0(?=\d:)/, "");

// "J.Kuykendall rush middle for 6 yards (K.Green)." → "J.Kuykendall rush middle"
const whoOf = (p) => String(p.description ?? "").split(/ for | incomplete| pass INTERCEPTED|,| \(/)[0].trim();

const toPlay = (p) => ({
  id: p.play_id,
  team: p.offense_team,
  down: p.down,
  distance: p.distance,
  gained: p.yards_gained,
  need: yardsNeeded(p.down, p.distance),
  success: p.success,
  who: whoOf(p),
  when: `Q${p.quarter > 4 ? "OT" : p.quarter} ${clock(p.clock)}`,
});

export const pickSuccessRatePlays = (game, count = 4) => {
  const plays = (game?.play_by_play ?? [])
    .filter((p) => SCRIMMAGE.has(p.play_type) && p.down >= 1 && p.down <= 4 && p.distance > 0 && Number.isFinite(p.yards_gained))
    .filter((p) => !p.no_play && !p.nullified && !p.turnover && typeof p.success === "boolean")
    .map(toPlay)
    .filter((p) => p.success === (p.gained >= p.need))
    .filter((p) => p.gained >= 0 && p.gained <= 25 && p.distance <= 20);

  const picks = [];
  const take = (test) => {
    const hit = plays.find((p) => !picks.includes(p) && test(p));
    if (hit) picks.push(hit);
  };
  take((p) => p.down === 1 && p.distance === 10 && p.success && p.gained <= 9);
  take((p) => !p.success && p.down === 2 && p.gained >= 4);
  take((p) => p.success && p.down === 2 && p.gained <= 4);
  take((p) => !p.success && p.down >= 3 && p.gained >= 6);
  // Short of a case: fill with the most different plays left (a mix of results and downs).
  take((p) => !p.success && p.gained > 0);
  take((p) => p.success && p.down >= 3);
  take((p) => p.gained > 0);
  return picks.slice(0, count);
};
