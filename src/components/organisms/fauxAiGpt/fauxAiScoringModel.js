import { buildHeader } from "../../game/export/exportData";
import { buildScoringPlays } from "../../../utils/gameSummary/scoringPlaysModel";

// ─────────────────────────────────────────────────────────────────────────────
// The game as entities, for the Faux AI spotlight (WHITEBOARD, 2026-11-22, host approved).
//
// Every piece of the game is an entity with a type and its football attributes, and links to other entities:
//   game › periods (halves, quarters, OT) › drives › plays
//   game › teams › units (offense, defense, special teams) › players
//   a score is an event that links its play, drive, period, team, unit and players.
//
// Published fields are used wherever the game file has them (drive situation tags, spots, possession time, EPA,
// big play, win probability added; roster number, position and class). What is not published yet is worked out
// here and marked DERIVED below, to test the idea before asking the backend: go ahead, go ahead for good, ties,
// runs, the WPA tag, a score's unit, and the scoring tallies by period and player.
//
// buildGameEntities(game) → { h, scores, drives, periods, tags, lastQ }
// playerScoring(scores, roster) → player rows for the scoring table
// ─────────────────────────────────────────────────────────────────────────────

/** Does a quarter sit in this period? `period` is null (the game), 1 to 5 (a quarter), "H1" or "H2". */
export const inPeriod = (quarter, period) => {
  if (period == null) return true;
  if (period === "H1") return quarter <= 2;
  if (period === "H2") return quarter === 3 || quarter === 4;
  return quarter === period;
};

// Published drive situation tags, in plain football words. Tags that are on nearly every scoring drive (red zone,
// goal line, one score, leverage snaps) are left out: they do not tell drives apart.
const DRIVE_TAGS = {
  "response:after_opponent_score": { id: "answer", label: "Answer" },
  "response:after_takeaway": { id: "afterTakeaway", label: "After takeaway" },
  "response:after_own_turnover": { id: "afterOwnTurnover", label: "After own turnover" },
  "response:after_halftime": { id: "afterHalftime", label: "After halftime" },
  "opportunity:short_field": { id: "shortField", label: "Short field" },
  "leverage:clutch": { id: "clutch", label: "Clutch" },
  "leverage:two_minute_drill": { id: "twoMinute", label: "Two minute drill" },
  "leverage:trailing": { id: "trailing", label: "Started trailing" },
  "leverage:tied": { id: "tiedStart", label: "Started tied" },
};

const driveTags = (d) => {
  const out = [];
  const t = d?.situation?.tags ?? {};
  Object.entries(t).forEach(([group, list]) => (list ?? []).forEach((v) => {
    const tag = DRIVE_TAGS[`${group}:${v}`];
    if (tag && !out.some((x) => x.id === tag.id)) out.push(tag);
  }));
  if (Number(d?.plays_total) >= 10) out.push({ id: "tenPlays", label: "10+ play drive" });
  if (d?.is_scoring_drive && Number(d?.plays_total) > 0 && Number(d?.plays_total) <= 3) out.push({ id: "threePlays", label: "3 plays or fewer" });
  return out;
};

const OBTAINED = { kickoff: "Kickoff", punt: "Punt", interception: "Interception", fumble_recovery: "Fumble", missed_fg: "Missed FG", downs: "Downs", turnover_on_downs: "Downs", onside_kick: "Onside kick", safety_kick: "Safety kick", blocked_punt: "Blocked punt" };
const RESULT = { TD: "TD", FG: "FG", Punt: "Punt", INT: "INT", FUMB: "Fumble", MissedFG: "Missed FG", EndGame: "End of game", EndHalf: "End of half", Downs: "Downs", Safety: "Safety", BlockedFG: "Blocked FG", BlockedPunt: "Blocked punt" };

// DERIVED: the unit that scored. Offense when the scoring team had the ball; special teams on a kick or punt
// play scored by the other side (a return); defense otherwise (interception or fumble return, safety).
const unitOf = (teamId, play, typeLabel) => {
  if (!play) return "offense";
  const kick = /KICKOFF|PUNT/.test(String(play.play_type));
  // A safety goes to the side that made it: on a kick or punt that is special teams, otherwise the defense.
  if (/safety/i.test(String(typeLabel))) return kick ? "special" : "defense";
  if (play.offense_team === teamId) return "offense";
  return kick ? "special" : "defense";
};

// Any touchdown, however the feed labels it ("TD", "INTERCEPTION TD", "FUMBLE RETURN TD").
export const isTd = (r) => r.type === "TD_LIKE" || /(^|\s)TD$/i.test(String(r.typeLabel ?? ""));

export const UNIT_LABELS = { offense: "Offense", defense: "Defense", special: "Special teams" };

export const buildGameEntities = (game) => {
  const h = buildHeader(game);
  const all = buildScoringPlays({ scoringPlays: game?.scoring_plays, driveSummary: game?.drive_summary, awayId: h.awayId, homeId: h.homeId, identity: null });
  // A try listed on its own, with no play and the same score as the row before it, is the same score twice.
  const plays = all.filter((p, i) => p.line || !(i && all[i - 1].awayScore === p.awayScore && all[i - 1].homeScore === p.homeScore));

  const byPlay = new Map((game?.play_by_play ?? []).map((p) => [p.play_id, p]));
  const timeline = game?.win_probability?.timeline ?? [];
  const tlIndex = new Map(timeline.map((t, i) => [t.play_id, i]));

  // ── Drives ──
  const drives = (game?.drive_summary ?? []).filter((d) => d.counts_as_drive !== false).map((d, i) => ({
    id: d.drive_id,
    index: i,
    teamId: d.offense_team,
    quarter: Number(d.quarter_start) || 1,
    clock: d.clock_start,
    start: d.start_spot,
    end: d.end_spot,
    startYardsToGo: 100 - (Number(d.start_yardline_absolute) || 0),
    endYardsToGo: 100 - (Number(d.end_yardline_absolute) || 0),
    obtained: OBTAINED[d.possession_obtained_by] ?? String(d.possession_obtained_by ?? "").replace(/_/g, " "),
    result: RESULT[d.drive_result] ?? d.drive_result ?? d.result,
    points: Number(d.points) || 0,
    plays: Number(d.plays_total) || 0,
    yards: Number(d.yards_net) || 0,
    seconds: Number(d.time_of_possession_seconds) || 0,
    epa: Number.isFinite(Number(d.epa)) ? Number(d.epa) : null,
    thirdDown: d.third_down ?? null,
    scoring: Boolean(d.is_scoring_drive),
    playIds: d.play_ids ?? [],
    tags: driveTags(d),
  }));
  const driveById = new Map(drives.map((d) => [d.id, d]));

  // ── Scores ──
  let runTeam = null;
  let runLen = 0;
  const scores = plays.map((p, i) => {
    const play = byPlay.get(p.key) ?? null;
    const drive = play?.drive_id ? driveById.get(play.drive_id) ?? null : null;
    const away = p.teamId === h.awayId;
    const mine = (x) => Number(away ? x.awayScore : x.homeScore) || 0;
    const theirs = (x) => Number(away ? x.homeScore : x.awayScore) || 0;
    const prev = plays[i - 1];
    const before = prev ? { mine: mine(prev), theirs: theirs(prev) } : { mine: 0, theirs: 0 };
    const after = { mine: mine(p), theirs: theirs(p) };
    runLen = runTeam === p.teamId ? runLen + 1 : 1;
    runTeam = p.teamId;

    const wpa = Number.isFinite(Number(play?.wpa)) ? Number(play.wpa) : null;
    const ti = tlIndex.get(p.key);
    const homeWp = (k) => (k != null && k >= 0 && timeline[k] && typeof timeline[k].wp_home === "number" ? timeline[k].wp_home : null);
    const teamWp = (v) => (v == null ? null : away ? 1 - v : v);

    const people = (play?.players ?? []).filter((x) => x.team === p.teamId);
    const role = (r) => people.find((x) => x.role === r) ?? null;
    const unit = unitOf(p.teamId, play, p.typeLabel);
    const td = isTd(p);
    // A fumble return TD tags no returner: the scorer leads the line ("Gucake Fumble Return") and is on the play as
    // the tackler or the player who forced it, so take the scoring team's player whose last name opens the line.
    const named = people.find((x) => String(p.line ?? "").toLowerCase().startsWith(String(x.name ?? "").split(",")[0].trim().toLowerCase())) ?? null;
    const returner = ["returner", "intercepted_by", "recovered_by", "fumble_recovered_by"].map(role).find(Boolean) ?? named;

    const tags = [];
    const add = (id, label) => { if (!tags.some((t) => t.id === id)) tags.push({ id, label }); };
    // DERIVED
    if (before.mine <= before.theirs && after.mine > after.theirs) add("goAhead", "Go ahead");
    if (after.mine === after.theirs) add("tie", "Ties it");
    if (runLen >= 2) add("run", `${runLen} straight scores`);
    if (wpa != null && wpa >= 0.2) add("wpa", `WPA +${Math.round(wpa * 100)}%`);
    if (unit !== "offense") add(unit, `${UNIT_LABELS[unit]} score`);
    // Published
    if (play?.big_play) add("bigPlay", "Big play");
    (drive?.tags ?? []).forEach((t) => add(t.id, t.label));

    return {
      ...p,
      play,
      drive,
      unit,
      tags,
      wpa,
      wpBefore: teamWp(homeWp(ti != null ? ti - 1 : null)),
      wpAfter: teamWp(homeWp(ti)),
      people: {
        rusher: td && unit === "offense" ? role("rusher") : null,
        passer: td && unit === "offense" ? role("passer") : null,
        receiver: td && unit === "offense" ? role("receiver") : null,
        returner: td && unit !== "offense" ? returner : null,
        kicker: p.typeLabel === "FG" ? role("kicker") : null,
        patKicker: (String(p.extra ?? "").match(/\((.+?) Kick\)/) || [])[1] ?? null,
        // A two point conversion names no player in the feed, so its 2 points go on the team row.
        twoPoint: /2-?pt/i.test(String(p.extra ?? "")) || /two.?point/i.test(String(p.typeLabel ?? "")),
      },
      before,
      after,
    };
  });

  // DERIVED: the score that put the winner in front for good.
  if (h.winnerId) {
    let pick = null;
    scores.forEach((r) => {
      const leads = h.winnerId === h.awayId ? Number(r.awayScore) > Number(r.homeScore) : Number(r.homeScore) > Number(r.awayScore);
      if (!leads) pick = null;
      else if (!pick) pick = r;
    });
    if (pick) pick.tags = [{ id: "decider", label: "Go ahead for good" }, ...pick.tags.filter((t) => t.id !== "goAhead")];
  }

  const counts = new Map();
  scores.forEach((r) => r.tags.forEach((t) => counts.set(t.id, { label: t.id === "run" ? "Straight scores" : t.id === "wpa" ? "WPA +20% or more" : t.label, count: (counts.get(t.id)?.count ?? 0) + 1 })));
  const tags = [...counts.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.count - a.count);

  // ── Periods ──
  const q = game?.score_by_quarter ?? {};
  const lastQ = Math.max(4, (q.labels ?? []).length);
  const periodOf = (period) => {
    const team = (id, vals) => {
      const ds = drives.filter((d) => d.teamId === id && inPeriod(d.quarter, period));
      const pts = (vals ?? []).reduce((s, v, i) => s + (inPeriod(i + 1, period) ? Number(v) || 0 : 0), 0);
      return {
        id,
        points: pts,
        scores: scores.filter((r) => r.teamId === id && inPeriod(r.quarter, period)).length,
        drives: ds.length,
        plays: ds.reduce((s, d) => s + d.plays, 0),
        yards: ds.reduce((s, d) => s + d.yards, 0),
        seconds: ds.reduce((s, d) => s + d.seconds, 0),
      };
    };
    return { period, away: team(h.awayId, q.away), home: team(h.homeId, q.home) };
  };
  const periods = { quarters: Array.from({ length: lastQ }, (_, i) => periodOf(i + 1)), halves: [periodOf("H1"), periodOf("H2")] };

  return { h, scores, drives, periods, tags, lastQ };
};

/**
 * The scoring table for any set of scores: one row per player who scored or threw a touchdown.
 * `roster` maps a person id to its roster row (jersey_number, position, class_label). DERIVED tallies.
 */
export const playerScoring = (scores, roster = new Map()) => {
  const rows = new Map();
  const lastOf = (name) => String(name ?? "").split(",")[0].trim().toLowerCase();
  const get = (person, teamId) => {
    if (!person) return null;
    const key = person.player_id ?? `${teamId}|${lastOf(person.name)}`;
    if (!rows.has(key)) {
      const r = roster.get(person.player_id) ?? {};
      rows.set(key, { key, id: person.player_id ?? null, name: person.name, teamId, number: r.jersey_number ?? null, position: r.position ?? null, classYear: r.class_label ?? null, rushTd: 0, recTd: 0, passTd: 0, retTd: 0, fg: 0, xp: 0, points: 0 });
    }
    return rows.get(key);
  };
  // A try kicker comes by last name only ("(Caballero Kick)"); match him to the team's field goal kicker or roster.
  const kickerFor = (teamId, last) => {
    const lower = String(last).toLowerCase();
    const known = [...rows.values()].find((r) => r.teamId === teamId && lastOf(r.name) === lower);
    if (known) return { player_id: known.id, name: known.name };
    const fromRoster = [...roster.entries()].find(([, r]) => r.team_id === teamId && String(r.last_name ?? "").toLowerCase() === lower);
    return fromRoster ? { player_id: fromRoster[0], name: `${fromRoster[1].last_name},${fromRoster[1].first_name}` } : { player_id: null, name: last };
  };
  scores.forEach((s) => {
    const { rusher, passer, receiver, returner, kicker } = s.people;
    if (rusher && !passer) { const r = get(rusher, s.teamId); r.rushTd += 1; r.points += 6; }
    if (receiver) { const r = get(receiver, s.teamId); r.recTd += 1; r.points += 6; }
    if (passer) get(passer, s.teamId).passTd += 1;
    if (returner) { const r = get(returner, s.teamId); r.retTd += 1; r.points += 6; }
    if (kicker) { const r = get(kicker, s.teamId); r.fg += 1; r.points += 3; }
  });
  scores.forEach((s) => {
    if (!s.people.patKicker) return;
    const r = get(kickerFor(s.teamId, s.people.patKicker), s.teamId);
    r.xp += 1;
    r.points += 1;
  });
  return [...rows.values()].sort((a, b) => b.points - a.points || b.passTd - a.passTd);
};
