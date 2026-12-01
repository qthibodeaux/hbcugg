// Pure normalizer for the workspace's selected context.
// Reads either a controlled `selectedContext` object (proposed shared contract
// for stage scenes and spotlights) or the existing board `focus` + `activeGame`
// adapter. Transient hover state is intentionally ignored.

const PERIOD_MAP = {
  fullgame: "fullGame",
  game: "fullGame",
  h1: "firstHalf",
  firsthalf: "firstHalf",
  "1h": "firstHalf",
  h2: "secondHalf",
  secondhalf: "secondHalf",
  "2h": "secondHalf",
  "1": "Q1",
  q1: "Q1",
  "2": "Q2",
  q2: "Q2",
  "3": "Q3",
  q3: "Q3",
  "4": "Q4",
  q4: "Q4",
  "5": "OT",
  ot: "OT",
};

export function normalizeContextPeriod(period) {
  if (period == null || period === "") return "fullGame";
  const key = String(period).trim().toLowerCase();
  if (PERIOD_MAP[key]) return PERIOD_MAP[key];
  const numeric = Number(period);
  if (Number.isInteger(numeric) && numeric > 4) return `${numeric - 4}OT`;
  return "fullGame";
}

export function readSelectedWorkspaceContext(context = {}) {
  const selected = context.selectedContext ?? null;
  const focus = context.focus ?? null;
  const activeGame = context.activeGame ?? null;

  const gameId = selected?.gameId ?? focus?.gameId ?? activeGame?.gamePathId ?? null;
  const teamId = selected?.teamId ?? selected?.scope?.team ?? focus?.offenseTeamId ?? null;
  const rawPeriod = selected?.period ?? selected?.scope?.period ?? focus?.period ?? null;
  const period = normalizeContextPeriod(rawPeriod);
  const unit = selected?.unit ?? selected?.scope?.unit ?? null;
  const tag = selected?.tag ?? null;
  const section = selected?.section ?? (focus?.isFocused ? "board" : null);
  const lens = selected?.lens ?? focus?.activeView?.kind ?? null;
  const view = selected?.view ?? null;
  const situation = selected?.situation ?? focus?.situation ?? null;
  const focusEntity = selected?.focusEntity
    ?? (focus?.playId
      ? { type: "play", id: focus.playId, teamId }
      : focus?.driveId
        ? { type: "drive", id: focus.driveId, teamId }
        : null);
  const origin = selected?.origin ?? (gameId ? { type: "game", gameId } : null);

  return {
    gameId,
    section,
    lens,
    view,
    teamId,
    period,
    unit,
    tag,
    situation,
    focusEntity,
    origin,
    hasSelectedFilters: Boolean(teamId || period !== "fullGame" || unit || tag || focusEntity),
  };
}
