// Declarative capability and filter registry for the Faux AI Bento workspace.
// Describes what each Bento view can display, which filters/scopes it accepts,
// what published game fields it requires, and which views it can pivot or drill into.

export const PERIOD_OPTIONS = [
  { id: "fullGame", label: "Full Game", shortLabel: "Full", quarters: null },
  { id: "firstHalf", label: "First Half", shortLabel: "1H (Q1–Q2)", quarters: [1, 2] },
  { id: "secondHalf", label: "Second Half", shortLabel: "2H (Q3–Q4)", quarters: [3, 4] },
  { id: "Q1", label: "1st Quarter", shortLabel: "Q1", quarters: [1] },
  { id: "Q2", label: "2nd Quarter", shortLabel: "Q2", quarters: [2] },
  { id: "Q3", label: "3rd Quarter", shortLabel: "Q3", quarters: [3] },
  { id: "Q4", label: "4th Quarter", shortLabel: "Q4", quarters: [4] },
];

export const SITUATION_OPTIONS = [
  { id: "thirdDown", label: "3rd Downs", shortLabel: "3rd Downs", rowKey: "third" },
  { id: "fourthDown", label: "4th Downs", shortLabel: "4th Downs", rowKey: "fourth" },
  { id: "redZone", label: "Red Zone", shortLabel: "Red Zone", rowKey: "rzEpa" },
  { id: "passing", label: "Passing Plays", shortLabel: "Passing", rowKey: "passYds" },
  { id: "rushing", label: "Rushing Plays", shortLabel: "Rushing", rowKey: "rushYds" },
  { id: "explosive", label: "Explosive Plays", shortLabel: "Explosives", rowKey: "expl" },
  { id: "turnovers", label: "Turnovers", shortLabel: "Turnovers", rowKey: "to" },
  { id: "penalties", label: "Penalties", shortLabel: "Penalties", rowKey: "pen" },
  { id: "scoring", label: "Scoring Plays", shortLabel: "Scoring", rowKey: "scoring" },
  { id: "allPlays", label: "All Scrimmage Snaps", shortLabel: "All Snaps", rowKey: "totYds" },
];

export const STAT_ROW_TO_SITUATION = {
  totYds: "allPlays",
  passYds: "passing",
  rushYds: "rushing",
  ypp: "allPlays",
  third: "thirdDown",
  fourth: "fourthDown",
  to: "turnovers",
  pen: "penalties",
  expl: "explosive",
  rzEpa: "redZone",
};

export const BENTO_VIEW_CAPABILITIES = {
  summary: {
    kind: "summary",
    label: "Game Summary",
    shortLabel: "Summary",
    defaultSlot: { cols: 4, rows: 4 },
    requiredData: [],
    optionalData: ["team_box", "drive_summary", "play_by_play", "individual_stats"],
    supportsTeamFilter: false,
    supportsPeriodFilter: false,
    childKinds: ["countingStats", "boxscore", "drives", "thirdDowns"],
    isAvailable: (game) => Boolean(game),
    description: "The game page's Summary: scoring, team stats, leaders, win probability and the game's facts, in one view.",
  },
  countingStats: {
    kind: "countingStats",
    label: "Counting & Situational Stats",
    shortLabel: "Counting Stats",
    defaultSlot: { cols: 2, rows: 2 },
    requiredData: ["team_box"],
    optionalData: ["advanced_team", "play_by_play", "penalty_profile", "time_of_possession"],
    supportsTeamFilter: true, // null = Both Teams, or single offenseTeamId
    supportsPeriodFilter: true, // fullGame, firstHalf, secondHalf, Q1-Q4
    childKinds: ["thirdDowns", "drives", "boxscore"],
    isAvailable: (game) => Boolean(game?.team_box && Object.keys(game.team_box).length > 0),
    description:
      "Matchup counting stats and efficiency bars with period splits and direct row-to-play or team-to-drive pivots.",
  },
  drives: {
    kind: "drives",
    label: "Drive Chart & Series",
    shortLabel: "Drives",
    defaultSlot: { cols: 2, rows: 2 },
    requiredData: ["drive_summary"],
    optionalData: ["series_summary", "play_by_play", "passing_splits", "rushing_splits", "advanced_team"],
    supportsTeamFilter: true, // null = 2-Column Game Export layout; teamId = Single-team detailed drive list
    supportsPeriodFilter: true,
    childKinds: ["driveDetail", "thirdDowns", "countingStats"],
    isAvailable: (game) => Array.isArray(game?.drive_summary) && game.drive_summary.length > 0,
    description:
      "Two-team side-by-side drive chart (Game Export page 2 style) when viewing both teams, or expanded single-team drive log when a team is selected.",
  },
  driveDetail: {
    kind: "driveDetail",
    label: "Drive Detail & Play Log",
    shortLabel: "Drive Detail",
    defaultSlot: { cols: 2, rows: 2 },
    requiredData: ["drive_summary"],
    optionalData: ["play_by_play"],
    supportsTeamFilter: true,
    supportsPeriodFilter: false,
    requiresDriveId: true,
    childKinds: ["drives", "thirdDowns"],
    isAvailable: (game) => Array.isArray(game?.drive_summary) && game.drive_summary.length > 0,
    description:
      "Single drive summary banner (plays, yards, result, field strip) with snap-by-snap play log and separate PAT entry.",
  },
  thirdDowns: {
    kind: "thirdDowns",
    label: "Situational Play Explorer",
    shortLabel: "3rd Downs & Situations",
    defaultSlot: { cols: 2, rows: 2 },
    requiredData: ["team_box"],
    optionalData: ["play_by_play", "drive_summary"],
    supportsTeamFilter: true,
    supportsPeriodFilter: true,
    supportsSituationFilter: true,
    childKinds: ["driveDetail", "drives", "countingStats"],
    isAvailable: (game) =>
      Boolean(
        (game?.team_box && Object.keys(game.team_box).length > 0) ||
          (Array.isArray(game?.play_by_play) && game.play_by_play.length > 0)
      ),
    description:
      "Conversion and play breakdown by team, half/quarter, and situation (3rd Downs default, plus 4th Downs, Red Zone, Passing, Rushing, Explosives, Turnovers, Penalties). Each play opens its parent drive.",
  },
  boxscore: {
    kind: "boxscore",
    label: "Player Boxscore & Unit Leaders",
    shortLabel: "Player Boxscore",
    defaultSlot: { cols: 2, rows: 2 },
    requiredData: ["individual_stats"],
    optionalData: ["team_box", "play_by_play"],
    supportsTeamFilter: true,
    supportsPeriodFilter: false,
    childKinds: ["thirdDowns", "drives", "countingStats"],
    isAvailable: (game) => Boolean(game?.individual_stats && Object.keys(game.individual_stats).length > 0),
    description:
      "Passing, rushing, receiving, and defensive player lines for both teams or a selected team.",
  },
};

export const BENTO_CAPABILITY_LIST = Object.values(BENTO_VIEW_CAPABILITIES);

export const normalizeBentoView = (view = {}, fallbackGameId = "aamupvamu26") => {
  const kind = BENTO_VIEW_CAPABILITIES[view.kind] ? view.kind : "countingStats";
  const period = PERIOD_OPTIONS.some((p) => p.id === view.period) ? view.period : "fullGame";
  const situation =
    view.situation && SITUATION_OPTIONS.some((s) => s.id === view.situation)
      ? view.situation
      : kind === "thirdDowns"
      ? "thirdDown"
      : null;

  return {
    kind,
    gameId: view.gameId || fallbackGameId,
    offenseTeamId: view.offenseTeamId ?? null,
    period,
    situation,
    driveId: view.driveId ?? null,
    playId: view.playId ?? null,
  };
};

export const isSameBentoView = (a, b) => {
  if (!a || !b) return false;
  const na = normalizeBentoView(a, a.gameId);
  const nb = normalizeBentoView(b, b.gameId);
  return (
    na.kind === nb.kind &&
    na.gameId === nb.gameId &&
    na.offenseTeamId === nb.offenseTeamId &&
    na.period === nb.period &&
    (na.situation || "thirdDown") === (nb.situation || "thirdDown") &&
    na.driveId === nb.driveId &&
    na.playId === nb.playId
  );
};

export const getEligibleQuickAdds = (game, currentView = null) => {
  const gameId = game?.game_path_id || currentView?.gameId || "aamupvamu26";
  const awayId = game?.away_team?.team_id || "swacaamu";
  const homeId = game?.home_team?.team_id || "swacpvamu";
  const actions = [];

  if (BENTO_VIEW_CAPABILITIES.summary.isAvailable(game)) {
    actions.push({ id: "qa-summary", label: "Summary", view: normalizeBentoView({ kind: "summary", gameId }) });
  }
  if (BENTO_VIEW_CAPABILITIES.countingStats.isAvailable(game)) {
    actions.push({
      id: "qa-counting",
      label: "Counting Stats",
      view: normalizeBentoView({ kind: "countingStats", gameId, offenseTeamId: null, period: "fullGame" }),
    });
  }
  if (BENTO_VIEW_CAPABILITIES.drives.isAvailable(game)) {
    actions.push({
      id: "qa-drives-both",
      label: "Drives (Both Teams)",
      view: normalizeBentoView({ kind: "drives", gameId, offenseTeamId: null, period: "fullGame" }),
    });
    actions.push({
      id: "qa-drives-away",
      label: `${game?.away_team?.short_name || "Away"} Drives`,
      view: normalizeBentoView({ kind: "drives", gameId, offenseTeamId: awayId, period: "fullGame" }),
    });
    actions.push({
      id: "qa-drives-home",
      label: `${game?.home_team?.short_name || "Home"} Drives`,
      view: normalizeBentoView({ kind: "drives", gameId, offenseTeamId: homeId, period: "fullGame" }),
    });
  }
  if (BENTO_VIEW_CAPABILITIES.thirdDowns.isAvailable(game)) {
    actions.push({
      id: "qa-3rd-full",
      label: "3rd Downs (Full Game)",
      view: normalizeBentoView({
        kind: "thirdDowns",
        gameId,
        offenseTeamId: currentView?.offenseTeamId ?? null,
        period: "fullGame",
        situation: "thirdDown",
      }),
    });
    actions.push({
      id: "qa-3rd-2h",
      label: "3rd Downs (2nd Half)",
      view: normalizeBentoView({
        kind: "thirdDowns",
        gameId,
        offenseTeamId: currentView?.offenseTeamId ?? null,
        period: "secondHalf",
        situation: "thirdDown",
      }),
    });
  }
  if (BENTO_VIEW_CAPABILITIES.boxscore.isAvailable(game)) {
    actions.push({
      id: "qa-boxscore",
      label: "Player Boxscore",
      view: normalizeBentoView({
        kind: "boxscore",
        gameId,
        offenseTeamId: currentView?.offenseTeamId ?? null,
        period: "fullGame",
      }),
    });
  }

  return actions;
};
