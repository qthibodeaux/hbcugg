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

const stripInitials = (s) => String(s ?? "").replace(/\b[A-Z]\.\s*/g, "").replace(/\s+/g, " ").trim();

// Plain football wording with no initials and explicit yardage:
//   "J.Robinson to J.Bride for 7 yards..." → "Robinson 7 yd pass to Bride"
//   "M.Franklin rush right for 4 yards..." → "Franklin 4 yd rush"
const whoOf = (p) => {
  const raw = String(p.description ?? "").split(/ for | incomplete| pass INTERCEPTED|,| \(/)[0].trim();
  const clean = stripInitials(raw);
  const yds = Number.isFinite(p.yards_gained) ? p.yards_gained : null;
  const passMatch = clean.match(/^(.+?)\s+(?:pass\s+)?to\s+(.+)$/i);
  if (passMatch) {
    const [, passer, receiver] = passMatch;
    return yds != null ? `${passer.trim()} ${yds} yd pass to ${receiver.trim()}` : `${passer.trim()} pass to ${receiver.trim()}`;
  }
  const rushMatch = clean.match(/^(.+?)\s+rush\b/i);
  if (rushMatch) {
    return yds != null ? `${rushMatch[1].trim()} ${yds} yd rush` : `${rushMatch[1].trim()} rush`;
  }
  return yds != null ? `${clean} (${yds} yds)` : clean;
};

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

export const EXPLOSIVE_THRESHOLD = { RUSH: 12, PASS: 16 };

/** Picks up to 4 real plays from the open game that teach Explosive Play Rate (12+ run / 16+ pass). */
export const pickExplosivePlays = (game, count = 4) => {
  const plays = (game?.play_by_play ?? [])
    .filter((p) => SCRIMMAGE.has(p.play_type) && Number.isFinite(p.yards_gained) && p.yards_gained > 0)
    .filter((p) => !p.no_play && !p.nullified && !p.turnover)
    .map((p) => {
      const type = p.play_type === "PASS" ? "PASS" : "RUSH";
      const need = EXPLOSIVE_THRESHOLD[type];
      const gained = Number(p.yards_gained);
      return {
        id: p.play_id,
        team: p.offense_team,
        type,
        need,
        gained,
        explosive: gained >= need,
        who: whoOf(p),
        when: `Q${p.quarter > 4 ? "OT" : p.quarter} ${clock(p.clock)}`,
      };
    });

  const picks = [];
  const take = (test) => {
    const hit = plays.find((p) => !picks.includes(p) && test(p));
    if (hit) {
      picks.push(hit);
      return true;
    }
    return false;
  };
  // Guaranteed balanced 2 Rush + 2 Pass teaching mix when available:
  // 1 explosive run, 1 just-short run, 1 explosive pass, 1 just-short pass.
  if (!take((p) => p.type === "RUSH" && p.explosive && p.gained <= 45)) take((p) => p.type === "RUSH" && p.explosive);
  if (!take((p) => p.type === "RUSH" && !p.explosive && p.gained >= 8)) take((p) => p.type === "RUSH" && !p.explosive);
  if (!take((p) => p.type === "PASS" && p.explosive && p.gained <= 45)) take((p) => p.type === "PASS" && p.explosive);
  if (!take((p) => p.type === "PASS" && !p.explosive && p.gained >= 11)) take((p) => p.type === "PASS" && !p.explosive);
  // Fill any remaining slots if a game lacked one of the four buckets.
  while (picks.length < count && (take((p) => p.explosive) || take((p) => p.gained > 0))) {
    // keep filling up to count
  }
  return picks.slice(0, count);
};
