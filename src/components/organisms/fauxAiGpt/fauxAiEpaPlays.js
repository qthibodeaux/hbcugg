// Select a teaching pair from this game's published snaps. Never derive EP from EPA.
export function pickEpaPlays(game) {
  const plays = (game?.play_by_play ?? []).filter((p) =>
    ["PASS", "RUSH"].includes(p.play_type) && !p.no_play && !p.nullified && !p.turnover && !p.scoring_event
    && !(p.penalties?.length) && Number.isFinite(p.epa) && p.down >= 1 && p.down <= 3
    && Number.isFinite(p.distance) && p.distance > 0 && Number.isFinite(p.yards_gained)
    && p.yards_gained > 0 && p.yards_gained <= 20);
  const positive = plays.filter((p) => p.epa > 0 && p.first_down && p.yards_gained >= p.distance);
  const negative = plays.filter((p) => p.epa < 0 && !p.first_down && p.yards_gained < p.distance);
  let pair = [];
  let best = Infinity;
  for (const a of positive) {
    for (const b of negative) {
      // Exact gains first, then comparable downs and field positions. Stable ties keep source order.
      const score = Math.abs(a.yards_gained - b.yards_gained) * 1000
        + Math.abs(a.down - b.down) * 100 + Math.abs(a.distance - b.distance)
        + (Number.isFinite(a.yardline_absolute) && Number.isFinite(b.yardline_absolute) ? Math.abs(a.yardline_absolute - b.yardline_absolute) / 100 : 0);
      if (score < best) { best = score; pair = [a, b]; }
    }
  }
  return pair;
}
