import teamsData from "../../../data/teams.json";
import { toDriveRow } from "../../../utils/gameSummary/driveRows";
import { getTeamAccent, getTeamColor, getTeamLabel, getTeamLogoSrc, normTeamId } from "../../../utils/gameSummary/teamIdentity";
import { PERIOD_OPTIONS, SITUATION_OPTIONS, STAT_ROW_TO_SITUATION } from "./fauxAiBentoCapabilities";

const TEAM_LOOKUP = teamsData.teams.reduce((acc, t) => {
  acc[t.exportId] = t;
  acc[t.exportId.replace(/25$/, "")] = t;
  acc[t.id] = t;
  return acc;
}, {});

export const OFFENSIVE_SNAP_TYPES = new Set(["RUSH", "PASS", "SACK", "SCRAMBLE", "KNEEL", "SPIKE"]);

export const getBentoTeamMeta = (teamId) => {
  const clean = normTeamId(teamId);
  const meta = TEAM_LOOKUP[clean] || TEAM_LOOKUP[teamId] || null;
  return {
    id: clean || teamId || "",
    name: meta?.name || getTeamLabel(clean),
    shortName: meta?.shortName || getTeamLabel(clean),
    mascot: meta?.mascot || "",
    primary: getTeamColor(clean, "#27272A"),
    secondary: meta?.colors?.secondary || "#FFFFFF",
    accent: getTeamAccent(clean),
    logo: getTeamLogoSrc(clean),
  };
};

export const matchesPeriod = (quarter, period = "fullGame", isOvertime = false) => {
  if (!period || period === "fullGame") return true;
  if (period === "OT") return Boolean(isOvertime || quarter > 4 || quarter === "OT");
  if (isOvertime || quarter === "OT" || Number(quarter) > 4) return false;
  const q = Number(quarter);
  if (period === "firstHalf") return q === 1 || q === 2;
  if (period === "secondHalf") return q === 3 || q === 4;
  if (period === "Q1") return q === 1;
  if (period === "Q2") return q === 2;
  if (period === "Q3") return q === 3;
  if (period === "Q4") return q === 4;
  return true;
};

export const getPeriodLabel = (period = "fullGame") =>
  PERIOD_OPTIONS.find((p) => p.id === period)?.label || "Full Game";

export const getSituationLabel = (situation = "thirdDown") =>
  SITUATION_OPTIONS.find((s) => s.id === situation)?.label || "3rd Downs";

export const isEligibleOffensiveSnap = (play) =>
  Boolean(play && !play.no_play && !play.nullified && OFFENSIVE_SNAP_TYPES.has(play.play_type));

export const isThirdDownAttempt = (play) =>
  Boolean(play && play.down === 3 && isEligibleOffensiveSnap(play));

export const isThirdDownConversion = (play) =>
  Boolean(isThirdDownAttempt(play) && !play.turnover && (play.first_down || play.scoring_type === "TD"));

export const isFourthDownAttempt = (play) =>
  Boolean(play && play.down === 4 && isEligibleOffensiveSnap(play));

export const isFourthDownConversion = (play) =>
  Boolean(isFourthDownAttempt(play) && !play.turnover && (play.first_down || play.scoring_type === "TD"));

const formatOrdinalDown = (down, distance) => {
  if (down == null) return "—";
  const suffix = ["st", "nd", "rd", "th"][Math.min(Number(down), 4) - 1] || "th";
  return `${down}${suffix} & ${distance ?? "—"}`;
};

const formatSpot = (play, awayId, homeId) => {
  if (play?.spot?.display) return play.spot.display;
  const abs = play?.yardline_absolute;
  if (typeof abs !== "number") return "—";
  const off = normTeamId(play.offense_team);
  const def = normTeamId(play.defense_team) || (off === normTeamId(awayId) ? normTeamId(homeId) : normTeamId(awayId));
  if (abs <= 50) return `${getTeamLabel(off)} ${abs}`;
  return `${getTeamLabel(def)} ${100 - abs}`;
};

const formatClockMmSs = (seconds) => {
  if (typeof seconds !== "number" || !Number.isFinite(seconds)) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

export const buildGameHeaderModel = (game) => {
  const awayId = normTeamId(game?.away_team?.team_id || "swacaamu");
  const homeId = normTeamId(game?.home_team?.team_id || "swacpvamu");
  const away = getBentoTeamMeta(awayId);
  const home = getBentoTeamMeta(homeId);
  const awayScore = game?.away_team?.score ?? null;
  const homeScore = game?.home_team?.score ?? null;
  const sbq = game?.score_by_quarter || {};

  return {
    gameId: game?.game_path_id || game?.game_id || "aamupvamu26",
    canonicalGameId: game?.game_id || "AAMUPVAMU07112026",
    season: game?.season ?? 2026,
    week: game?.week ?? 10,
    weekLabel: game?.week_label || (game?.week != null ? `Week ${game.week}` : "Season"),
    date: game?.date || "",
    status: game?.status || "final",
    venue: game?.venue?.stadium || game?.venue?.name || game?.venue?.site || "",
    awayId,
    homeId,
    away,
    home,
    awayScore,
    homeScore,
    awayRecord: game?.away_team?.record || "",
    homeRecord: game?.home_team?.record || "",
    quarterLabels: Array.isArray(sbq.labels) ? sbq.labels : ["Q1", "Q2", "Q3", "Q4"],
    awayByQuarter: Array.isArray(sbq.away) ? sbq.away : game?.away_team?.by_quarter || [],
    homeByQuarter: Array.isArray(sbq.home) ? sbq.home : game?.home_team?.by_quarter || [],
    hasPlayByPlay: Array.isArray(game?.play_by_play) && game.play_by_play.length > 0,
    hasDrives: Array.isArray(game?.drive_summary) && game.drive_summary.length > 0,
    hasBoxscore: Boolean(game?.individual_stats && Object.keys(game.individual_stats).length > 0),
  };
};

const computePeriodStatsFromPlays = (game, teamId, period) => {
  const plays = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
  const drives = Array.isArray(game?.drive_summary) ? game.drive_summary : [];
  const normId = normTeamId(teamId);

  const periodPlays = plays.filter(
    (p) => normTeamId(p.offense_team) === normId && matchesPeriod(p.quarter, period, p.situation?.is_overtime)
  );
  const snaps = periodPlays.filter(isEligibleOffensiveSnap);
  const passAttPlays = snaps.filter((p) => p.play_type === "PASS");
  const rushPlays = snaps.filter((p) => ["RUSH", "SCRAMBLE", "KNEEL"].includes(p.play_type));
  const sackPlays = snaps.filter((p) => p.play_type === "SACK");

  const passYards = passAttPlays.reduce((sum, p) => sum + (Number(p.yards_gained) || 0), 0);
  const passComp = passAttPlays.filter(
    (p) => !p.turnover && !/incomplete/i.test(String(p.description || p.raw_text || ""))
  ).length;
  const rushYards = [...rushPlays, ...sackPlays].reduce((sum, p) => sum + (Number(p.yards_gained) || 0), 0);
  const totalYards = passYards + rushYards;

  const thirdAtt = snaps.filter(isThirdDownAttempt);
  const thirdConv = thirdAtt.filter(isThirdDownConversion);
  const fourthAtt = snaps.filter(isFourthDownAttempt);
  const fourthConv = fourthAtt.filter(isFourthDownConversion);

  const turnovers = periodPlays.filter((p) => !p.no_play && !p.nullified && p.turnover).length;
  const penalties = periodPlays.filter(
    (p) => p.play_type === "PENALTY" || (Array.isArray(p.penalties) && p.penalties.length > 0)
  ).length;
  const explosives = snaps.filter((p) => p.big_play || Number(p.yards_gained) >= 15).length;
  const redZoneSnaps = snaps.filter((p) => p.situation?.red_zone);
  const redZoneEpa =
    redZoneSnaps.length > 0
      ? redZoneSnaps.reduce((s, p) => s + (typeof p.epa === "number" ? p.epa : 0), 0) / redZoneSnaps.length
      : null;

  const epaValid = snaps.filter((p) => typeof p.epa === "number");
  const epaTotal = epaValid.length > 0 ? epaValid.reduce((s, p) => s + p.epa, 0) : null;
  const epaPerPlay = epaValid.length > 0 ? epaTotal / epaValid.length : null;
  const successPlays = snaps.filter((p) => p.success === true);
  const successRate = snaps.length > 0 ? successPlays.length / snaps.length : null;

  const teamDrives = drives.filter(
    (d) => normTeamId(d.offense_team) === normId && matchesPeriod(d.quarter_start, period, d.is_overtime)
  );

  return {
    totalYards,
    snapsCount: snaps.length,
    passYards,
    passComp,
    passAtt: passAttPlays.length,
    rushYards,
    rushAtt: rushPlays.length + sackPlays.length,
    ypp: snaps.length > 0 ? totalYards / snaps.length : 0,
    thirdConv: thirdConv.length,
    thirdAtt: thirdAtt.length,
    thirdRate: thirdAtt.length > 0 ? thirdConv.length / thirdAtt.length : null,
    fourthConv: fourthConv.length,
    fourthAtt: fourthAtt.length,
    fourthRate: fourthAtt.length > 0 ? fourthConv.length / fourthAtt.length : null,
    turnovers,
    penalties,
    explosives,
    explosiveRate: snaps.length > 0 ? explosives / snaps.length : null,
    redZoneEpa,
    redZoneSnaps: redZoneSnaps.length,
    epaTotal,
    epaPerPlay,
    successRate,
    drivesCount: teamDrives.length,
    scoringDrives: teamDrives.filter((d) => (d.points ?? 0) > 0).length,
    sacksAllowed: sackPlays.length,
  };
};

export const buildCountingStatsModel = (game, view = {}) => {
  const header = buildGameHeaderModel(game);
  const { awayId, homeId, hasPlayByPlay } = header;
  const period = view.period || "fullGame";
  const offenseTeamId = view.offenseTeamId ? normTeamId(view.offenseTeamId) : null;

  const aBox = game?.team_box?.[awayId] || {};
  const hBox = game?.team_box?.[homeId] || {};
  const aAdv = game?.advanced_team?.[awayId] || {};
  const hAdv = game?.advanced_team?.[homeId] || {};
  const aPen = game?.penalty_profile?.[awayId]?.discipline_overview || {};
  const hPen = game?.penalty_profile?.[homeId]?.discipline_overview || {};
  const aTop = game?.time_of_possession?.teams?.[awayId]?.seconds ?? null;
  const hTop = game?.time_of_possession?.teams?.[homeId]?.seconds ?? null;

  const isFullGame = period === "fullGame";
  const periodUnavailable = !isFullGame && !hasPlayByPlay;

  const aSplit = !isFullGame && hasPlayByPlay ? computePeriodStatsFromPlays(game, awayId, period) : null;
  const hSplit = !isFullGame && hasPlayByPlay ? computePeriodStatsFromPlays(game, homeId, period) : null;

  const pct = (v) => (typeof v === "number" && Number.isFinite(v) ? `${Math.round(v * 100)}%` : "—");
  const dec1 = (v) => (typeof v === "number" && Number.isFinite(v) ? v.toFixed(1) : "—");
  const dec2 = (v) => (typeof v === "number" && Number.isFinite(v) ? `${v > 0 ? "+" : ""}${v.toFixed(2)}` : "—");
  const intFmt = (v) => (typeof v === "number" && Number.isFinite(v) ? String(Math.round(v)) : "—");

  const countingRows = isFullGame
    ? [
        {
          key: "totYds",
          label: "Total Yards",
          awayVal: aBox.total_yards ?? null,
          homeVal: hBox.total_yards ?? null,
          awayDisplay: intFmt(aBox.total_yards),
          homeDisplay: intFmt(hBox.total_yards),
          awaySub: aBox.plays_offense != null ? `${aBox.plays_offense} plays` : null,
          homeSub: hBox.plays_offense != null ? `${hBox.plays_offense} plays` : null,
          situation: STAT_ROW_TO_SITUATION.totYds,
        },
        {
          key: "passYds",
          label: "Passing Yards",
          awayVal: aBox.pass_yards ?? null,
          homeVal: hBox.pass_yards ?? null,
          awayDisplay: intFmt(aBox.pass_yards),
          homeDisplay: intFmt(hBox.pass_yards),
          awaySub: aBox.pass_attempts != null ? `${aBox.pass_completions ?? 0}/${aBox.pass_attempts}` : null,
          homeSub: hBox.pass_attempts != null ? `${hBox.pass_completions ?? 0}/${hBox.pass_attempts}` : null,
          situation: STAT_ROW_TO_SITUATION.passYds,
        },
        {
          key: "rushYds",
          label: "Rushing Yards",
          awayVal: aBox.rush_yards ?? null,
          homeVal: hBox.rush_yards ?? null,
          awayDisplay: intFmt(aBox.rush_yards),
          homeDisplay: intFmt(hBox.rush_yards),
          awaySub: aBox.rush_attempts != null ? `${aBox.rush_attempts} car` : null,
          homeSub: hBox.rush_attempts != null ? `${hBox.rush_attempts} car` : null,
          situation: STAT_ROW_TO_SITUATION.rushYds,
        },
        {
          key: "ypp",
          label: "Yards / Play",
          awayVal: game?.game_export?.regulation?.[awayId]?.yards_per_play ?? aBox.yards_per_play ?? null,
          homeVal: game?.game_export?.regulation?.[homeId]?.yards_per_play ?? hBox.yards_per_play ?? null,
          awayDisplay: dec1(game?.game_export?.regulation?.[awayId]?.yards_per_play ?? aBox.yards_per_play),
          homeDisplay: dec1(game?.game_export?.regulation?.[homeId]?.yards_per_play ?? hBox.yards_per_play),
          situation: STAT_ROW_TO_SITUATION.ypp,
        },
        {
          key: "third",
          label: "3rd Down Efficiency",
          awayVal: aBox.third_down_conversion_rate ?? null,
          homeVal: hBox.third_down_conversion_rate ?? null,
          awayDisplay:
            aBox.third_down_attempts != null
              ? `${aBox.third_down_conversions ?? 0}-${aBox.third_down_attempts}`
              : "—",
          homeDisplay:
            hBox.third_down_attempts != null
              ? `${hBox.third_down_conversions ?? 0}-${hBox.third_down_attempts}`
              : "—",
          awaySub: pct(aBox.third_down_conversion_rate),
          homeSub: pct(hBox.third_down_conversion_rate),
          situation: "thirdDown",
          isPrimaryDrill: true,
        },
        {
          key: "fourth",
          label: "4th Down Efficiency",
          awayVal: aBox.fourth_down_go_conversions ?? 0,
          homeVal: hBox.fourth_down_go_conversions ?? 0,
          awayDisplay:
            aBox.fourth_down_goes != null
              ? `${aBox.fourth_down_go_conversions ?? 0}-${aBox.fourth_down_goes}`
              : "—",
          homeDisplay:
            hBox.fourth_down_goes != null
              ? `${hBox.fourth_down_go_conversions ?? 0}-${hBox.fourth_down_goes}`
              : "—",
          awaySub: pct(aBox.fourth_down_go_conversion_rate),
          homeSub: pct(hBox.fourth_down_go_conversion_rate),
          situation: "fourthDown",
        },
        {
          key: "to",
          label: "Turnovers",
          awayVal: aBox.turnovers_committed ?? null,
          homeVal: hBox.turnovers_committed ?? null,
          awayDisplay: intFmt(aBox.turnovers_committed),
          homeDisplay: intFmt(hBox.turnovers_committed),
          lowerIsBetter: true,
          situation: "turnovers",
        },
        {
          key: "pen",
          label: "Penalties",
          awayVal: aPen.accepted_count ?? null,
          homeVal: hPen.accepted_count ?? null,
          awayDisplay: intFmt(aPen.accepted_count),
          homeDisplay: intFmt(hPen.accepted_count),
          awaySub: aPen.accepted_yards != null ? `${Math.round(aPen.accepted_yards)} yds` : null,
          homeSub: hPen.accepted_yards != null ? `${Math.round(hPen.accepted_yards)} yds` : null,
          lowerIsBetter: true,
          situation: "penalties",
        },
        {
          key: "top",
          label: "Time of Possession",
          awayVal: aTop,
          homeVal: hTop,
          awayDisplay: formatClockMmSs(aTop),
          homeDisplay: formatClockMmSs(hTop),
          situation: null,
        },
        {
          key: "sacks",
          label: "Sacks Allowed",
          awayVal: aBox.sacks_allowed ?? null,
          homeVal: hBox.sacks_allowed ?? null,
          awayDisplay: intFmt(aBox.sacks_allowed),
          homeDisplay: intFmt(hBox.sacks_allowed),
          lowerIsBetter: true,
          situation: "passing",
        },
      ]
    : aSplit && hSplit
    ? [
        {
          key: "totYds",
          label: "Total Yards",
          awayVal: aSplit.totalYards,
          homeVal: hSplit.totalYards,
          awayDisplay: intFmt(aSplit.totalYards),
          homeDisplay: intFmt(hSplit.totalYards),
          awaySub: `${aSplit.snapsCount} snaps`,
          homeSub: `${hSplit.snapsCount} snaps`,
          situation: "allPlays",
        },
        {
          key: "passYds",
          label: "Passing Yards",
          awayVal: aSplit.passYards,
          homeVal: hSplit.passYards,
          awayDisplay: intFmt(aSplit.passYards),
          homeDisplay: intFmt(hSplit.passYards),
          awaySub: `${aSplit.passComp}/${aSplit.passAtt}`,
          homeSub: `${hSplit.passComp}/${hSplit.passAtt}`,
          situation: "passing",
        },
        {
          key: "rushYds",
          label: "Rushing Yards",
          awayVal: aSplit.rushYards,
          homeVal: hSplit.rushYards,
          awayDisplay: intFmt(aSplit.rushYards),
          homeDisplay: intFmt(hSplit.rushYards),
          awaySub: `${aSplit.rushAtt} car`,
          homeSub: `${hSplit.rushAtt} car`,
          situation: "rushing",
        },
        {
          key: "ypp",
          label: "Yards / Play",
          awayVal: aSplit.ypp,
          homeVal: hSplit.ypp,
          awayDisplay: dec1(aSplit.ypp),
          homeDisplay: dec1(hSplit.ypp),
          situation: "allPlays",
        },
        {
          key: "third",
          label: "3rd Down Efficiency",
          awayVal: aSplit.thirdRate ?? 0,
          homeVal: hSplit.thirdRate ?? 0,
          awayDisplay: `${aSplit.thirdConv}-${aSplit.thirdAtt}`,
          homeDisplay: `${hSplit.thirdConv}-${hSplit.thirdAtt}`,
          awaySub: pct(aSplit.thirdRate),
          homeSub: pct(hSplit.thirdRate),
          situation: "thirdDown",
          isPrimaryDrill: true,
        },
        {
          key: "fourth",
          label: "4th Down Efficiency",
          awayVal: aSplit.fourthConv,
          homeVal: hSplit.fourthConv,
          awayDisplay: `${aSplit.fourthConv}-${aSplit.fourthAtt}`,
          homeDisplay: `${hSplit.fourthConv}-${hSplit.fourthAtt}`,
          awaySub: pct(aSplit.fourthRate),
          homeSub: pct(hSplit.fourthRate),
          situation: "fourthDown",
        },
        {
          key: "to",
          label: "Turnovers",
          awayVal: aSplit.turnovers,
          homeVal: hSplit.turnovers,
          awayDisplay: intFmt(aSplit.turnovers),
          homeDisplay: intFmt(hSplit.turnovers),
          lowerIsBetter: true,
          situation: "turnovers",
        },
        {
          key: "pen",
          label: "Penalties (Plays)",
          awayVal: aSplit.penalties,
          homeVal: hSplit.penalties,
          awayDisplay: intFmt(aSplit.penalties),
          homeDisplay: intFmt(hSplit.penalties),
          lowerIsBetter: true,
          situation: "penalties",
        },
        {
          key: "expl",
          label: "Explosive Plays",
          awayVal: aSplit.explosives,
          homeVal: hSplit.explosives,
          awayDisplay: intFmt(aSplit.explosives),
          homeDisplay: intFmt(hSplit.explosives),
          awaySub: pct(aSplit.explosiveRate),
          homeSub: pct(hSplit.explosiveRate),
          situation: "explosive",
        },
      ]
    : [];

  const advancedRows = isFullGame
    ? [
        {
          key: "epaPlay",
          label: "EPA / Play",
          awayVal: aAdv.epa_per_play ?? null,
          homeVal: hAdv.epa_per_play ?? null,
          awayDisplay: dec2(aAdv.epa_per_play),
          homeDisplay: dec2(hAdv.epa_per_play),
          situation: "allPlays",
        },
        {
          key: "sr",
          label: "Success Rate",
          awayVal: aAdv.success_rate ?? null,
          homeVal: hAdv.success_rate ?? null,
          awayDisplay: pct(aAdv.success_rate),
          homeDisplay: pct(hAdv.success_rate),
          situation: "allPlays",
        },
        {
          key: "expl",
          label: "Explosive Play Rate",
          awayVal: aAdv.explosive_rate_yardage ?? null,
          homeVal: hAdv.explosive_rate_yardage ?? null,
          awayDisplay: pct(aAdv.explosive_rate_yardage),
          homeDisplay: pct(hAdv.explosive_rate_yardage),
          awaySub: aAdv.explosive_plays != null ? `${aAdv.explosive_plays} plays` : null,
          homeSub: hAdv.explosive_plays != null ? `${hAdv.explosive_plays} plays` : null,
          situation: "explosive",
        },
        {
          key: "rzEpa",
          label: "Red Zone EPA / Play",
          awayVal: game?.game_export?.regulation?.[awayId]?.red_zone?.epa_per_play ?? null,
          homeVal: game?.game_export?.regulation?.[homeId]?.red_zone?.epa_per_play ?? null,
          awayDisplay: dec2(game?.game_export?.regulation?.[awayId]?.red_zone?.epa_per_play),
          homeDisplay: dec2(game?.game_export?.regulation?.[homeId]?.red_zone?.epa_per_play),
          situation: "redZone",
        },
        {
          key: "series",
          label: "Series Conversion",
          awayVal: (game?.series_summary ?? game?.game_export?.series_summary)?.[awayId]?.conversion_rate ?? null,
          homeVal: (game?.series_summary ?? game?.game_export?.series_summary)?.[homeId]?.conversion_rate ?? null,
          awayDisplay: pct((game?.series_summary ?? game?.game_export?.series_summary)?.[awayId]?.conversion_rate),
          homeDisplay: pct((game?.series_summary ?? game?.game_export?.series_summary)?.[homeId]?.conversion_rate),
          situation: "thirdDown",
        },
      ]
    : aSplit && hSplit
    ? [
        {
          key: "epaPlay",
          label: "EPA / Play",
          awayVal: aSplit.epaPerPlay,
          homeVal: hSplit.epaPerPlay,
          awayDisplay: dec2(aSplit.epaPerPlay),
          homeDisplay: dec2(hSplit.epaPerPlay),
          situation: "allPlays",
        },
        {
          key: "sr",
          label: "Success Rate",
          awayVal: aSplit.successRate,
          homeVal: hSplit.successRate,
          awayDisplay: pct(aSplit.successRate),
          homeDisplay: pct(hSplit.successRate),
          situation: "allPlays",
        },
        {
          key: "rzEpa",
          label: "Red Zone EPA / Play",
          awayVal: aSplit.redZoneEpa,
          homeVal: hSplit.redZoneEpa,
          awayDisplay: dec2(aSplit.redZoneEpa),
          homeDisplay: dec2(hSplit.redZoneEpa),
          awaySub: `${aSplit.redZoneSnaps} snaps`,
          homeSub: `${hSplit.redZoneSnaps} snaps`,
          situation: "redZone",
        },
      ]
    : [];

  return {
    header,
    period,
    periodLabel: getPeriodLabel(period),
    offenseTeamId,
    periodUnavailable,
    hasPlayByPlay,
    countingRows,
    advancedRows,
  };
};

export const buildDrivesModel = (game, view = {}) => {
  const header = buildGameHeaderModel(game);
  const { awayId, homeId } = header;
  const period = view.period || "fullGame";
  const offenseTeamId = view.offenseTeamId ? normTeamId(view.offenseTeamId) : null;

  const rawDrives = Array.isArray(game?.drive_summary) ? game.drive_summary : [];
  let awayOrdinal = 0;
  let homeOrdinal = 0;

  const allDrives = rawDrives.map((d, index) => {
    const base = toDriveRow(d, awayId, homeId);
    const isHome = base.team === "home";
    if (isHome) homeOrdinal += 1;
    else awayOrdinal += 1;
    const teamId = isHome ? homeId : awayId;
    return {
      ...base,
      raw: d,
      driveId: d.drive_id || `${header.canonicalGameId}_D${String(index + 1).padStart(3, "0")}`,
      driveNumber: index + 1,
      teamDriveNumber: isHome ? homeOrdinal : awayOrdinal,
      offenseTeamId: teamId,
      teamMeta: isHome ? header.home : header.away,
      quarterStart: d.quarter_start,
      isOvertime: Boolean(d.is_overtime),
      points: d.points ?? 0,
      isScoring: Boolean(d.is_scoring_drive || (d.points ?? 0) > 0),
      isTouchdown: d.result === "TD" || d.drive_result === "TD",
      isRedZone: Boolean(d.is_red_zone_drive),
      playIds: Array.isArray(d.play_ids) ? d.play_ids : [],
    };
  });

  const periodFiltered = allDrives.filter((d) => matchesPeriod(d.quarterStart, period, d.isOvertime));
  const filteredDrives = offenseTeamId
    ? periodFiltered.filter((d) => d.offenseTeamId === offenseTeamId)
    : periodFiltered;

  const awayDrives = periodFiltered.filter((d) => d.offenseTeamId === awayId);
  const homeDrives = periodFiltered.filter((d) => d.offenseTeamId === homeId);

  const summarizeTeamDrives = (list) => {
    const totalYards = list.reduce((s, d) => s + (Number(d.yards) || 0), 0);
    const totalPlays = list.reduce((s, d) => s + (Number(d.plays) || 0), 0);
    const tds = list.filter((d) => d.isTouchdown).length;
    const fgs = list.filter((d) => d.result === "FG").length;
    const punts = list.filter((d) => d.result === "Punt").length;
    const turnovers = list.filter((d) => ["INT", "FUMB", "INT_TD", "FUMB_TD"].includes(d.result)).length;
    const epaSum = list.reduce((s, d) => s + (typeof d.epa === "number" ? d.epa : 0), 0);
    return {
      count: list.length,
      totalPlays,
      totalYards,
      ydsPerDrive: list.length > 0 ? (totalYards / list.length).toFixed(1) : "0.0",
      tds,
      fgs,
      scoring: tds + fgs,
      punts,
      turnovers,
      epaSum,
    };
  };

  return {
    header,
    period,
    periodLabel: getPeriodLabel(period),
    offenseTeamId,
    isSingleTeam: Boolean(offenseTeamId),
    selectedTeamMeta: offenseTeamId ? getBentoTeamMeta(offenseTeamId) : null,
    allDrives,
    drives: filteredDrives,
    awayDrives,
    homeDrives,
    awaySummary: summarizeTeamDrives(awayDrives),
    homeSummary: summarizeTeamDrives(homeDrives),
    selectedSummary: offenseTeamId
      ? summarizeTeamDrives(filteredDrives)
      : null,
  };
};

export const buildDriveDetailModel = (game, view = {}) => {
  const drivesModel = buildDrivesModel(game, { ...view, period: "fullGame", offenseTeamId: null });
  const { header, allDrives } = drivesModel;
  const { awayId, homeId, hasPlayByPlay } = header;

  let targetDrive = null;
  if (view.driveId) {
    targetDrive = allDrives.find((d) => d.driveId === view.driveId) || null;
  }
  if (!targetDrive && view.offenseTeamId) {
    const teamNorm = normTeamId(view.offenseTeamId);
    const candidates = allDrives.filter((d) => d.offenseTeamId === teamNorm);
    targetDrive = candidates.find((d) => d.isTouchdown) || candidates[0] || null;
  }
  if (!targetDrive) {
    targetDrive = allDrives[0] || null;
  }

  if (!targetDrive) {
    return {
      header,
      drive: null,
      offensivePlays: [],
      specialTeamsPlays: [],
      allPlays: [],
      hasPlayByPlay,
      prevDriveId: null,
      nextDriveId: null,
      teamDrives: [],
    };
  }

  const driveIdx = allDrives.findIndex((d) => d.driveId === targetDrive.driveId);
  const prevDrive = driveIdx > 0 ? allDrives[driveIdx - 1] : null;
  const nextDrive = driveIdx >= 0 && driveIdx < allDrives.length - 1 ? allDrives[driveIdx + 1] : null;
  const teamDrives = allDrives.filter((d) => d.offenseTeamId === targetDrive.offenseTeamId);

  const rawPlays = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
  const drivePlaysRaw = rawPlays.filter((p) => p.drive_id === targetDrive.driveId);

  const playIdSet = new Set(targetDrive.playIds);
  const formatPlayEntry = (p, snapIndex = null, isPatOrSpecial = false) => {
    const isConv = isThirdDownConversion(p) || isFourthDownConversion(p);
    return {
      playId: p.play_id,
      driveId: p.drive_id,
      sequence: p.sequence,
      snapNumber: snapIndex,
      isSpecialTeamsEntry: isPatOrSpecial,
      entryTypeLabel:
        p.play_type === "PAT" || p.scoring_type === "PAT"
          ? "EXTRA POINT (PAT)"
          : isPatOrSpecial
          ? "SPECIAL TEAMS"
          : p.no_play || p.nullified
          ? "NO PLAY / PENALTY"
          : `SNAP ${snapIndex}`,
      quarter: p.quarter,
      quarterLabel: p.situation?.is_overtime ? "OT" : `Q${p.quarter}`,
      clock: p.clock || "—",
      down: p.down,
      distance: p.distance,
      downDistanceLabel:
        p.play_type === "PAT" || p.scoring_type === "PAT"
          ? "PAT TRY"
          : formatOrdinalDown(p.down, p.distance),
      spotDisplay: formatSpot(p, awayId, homeId),
      playType: p.play_type || "PLAY",
      description: p.description || p.raw_text || "—",
      rawText: p.raw_text || "",
      yardsGained: p.yards_gained,
      epa: typeof p.epa === "number" ? p.epa : null,
      isFirstDown: Boolean(p.first_down && !isPatOrSpecial && !p.no_play && !p.nullified),
      isConversion: isConv,
      isTouchdown: p.scoring_type === "TD",
      isPat: p.play_type === "PAT" || p.scoring_type === "PAT",
      isScoring: Boolean(p.scoring_event || p.scoring_play),
      isTurnover: Boolean(p.turnover),
      isNoPlay: Boolean(p.no_play || p.nullified),
      awayScoreAfter: p.score_away_after ?? targetDrive.awayScore,
      homeScoreAfter: p.score_home_after ?? targetDrive.homeScore,
      isHighlighted: Boolean(view.playId && p.play_id === view.playId),
      offenseTeamId: normTeamId(p.offense_team),
      teamMeta: getBentoTeamMeta(p.offense_team),
    };
  };

  const offensiveRaw = [];
  const specialRaw = [];

  drivePlaysRaw.forEach((p) => {
    const isPat = p.play_type === "PAT" || p.scoring_type === "PAT";
    if (isPat) {
      specialRaw.push(p);
    } else if (playIdSet.size > 0 && playIdSet.has(p.play_id)) {
      offensiveRaw.push(p);
    } else if (playIdSet.size === 0) {
      offensiveRaw.push(p);
    } else {
      // Penalty / administrative row inside the drive before PAT
      offensiveRaw.push(p);
    }
  });

  let liveSnapCounter = 0;
  const offensivePlays = offensiveRaw.map((p) => {
    const isNoPlay = Boolean(p.no_play || p.nullified);
    if (!isNoPlay) liveSnapCounter += 1;
    return formatPlayEntry(p, isNoPlay ? null : liveSnapCounter, false);
  });

  const specialTeamsPlays = specialRaw.map((p) => formatPlayEntry(p, null, true));

  return {
    header,
    drive: targetDrive,
    offensivePlays,
    specialTeamsPlays,
    allPlays: [...offensivePlays, ...specialTeamsPlays],
    hasPlayByPlay: hasPlayByPlay && drivePlaysRaw.length > 0,
    prevDriveId: prevDrive?.driveId || null,
    nextDriveId: nextDrive?.driveId || null,
    teamDrives,
  };
};

export const buildSituationalPlaysModel = (game, view = {}) => {
  const header = buildGameHeaderModel(game);
  const { awayId, homeId, hasPlayByPlay } = header;
  const period = view.period || "fullGame";
  const offenseTeamId = view.offenseTeamId ? normTeamId(view.offenseTeamId) : null;
  const situation = view.situation || "thirdDown";

  const rawPlays = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
  const rawDrives = Array.isArray(game?.drive_summary) ? game.drive_summary : [];
  const driveById = new Map(rawDrives.map((d, idx) => [d.drive_id, { ...d, driveNumber: idx + 1 }]));

  const matchesSituation = (p) => {
    switch (situation) {
      case "thirdDown":
        return isThirdDownAttempt(p);
      case "fourthDown":
        return isFourthDownAttempt(p);
      case "redZone":
        return isEligibleOffensiveSnap(p) && Boolean(p.situation?.red_zone);
      case "passing":
        return isEligibleOffensiveSnap(p) && (p.play_type === "PASS" || p.play_type === "SACK");
      case "rushing":
        return isEligibleOffensiveSnap(p) && ["RUSH", "SCRAMBLE", "KNEEL"].includes(p.play_type);
      case "explosive":
        return isEligibleOffensiveSnap(p) && (p.big_play || Number(p.yards_gained) >= 15);
      case "turnovers":
        return !p.no_play && !p.nullified && Boolean(p.turnover);
      case "penalties":
        return p.play_type === "PENALTY" || (Array.isArray(p.penalties) && p.penalties.length > 0);
      case "scoring":
        return !p.no_play && !p.nullified && Boolean(p.scoring_event || p.scoring_play);
      case "allPlays":
      default:
        return isEligibleOffensiveSnap(p);
    }
  };

  const isSuccessOutcome = (p) => {
    if (situation === "thirdDown") return isThirdDownConversion(p);
    if (situation === "fourthDown") return isFourthDownConversion(p);
    if (situation === "turnovers") return false;
    if (situation === "penalties") return false;
    return Boolean(!p.turnover && (p.first_down || p.scoring_type === "TD" || p.success));
  };

  const buildTeamSummary = (teamId) => {
    const tNorm = normTeamId(teamId);
    const meta = getBentoTeamMeta(tNorm);
    const box = game?.team_box?.[tNorm] || {};

    const teamPlays = rawPlays.filter(
      (p) =>
        normTeamId(p.offense_team) === tNorm &&
        matchesPeriod(p.quarter, period, p.situation?.is_overtime) &&
        matchesSituation(p)
    );

    if (situation === "thirdDown") {
      // When fullGame and play_by_play is missing, fall back to published team_box counts
      if (!hasPlayByPlay && period === "fullGame" && box.third_down_attempts != null) {
        const conv = box.third_down_conversions ?? 0;
        const att = box.third_down_attempts ?? 0;
        return {
          teamId: tNorm,
          meta,
          conversions: conv,
          attempts: att,
          rate: att > 0 ? conv / att : 0,
          headline: `${conv}-of-${att}`,
          subline: att > 0 ? `${Math.round((conv / att) * 100)}% conv · Box score total` : "0% conv",
          fromBoxFallback: true,
        };
      }
      const conv = teamPlays.filter(isThirdDownConversion).length;
      const att = teamPlays.length;
      const avgDist =
        att > 0
          ? (teamPlays.reduce((s, p) => s + (Number(p.distance) || 0), 0) / att).toFixed(1)
          : null;
      return {
        teamId: tNorm,
        meta,
        conversions: conv,
        attempts: att,
        rate: att > 0 ? conv / att : 0,
        headline: `${conv}-of-${att}`,
        subline: att > 0 ? `${Math.round((conv / att) * 100)}% conv · Avg ${avgDist} yds to go` : "No attempts in period",
        fromBoxFallback: false,
      };
    }

    if (situation === "fourthDown") {
      if (!hasPlayByPlay && period === "fullGame" && box.fourth_down_goes != null) {
        const conv = box.fourth_down_go_conversions ?? 0;
        const att = box.fourth_down_goes ?? 0;
        return {
          teamId: tNorm,
          meta,
          conversions: conv,
          attempts: att,
          rate: att > 0 ? conv / att : 0,
          headline: `${conv}-of-${att}`,
          subline: "Box score total",
          fromBoxFallback: true,
        };
      }
      const conv = teamPlays.filter(isFourthDownConversion).length;
      const att = teamPlays.length;
      return {
        teamId: tNorm,
        meta,
        conversions: conv,
        attempts: att,
        rate: att > 0 ? conv / att : 0,
        headline: `${conv}-of-${att}`,
        subline: att > 0 ? `${Math.round((conv / att) * 100)}% conversion` : "No attempts in period",
        fromBoxFallback: false,
      };
    }

    const totalYds = teamPlays.reduce((s, p) => s + (Number(p.yards_gained) || 0), 0);
    const succ = teamPlays.filter(isSuccessOutcome).length;
    return {
      teamId: tNorm,
      meta,
      conversions: succ,
      attempts: teamPlays.length,
      rate: teamPlays.length > 0 ? succ / teamPlays.length : 0,
      headline: `${teamPlays.length} plays · ${totalYds} yds`,
      subline: teamPlays.length > 0 ? `${succ} successful / chain-moving` : "No matching plays",
      fromBoxFallback: false,
    };
  };

  const activeTeams = offenseTeamId ? [offenseTeamId] : [awayId, homeId];
  const teamSummaries = activeTeams.map(buildTeamSummary);

  const matchingPlays = rawPlays
    .filter((p) => {
      const pTeam = normTeamId(p.offense_team);
      if (offenseTeamId && pTeam !== offenseTeamId) return false;
      if (!offenseTeamId && pTeam !== awayId && pTeam !== homeId) return false;
      if (!matchesPeriod(p.quarter, period, p.situation?.is_overtime)) return false;
      return matchesSituation(p);
    })
    .map((p) => {
      const converted = isSuccessOutcome(p);
      const parentDrive = driveById.get(p.drive_id) || null;
      const outcomeBadge = p.scoring_type === "TD"
        ? { label: "TOUCHDOWN", tier: "td" }
        : p.turnover
        ? { label: p.turnover_type || "TURNOVER", tier: "turnover" }
        : converted
        ? { label: "1ST DOWN", tier: "converted" }
        : p.play_type === "PENALTY"
        ? { label: "PENALTY", tier: "penalty" }
        : { label: "STOPPED", tier: "stopped" };

      return {
        playId: p.play_id,
        driveId: p.drive_id || null,
        driveNumber: parentDrive?.driveNumber ?? null,
        driveResult: parentDrive?.result ?? null,
        drivePlays: parentDrive?.plays_total ?? null,
        driveYards: parentDrive?.yards_net ?? null,
        sequence: p.sequence,
        offenseTeamId: normTeamId(p.offense_team),
        teamMeta: getBentoTeamMeta(p.offense_team),
        quarter: p.quarter,
        quarterLabel: p.situation?.is_overtime ? "OT" : `Q${p.quarter}`,
        clock: p.clock || "—",
        down: p.down,
        distance: p.distance,
        downDistanceLabel: formatOrdinalDown(p.down, p.distance),
        spotDisplay: formatSpot(p, awayId, homeId),
        playType: p.play_type || "PLAY",
        description: p.description || p.raw_text || "—",
        yardsGained: p.yards_gained,
        epa: typeof p.epa === "number" ? p.epa : null,
        converted,
        outcomeBadge,
        awayScoreAfter: p.score_away_after ?? null,
        homeScoreAfter: p.score_home_after ?? null,
      };
    });

  return {
    header,
    period,
    periodLabel: getPeriodLabel(period),
    offenseTeamId,
    situation,
    situationLabel: getSituationLabel(situation),
    playBreakdownAvailable: hasPlayByPlay,
    teamSummaries,
    plays: matchingPlays,
  };
};

export const buildBoxscoreModel = (game, view = {}) => {
  const header = buildGameHeaderModel(game);
  const { awayId, homeId } = header;
  const offenseTeamId = view.offenseTeamId ? normTeamId(view.offenseTeamId) : null;
  const activeTeamIds = offenseTeamId ? [offenseTeamId] : [awayId, homeId];

  const teams = activeTeamIds.map((teamId) => {
    const raw = game?.individual_stats?.[teamId] || {};
    const passing = (Array.isArray(raw.passing) ? raw.passing : []).slice(0, 3);
    const rushing = (Array.isArray(raw.rushing) ? raw.rushing : []).slice(0, 5);
    const receiving = (Array.isArray(raw.receiving) ? raw.receiving : []).slice(0, 5);
    const defense = (Array.isArray(raw.defense) ? raw.defense : []).slice(0, 5);
    return {
      teamId,
      teamMeta: getBentoTeamMeta(teamId),
      passing,
      rushing,
      receiving,
      defense,
    };
  });

  return {
    header,
    offenseTeamId,
    teams,
  };
};
