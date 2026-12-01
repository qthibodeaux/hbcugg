import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { WIDE_W } from "../../game/export/PosterChrome";
import { useAllPlayersByYear } from "../../../hooks/useSWACData";
import { ZONE_DEPTHS, ZONE_LANES, matchupInks, teamLogo, teamShort, teamShortName } from "../../game/export/exportData";
import { FauxAiFit } from "./FauxAiFit";
import { SLIDE_H } from "./FauxAiSummarySlide";
import { buildRushLaneBreakdown, buildTeamPlayersData, buildZoneEpaMap, findPlayerBio, getPlayerGamePlays, getTeamTheme } from "./fauxAiTeamPlayersModel";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Universal Head-to-Head Player Comparison (`compare` section)
//
// Compares Away vs Home players across ANY unit/position group:
//   QB (Passing) · RB (Rushing) · WR (Receiving) · DEF (Defense) · ST (Special Teams)
//
// Triggered either by:
//   - Typing in Faux AI chat ("qb comparo", "rb comparison", "wr vs wr", "compare defense", "frye vs johnson")
//   - Clicking the `VS` button in the Players Remote
//
// Uses both teams' primary & secondary colors, side-by-side spatial grids, and a
// centered Head-to-Head Tale of the Tape. Zero scroll, zero useEffect, Light/Night safe.
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };

const fmtInt = (v) => (typeof v === "number" && Number.isFinite(v) ? String(Math.round(v)) : "—");
const fmtDec = (v, d = 1) => (typeof v === "number" && Number.isFinite(v) ? v.toFixed(d) : "—");
const fmtHalf = (v) => (typeof v === "number" && Number.isFinite(v) ? (v % 1 ? v.toFixed(1) : String(Math.round(v))) : "—");
const fmtPct = (v) => (typeof v === "number" && Number.isFinite(v) ? `${Math.round(v * 100)}%` : "—");
const fmtSigned = (v, d = 1) => (typeof v === "number" && Number.isFinite(v) ? `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}` : "—");
const fmtWpa = (v) => (typeof v === "number" && Number.isFinite(v) ? `${v > 0 ? "+" : v < 0 ? "−" : ""}${(Math.abs(v) * 100).toFixed(1)}%` : "—");

const GROUPS = [
  { id: "qb", label: "QB · Passing" },
  { id: "rb", label: "RB · Rushing" },
  { id: "wr", label: "WR · Receiving" },
  { id: "def", label: "DEF · Defense" },
  { id: "st", label: "ST · Special Teams" },
];

const listForGroup = (teamData, group) => {
  if (!teamData) return [];
  if (group === "qb") return teamData.offense.passing.map((p) => teamData.byKey[p.key]).filter(Boolean);
  if (group === "rb") return teamData.offense.rushing.map((p) => teamData.byKey[p.key]).filter(Boolean);
  if (group === "wr") return teamData.offense.receiving.map((p) => teamData.byKey[p.key]).filter(Boolean);
  if (group === "def") return teamData.defense.all.map((p) => teamData.byKey[p.key]).filter(Boolean);
  // Special teams: deduplicated kickers -> punters -> returners -> coverage
  const seen = new Set();
  const out = [];
  for (const arr of [
    teamData.specialTeams.kickers,
    teamData.specialTeams.punters,
    teamData.specialTeams.koReturners,
    teamData.specialTeams.puntReturners,
    teamData.specialTeams.coverage,
  ]) {
    for (const item of arr) {
      if (item?.key && !seen.has(item.key) && teamData.byKey[item.key]) {
        seen.add(item.key);
        out.push(teamData.byKey[item.key]);
      }
    }
  }
  return out;
};

const headlineFor = (player, group) => {
  if (!player) return "—";
  if (group === "qb" && player.passing) {
    const p = player.passing;
    return `${fmtInt(p.completions)}/${fmtInt(p.attempts)} · ${fmtInt(p.yards)} yds · ${fmtInt(p.touchdowns)} TD · ${fmtInt(p.interceptions)} INT`;
  }
  if (group === "rb" && player.rushing) {
    const r = player.rushing;
    return `${fmtInt(r.attempts)} car · ${fmtInt(r.yards)} yds · ${fmtDec(r.yards_per_carry, 1)} ypc · ${fmtInt(r.touchdowns)} TD`;
  }
  if (group === "wr" && player.receiving) {
    const r = player.receiving;
    return `${fmtInt(r.receptions)}/${fmtInt(r.targets)} · ${fmtInt(r.yards)} yds · ${fmtDec(r.yards_per_reception, 1)} y/r · ${fmtInt(r.touchdowns)} TD`;
  }
  if (group === "def" && player.defense) {
    const d = player.defense;
    return `${fmtHalf(d.tackles)} TKL · ${fmtHalf(d.sacks)} SCK · ${fmtHalf(d.tfl)} TFL · ${fmtInt(d.havocCount)} HAVOC`;
  }
  const bits = [];
  if (player.kicker) bits.push(`FG ${player.kicker.fgMade}/${player.kicker.fgAtt} · PAT ${player.kicker.patMade}/${player.kicker.patAtt}`);
  if (player.punter) bits.push(`${player.punter.punts} P · ${fmtDec(player.punter.avgGross, 1)} avg`);
  if (player.koReturn) bits.push(`KR ${player.koReturn.returns}-${player.koReturn.yards}y`);
  if (player.puntReturn) bits.push(`PR ${player.puntReturn.returns}-${player.puntReturn.yards}y`);
  if (player.stCoverage) bits.push(`${player.stCoverage.tackles} ST TKL`);
  return bits.join(" · ") || "Special Teams";
};

const buildTapeRows = (a, h, group) => {
  if (group === "qb") {
    const ap = a?.passing ?? {};
    const hp = h?.passing ?? {};
    return [
      { label: "Comp / Att", aText: `${fmtInt(ap.completions)}/${fmtInt(ap.attempts)}`, hText: `${fmtInt(hp.completions)}/${fmtInt(hp.attempts)}`, aRaw: ap.completions, hRaw: hp.completions },
      { label: "Pass Yards", aText: fmtInt(ap.yards), hText: fmtInt(hp.yards), aRaw: ap.yards, hRaw: hp.yards },
      { label: "Completion %", aText: fmtPct(ap.completion_pct), hText: fmtPct(hp.completion_pct), aRaw: ap.completion_pct, hRaw: hp.completion_pct },
      { label: "Yards / Att", aText: fmtDec(ap.yards_per_attempt, 1), hText: fmtDec(hp.yards_per_attempt, 1), aRaw: ap.yards_per_attempt, hRaw: hp.yards_per_attempt },
      { label: "Pass TDs", aText: fmtInt(ap.touchdowns), hText: fmtInt(hp.touchdowns), aRaw: ap.touchdowns, hRaw: hp.touchdowns },
      { label: "Interceptions", aText: fmtInt(ap.interceptions), hText: fmtInt(hp.interceptions), aRaw: ap.interceptions, hRaw: hp.interceptions, lower: true },
      { label: "EPA / Dropback", aText: fmtSigned(ap.epa_per_play, 2), hText: fmtSigned(hp.epa_per_play, 2), aRaw: ap.epa_per_play, hRaw: hp.epa_per_play },
      { label: "Success Rate", aText: fmtPct(ap.success_rate), hText: fmtPct(hp.success_rate), aRaw: ap.success_rate, hRaw: hp.success_rate },
      { label: "aDOT", aText: fmtDec(ap.adot, 1), hText: fmtDec(hp.adot, 1), aRaw: ap.adot, hRaw: hp.adot },
      { label: "Rush Yards", aText: fmtInt(a?.rushing?.yards ?? 0), hText: fmtInt(h?.rushing?.yards ?? 0), aRaw: a?.rushing?.yards ?? 0, hRaw: h?.rushing?.yards ?? 0 },
      { label: "Win Prob Added", aText: fmtWpa(ap.wpa_total), hText: fmtWpa(hp.wpa_total), aRaw: ap.wpa_total, hRaw: hp.wpa_total },
      { label: "Game PAR", aText: fmtSigned(a?.par?.total, 1), hText: fmtSigned(h?.par?.total, 1), aRaw: a?.par?.total, hRaw: h?.par?.total },
    ];
  }
  if (group === "rb") {
    const ar = a?.rushing ?? {};
    const hr = h?.rushing ?? {};
    return [
      { label: "Carries", aText: fmtInt(ar.attempts), hText: fmtInt(hr.attempts), aRaw: ar.attempts, hRaw: hr.attempts },
      { label: "Rush Yards", aText: fmtInt(ar.yards), hText: fmtInt(hr.yards), aRaw: ar.yards, hRaw: hr.yards },
      { label: "Yards / Carry", aText: fmtDec(ar.yards_per_carry, 1), hText: fmtDec(hr.yards_per_carry, 1), aRaw: ar.yards_per_carry, hRaw: hr.yards_per_carry },
      { label: "Rush TDs", aText: fmtInt(ar.touchdowns), hText: fmtInt(hr.touchdowns), aRaw: ar.touchdowns, hRaw: hr.touchdowns },
      { label: "Long Run", aText: fmtInt(ar.long), hText: fmtInt(hr.long), aRaw: ar.long, hRaw: hr.long },
      { label: "Explosive Runs", aText: fmtInt(ar.explosive_carries), hText: fmtInt(hr.explosive_carries), aRaw: ar.explosive_carries, hRaw: hr.explosive_carries },
      { label: "Success Rate", aText: fmtPct(ar.success_rate), hText: fmtPct(hr.success_rate), aRaw: ar.success_rate, hRaw: hr.success_rate },
      { label: "Stuff Rate", aText: fmtPct(ar.stuff_rate), hText: fmtPct(hr.stuff_rate), aRaw: ar.stuff_rate, hRaw: hr.stuff_rate, lower: true },
      { label: "Line Yards / Car", aText: fmtDec(ar.line_yards_per_carry, 1), hText: fmtDec(hr.line_yards_per_carry, 1), aRaw: ar.line_yards_per_carry, hRaw: hr.line_yards_per_carry },
      { label: "Total EPA", aText: fmtSigned(ar.epa_total, 1), hText: fmtSigned(hr.epa_total, 1), aRaw: ar.epa_total, hRaw: hr.epa_total },
      { label: "Rec Yards", aText: fmtInt(a?.receiving?.yards ?? 0), hText: fmtInt(h?.receiving?.yards ?? 0), aRaw: a?.receiving?.yards ?? 0, hRaw: h?.receiving?.yards ?? 0 },
      { label: "Game PAR", aText: fmtSigned(a?.par?.total, 1), hText: fmtSigned(h?.par?.total, 1), aRaw: a?.par?.total, hRaw: h?.par?.total },
    ];
  }
  if (group === "wr") {
    const ar = a?.receiving ?? {};
    const hr = h?.receiving ?? {};
    return [
      { label: "Rec / Targets", aText: `${fmtInt(ar.receptions)}/${fmtInt(ar.targets)}`, hText: `${fmtInt(hr.receptions)}/${fmtInt(hr.targets)}`, aRaw: ar.receptions, hRaw: hr.receptions },
      { label: "Rec Yards", aText: fmtInt(ar.yards), hText: fmtInt(hr.yards), aRaw: ar.yards, hRaw: hr.yards },
      { label: "Yards / Rec", aText: fmtDec(ar.yards_per_reception, 1), hText: fmtDec(hr.yards_per_reception, 1), aRaw: ar.yards_per_reception, hRaw: hr.yards_per_reception },
      { label: "Rec TDs", aText: fmtInt(ar.touchdowns), hText: fmtInt(hr.touchdowns), aRaw: ar.touchdowns, hRaw: hr.touchdowns },
      { label: "Catch Rate", aText: fmtPct(ar.catch_rate), hText: fmtPct(hr.catch_rate), aRaw: ar.catch_rate, hRaw: hr.catch_rate },
      { label: "YAC", aText: fmtInt(ar.yards_after_catch), hText: fmtInt(hr.yards_after_catch), aRaw: ar.yards_after_catch, hRaw: hr.yards_after_catch },
      { label: "aDOT", aText: fmtDec(ar.adot, 1), hText: fmtDec(hr.adot, 1), aRaw: ar.adot, hRaw: hr.adot },
      { label: "1st Downs", aText: fmtInt(ar.first_down_receptions), hText: fmtInt(hr.first_down_receptions), aRaw: ar.first_down_receptions, hRaw: hr.first_down_receptions },
      { label: "Explosive Rec", aText: fmtInt(ar.explosive_receptions), hText: fmtInt(hr.explosive_receptions), aRaw: ar.explosive_receptions, hRaw: hr.explosive_receptions },
      { label: "Success Rate", aText: fmtPct(ar.success_rate), hText: fmtPct(hr.success_rate), aRaw: ar.success_rate, hRaw: hr.success_rate },
      { label: "Total EPA", aText: fmtSigned(ar.epa_total, 1), hText: fmtSigned(hr.epa_total, 1), aRaw: ar.epa_total, hRaw: hr.epa_total },
      { label: "Game PAR", aText: fmtSigned(a?.par?.total, 1), hText: fmtSigned(h?.par?.total, 1), aRaw: a?.par?.total, hRaw: h?.par?.total },
    ];
  }
  if (group === "def") {
    const ad = a?.defense ?? {};
    const hd = h?.defense ?? {};
    return [
      { label: "Tackles", aText: fmtHalf(ad.tackles), hText: fmtHalf(hd.tackles), aRaw: ad.tackles, hRaw: hd.tackles },
      { label: "Solo Tackles", aText: fmtInt(ad.solo_tackles), hText: fmtInt(hd.solo_tackles), aRaw: ad.solo_tackles, hRaw: hd.solo_tackles },
      { label: "Assisted", aText: fmtInt(ad.assisted_tackles), hText: fmtInt(hd.assisted_tackles), aRaw: ad.assisted_tackles, hRaw: hd.assisted_tackles },
      { label: "Sacks", aText: fmtHalf(ad.sacks), hText: fmtHalf(hd.sacks), aRaw: ad.sacks, hRaw: hd.sacks },
      { label: "Tackles For Loss", aText: fmtHalf(ad.tfl), hText: fmtHalf(hd.tfl), aRaw: ad.tfl, hRaw: hd.tfl },
      { label: "QB Hurries", aText: fmtInt(ad.qb_hurries), hText: fmtInt(hd.qb_hurries), aRaw: ad.qb_hurries, hRaw: hd.qb_hurries },
      { label: "Passes Defended", aText: fmtInt(ad.passes_defended), hText: fmtInt(hd.passes_defended), aRaw: ad.passes_defended, hRaw: hd.passes_defended },
      { label: "Interceptions", aText: fmtInt(ad.interceptions), hText: fmtInt(hd.interceptions), aRaw: ad.interceptions, hRaw: hd.interceptions },
      { label: "FF / FR", aText: `${fmtInt(ad.forced_fumbles)}/${fmtInt(ad.fumble_recoveries)}`, hText: `${fmtInt(hd.forced_fumbles)}/${fmtInt(hd.fumble_recoveries)}`, aRaw: (ad.forced_fumbles ?? 0) + (ad.fumble_recoveries ?? 0), hRaw: (hd.forced_fumbles ?? 0) + (hd.fumble_recoveries ?? 0) },
      { label: "3rd Down Stops", aText: fmtInt(ad.third_down_stops), hText: fmtInt(hd.third_down_stops), aRaw: ad.third_down_stops, hRaw: hd.third_down_stops },
      { label: "Havoc Events", aText: fmtInt(ad.havocCount), hText: fmtInt(hd.havocCount), aRaw: ad.havocCount, hRaw: hd.havocCount },
      { label: "Game PAR", aText: fmtSigned(a?.par?.total, 1), hText: fmtSigned(h?.par?.total, 1), aRaw: a?.par?.total, hRaw: h?.par?.total },
    ];
  }
  // ST
  return [
    { label: "Field Goals", aText: a?.kicker ? `${a.kicker.fgMade}/${a.kicker.fgAtt}` : "—", hText: h?.kicker ? `${h.kicker.fgMade}/${h.kicker.fgAtt}` : "—", aRaw: a?.kicker?.fgMade, hRaw: h?.kicker?.fgMade },
    { label: "PAT", aText: a?.kicker ? `${a.kicker.patMade}/${a.kicker.patAtt}` : "—", hText: h?.kicker ? `${h.kicker.patMade}/${h.kicker.patAtt}` : "—", aRaw: a?.kicker?.patMade, hRaw: h?.kicker?.patMade },
    { label: "Kickoffs / TB", aText: a?.kicker ? `${a.kicker.koKicks} / ${a.kicker.koTB}` : "—", hText: h?.kicker ? `${h.kicker.koKicks} / ${h.kicker.koTB}` : "—", aRaw: a?.kicker?.koTB, hRaw: h?.kicker?.koTB },
    { label: "Punts", aText: a?.punter ? fmtInt(a.punter.punts) : "—", hText: h?.punter ? fmtInt(h.punter.punts) : "—", aRaw: a?.punter?.punts, hRaw: h?.punter?.punts },
    { label: "Punt Gross Avg", aText: a?.punter ? fmtDec(a.punter.avgGross, 1) : "—", hText: h?.punter ? fmtDec(h.punter.avgGross, 1) : "—", aRaw: a?.punter?.avgGross, hRaw: h?.punter?.avgGross },
    { label: "Punt Net Avg", aText: a?.punter ? fmtDec(a.punter.avgNet, 1) : "—", hText: h?.punter ? fmtDec(h.punter.avgNet, 1) : "—", aRaw: a?.punter?.avgNet, hRaw: h?.punter?.avgNet },
    { label: "Return Yards", aText: fmtInt((a?.koReturn?.yards ?? 0) + (a?.puntReturn?.yards ?? 0)), hText: fmtInt((h?.koReturn?.yards ?? 0) + (h?.puntReturn?.yards ?? 0)), aRaw: (a?.koReturn?.yards ?? 0) + (a?.puntReturn?.yards ?? 0), hRaw: (h?.koReturn?.yards ?? 0) + (h?.puntReturn?.yards ?? 0) },
    { label: "ST Tackles", aText: a?.stCoverage ? fmtInt(a.stCoverage.tackles) : "—", hText: h?.stCoverage ? fmtInt(h.stCoverage.tackles) : "—", aRaw: a?.stCoverage?.tackles, hRaw: h?.stCoverage?.tackles },
  ];
};

// ── Top-aligned spatial grid + Top 3 Key Plays underneath for each side of the comparison ──
const SideSpatialPanel = ({ game, player, group, teamId, teamTheme }) => {
  const zoneEpa = useMemo(
    () => (group === "qb" || group === "wr" ? buildZoneEpaMap(game, player?.key, group === "qb" ? "passing" : "receiving") : {}),
    [game, player?.key, group]
  );
  const keyPlays = useMemo(() => getPlayerGamePlays(game, player, teamId).slice(0, 3), [game, player, teamId]);

  if (!player) {
    return (
      <Flex flex="1" align="center" justify="center" p="1.25rem" bg="bg.raised">
        <Text color="text.muted">No player in this group.</Text>
      </Flex>
    );
  }

  let topVisual = null;

  if (group === "qb" || group === "wr") {
    const isPass = group === "qb";
    const breakdown = isPass ? player.passing?.direction_breakdown : player.receiving?.direction_breakdown;
    topVisual = (
      <Box p="0.95rem" bg="bg.raised" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
        <Text {...caps} fontSize="0.72rem" color="text.muted" textAlign="center" mb="0.5rem">
          {teamShort(teamId)} · {isPass ? "Passing Zones (Cmp/Att · EPA)" : "Target Zones (Rec/Tgt · EPA)"}
        </Text>
        <Grid templateColumns="3.4rem repeat(3, minmax(0, 1fr))" gap="0.28rem">
          <Box />
          {ZONE_LANES.map((l) => (
            <Text key={l.key} {...caps} fontSize="0.7rem" color="text.muted" textAlign="center">{l.label}</Text>
          ))}
          {ZONE_DEPTHS.map((d) => (
            <Box key={d.key} display="contents">
              <Flex direction="column" justify="center">
                <Text {...caps} fontSize="0.72rem" color="text.secondary" lineHeight={1.1}>{d.label}</Text>
                <Text fontSize="0.62rem" color="text.muted">{d.range}</Text>
              </Flex>
              {ZONE_LANES.map((l) => {
                const c = breakdown?.[d.key]?.[l.key];
                const att = isPass ? (c?.attempts ?? 0) : (c?.targets ?? 0);
                const cmp = isPass ? (c?.completions ?? 0) : (c?.receptions ?? 0);
                const yds = c?.yards ?? 0;
                const active = att > 0;
                const pct = active ? Math.max(0, Math.min(1, cmp / att)) : 0;
                const mixPct = Math.round(pct * 100);
                const highContrast = active && pct >= 0.52;
                const epaVal = zoneEpa?.[d.key]?.[l.key]?.epaPerPlay ?? null;
                const epaBarPct = epaVal != null ? Math.max(6, Math.min(50, Math.round((Math.abs(epaVal) / 1.5) * 50))) : 0;
                const cellBg = active
                  ? `color-mix(in srgb, ${teamTheme.zoneFill} ${mixPct}%, var(--gg-bg-card))`
                  : "var(--gg-bg-secondary)";
                const mainColor = highContrast ? teamTheme.onZoneFill : active ? "text.primary" : "text.muted";
                const subColor = highContrast ? teamTheme.onZoneFill : "text.secondary";

                return (
                  <Flex
                    key={`${d.key}-${l.key}`}
                    direction="column"
                    justify="space-between"
                    border="0.0625rem solid"
                    borderColor={active ? "line.strong" : "line"}
                    opacity={active ? 1 : 0.45}
                    overflow="hidden"
                    style={{ background: cellBg }}
                  >
                    <Flex direction="column" align="center" justify="center" py="0.52rem" px="0.2rem">
                      <Text {...heavy} fontSize="1.22rem" color={mainColor} lineHeight={1.08} style={tab}>
                        {active ? `${cmp}/${att}` : "—"}
                      </Text>
                      <Flex align="baseline" gap="0.25rem" mt="0.1rem">
                        <Text {...caps} fontSize="0.68rem" color={subColor} opacity={highContrast ? 0.9 : 1} style={tab}>
                          {active ? `${Math.round(yds)}y` : "0y"}
                        </Text>
                        {active && epaVal != null && (
                          <Text {...heavy} fontSize="0.66rem" color={highContrast ? teamTheme.onZoneFill : (epaVal >= 0 ? "var(--gg-pos)" : "var(--gg-neg)")} opacity={highContrast ? 0.92 : 1} style={tab}>
                            {fmtSigned(epaVal, 2)}
                          </Text>
                        )}
                      </Flex>
                    </Flex>
                    <Box position="relative" w="full" h="0.26rem" bg="rgba(0,0,0,0.18)">
                      {active && epaVal != null && epaBarPct > 0 && (
                        <Box
                          position="absolute"
                          top="0"
                          bottom="0"
                          bg={epaVal >= 0 ? "var(--gg-pos)" : "var(--gg-neg)"}
                          style={{
                            left: epaVal >= 0 ? "50%" : `${50 - epaBarPct}%`,
                            width: `${epaBarPct}%`,
                          }}
                        />
                      )}
                      <Box position="absolute" top="0" bottom="0" left="50%" w="0.09rem" bg="rgba(255,255,255,0.55)" transform="translateX(-50%)" />
                    </Box>
                  </Flex>
                );
              })}
            </Box>
          ))}
        </Grid>
      </Box>
    );
  } else if (group === "rb") {
    const entries = buildRushLaneBreakdown(game, player.key, player.rushing?.direction_breakdown);
    const maxPos = Math.max(10, ...entries.map((e) => e.posYds));
    const maxNeg = Math.max(5, ...entries.map((e) => e.negYds));
    const hasNeg = entries.some((e) => e.negYds > 0);
    const lineColor = teamTheme.primary;
    const hltColor = teamTheme.trim !== teamTheme.primary ? teamTheme.trim : teamTheme.zoneFill;

    topVisual = (
      <Box p="0.95rem" bg="bg.raised" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
        <Flex align="center" justify="space-between" mb="0.4rem">
          <Text {...caps} fontSize="0.7rem" color="text.muted">{teamShort(teamId)} · Rush Lanes</Text>
          <Flex align="center" gap="0.4rem">
            <Flex align="center" gap="0.18rem"><Box w="0.48rem" h="0.48rem" bg={lineColor} /><Text {...caps} fontSize="0.58rem" color="text.muted">Line</Text></Flex>
            <Flex align="center" gap="0.18rem"><Box w="0.48rem" h="0.48rem" bg={hltColor} /><Text {...caps} fontSize="0.58rem" color="text.muted">Hlt</Text></Flex>
            <Flex align="center" gap="0.18rem"><Box w="0.48rem" h="0.48rem" bg="var(--gg-neg)" /><Text {...caps} fontSize="0.58rem" color="text.muted">Loss</Text></Flex>
          </Flex>
        </Flex>
        <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.5rem" mb="0.18rem">
          {entries.map((e) => (
            <Text key={e.key} {...heavy} fontStyle="italic" fontSize="1.2rem" textAlign="center" color={e.att === 0 ? "text.muted" : e.netYds < 0 ? "var(--gg-neg)" : teamTheme.ink} style={tab}>
              {e.att > 0 ? `${Math.round(e.netYds)}y` : "—"}
            </Text>
          ))}
        </Grid>
        <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.5rem" h="5.6rem">
          {entries.map((e) => {
            const posPct = e.posYds > 0 ? Math.max(12, Math.round((e.posYds / maxPos) * 100)) : 0;
            const hltShare = e.posYds > 0 && e.hltYds > 0 ? Math.min(85, Math.round((e.hltYds / e.posYds) * 100)) : 0;
            return (
              <Flex key={e.key} align="flex-end" justify="center" px="0.3rem" h="full">
                {posPct > 0 && (
                  <Flex direction="column" w="full" style={{ height: `${posPct}%` }} overflow="hidden">
                    {hltShare > 0 && <Box w="full" bg={hltColor} style={{ height: `${hltShare}%` }} />}
                    <Box w="full" flex="1" bg={lineColor} />
                  </Flex>
                )}
              </Flex>
            );
          })}
        </Grid>
        <Box h="0.125rem" w="full" bg="text.muted" />
        <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.5rem" h={hasNeg ? "2.1rem" : "0.85rem"}>
          {entries.map((e) => {
            const negPct = e.negYds > 0 ? Math.max(24, Math.round((e.negYds / maxNeg) * 100)) : 0;
            return (
              <Flex key={e.key} align="flex-start" justify="center" px="0.3rem" h="full">
                {negPct > 0 && <Box w="full" bg="var(--gg-neg)" style={{ height: `${negPct}%` }} />}
              </Flex>
            );
          })}
        </Grid>
        <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.5rem" mt="0.18rem">
          {entries.map((e) => (
            <Box key={e.key} textAlign="center" opacity={e.att > 0 ? 1 : 0.45}>
              <Text {...caps} fontSize="0.72rem" color="text.primary">{e.label}</Text>
              <Text fontSize="0.66rem" fontWeight="700" color="text.secondary" style={tab}>{e.att > 0 ? `${e.att}c · ${fmtPct(e.sr)}` : "0c"}</Text>
              <Text fontSize="0.6rem" fontWeight="800" color="var(--gg-neg)" minH="0.8rem" style={tab}>
                {e.stuffed > 0 ? `${e.stuffed} stuff` : e.negYds > 0 ? `−${Math.round(e.negYds)}y` : " "}
              </Text>
            </Box>
          ))}
        </Grid>
      </Box>
    );
  } else if (group === "def") {
    const byLane = { left: [], middle: [], right: [] };
    for (const e of player.defense?.havocEvents ?? []) {
      const l = (e.lane || "").toLowerCase();
      if (byLane[l]) byLane[l].push(e);
    }
    topVisual = (
      <Box p="0.95rem" bg="bg.raised" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
        <Text {...caps} fontSize="0.72rem" color="text.muted" textAlign="center" mb="0.5rem">
          {teamShort(teamId)} · Havoc Lanes
        </Text>
        <Flex direction="column" gap="0.35rem">
          {["left", "middle", "right"].map((lane) => {
            const evs = byLane[lane];
            const active = evs.length > 0;
            const tags = [...new Set(evs.map((e) => e.category).filter(Boolean))].join(" · ");
            return (
              <Flex
                key={lane}
                align="center"
                justify="space-between"
                px="0.85rem"
                py="0.55rem"
                bg={active ? "bg.card" : "bg.secondary"}
                border="0.0625rem solid"
                borderColor={active ? "line.strong" : "line"}
                borderLeft="0.28rem solid"
                borderLeftColor={active ? teamTheme.zoneFill : "transparent"}
                opacity={active ? 1 : 0.45}
              >
                <Box>
                  <Text {...caps} fontSize="0.78rem" color="text.secondary">{lane}</Text>
                  <Text fontSize="0.82rem" fontWeight="700" color="text.muted">{active ? tags : "No havoc"}</Text>
                </Box>
                <Text {...heavy} fontStyle="italic" fontSize="1.5rem" color={active ? "var(--gg-pos)" : "text.muted"} style={tab}>
                  {evs.length}
                </Text>
              </Flex>
            );
          })}
        </Flex>
      </Box>
    );
  } else {
    topVisual = (
      <Box p="0.95rem" bg="bg.raised" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
        <Text {...caps} fontSize="0.72rem" color="text.muted" textAlign="center" mb="0.4rem">
          {teamShort(teamId)} · Special Teams
        </Text>
        <Box bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.85rem" py="0.65rem">
          <Text {...heavy} fontSize="1rem" color={teamTheme.ink} style={tab}>{headlineFor(player, "st")}</Text>
        </Box>
      </Box>
    );
  }

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.secondary" overflow="hidden">
      {topVisual}
      {/* Top 3 Key Plays underneath the grid */}
      <Flex align="center" justify="space-between" px="0.95rem" py="0.38rem" bg="bg.card" borderBottom="0.0625rem solid" borderColor="line.strong" flexShrink={0}>
        <Text {...caps} fontSize="0.74rem" color="text.secondary">Key Game Plays</Text>
        <Text {...caps} fontSize="0.7rem" color="text.muted" style={tab}>{keyPlays.length} plays</Text>
      </Flex>
      <Flex direction="column" flex="1" minH={0} overflow="hidden">
        {keyPlays.length === 0 ? (
          <Flex flex="1" align="center" justify="center" p="1rem">
            <Text fontSize="0.86rem" color="text.muted">No tagged plays.</Text>
          </Flex>
        ) : (
          keyPlays.map((pl, idx) => (
            <Box
              key={pl.id}
              flex="1"
              minH={0}
              px="0.95rem"
              py="0.38rem"
              bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"}
              borderBottom="0.0625rem solid"
              borderColor="line.strong"
              display="flex"
              flexDirection="column"
              justifyContent="center"
            >
              <Flex align="center" justify="space-between" gap="0.4rem" mb="0.1rem">
                <Text {...caps} fontSize="0.7rem" color="text.secondary" whiteSpace="nowrap" style={tab}>
                  {[pl.quarter, pl.clock, pl.downDist].filter(Boolean).join(" · ")}
                </Text>
                <Flex align="center" gap="0.4rem" flexShrink={0}>
                  {pl.yards != null && (
                    <Text {...heavy} fontSize="0.8rem" color="text.primary" style={tab}>
                      {pl.yards > 0 ? `+${pl.yards}` : pl.yards}y
                    </Text>
                  )}
                  {pl.epa != null && (
                    <Text {...heavy} fontSize="0.76rem" color={pl.epa >= 0 ? "var(--gg-pos)" : "var(--gg-neg)"} style={tab}>
                      {fmtSigned(pl.epa, 2)}
                    </Text>
                  )}
                </Flex>
              </Flex>
              <Text fontSize="0.84rem" color="text.primary" lineHeight={1.2} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                {pl.text}
              </Text>
            </Box>
          ))
        )}
      </Flex>
    </Flex>
  );
};

// ── Split Hero Card for one side (Away or Home) ──
const HeroSide = ({ player, list, idx, onCycle, teamId, teamTheme, group, photo, align = "left" }) => {
  const isRight = align === "right";
  return (
    <Flex
      direction="column"
      bg="bg.secondary"
      borderBottom="0.125rem solid"
      borderColor="line.strong"
      overflow="hidden"
    >
      {/* Team primary bar + secondary trim */}
      <Flex
        align="center"
        justify="space-between"
        px="1.15rem"
        py="0.42rem"
        bg={teamTheme.primary}
        color={teamTheme.onPrimary}
        borderBottom="0.22rem solid"
        borderColor={teamTheme.trim}
      >
        <Flex align="center" gap="0.5rem">
          <Image src={teamLogo(teamId)} alt="" w="1.45rem" h="1.45rem" objectFit="contain" />
          <Text {...caps} fontSize="0.88rem" color={teamTheme.onPrimary}>{teamShortName(teamId)}</Text>
          {player?.position && (
            <Box px="0.42rem" py="0.06rem" bg={teamTheme.trim} color={teamTheme.onSecondary}>
              <Text {...caps} fontSize="0.7rem" color={teamTheme.onSecondary}>{player.position}</Text>
            </Box>
          )}
        </Flex>
        {list.length > 1 && (
          <Flex align="center" gap="0.35rem">
            <Box as="button" type="button" onClick={() => onCycle(-1)} px="0.48rem" py="0.14rem" bg="rgba(0,0,0,0.22)" color={teamTheme.onPrimary} cursor="pointer">
              <Text {...caps} fontSize="0.74rem" color={teamTheme.onPrimary}>◀</Text>
            </Box>
            <Text {...caps} fontSize="0.74rem" color={teamTheme.onPrimary} style={tab}>{idx + 1}/{list.length}</Text>
            <Box as="button" type="button" onClick={() => onCycle(1)} px="0.48rem" py="0.14rem" bg="rgba(0,0,0,0.28)" color={teamTheme.onPrimary} cursor="pointer">
              <Text {...caps} fontSize="0.74rem" color={teamTheme.onPrimary}>▶</Text>
            </Box>
          </Flex>
        )}
      </Flex>

      {/* Player identity */}
      <Flex align="center" direction={isRight ? "row-reverse" : "row"} gap="0.95rem" px="1.25rem" py="0.85rem">
        <Box w="4.6rem" h="4.6rem" bg="bg.card" border="0.125rem solid" borderColor={teamTheme.primary} overflow="hidden" flexShrink={0} display="flex" alignItems="center" justifyContent="center">
          {photo ? (
            <Image src={photo} alt={player?.name || ""} w="full" h="full" objectFit="cover" objectPosition="top center" />
          ) : (
            <Image src={teamLogo(teamId)} alt="" w="2.8rem" h="2.8rem" objectFit="contain" opacity={0.85} />
          )}
        </Box>
        <Box minW={0} flex="1" textAlign={isRight ? "right" : "left"}>
          <Text {...heavy} fontStyle="italic" fontSize="1.95rem" lineHeight={1} textTransform="uppercase" color={teamTheme.ink} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
            {player?.name ?? "No Player"}
          </Text>
          <Text fontSize="0.96rem" fontWeight="800" color="text.secondary" mt="0.28rem" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis" style={tab}>
            {headlineFor(player, group)}
          </Text>
        </Box>
      </Flex>
    </Flex>
  );
};

export const FauxAiPlayerCompareSpotlight = ({ game, header, spot = null, onSection }) => {
  const initialGroup = spot?.kind === "compare" && GROUPS.some((g) => g.id === spot.group) ? spot.group : "qb";
  const [group, setGroup] = useState(initialGroup);
  const [awayIdx, setAwayIdx] = useState(0);
  const [homeIdx, setHomeIdx] = useState(0);

  const season = Number(game?.season) || 2026;
  const { data: seasonPlayers } = useAllPlayersByYear(season);
  const { data: fallbackPlayers } = useAllPlayersByYear(2025);

  const { away: awayInk, home: homeInk } = matchupInks(header.awayId, header.homeId);
  const awayTheme = useMemo(() => getTeamTheme(header.awayId, awayInk), [header.awayId, awayInk]);
  const homeTheme = useMemo(() => getTeamTheme(header.homeId, homeInk), [header.homeId, homeInk]);

  const awayData = useMemo(() => buildTeamPlayersData(game, header.awayId), [game, header.awayId]);
  const homeData = useMemo(() => buildTeamPlayersData(game, header.homeId), [game, header.homeId]);

  const awayList = useMemo(() => listForGroup(awayData, group), [awayData, group]);
  const homeList = useMemo(() => listForGroup(homeData, group), [homeData, group]);

  // Honor explicit spot player keys if user typed "compare frye and johnson"
  const resolvedAwayIdx = useMemo(() => {
    if (spot?.kind === "compare" && spot.awayKey && awayIdx === 0) {
      const hit = awayList.findIndex((p) => p.key === spot.awayKey);
      if (hit >= 0) return hit;
    }
    return awayList.length ? ((awayIdx % awayList.length) + awayList.length) % awayList.length : 0;
  }, [spot, awayList, awayIdx]);

  const resolvedHomeIdx = useMemo(() => {
    if (spot?.kind === "compare" && spot.homeKey && homeIdx === 0) {
      const hit = homeList.findIndex((p) => p.key === spot.homeKey);
      if (hit >= 0) return hit;
    }
    return homeList.length ? ((homeIdx % homeList.length) + homeList.length) % homeList.length : 0;
  }, [spot, homeList, homeIdx]);

  const awayPlayer = awayList[resolvedAwayIdx] ?? null;
  const homePlayer = homeList[resolvedHomeIdx] ?? null;

  const awayBio = useMemo(
    () => findPlayerBio(awayPlayer, header.awayId, seasonPlayers, fallbackPlayers),
    [awayPlayer, header.awayId, seasonPlayers, fallbackPlayers]
  );
  const homeBio = useMemo(
    () => findPlayerBio(homePlayer, header.homeId, seasonPlayers, fallbackPlayers),
    [homePlayer, header.homeId, seasonPlayers, fallbackPlayers]
  );
  const awayPhoto = awayBio.imageUrl;
  const homePhoto = homeBio.imageUrl;

  const tapeRows = useMemo(() => buildTapeRows(awayPlayer, homePlayer, group), [awayPlayer, homePlayer, group]);

  const handleGroup = (next) => {
    setGroup(next);
    setAwayIdx(0);
    setHomeIdx(0);
  };

  return (
    <FauxAiFit w={WIDE_W / 16} h={SLIDE_H} fillHeight>
      <Flex data-gg-poster="" direction="column" w="full" h="full" bg="bg.primary" color="text.primary" overflow="hidden">
        {/* Top Control Bar: Back to Roster + Group Switcher */}
        <Flex align="center" justify="space-between" gap="1rem" px="1.25rem" py="0.5rem" bg="bg.raised" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
          <Flex align="center" gap="0.4rem">
            <Box as="button" type="button" onClick={() => onSection?.("away")} px="0.7rem" py="0.3rem" bg="bg.secondary" border="0.0625rem solid" borderColor="line.strong" cursor="pointer" _hover={{ bg: "bg.card" }}>
              <Text {...caps} fontSize="0.8rem">← {teamShort(header.awayId)} Roster</Text>
            </Box>
            <Box as="button" type="button" onClick={() => onSection?.("home")} px="0.7rem" py="0.3rem" bg="bg.secondary" border="0.0625rem solid" borderColor="line.strong" cursor="pointer" _hover={{ bg: "bg.card" }}>
              <Text {...caps} fontSize="0.8rem">{teamShort(header.homeId)} Roster →</Text>
            </Box>
          </Flex>

          <Flex align="center" gap="0.35rem">
            {GROUPS.map((g) => {
              const on = group === g.id;
              return (
                <Box
                  key={g.id}
                  as="button"
                  type="button"
                  onClick={() => handleGroup(g.id)}
                  aria-pressed={on}
                  px="0.8rem"
                  py="0.34rem"
                  bg={on ? "brand.500" : "bg.secondary"}
                  color={on ? "white" : "text.secondary"}
                  border="0.0625rem solid"
                  borderColor={on ? "brand.500" : "line.strong"}
                  cursor="pointer"
                  _hover={on ? undefined : { color: "text.primary" }}
                >
                  <Text {...caps} fontSize="0.82rem" color={on ? "white" : undefined}>{g.label}</Text>
                </Box>
              );
            })}
          </Flex>

          <Text {...caps} fontSize="0.78rem" color="text.muted" whiteSpace="nowrap">
            Head-to-Head Matchup
          </Text>
        </Flex>

        {/* Split Hero Row */}
        <Grid templateColumns="minmax(0, 1fr) 6.5rem minmax(0, 1fr)" gap="0" flexShrink={0}>
          <HeroSide
            player={awayPlayer}
            list={awayList}
            idx={resolvedAwayIdx}
            onCycle={(d) => setAwayIdx((i) => i + d)}
            teamId={header.awayId}
            teamTheme={awayTheme}
            group={group}
            photo={awayPhoto}
            align="left"
          />
          <Flex direction="column" align="center" justify="center" bg="bg.card" border="0.125rem solid" borderColor="line.strong" borderTop="none">
            <Text {...heavy} fontStyle="italic" fontSize="2.1rem" color="text.primary" lineHeight={1}>VS</Text>
            <Text {...caps} fontSize="0.72rem" color="text.muted" mt="0.2rem">{group.toUpperCase()}</Text>
          </Flex>
          <HeroSide
            player={homePlayer}
            list={homeList}
            idx={resolvedHomeIdx}
            onCycle={(d) => setHomeIdx((i) => i + d)}
            teamId={header.homeId}
            teamTheme={homeTheme}
            group={group}
            photo={homePhoto}
            align="right"
          />
        </Grid>

        {/* Main 3-Column Body: Away Spatial Grid | Center Stat Tape | Home Spatial Grid */}
        <Grid flex="1" minH={0} templateColumns="minmax(0, 0.88fr) minmax(0, 1.24fr) minmax(0, 0.88fr)" gap="0" overflow="hidden">
          <Flex direction="column" minH={0} borderRight="0.125rem solid" borderColor="line.strong" overflow="hidden">
            <SideSpatialPanel game={game} player={awayPlayer} group={group} teamId={header.awayId} teamTheme={awayTheme} />
          </Flex>

          {/* Center Head-to-Head Tale of the Tape */}
          <Flex direction="column" minH={0} bg="bg.secondary" overflow="hidden">
            {tapeRows.map((r, idx) => {
              const aNum = Number(r.aRaw);
              const hNum = Number(r.hRaw);
              const cmp = Number.isFinite(aNum) && Number.isFinite(hNum) && aNum !== hNum;
              const aWin = cmp && (r.lower ? aNum < hNum : aNum > hNum);
              const hWin = cmp && !aWin;
              return (
                <Grid
                  key={r.label}
                  flex="1"
                  minH={0}
                  templateColumns="minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr)"
                  alignItems="center"
                  px="1.35rem"
                  bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"}
                  borderBottom="0.0625rem solid"
                  borderColor="line.strong"
                >
                  <Text {...heavy} fontStyle="italic" fontSize="1.55rem" lineHeight={1} color={aWin ? awayTheme.ink : "text.primary"} style={tab}>
                    {r.aText}
                  </Text>
                  <Text {...caps} fontSize="0.88rem" color="text.secondary" textAlign="center" whiteSpace="nowrap">
                    {r.label}
                  </Text>
                  <Text {...heavy} fontStyle="italic" fontSize="1.55rem" lineHeight={1} textAlign="right" color={hWin ? homeTheme.ink : "text.primary"} style={tab}>
                    {r.hText}
                  </Text>
                </Grid>
              );
            })}
          </Flex>

          <Flex direction="column" minH={0} borderLeft="0.125rem solid" borderColor="line.strong" overflow="hidden">
            <SideSpatialPanel game={game} player={homePlayer} group={group} teamId={header.homeId} teamTheme={homeTheme} />
          </Flex>
        </Grid>
      </Flex>
    </FauxAiFit>
  );
};

export default FauxAiPlayerCompareSpotlight;
