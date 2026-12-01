import { buildBoxscore, teamMeta } from "../../game/export/exportData";

const hexLum = (hex) => {
  const raw = String(hex ?? "").replace("#", "");
  if (raw.length !== 6) return 0;
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};

const isBlackish = (hex) => {
  const raw = String(hex ?? "").replace("#", "");
  if (raw.length !== 6) return false;
  const r = parseInt(raw.slice(0, 2), 16);
  const g = parseInt(raw.slice(2, 4), 16);
  const b = parseInt(raw.slice(4, 6), 16);
  return (r + g + b) / 3 < 42;
};

export const contrastOn = (hex) => (hexLum(hex) > 152 ? "#0B0B0D" : "#FFFFFF");

export const getTeamTheme = (teamId, fallbackInk) => {
  const colors = teamMeta(teamId)?.colors ?? {};
  const primary = colors.primary || fallbackInk || "#18181B";
  const secondary = colors.secondary || "#FFFFFF";
  const onPrimary = contrastOn(primary);
  const onSecondary = contrastOn(secondary);
  // Use secondary as accent trim when it's not pure white (or fall back to accent/primary)
  const trim = secondary.toUpperCase() !== "#FFFFFF" ? secondary : (colors.accent || primary);
  // For heat/zone charts: black-primary teams (Grambling, ASU, UAPB) use their secondary gold
  const zoneFill = isBlackish(primary) && secondary.toUpperCase() !== "#FFFFFF" ? secondary : primary;
  const onZoneFill = contrastOn(zoneFill);
  return { primary, secondary, onPrimary, onSecondary, trim, zoneFill, onZoneFill, ink: fallbackInk || primary };
};

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Team Players Data Model
//
// Builds unified Offense, Defense, and Special Teams player rosters for a single
// team in a game, plus a unified `byKey` lookup so clicking ANY player from ANY
// unit opens their complete multi-role Player Game Card.
// ─────────────────────────────────────────────────────────────────────────────

const n = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const numOrNull = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

export const formatPlayerName = (raw) => {
  if (!raw || typeof raw !== "string") return "Unknown";
  const s = raw.trim();
  if (!s.includes(",")) return s;
  const [last, first] = s.split(",").map((p) => p.trim());
  return first ? `${first} ${last}` : last;
};

export const lastNameOf = (raw) => {
  const full = formatPlayerName(raw);
  const parts = full.split(/\s+/);
  const tail = parts[parts.length - 1] ?? "";
  if (/^(jr\.?|sr\.?|ii|iii|iv|v)$/i.test(tail) && parts.length >= 2) {
    return parts[parts.length - 2].toLowerCase();
  }
  return tail.toLowerCase();
};

const cleanPlayText = (text) => {
  if (!text) return "";
  return String(text)
    .replace(/\([^)]*\)/g, " ")
    .replace(/#\d+\s*/g, "")
    .replace(/\b([A-Z])\.([A-Za-z])/g, "$2")
    .replace(/\s+/g, " ")
    .trim();
};

export const buildTeamPlayersData = (game, teamId) => {
  const is = game?.individual_stats?.[teamId] ?? {};
  const sti = game?.special_teams_individual?.[teamId] ?? {};
  const stTeam = game?.special_teams?.[teamId] ?? {};
  const box = buildBoxscore(game, teamId);

  const byKey = {};
  const ensure = (key, rawName) => {
    const id = key || rawName || "unknown";
    if (!byKey[id]) {
      byKey[id] = {
        key: id,
        rawName: rawName || id,
        name: formatPlayerName(rawName || id),
        position: null,
        starter: false,
        roles: [],
        par: null,
        production: null,
        passing: null,
        rushing: null,
        receiving: null,
        defense: null,
        kicker: null,
        punter: null,
        koReturn: null,
        puntReturn: null,
        stCoverage: null,
      };
    }
    return byKey[id];
  };
  const addRole = (p, role) => {
    if (!p.roles.includes(role)) p.roles.push(role);
  };

  // ── 1. OFFENSE ──
  const passingRaw = Array.isArray(is.passing) ? is.passing : [];
  const rushingRaw = Array.isArray(is.rushing) ? is.rushing : [];
  const receivingRaw = Array.isArray(is.receiving) ? is.receiving : [];

  const passing = [...passingRaw]
    .map((p) => {
      const entry = {
        ...p,
        key: p.player_key || p.name,
        name: formatPlayerName(p.name),
        rawName: p.name,
      };
      const rec = ensure(entry.key, p.name);
      rec.passing = entry;
      addRole(rec, "QB");
      return entry;
    })
    .sort((a, b) => n(b.attempts) - n(a.attempts) || n(b.yards) - n(a.yards));

  const rushing = [...rushingRaw]
    .map((p) => {
      const entry = {
        ...p,
        key: p.player_key || p.name,
        name: formatPlayerName(p.name),
        rawName: p.name,
      };
      const rec = ensure(entry.key, p.name);
      rec.rushing = entry;
      addRole(rec, "RUSH");
      return entry;
    })
    .sort((a, b) => n(b.yards) - n(a.yards) || n(b.attempts) - n(a.attempts));

  const receiving = [...receivingRaw]
    .map((p) => {
      const entry = {
        ...p,
        key: p.player_key || p.name,
        name: formatPlayerName(p.name),
        rawName: p.name,
      };
      const rec = ensure(entry.key, p.name);
      rec.receiving = entry;
      addRole(rec, "REC");
      return entry;
    })
    .sort((a, b) => n(b.yards) - n(a.yards) || n(b.receptions) - n(a.receptions) || n(b.targets) - n(a.targets));

  const offenseTotals = {
    passYards: passing.reduce((s, p) => s + n(p.yards), 0),
    passTD: passing.reduce((s, p) => s + n(p.touchdowns), 0),
    passComp: passing.reduce((s, p) => s + n(p.completions), 0),
    passAtt: passing.reduce((s, p) => s + n(p.attempts), 0),
    rushYards: rushing.reduce((s, p) => s + n(p.yards), 0),
    rushAtt: rushing.reduce((s, p) => s + n(p.attempts), 0),
    rushTD: rushing.reduce((s, p) => s + n(p.touchdowns), 0),
    recCount: receiving.reduce((s, p) => s + n(p.receptions), 0),
    totalEpa: numOrNull(game?.advanced_team?.[teamId]?.epa_total),
  };

  // ── 2. DEFENSE ──
  const defenseRaw = Array.isArray(is.defense) ? is.defense : [];
  const defenseAll = defenseRaw
    .map((d) => {
      const havocEvents = Array.isArray(d.havoc_events) ? d.havoc_events : [];
      const entry = {
        ...d,
        key: d.player_key || d.name,
        name: formatPlayerName(d.name),
        rawName: d.name,
        havocCount: havocEvents.length,
        havocEvents,
        turnovers: n(d.interceptions) + n(d.forced_fumbles) + n(d.fumble_recoveries),
        pressureScore: n(d.sacks) * 3 + n(d.tfl) * 1.5 + n(d.qb_hurries),
        coverageScore: n(d.interceptions) * 4 + n(d.passes_defended) * 2 + n(d.forced_fumbles) * 2 + n(d.fumble_recoveries) * 2 + n(d.third_down_stops) + havocEvents.length,
      };
      const rec = ensure(entry.key, d.name);
      rec.defense = entry;
      addRole(rec, "DEF");
      return entry;
    })
    .sort((a, b) => n(b.tackles) - n(a.tackles) || b.havocCount - a.havocCount || n(b.sacks) - n(a.sacks));

  const defenseTacklers = [...defenseAll].sort((a, b) => n(b.tackles) - n(a.tackles) || n(b.solo_tackles) - n(a.solo_tackles));
  const defensePassRush = defenseAll
    .filter((d) => n(d.sacks) > 0 || n(d.tfl) > 0 || n(d.qb_hurries) > 0)
    .sort((a, b) => b.pressureScore - a.pressureScore || n(b.sacks) - n(a.sacks) || n(b.tfl) - n(a.tfl));
  const defenseCoverage = defenseAll
    .filter((d) => d.havocCount > 0 || n(d.passes_defended) > 0 || n(d.interceptions) > 0 || n(d.third_down_stops) > 0 || n(d.forced_fumbles) > 0 || n(d.fumble_recoveries) > 0)
    .sort((a, b) => b.coverageScore - a.coverageScore || b.havocCount - a.havocCount);

  const defenseTotals = {
    tackles: defenseAll.reduce((s, d) => s + n(d.tackles), 0),
    sacks: defenseAll.reduce((s, d) => s + n(d.sacks), 0),
    tfl: defenseAll.reduce((s, d) => s + n(d.tfl), 0),
    qbh: defenseAll.reduce((s, d) => s + n(d.qb_hurries), 0),
    ints: defenseAll.reduce((s, d) => s + n(d.interceptions), 0),
    pd: defenseAll.reduce((s, d) => s + n(d.passes_defended), 0),
    havoc: defenseAll.reduce((s, d) => s + d.havocCount, 0),
    thirdStops: defenseAll.reduce((s, d) => s + n(d.third_down_stops), 0),
  };

  // ── 3. SPECIAL TEAMS ──
  const kickers = Object.values(sti.kickers ?? {})
    .map((k) => {
      const entry = {
        ...k,
        key: k.player_id || k.name,
        name: formatPlayerName(k.name),
        rawName: k.name,
        fgMade: n(k.fg_made ?? k.fg?.made),
        fgAtt: n(k.fg_attempts ?? k.fg?.attempts),
        fgLong: k.fg_long ?? k.fg?.long ?? null,
        patMade: n(k.pat_made),
        patAtt: n(k.pat_attempts),
        koKicks: n(k.kickoffs?.kicks ?? k.attempts),
        koTB: n(k.kickoffs?.touchbacks ?? k.touchbacks),
        koAvg: numOrNull(k.kickoffs?.avg_distance),
        koStartAllowed: numOrNull(k.kickoffs?.avg_start_allowed),
        points: n(k.fg_made ?? k.fg?.made) * 3 + n(k.pat_made),
      };
      const rec = ensure(entry.key, k.name);
      rec.kicker = entry;
      addRole(rec, "K");
      return entry;
    })
    .sort((a, b) => b.points - a.points || b.fgAtt - a.fgAtt || b.koKicks - a.koKicks);

  const punters = Object.values(sti.punters ?? {})
    .map((p) => {
      const entry = {
        ...p,
        key: p.player_id || p.name,
        name: formatPlayerName(p.name),
        rawName: p.name,
        punts: n(p.punts ?? p.attempts),
        avgGross: numOrNull(p.avg_gross),
        avgNet: numOrNull(p.avg_net),
        long: numOrNull(p.long),
        inside20: n(p.inside_20),
        touchbacks: n(p.touchbacks),
        epaPerPunt: numOrNull(p.epa_per_punt),
      };
      const rec = ensure(entry.key, p.name);
      rec.punter = entry;
      addRole(rec, "P");
      return entry;
    })
    .sort((a, b) => b.punts - a.punts || n(b.avgGross) - n(a.avgGross));

  const koReturners = Object.values(sti.returners_ko ?? {})
    .map((r) => {
      const entry = {
        ...r,
        key: r.player_id || r.name,
        name: formatPlayerName(r.name),
        rawName: r.name,
        type: "KO",
        returns: n(r.returns ?? r.attempts),
        yards: n(r.return_yards ?? r.yards),
        avg: numOrNull(r.avg_return ?? r.avg_yards),
        long: numOrNull(r.long),
        tds: n(r.tds),
        fairCatches: n(r.fair_catches),
        explosive: n(r.explosive_returns),
        epa: numOrNull(r.epa_total),
      };
      const rec = ensure(entry.key, r.name);
      rec.koReturn = entry;
      addRole(rec, "KR");
      return entry;
    })
    .sort((a, b) => b.yards - a.yards || b.returns - a.returns);

  const puntReturners = Object.values(sti.returners_punt ?? {})
    .map((r) => {
      const entry = {
        ...r,
        key: r.player_id || r.name,
        name: formatPlayerName(r.name),
        rawName: r.name,
        type: "PR",
        returns: n(r.returns ?? r.attempts),
        yards: n(r.return_yards ?? r.yards),
        avg: numOrNull(r.avg_return ?? r.avg_yards),
        long: numOrNull(r.long),
        tds: n(r.tds),
        fairCatches: n(r.fair_catches),
        explosive: n(r.explosive_returns),
        epa: numOrNull(r.epa_total),
      };
      const rec = ensure(entry.key, r.name);
      rec.puntReturn = entry;
      addRole(rec, "PR");
      return entry;
    })
    .sort((a, b) => b.yards - a.yards || b.returns - a.returns || b.fairCatches - a.fairCatches);

  const stCoverage = Object.values(sti.coverage ?? {})
    .map((c) => {
      const entry = {
        ...c,
        key: c.player_id || c.name,
        name: formatPlayerName(c.name),
        rawName: c.name,
        tackles: n(c.tackles),
        kickoff: n(c.kickoff),
        punt: n(c.punt),
        avgStopSpot: numOrNull(c.avg_stop_spot),
      };
      const rec = ensure(entry.key, c.name);
      rec.stCoverage = entry;
      addRole(rec, "ST");
      return entry;
    })
    .sort((a, b) => b.tackles - a.tackles);

  const specialTeamsTotals = {
    fgMade: n(stTeam.field_goals?.made ?? kickers.reduce((s, k) => s + k.fgMade, 0)),
    fgAtt: n(stTeam.field_goals?.attempts ?? kickers.reduce((s, k) => s + k.fgAtt, 0)),
    patMade: n(stTeam.pat?.made ?? kickers.reduce((s, k) => s + k.patMade, 0)),
    patAtt: n(stTeam.pat?.attempts ?? kickers.reduce((s, k) => s + k.patAtt, 0)),
    punts: n(stTeam.punting?.punts ?? punters.reduce((s, p) => s + p.punts, 0)),
    puntAvg: numOrNull(stTeam.punting?.avg_gross ?? punters[0]?.avgGross),
    retYards: koReturners.reduce((s, r) => s + r.yards, 0) + puntReturners.reduce((s, r) => s + r.yards, 0),
    covTackles: stCoverage.reduce((s, c) => s + c.tackles, 0),
  };

  // ── 4. ATTACH PAR CARD & PRODUCTION SCORES (real positions + PAR + season avg PAR) ──
  const parPlayers = game?.par_card?.teams?.[teamId]?.players ?? [];
  for (const pp of parPlayers) {
    const id = pp?.person_id;
    if (!id || !byKey[id]) continue;
    byKey[id].par = {
      total: numOrNull(pp.par),
      avg: numOrNull(pp.avg_par),
      pass: numOrNull(pp.pass_par),
      rush: numOrNull(pp.rush_par),
      turn: numOrNull(pp.turn_par),
      hit: numOrNull(pp.hit_par),
      hawk: numOrNull(pp.hawk_par),
      scrum: numOrNull(pp.scrum_par),
      games: n(pp.games_to_date),
    };
    if (pp.position) byKey[id].position = pp.position;
    if (pp.starter) byKey[id].starter = true;
  }

  const prodPlayers = game?.production_scores?.[teamId] ?? [];
  for (const pr of prodPlayers) {
    const id = pr?.player_key;
    if (!id || !byKey[id]) continue;
    byKey[id].production = {
      total: numOrNull(pr.production_total),
      components: pr.components ?? {},
    };
    if (!byKey[id].position && pr.position) byKey[id].position = pr.position;
  }

  return {
    box,
    offense: { passing, rushing, receiving, totals: offenseTotals },
    defense: { all: defenseAll, tacklers: defenseTacklers, passRush: defensePassRush, coverage: defenseCoverage, totals: defenseTotals },
    specialTeams: { kickers, punters, koReturners, puntReturners, coverage: stCoverage, totals: specialTeamsTotals },
    byKey,
  };
};

// Pull up to 6 key plays from `play_by_play` involving this player (exact `p.players` match first!).
export const getPlayerGamePlays = (game, player, teamId) => {
  const pbp = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
  if (!player || !pbp.length) return [];

  const havocIds = new Set((player.defense?.havocEvents ?? []).map((e) => e.play_id).filter(Boolean));
  const last = lastNameOf(player.rawName || player.name);
  const lastRe = last.length >= 3 ? new RegExp(`\\b${last.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i") : null;

  const matched = [];
  for (const p of pbp) {
    if (p.no_play || p.nullified) continue;
    const pid = p.play_id ?? p.id;
    const isHavoc = Boolean(pid && havocIds.has(pid));
    const structuredHit = Array.isArray(p.players) && p.players.some((pl) => pl.player_id === player.key);
    const rawText = String(p.description ?? p.raw_text ?? p.play_text ?? p.text ?? "");
    // Only fall back to text matching if `p.players` is absent on this play.
    const textHit = (!Array.isArray(p.players) || p.players.length === 0) && lastRe && lastRe.test(rawText);
    if (!isHavoc && !structuredHit && !textHit) continue;

    if (!isHavoc && !structuredHit) {
      const sameOff = (p.offense_team ?? p.offense_team_id) === teamId;
      const sameDef = (p.defense_team ?? p.defense_team_id) === teamId;
      if (!sameOff && !sameDef) continue;
    }

    const epa = numOrNull(p.epa);
    const wpa = numOrNull(p.wpa);
    const yds = numOrNull(p.yards_gained);
    const isScoring = Boolean(p.scoring_play ?? p.is_scoring_play ?? p.scoring_event);
    const impact = (isHavoc ? 10 : 0) + (isScoring ? 9 : 0) + (p.big_play ? 4 : 0) + Math.abs(epa ?? 0) * 2.5 + Math.abs(yds ?? 0) / 10;
    matched.push({
      id: pid ?? `${p.quarter}-${p.clock}-${matched.length}`,
      driveId: p.drive_id ?? null,
      offenseTeam: p.offense_team ?? p.offense_team_id ?? teamId,
      quarter: p.quarter ? `Q${p.quarter}` : "",
      clock: p.clock || "",
      downDist: p.down && p.distance != null ? `${p.down}${["st", "nd", "rd", "th"][Math.min(p.down - 1, 3)]} & ${p.distance}` : "",
      spot: p.spot?.display || "",
      spotAfter: p.spot_after?.display || "",
      text: cleanPlayText(rawText),
      yards: yds,
      epa,
      wpa,
      epPre: numOrNull(p.ep_pre),
      epPost: numOrNull(p.ep_post),
      wpPre: numOrNull(p.wp_pre),
      wpAfter: numOrNull(p.wp_after),
      participants: Array.isArray(p.players) ? p.players : [],
      rawPlay: p,
      isScoring,
      isHavoc,
      impact,
    });
  }

  return matched.sort((a, b) => b.impact - a.impact).slice(0, 6);
};

// Compute exact per-zone EPA/pass (or EPA/target) from `play_by_play` for a player's 3×3 chart.
export const buildZoneEpaMap = (game, playerKey, mode = "passing") => {
  const pbp = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
  if (!playerKey || !pbp.length) return {};

  const targetRole = mode === "passing" ? "passer" : "receiver";
  const acc = {};

  for (const p of pbp) {
    if (p.no_play || p.nullified || p.play_type !== "PASS") continue;
    if (typeof p.epa !== "number" || !Number.isFinite(p.epa)) continue;
    if (!Array.isArray(p.players) || !p.players.some((pl) => pl.player_id === playerKey && pl.role === targetRole)) continue;

    const act = Array.isArray(p.actions) ? p.actions.find((a) => a?.type === "PASS") : null;
    const rawDepth = String(act?.passDepth ?? "").toLowerCase();
    const text = String(p.raw_text ?? p.description ?? "").toLowerCase();

    let depth = rawDepth === "short" || rawDepth === "medium" || rawDepth === "deep" ? rawDepth : null;
    if (!depth) {
      if (/\bdeep\b/.test(text)) depth = "deep";
      else if (/\bshort\b/.test(text)) depth = "short";
      else if (/\bmed(?:ium)?\b/.test(text)) depth = "medium";
    }
    const dirMatch = text.match(/\b(left|middle|right)\b/);
    const lane = dirMatch ? dirMatch[1] : null;
    if (!depth || !lane) continue;

    if (!acc[depth]) acc[depth] = {};
    if (!acc[depth][lane]) acc[depth][lane] = { sum: 0, n: 0 };
    acc[depth][lane].sum += p.epa;
    acc[depth][lane].n += 1;
  }

  const out = {};
  for (const depth of Object.keys(acc)) {
    out[depth] = {};
    for (const lane of Object.keys(acc[depth])) {
      const { sum, n: cnt } = acc[depth][lane];
      out[depth][lane] = { epaPerPlay: cnt > 0 ? sum / cnt : null, count: cnt };
    }
  }
  return out;
};

// Look up real player headshot + jersey number from `player_seasons_{year}.json` (`person_id`, `full_name`, `last_name`, `image_url`).
export const findPlayerBio = (player, teamId, ...playerLists) => {
  if (!player) return { imageUrl: null, jersey: null, classYear: null };
  const lists = playerLists.filter(Array.isArray);
  const key = player.key;
  const last = lastNameOf(player.rawName || player.name);

  for (const list of lists) {
    const byId = list.find((p) => (p.person_id === key || p.player_key === key || p.key === key) && p.image_url);
    if (byId) return { imageUrl: byId.image_url, jersey: byId.jersey_number ?? null, classYear: byId.class_year_raw ?? null };
  }
  for (const list of lists) {
    const byName = list.find((p) => {
      const tid = String(p.team_id || "").replace(/25$|26$/, "");
      if (tid !== teamId || !p.image_url) return false;
      const pLast = p.last_name ? String(p.last_name).toLowerCase() : lastNameOf(p.full_name || p.name || p.player_name || "");
      return pLast === last;
    });
    if (byName) return { imageUrl: byName.image_url, jersey: byName.jersey_number ?? null, classYear: byName.class_year_raw ?? null };
  }
  return { imageUrl: null, jersey: null, classYear: null };
};

// Compute per-lane positive vs negative rushing yards from `play_by_play`, merged with `direction_breakdown`
// so a lane with BOTH positive runs and negative-yardage runs renders both above and below the 0-axis.
export const buildRushLaneBreakdown = (game, playerKey, directionBreakdown) => {
  const pbp = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
  const pbpLanes = {
    left: { pos: 0, neg: 0, posN: 0, negN: 0 },
    middle: { pos: 0, neg: 0, posN: 0, negN: 0 },
    right: { pos: 0, neg: 0, posN: 0, negN: 0 },
  };

  if (playerKey && pbp.length) {
    for (const p of pbp) {
      if (p.no_play || p.nullified || p.play_type !== "RUSH") continue;
      if (!Array.isArray(p.players) || !p.players.some((pl) => pl.player_id === playerKey && pl.role === "rusher")) continue;
      const text = String(p.raw_text ?? p.description ?? "").toLowerCase();
      const dirMatch = text.match(/\b(left|middle|right)\b/);
      const lane = dirMatch ? dirMatch[1] : null;
      const yds = typeof p.yards_gained === "number" && Number.isFinite(p.yards_gained) ? p.yards_gained : null;
      if (!lane || yds == null) continue;
      if (yds > 0) {
        pbpLanes[lane].pos += yds;
        pbpLanes[lane].posN += 1;
      } else if (yds < 0) {
        pbpLanes[lane].neg += Math.abs(yds);
        pbpLanes[lane].negN += 1;
      }
    }
  }

  return ["left", "middle", "right"].map((key) => {
    const c = directionBreakdown?.[key] ?? {};
    const att = c.attempts ?? 0;
    const netYds = c.yards ?? 0;
    const pl = pbpLanes[key];
    const hasPbp = pl.posN + pl.negN > 0;
    const posYds = hasPbp ? pl.pos : Math.max(0, netYds);
    const negYds = hasPbp ? pl.neg : Math.max(0, -netYds);
    const hltYds = typeof c.highlight_yards === "number" && c.highlight_yards > 0 ? c.highlight_yards : 0;
    return {
      key,
      label: key,
      att,
      netYds,
      posYds,
      negYds,
      hltYds: Math.min(posYds, hltYds),
      sr: c.success_rate,
      stuffed: c.stuffed ?? 0,
    };
  });
};

// Team-wide per-rush lane breakdown (positive Line + Highlight above 0-axis, negative runs below) for O-Line view.
export const buildTeamRushLaneBreakdown = (game, teamId, runBlocking) => {
  const pbp = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
  const pbpLanes = {
    left: { pos: 0, neg: 0, posN: 0, negN: 0, stuffed: 0 },
    middle: { pos: 0, neg: 0, posN: 0, negN: 0, stuffed: 0 },
    right: { pos: 0, neg: 0, posN: 0, negN: 0, stuffed: 0 },
  };

  for (const p of pbp) {
    if (p.no_play || p.nullified || p.play_type !== "RUSH") continue;
    if ((p.offense_team ?? p.offense_team_id) !== teamId) continue;
    const text = String(p.raw_text ?? p.description ?? "").toLowerCase();
    const dirMatch = text.match(/\b(left|middle|right)\b/);
    const lane = dirMatch ? dirMatch[1] : null;
    const yds = typeof p.yards_gained === "number" && Number.isFinite(p.yards_gained) ? p.yards_gained : null;
    if (!lane || yds == null) continue;
    if (yds > 0) {
      pbpLanes[lane].pos += yds;
      pbpLanes[lane].posN += 1;
    } else if (yds < 0) {
      pbpLanes[lane].neg += Math.abs(yds);
      pbpLanes[lane].negN += 1;
    }
    if (p.stuffed || yds <= 0) pbpLanes[lane].stuffed += 1;
  }

  // Sum per-lane highlight yards across the team's rushers
  const rushers = Array.isArray(game?.individual_stats?.[teamId]?.rushing) ? game.individual_stats[teamId].rushing : [];
  const hltByLane = { left: 0, middle: 0, right: 0 };
  const stuffByLane = { left: 0, middle: 0, right: 0 };
  for (const r of rushers) {
    for (const lane of ["left", "middle", "right"]) {
      const bd = r?.direction_breakdown?.[lane];
      if (bd) {
        if (typeof bd.highlight_yards === "number" && bd.highlight_yards > 0) hltByLane[lane] += bd.highlight_yards;
        if (typeof bd.stuffed === "number" && bd.stuffed > 0) stuffByLane[lane] += bd.stuffed;
      }
    }
  }

  return ["left", "middle", "right"].map((key) => {
    const dir = runBlocking?.by_direction?.[key] ?? {};
    const att = dir.attempts ?? (pbpLanes[key].posN + pbpLanes[key].negN);
    const netYds = dir.yards ?? (pbpLanes[key].pos - pbpLanes[key].neg);
    const pl = pbpLanes[key];
    const hasPbp = pl.posN + pl.negN > 0;
    const posYds = hasPbp ? pl.pos : Math.max(0, netYds);
    const negYds = hasPbp ? pl.neg : Math.max(0, -netYds);
    return {
      key,
      label: key,
      att,
      netYds,
      ypc: dir.ypc ?? (att > 0 ? netYds / att : null),
      posYds,
      negYds,
      hltYds: Math.min(posYds, hltByLane[key]),
      stuffed: stuffByLane[key] || pl.stuffed,
    };
  });
};

// Unified play-by-play filter for clicking any Passing Zone, Rush Lane (Line / Highlight / Loss), or Havoc Lane.
export const filterPlaysByChartScope = (game, { teamId, player = null, scope }) => {
  const pbp = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
  if (!scope || !pbp.length) return [];

  const havocLaneIds =
    scope.kind === "havocLane"
      ? new Set(
          (player?.defense?.havocEvents ?? [])
            .filter((e) => String(e.lane || "").toLowerCase() === scope.lane)
            .map((e) => e.play_id)
            .filter(Boolean)
        )
      : null;

  const out = [];
  for (const p of pbp) {
    if (p.no_play || p.nullified) continue;
    const pid = p.play_id ?? p.id;
    const rawText = String(p.description ?? p.raw_text ?? p.play_text ?? p.text ?? "");
    const lowerText = rawText.toLowerCase();
    const yds = numOrNull(p.yards_gained);

    if (scope.kind === "passZone") {
      if (p.play_type !== "PASS") continue;
      const role = scope.mode === "passing" ? "passer" : "receiver";
      if (player?.key && (!Array.isArray(p.players) || !p.players.some((pl) => pl.player_id === player.key && pl.role === role))) continue;
      const act = Array.isArray(p.actions) ? p.actions.find((a) => a?.type === "PASS") : null;
      const rawDepth = String(act?.passDepth ?? "").toLowerCase();
      let depth = rawDepth === "short" || rawDepth === "medium" || rawDepth === "deep" ? rawDepth : null;
      if (!depth) {
        if (/\bdeep\b/.test(lowerText)) depth = "deep";
        else if (/\bshort\b/.test(lowerText)) depth = "short";
        else if (/\bmed(?:ium)?\b/.test(lowerText)) depth = "medium";
      }
      const dirMatch = lowerText.match(/\b(left|middle|right)\b/);
      const lane = dirMatch ? dirMatch[1] : null;
      if (depth !== scope.depth || lane !== scope.lane) continue;
    } else if (scope.kind === "rushLane") {
      if (p.play_type !== "RUSH") continue;
      if (player?.key) {
        if (!Array.isArray(p.players) || !p.players.some((pl) => pl.player_id === player.key && pl.role === "rusher")) continue;
      } else if ((p.offense_team ?? p.offense_team_id) !== teamId) {
        continue;
      }
      const dirMatch = lowerText.match(/\b(left|middle|right)\b/);
      const lane = dirMatch ? dirMatch[1] : null;
      if (lane !== scope.lane) continue;
      if (scope.band === "neg" && !(p.stuffed || (yds != null && yds <= 0))) continue;
      if (scope.band === "hlt" && !(yds != null && yds >= 5)) continue;
      if (scope.band === "pos" && !(yds != null && yds > 0)) continue;
    } else if (scope.kind === "havocLane") {
      if (!pid || !havocLaneIds?.has(pid)) continue;
    } else {
      continue;
    }

    out.push({
      id: pid ?? `${p.quarter}-${p.clock}-${out.length}`,
      driveId: p.drive_id ?? null,
      offenseTeam: p.offense_team ?? p.offense_team_id ?? teamId,
      quarter: p.quarter ? `Q${p.quarter}` : "",
      clock: p.clock || "",
      downDist: p.down && p.distance != null ? `${p.down}${["st", "nd", "rd", "th"][Math.min(p.down - 1, 3)]} & ${p.distance}` : "",
      spot: p.spot?.display || "",
      spotAfter: p.spot_after?.display || "",
      text: cleanPlayText(rawText),
      yards: yds,
      epa: numOrNull(p.epa),
      wpa: numOrNull(p.wpa),
      epPre: numOrNull(p.ep_pre),
      epPost: numOrNull(p.ep_post),
      wpPre: numOrNull(p.wp_pre),
      wpAfter: numOrNull(p.wp_after),
      participants: Array.isArray(p.players) ? p.players : [],
      rawPlay: p,
      isScoring: Boolean(p.scoring_play ?? p.is_scoring_play ?? p.scoring_event),
      isHavoc: Boolean(p.havoc || (havocLaneIds && pid && havocLaneIds.has(pid))),
    });
  }

  return out;
};
