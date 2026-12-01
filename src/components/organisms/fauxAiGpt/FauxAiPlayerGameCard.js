import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useAllPlayersByYear } from "../../../hooks/useSWACData";
import { ZONE_DEPTHS, ZONE_LANES, teamLogo, teamShortName } from "../../game/export/exportData";
import {
  buildRushLaneBreakdown,
  buildZoneEpaMap,
  filterPlaysByChartScope,
  findPlayerBio,
  formatPlayerName,
  getPlayerGamePlays,
  getTeamTheme,
} from "./fauxAiTeamPlayersModel";
import { GptFieldGraph } from "./GptFieldGraph";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Live Player Spotlight Panel (right side of Master-Detail stage)
//
// Adapts dynamically to whichever player is selected in the left Player List:
//   Top Hero Band:
//     - Left: Headshot + bold italic name + role badges + 3×4 primary stat grid
//     - Right: Adaptive spatial / breakdown grid:
//         * QB / Passer  -> 3×3 Passing Target Zone Grid (from direction_breakdown)
//         * Receiver     -> 3×3 Receiving Target Zone Grid (from direction_breakdown)
//         * Rusher       -> 3-Lane Run Direction Grid (LEFT / MIDDLE / RIGHT)
//         * Defender     -> 3-Lane Havoc & Situational Stops Grid
//         * Special Teams-> Tailored Kicking / Punting / Return / Coverage Grid
//   Bottom Band:
//     - Left: Situational Splits & Secondary Role production (e.g. QB's rushing)
//     - Right: Key Game Plays from `play_by_play`
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };

const fmtInt = (v) => (typeof v === "number" && Number.isFinite(v) ? String(Math.round(v)) : "—");
const fmtDec = (v, d = 1) => (typeof v === "number" && Number.isFinite(v) ? v.toFixed(d) : "—");
const fmtHalf = (v) => (typeof v === "number" && Number.isFinite(v) ? (v % 1 ? v.toFixed(1) : String(Math.round(v))) : "—");
const fmtPct = (v) => (typeof v === "number" && Number.isFinite(v) ? `${Math.round(v * 100)}%` : "—");
const fmtSigned = (v, d = 1) => (typeof v === "number" && Number.isFinite(v) ? `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}` : "—");
const epaColor = (v) => (typeof v === "number" && Number.isFinite(v) ? (v > 0.02 ? "var(--gg-pos)" : v < -0.02 ? "var(--gg-neg)" : "text.primary") : "text.muted");

// Decide which role is the primary lens for the selected player based on the active unit/group.
const pickPrimaryRole = (player, unit, role) => {
  if (!player) return null;
  if (unit === "defense" && player.defense) return "defense";
  if (unit === "special") {
    if (role === "kicking" && player.kicker) return "kicker";
    if (role === "punting" && player.punter) return "punter";
    if (role === "returns" && (player.koReturn || player.puntReturn)) return "returns";
    if (role === "coverage" && player.stCoverage) return "stCoverage";
    if (player.kicker) return "kicker";
    if (player.punter) return "punter";
    if (player.koReturn || player.puntReturn) return "returns";
    if (player.stCoverage) return "stCoverage";
  }
  if (unit === "offense") {
    if (role === "passing" && player.passing) return "passing";
    if (role === "rushing" && player.rushing) return "rushing";
    if (role === "receiving" && player.receiving) return "receiving";
    if (player.passing) return "passing";
    if (player.rushing && (!player.receiving || (player.rushing.attempts ?? 0) >= (player.receiving.targets ?? 0))) return "rushing";
    if (player.receiving) return "receiving";
    if (player.rushing) return "rushing";
  }
  if (player.passing) return "passing";
  if (player.rushing) return "rushing";
  if (player.receiving) return "receiving";
  if (player.defense) return "defense";
  if (player.kicker) return "kicker";
  if (player.punter) return "punter";
  if (player.koReturn || player.puntReturn) return "returns";
  if (player.stCoverage) return "stCoverage";
  return null;
};

// ── 3×3 Passing OR Receiving Target Zone Grid (shaded by completion %, clickable to filter plays) ──
const TargetZoneGrid = ({ breakdown, zoneEpa, mode = "passing", teamTheme, activeScope, onSelectScope }) => {
  const isPass = mode === "passing";

  return (
    <Flex direction="column" justify="center" h="full">
      <Text {...caps} fontSize="0.72rem" color="text.muted" mb="0.45rem" textAlign="center">
        {isPass ? "Passing Zones (Click zone to filter plays)" : "Target Zones (Click zone to filter plays)"}
      </Text>
      <Grid templateColumns="3.8rem repeat(3, minmax(0, 1fr))" gap="0.28rem" alignItems="stretch">
        <Box />
        {ZONE_LANES.map((lane) => (
          <Text key={lane.key} {...caps} fontSize="0.72rem" color="text.muted" textAlign="center">
            {lane.label}
          </Text>
        ))}
        {ZONE_DEPTHS.map((depth) => (
          <Box key={depth.key} display="contents">
            <Flex direction="column" justify="center" pr="0.2rem">
              <Text {...caps} fontSize="0.74rem" color="text.secondary" lineHeight={1.1}>{depth.label}</Text>
              <Text fontSize="0.66rem" color="text.muted">{depth.range}</Text>
            </Flex>
            {ZONE_LANES.map((lane) => {
              const c = breakdown?.[depth.key]?.[lane.key];
              const att = isPass ? (c?.attempts ?? 0) : (c?.targets ?? 0);
              const cmp = isPass ? (c?.completions ?? 0) : (c?.receptions ?? 0);
              const yds = c?.yards ?? 0;
              const active = att > 0;
              const pct = active ? Math.max(0, Math.min(1, cmp / att)) : 0;
              const mixPct = Math.round(pct * 100);
              const highContrast = active && pct >= 0.52;
              const epaVal = zoneEpa?.[depth.key]?.[lane.key]?.epaPerPlay ?? null;
              const epaBarPct = epaVal != null ? Math.max(6, Math.min(50, Math.round((Math.abs(epaVal) / 1.5) * 50))) : 0;
              const cellBg = active
                ? `color-mix(in srgb, ${teamTheme.zoneFill} ${mixPct}%, var(--gg-bg-card))`
                : "var(--gg-bg-raised)";
              const mainColor = highContrast ? teamTheme.onZoneFill : active ? "text.primary" : "text.muted";
              const subColor = highContrast ? teamTheme.onZoneFill : "text.secondary";
              const isSelected = activeScope?.kind === "passZone" && activeScope.depth === depth.key && activeScope.lane === lane.key;

              return (
                <Flex
                  key={`${depth.key}-${lane.key}`}
                  as={active ? "button" : "div"}
                  type={active ? "button" : undefined}
                  onClick={active ? () => onSelectScope?.(isSelected ? null : {
                    kind: "passZone",
                    mode,
                    depth: depth.key,
                    lane: lane.key,
                    label: `${depth.label} · ${lane.label}`,
                  }) : undefined}
                  direction="column"
                  justify="space-between"
                  border={isSelected ? "0.1875rem solid" : "0.0625rem solid"}
                  borderColor={isSelected ? "brand.500" : active ? "line.strong" : "line"}
                  opacity={active ? 1 : 0.45}
                  overflow="hidden"
                  cursor={active ? "pointer" : "default"}
                  style={{ background: cellBg }}
                >
                  <Flex direction="column" align="center" justify="center" py="0.42rem" px="0.25rem">
                    <Text {...heavy} fontSize="1.2rem" color={mainColor} lineHeight={1.08} style={tab}>
                      {active ? `${cmp}/${att}` : "—"}
                    </Text>
                    <Flex align="baseline" gap="0.3rem" mt="0.1rem">
                      <Text {...caps} fontSize="0.72rem" color={subColor} opacity={highContrast ? 0.9 : 1} style={tab}>
                        {active ? `${Math.round(yds)}y` : "0y"}
                      </Text>
                      {active && epaVal != null && (
                        <Text {...heavy} fontSize="0.68rem" color={highContrast ? teamTheme.onZoneFill : epaColor(epaVal)} opacity={highContrast ? 0.92 : 1} style={tab}>
                          {fmtSigned(epaVal, 2)}
                        </Text>
                      )}
                    </Flex>
                  </Flex>

                  {/* Bottom EPA / Pass indicator line */}
                  <Box position="relative" w="full" h="0.28rem" bg="rgba(0,0,0,0.18)">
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
    </Flex>
  );
};

// ── 3-Lane Vertical Rush Bar Chart: single level 0-axis across all lanes; clickable Line / Highlight / Loss segments ──
const RushDirectionGrid = ({ game, playerKey, breakdown, teamTheme, activeScope, onSelectScope }) => {
  const entries = useMemo(
    () => buildRushLaneBreakdown(game, playerKey, breakdown),
    [game, playerKey, breakdown]
  );

  const maxPos = Math.max(10, ...entries.map((e) => e.posYds));
  const maxNeg = Math.max(5, ...entries.map((e) => e.negYds));
  const hasNeg = entries.some((e) => e.negYds > 0);
  // Ensure Line vs Highlight colors are clearly distinct (primary vs secondary)
  const lineColor = teamTheme.primary;
  const hltColor = teamTheme.trim !== teamTheme.primary ? teamTheme.trim : teamTheme.zoneFill;
  const toggle = (lane, band, label) => {
    const same = activeScope?.kind === "rushLane" && activeScope.lane === lane && activeScope.band === band;
    onSelectScope?.(same ? null : { kind: "rushLane", lane, band, label });
  };

  return (
    <Flex direction="column" h="full">
      <Flex align="center" justify="space-between" mb="0.35rem" flexShrink={0}>
        <Text {...caps} fontSize="0.72rem" color="text.muted">Rush Lanes (Click bar to filter)</Text>
        <Flex align="center" gap="0.45rem">
          <Flex align="center" gap="0.2rem">
            <Box w="0.52rem" h="0.52rem" bg={lineColor} border="0.0625rem solid" borderColor="line.strong" />
            <Text {...caps} fontSize="0.6rem" color="text.muted">Line</Text>
          </Flex>
          <Flex align="center" gap="0.2rem">
            <Box w="0.52rem" h="0.52rem" bg={hltColor} border="0.0625rem solid" borderColor="line.strong" />
            <Text {...caps} fontSize="0.6rem" color="text.muted">Hlt</Text>
          </Flex>
          <Flex align="center" gap="0.2rem">
            <Box w="0.52rem" h="0.52rem" bg="var(--gg-neg)" />
            <Text {...caps} fontSize="0.6rem" color="text.muted">Loss</Text>
          </Flex>
        </Flex>
      </Flex>

      {/* Row 1: Net yardage labels */}
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.55rem" mb="0.2rem" flexShrink={0}>
        {entries.map((e) => {
          const active = e.att > 0;
          return (
            <Text
              key={e.key}
              {...heavy}
              fontStyle="italic"
              fontSize="1.25rem"
              lineHeight={1}
              textAlign="center"
              color={!active ? "text.muted" : e.netYds < 0 ? "var(--gg-neg)" : teamTheme.ink}
              style={tab}
            >
              {active ? `${Math.round(e.netYds)}y` : "—"}
            </Text>
          );
        })}
      </Grid>

      {/* Row 2: Positive bars growing UP from the shared zero line */}
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.55rem" flex="1" minH="4.5rem">
        {entries.map((e) => {
          const posPct = e.posYds > 0 ? Math.max(12, Math.round((e.posYds / maxPos) * 100)) : 0;
          const hltShare = e.posYds > 0 && e.hltYds > 0 ? Math.min(85, Math.round((e.hltYds / e.posYds) * 100)) : 0;
          const hltOn = activeScope?.kind === "rushLane" && activeScope.lane === e.key && activeScope.band === "hlt";
          const posOn = activeScope?.kind === "rushLane" && activeScope.lane === e.key && activeScope.band === "pos";
          return (
            <Flex key={e.key} align="flex-end" justify="center" px="0.45rem" h="full">
              {posPct > 0 && (
                <Flex direction="column" w="full" style={{ height: `${posPct}%` }} overflow="hidden">
                  {hltShare > 0 && (
                    <Box
                      as="button"
                      type="button"
                      onClick={() => toggle(e.key, "hlt", `${e.label} · Highlight Runs`)}
                      w="full"
                      bg={hltColor}
                      cursor="pointer"
                      outline={hltOn ? "0.1875rem solid" : "none"}
                      outlineColor="brand.500"
                      outlineOffset="-0.1875rem"
                      style={{ height: `${hltShare}%` }}
                      title={`Filter ${e.label} highlight runs (5+ yds)`}
                    />
                  )}
                  <Box
                    as="button"
                    type="button"
                    onClick={() => toggle(e.key, "pos", `${e.label} · Positive Runs`)}
                    w="full"
                    flex="1"
                    bg={lineColor}
                    cursor="pointer"
                    outline={posOn ? "0.1875rem solid" : "none"}
                    outlineColor="brand.500"
                    outlineOffset="-0.1875rem"
                    title={`Filter ${e.label} positive runs`}
                  />
                </Flex>
              )}
            </Flex>
          );
        })}
      </Grid>

      {/* Row 3: ONE single level continuous x-axis (0 baseline) across all 3 lanes */}
      <Box h="0.125rem" w="full" bg="text.muted" flexShrink={0} />

      {/* Row 4: Negative-yardage runs dropping DOWN below the shared zero line */}
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.55rem" h={hasNeg ? "2.4rem" : "0.9rem"} flexShrink={0}>
        {entries.map((e) => {
          const negPct = e.negYds > 0 ? Math.max(24, Math.round((e.negYds / maxNeg) * 100)) : 0;
          const negOn = activeScope?.kind === "rushLane" && activeScope.lane === e.key && activeScope.band === "neg";
          return (
            <Flex key={e.key} align="flex-start" justify="center" px="0.45rem" h="full">
              {negPct > 0 && (
                <Box
                  as="button"
                  type="button"
                  onClick={() => toggle(e.key, "neg", `${e.label} · Losses / Stuffs`)}
                  w="full"
                  bg="var(--gg-neg)"
                  cursor="pointer"
                  outline={negOn ? "0.1875rem solid" : "none"}
                  outlineColor="brand.500"
                  outlineOffset="-0.1875rem"
                  style={{ height: `${negPct}%` }}
                  title={`Filter ${e.label} negative / stuffed runs`}
                />
              )}
            </Flex>
          );
        })}
      </Grid>

      {/* Row 5: Fixed-height lane footers (clickable to show ALL runs in that lane) */}
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.55rem" mt="0.22rem" flexShrink={0}>
        {entries.map((e) => {
          const active = e.att > 0;
          const allOn = activeScope?.kind === "rushLane" && activeScope.lane === e.key && activeScope.band === "all";
          return (
            <Box
              key={e.key}
              as={active ? "button" : "div"}
              type={active ? "button" : undefined}
              onClick={active ? () => toggle(e.key, "all", `${e.label} · All Runs`) : undefined}
              textAlign="center"
              opacity={active ? 1 : 0.45}
              minH="2.6rem"
              cursor={active ? "pointer" : "default"}
              borderBottom={allOn ? "0.1875rem solid" : "0.1875rem solid transparent"}
              borderBottomColor={allOn ? "brand.500" : "transparent"}
            >
              <Text {...caps} fontSize="0.74rem" color="text.primary">{e.label}</Text>
              <Text fontSize="0.68rem" fontWeight="700" color="text.secondary" whiteSpace="nowrap" style={tab}>
                {active ? `${e.att} car · ${fmtPct(e.sr)}` : "0 car"}
              </Text>
              <Text fontSize="0.62rem" fontWeight="800" color="var(--gg-neg)" minH="0.85rem" style={tab}>
                {e.stuffed > 0 ? `${e.stuffed} stuffed` : e.negYds > 0 ? `−${Math.round(e.negYds)}y loss` : " "}
              </Text>
            </Box>
          );
        })}
      </Grid>
    </Flex>
  );
};

// ── 3-Lane Defensive Havoc & Impact Grid (clickable to filter havoc plays) ──
const DefenseHavocGrid = ({ def, teamInk, activeScope, onSelectScope }) => {
  const lanes = ["left", "middle", "right"];
  const byLane = { left: [], middle: [], right: [] };
  for (const e of def?.havocEvents ?? []) {
    const l = (e.lane || "").toLowerCase();
    if (byLane[l]) byLane[l].push(e);
  }
  return (
    <Flex direction="column" justify="center" h="full">
      <Text {...caps} fontSize="0.74rem" color="text.muted" mb="0.5rem" textAlign="center">
        Havoc Events by Lane (Click to filter)
      </Text>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.35rem" flex="1" maxH="12.5rem">
        {lanes.map((lane) => {
          const evs = byLane[lane];
          const active = evs.length > 0;
          const isSelected = activeScope?.kind === "havocLane" && activeScope.lane === lane;
          const tags = [...new Set(evs.map((e) => e.category).filter(Boolean))].join(" · ");
          return (
            <Flex
              key={lane}
              as={active ? "button" : "div"}
              type={active ? "button" : undefined}
              onClick={active ? () => onSelectScope?.(isSelected ? null : { kind: "havocLane", lane, label: `${lane} · Havoc` }) : undefined}
              direction="column"
              justify="space-between"
              p="0.65rem"
              bg={active ? "bg.card" : "bg.raised"}
              border={isSelected ? "0.1875rem solid" : "0.0625rem solid"}
              borderColor={isSelected ? "brand.500" : active ? "line.strong" : "line"}
              opacity={active ? 1 : 0.45}
              cursor={active ? "pointer" : "default"}
            >
              <Text {...caps} fontSize="0.76rem" color="text.muted" textAlign="center">{lane}</Text>
              <Box textAlign="center" my="0.2rem">
                <Text {...heavy} fontStyle="italic" fontSize="1.8rem" color={active ? "var(--gg-pos)" : "text.muted"} lineHeight={1} style={tab}>
                  {evs.length}
                </Text>
                <Text {...caps} fontSize="0.72rem" color="text.secondary" mt="0.2rem">
                  {active ? tags : "No havoc"}
                </Text>
              </Box>
              <Box borderTop="0.0625rem solid" borderColor="line" pt="0.28rem" textAlign="center">
                <Text {...caps} fontSize="0.68rem" color={active ? teamInk : "text.muted"}>
                  {active ? "Disruptive" : "—"}
                </Text>
              </Box>
            </Flex>
          );
        })}
      </Grid>
    </Flex>
  );
};

// ── Special Teams Right-Side Profile Grid ──
const SpecialTeamsDetailGrid = ({ player, primaryRole, teamInk }) => {
  const tiles = [];
  if (primaryRole === "kicker" && player.kicker) {
    const k = player.kicker;
    tiles.push(
      { l: "FG %", v: k.fgAtt > 0 ? fmtPct(k.fgMade / k.fgAtt) : "—" },
      { l: "FG Long", v: fmtInt(k.fgLong) },
      { l: "KO Avg Dist", v: fmtDec(k.koAvg, 1) },
      { l: "Opp Avg Start", v: k.koStartAllowed != null ? `Own ${Math.round(k.koStartAllowed)}` : "—" },
      { l: "Touchbacks", v: fmtInt(k.koTB) },
      { l: "Points", v: fmtInt(k.points), accent: true }
    );
  } else if (primaryRole === "punter" && player.punter) {
    const p = player.punter;
    tiles.push(
      { l: "Gross Avg", v: fmtDec(p.avgGross, 1), accent: true },
      { l: "Net Avg", v: fmtDec(p.avgNet, 1) },
      { l: "Long Punt", v: fmtInt(p.long) },
      { l: "Inside 20", v: fmtInt(p.inside20) },
      { l: "Touchbacks", v: fmtInt(p.touchbacks) },
      { l: "EPA / Punt", v: fmtSigned(p.epaPerPunt, 2) }
    );
  } else if (primaryRole === "returns") {
    const kr = player.koReturn;
    const pr = player.puntReturn;
    tiles.push(
      { l: "KO Returns", v: kr ? `${kr.returns} · ${kr.yards}y` : "—", accent: Boolean(kr) },
      { l: "KO Avg / Lng", v: kr ? `${fmtDec(kr.avg, 1)} / ${fmtInt(kr.long)}` : "—" },
      { l: "Punt Returns", v: pr ? `${pr.returns} · ${pr.yards}y` : "—", accent: Boolean(pr) },
      { l: "PR Avg / FC", v: pr ? `${fmtDec(pr.avg, 1)} / ${fmtInt(pr.fairCatches)}` : "—" },
      { l: "Explosive", v: fmtInt((kr?.explosive ?? 0) + (pr?.explosive ?? 0)) },
      { l: "Return TDs", v: fmtInt((kr?.tds ?? 0) + (pr?.tds ?? 0)) }
    );
  } else if (player.stCoverage) {
    const c = player.stCoverage;
    tiles.push(
      { l: "ST Tackles", v: fmtInt(c.tackles), accent: true },
      { l: "Kickoff Cov", v: fmtInt(c.kickoff) },
      { l: "Punt Cov", v: fmtInt(c.punt) },
      { l: "Avg Stop Spot", v: c.avgStopSpot != null ? `Own ${Math.round(c.avgStopSpot)}` : "—" }
    );
  }

  return (
    <Flex direction="column" justify="center" h="full">
      <Text {...caps} fontSize="0.74rem" color="text.muted" mb="0.45rem" textAlign="center">
        Special Teams Profile
      </Text>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.35rem">
        {tiles.map((t) => (
          <Box key={t.l} bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.7rem" py="0.48rem">
            <Text {...caps} fontSize="0.68rem" color="text.muted">{t.l}</Text>
            <Text {...heavy} fontStyle="italic" fontSize="1.35rem" color={t.accent ? teamInk : "text.primary"} style={tab}>{t.v}</Text>
          </Box>
        ))}
      </Grid>
    </Flex>
  );
};

export const FauxAiPlayerGameCard = ({ player, teamId, teamInk, game, unit, role, roleOverride = null, onSelectRole = null }) => {
  const [zoomedPlayId, setZoomedPlayId] = useState(null);
  const [chartFilter, setChartFilter] = useState(null);
  const [playPage, setPlayPage] = useState(0);
  const season = Number(game?.season) || 2026;
  const { data: seasonPlayers } = useAllPlayersByYear(season);
  const { data: fallbackPlayers } = useAllPlayersByYear(2025);

  const bio = useMemo(
    () => findPlayerBio(player, teamId, seasonPlayers, fallbackPlayers),
    [player, teamId, seasonPlayers, fallbackPlayers]
  );
  const photo = bio.imageUrl;

  const baseKeyPlays = useMemo(() => getPlayerGamePlays(game, player, teamId).slice(0, 5), [game, player, teamId]);
  const teamTheme = useMemo(() => getTeamTheme(teamId, teamInk), [teamId, teamInk]);
  const hasOverrideRole = (p, ov) => {
    if (!p || !ov) return false;
    if (ov === "returns") return Boolean(p.koReturn || p.puntReturn);
    return Boolean(p[ov]);
  };
  const primaryRole = hasOverrideRole(player, roleOverride) ? roleOverride : pickPrimaryRole(player, unit, role);
  const ownerSig = `${player?.key ?? ""}:${primaryRole ?? ""}`;
  const activeScope = chartFilter?.ownerSig === ownerSig ? chartFilter.scope : null;

  const filteredPlays = useMemo(
    () => (activeScope ? filterPlaysByChartScope(game, { teamId, player, scope: activeScope }) : baseKeyPlays),
    [game, teamId, player, activeScope, baseKeyPlays]
  );

  const PLAY_PAGE_SIZE = 5;
  const playTotalPages = Math.max(1, Math.ceil(filteredPlays.length / PLAY_PAGE_SIZE));
  const safePlayPage = Math.min(playPage, playTotalPages - 1);
  const keyPlays = filteredPlays.slice(safePlayPage * PLAY_PAGE_SIZE, (safePlayPage + 1) * PLAY_PAGE_SIZE);
  const zoomedPlay = filteredPlays.find((pl) => pl.id === zoomedPlayId) ?? null;

  const handleSelectScope = (scope) => {
    setChartFilter(scope ? { ownerSig, scope } : null);
    setPlayPage(0);
    setZoomedPlayId(null);
  };
  const zoneEpa = useMemo(
    () => (primaryRole === "passing" || primaryRole === "receiving" ? buildZoneEpaMap(game, player?.key, primaryRole) : {}),
    [game, player?.key, primaryRole]
  );

  if (!player) {
    return (
      <Flex flex="1" align="center" justify="center" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
        <Text fontSize="1.15rem" color="text.muted">Select a player from the roster list.</Text>
      </Flex>
    );
  }

  // Build 12 dense hero stats (3 rows × 4 cols — inspired by the Olanegan spotlight card)
  let heroStats = [];
  if (primaryRole === "passing" && player.passing) {
    const p = player.passing;
    heroStats = [
      { l: "CMP / ATT", v: `${fmtInt(p.completions)}/${fmtInt(p.attempts)}` },
      { l: "YDS", v: fmtInt(p.yards), color: teamInk },
      { l: "CMP %", v: fmtPct(p.completion_pct) },
      { l: "YDS / ATT", v: fmtDec(p.yards_per_attempt, 1) },
      { l: "SACKS", v: fmtInt(p.sacks_taken) },
      { l: "INT", v: fmtInt(p.interceptions) },
      { l: "TD", v: fmtInt(p.touchdowns), color: p.touchdowns > 0 ? teamInk : "text.primary" },
      { l: "ADOT", v: fmtDec(p.adot, 1) },
      { l: "EPA / DB", v: fmtSigned(p.epa_per_play, 2), color: epaColor(p.epa_per_play) },
      { l: "SUCC RT", v: fmtPct(p.success_rate) },
      { l: "3RD DN", v: p.third_down_breakdown ? `${fmtInt(p.third_down_breakdown.completions)}/${fmtInt(p.third_down_breakdown.attempts)}` : "—" },
      { l: "DEEP C-A", v: `${fmtInt(p.deep_completions)}-${fmtInt(p.deep_attempts)}` },
    ];
  } else if (primaryRole === "rushing" && player.rushing) {
    const r = player.rushing;
    heroStats = [
      { l: "CARRIES", v: fmtInt(r.attempts) },
      { l: "RUSH YDS", v: fmtInt(r.yards), color: teamInk },
      { l: "YDS / CAR", v: fmtDec(r.yards_per_carry, 1) },
      { l: "RUSH TD", v: fmtInt(r.touchdowns), color: r.touchdowns > 0 ? teamInk : "text.primary" },
      { l: "LONG", v: fmtInt(r.long) },
      { l: "EXPLOSIVE", v: fmtInt(r.explosive_carries) },
      { l: "SUCC RT", v: fmtPct(r.success_rate) },
      { l: "STUFF RT", v: fmtPct(r.stuff_rate) },
      { l: "LINE Y/C", v: fmtDec(r.line_yards_per_carry, 1) },
      { l: "HLT / OPP", v: fmtDec(r.highlight_yards_per_opportunity, 1) },
      { l: "TOTAL EPA", v: fmtSigned(r.epa_total, 1), color: epaColor(r.epa_total) },
      { l: "EPA / ATT", v: fmtSigned(r.epa_per_play, 2), color: epaColor(r.epa_per_play) },
    ];
  } else if (primaryRole === "receiving" && player.receiving) {
    const r = player.receiving;
    heroStats = [
      { l: "REC / TGT", v: `${fmtInt(r.receptions)}/${fmtInt(r.targets)}` },
      { l: "REC YDS", v: fmtInt(r.yards), color: teamInk },
      { l: "YDS / REC", v: fmtDec(r.yards_per_reception, 1) },
      { l: "REC TD", v: fmtInt(r.touchdowns), color: r.touchdowns > 0 ? teamInk : "text.primary" },
      { l: "CATCH %", v: fmtPct(r.catch_rate) },
      { l: "YAC", v: fmtInt(r.yards_after_catch) },
      { l: "ADOT", v: fmtDec(r.adot, 1) },
      { l: "EXPLOSIVE", v: fmtInt(r.explosive_receptions) },
      { l: "1ST DOWNS", v: fmtInt(r.first_down_receptions) },
      { l: "SUCC RT", v: fmtPct(r.success_rate) },
      { l: "TOTAL EPA", v: fmtSigned(r.epa_total, 1), color: epaColor(r.epa_total) },
      { l: "EPA / TGT", v: fmtSigned(r.epa_per_target, 2), color: epaColor(r.epa_per_target) },
    ];
  } else if (primaryRole === "defense" && player.defense) {
    const d = player.defense;
    heroStats = [
      { l: "TACKLES", v: fmtHalf(d.tackles), color: teamInk },
      { l: "SOLO", v: fmtInt(d.solo_tackles) },
      { l: "ASSISTED", v: fmtInt(d.assisted_tackles) },
      { l: "SACKS", v: fmtHalf(d.sacks), color: d.sacks > 0 ? "var(--gg-pos)" : "text.primary" },
      { l: "TFL", v: fmtHalf(d.tfl) },
      { l: "QB HURRIES", v: fmtInt(d.qb_hurries) },
      { l: "PASS DEF", v: fmtInt(d.passes_defended) },
      { l: "INT", v: fmtInt(d.interceptions), color: d.interceptions > 0 ? "var(--gg-pos)" : "text.primary" },
      { l: "FF / FR", v: `${fmtInt(d.forced_fumbles)}/${fmtInt(d.fumble_recoveries)}` },
      { l: "3RD STOPS", v: fmtInt(d.third_down_stops) },
      { l: "RZ DISR", v: fmtInt(d.red_zone_disruptions) },
      { l: "HAVOC", v: fmtInt(d.havocCount), color: d.havocCount > 0 ? "var(--gg-pos)" : "text.primary" },
    ];
  } else if (primaryRole === "kicker" && player.kicker) {
    const k = player.kicker;
    heroStats = [
      { l: "FG MADE", v: `${k.fgMade}/${k.fgAtt}`, color: teamInk },
      { l: "FG LONG", v: fmtInt(k.fgLong) },
      { l: "PAT MADE", v: `${k.patMade}/${k.patAtt}` },
      { l: "POINTS", v: fmtInt(k.points), color: teamInk },
      { l: "KICKOFFS", v: fmtInt(k.koKicks) },
      { l: "TOUCHBACKS", v: fmtInt(k.koTB) },
      { l: "KO AVG", v: fmtDec(k.koAvg, 1) },
      { l: "OPP START", v: k.koStartAllowed != null ? `Own ${Math.round(k.koStartAllowed)}` : "—" },
    ];
  } else if (primaryRole === "punter" && player.punter) {
    const p = player.punter;
    heroStats = [
      { l: "PUNTS", v: fmtInt(p.punts) },
      { l: "GROSS AVG", v: fmtDec(p.avgGross, 1), color: teamInk },
      { l: "NET AVG", v: fmtDec(p.avgNet, 1) },
      { l: "LONG", v: fmtInt(p.long) },
      { l: "INSIDE 20", v: fmtInt(p.inside20) },
      { l: "TOUCHBACKS", v: fmtInt(p.touchbacks) },
      { l: "EPA / PUNT", v: fmtSigned(p.epaPerPunt, 2), color: epaColor(p.epaPerPunt) },
      { l: "RET FACED", v: fmtInt(p.returns_faced) },
    ];
  } else if (primaryRole === "returns") {
    const kr = player.koReturn;
    const pr = player.puntReturn;
    heroStats = [
      { l: "KO RET", v: kr ? fmtInt(kr.returns) : "0" },
      { l: "KO YDS", v: kr ? fmtInt(kr.yards) : "0", color: teamInk },
      { l: "KO AVG", v: kr ? fmtDec(kr.avg, 1) : "—" },
      { l: "KO LONG", v: kr ? fmtInt(kr.long) : "—" },
      { l: "PUNT RET", v: pr ? fmtInt(pr.returns) : "0" },
      { l: "PR YDS", v: pr ? fmtInt(pr.yards) : "0", color: teamInk },
      { l: "PR AVG", v: pr ? fmtDec(pr.avg, 1) : "—" },
      { l: "FAIR CATCH", v: fmtInt((kr?.fairCatches ?? 0) + (pr?.fairCatches ?? 0)) },
    ];
  } else if (player.stCoverage) {
    const c = player.stCoverage;
    heroStats = [
      { l: "ST TACKLES", v: fmtInt(c.tackles), color: teamInk },
      { l: "KICKOFF", v: fmtInt(c.kickoff) },
      { l: "PUNT", v: fmtInt(c.punt) },
      { l: "AVG STOP", v: c.avgStopSpot != null ? `Own ${Math.round(c.avgStopSpot)}` : "—" },
    ];
  }

  // Build secondary role, PAR, WPA, & situational split rows for the bottom-left panel
  const extraRows = [];
  if (player.par && player.par.total != null) {
    const compBits = [];
    if (player.par.pass != null) compBits.push(`Pass ${fmtSigned(player.par.pass, 1)}`);
    if (player.par.rush != null) compBits.push(`Rush ${fmtSigned(player.par.rush, 1)}`);
    if (player.par.hit != null) compBits.push(`Hit ${fmtSigned(player.par.hit, 1)}`);
    if (player.par.hawk != null && player.par.hawk !== 0) compBits.push(`Hawk ${fmtSigned(player.par.hawk, 1)}`);
    if (player.par.scrum != null && player.par.scrum !== 0) compBits.push(`Scrum ${fmtSigned(player.par.scrum, 1)}`);
    if (player.par.turn != null && player.par.turn !== 0) compBits.push(`Turn ${fmtSigned(player.par.turn, 1)}`);
    const avgPart = player.par.avg != null ? `Season Avg ${fmtSigned(player.par.avg, 1)}` : null;
    extraRows.push({
      tag: "Game PAR",
      summary: [avgPart, ...compBits].filter(Boolean).join(" · ") || "Points Above Replacement",
      right: `${fmtSigned(player.par.total, 1)} PAR`,
      rightColor: epaColor(player.par.total),
    });
  }
  const wpaVal = primaryRole === "passing" ? player.passing?.wpa_total : primaryRole === "rushing" ? player.rushing?.wpa_total : null;
  if (typeof wpaVal === "number" && Number.isFinite(wpaVal)) {
    extraRows.push({
      tag: "Win Probability Added",
      summary: `${primaryRole === "passing" ? "Passing" : "Rushing"} swing across all snaps`,
      right: `${wpaVal > 0 ? "+" : wpaVal < 0 ? "−" : ""}${(Math.abs(wpaVal) * 100).toFixed(1)}%`,
      rightColor: epaColor(wpaVal),
    });
  }
  if (primaryRole !== "rushing" && player.rushing) {
    const r = player.rushing;
    extraRows.push({
      tag: "Rushing",
      summary: `${fmtInt(r.attempts)} car · ${fmtInt(r.yards)} yds · ${fmtDec(r.yards_per_carry, 1)} ypc · ${fmtInt(r.touchdowns)} TD`,
      right: `${fmtSigned(r.epa_total, 1)} EPA`,
      rightColor: epaColor(r.epa_total),
    });
  }
  if (primaryRole !== "receiving" && player.receiving) {
    const r = player.receiving;
    extraRows.push({
      tag: "Receiving",
      summary: `${fmtInt(r.receptions)}/${fmtInt(r.targets)} · ${fmtInt(r.yards)} yds · ${fmtInt(r.touchdowns)} TD · ${fmtInt(r.yards_after_catch)} YAC`,
      right: `${fmtSigned(r.epa_total, 1)} EPA`,
      rightColor: epaColor(r.epa_total),
    });
  }
  if (primaryRole !== "passing" && player.passing) {
    const p = player.passing;
    extraRows.push({
      tag: "Passing",
      summary: `${fmtInt(p.completions)}/${fmtInt(p.attempts)} · ${fmtInt(p.yards)} yds · ${fmtInt(p.touchdowns)} TD / ${fmtInt(p.interceptions)} INT`,
      right: `${fmtSigned(p.epa_total, 1)} EPA`,
      rightColor: epaColor(p.epa_total),
    });
  }
  if (primaryRole !== "returns" && (player.koReturn || player.puntReturn)) {
    const kr = player.koReturn;
    const pr = player.puntReturn;
    extraRows.push({
      tag: "Returns",
      summary: [kr && `KO ${kr.returns}-${kr.yards}y`, pr && `PR ${pr.returns}-${pr.yards}y`].filter(Boolean).join(" · "),
      right: `${(kr?.yards ?? 0) + (pr?.yards ?? 0)} yds`,
      rightColor: teamInk,
    });
  }
  if (primaryRole === "passing" && player.passing) {
    const p = player.passing;
    if (p.red_zone_breakdown) {
      extraRows.push({
        tag: "Red Zone",
        summary: `${fmtInt(p.red_zone_breakdown.completions)}/${fmtInt(p.red_zone_breakdown.attempts)} · ${fmtInt(p.red_zone_breakdown.touchdowns ?? 0)} TD`,
        right: `${fmtInt(p.red_zone_breakdown.yards ?? 0)} yds`,
        rightColor: "text.primary",
      });
    }
    if (p.pressure_breakdown) {
      const pr = p.pressure_breakdown.pressured ?? p.pressure_breakdown;
      if (pr && pr.attempts != null) {
        extraRows.push({
          tag: "Under Pressure",
          summary: `${fmtInt(pr.completions)}/${fmtInt(pr.attempts)} · ${fmtInt(p.hurries_faced)} hurries`,
          right: `${fmtInt(pr.yards ?? 0)} yds`,
          rightColor: "text.secondary",
        });
      }
    }
  }
  const trenches = game?.trenches?.[teamId] ?? null;
  if (primaryRole === "passing" && trenches?.pass_protection) {
    const pp = trenches.pass_protection;
    extraRows.push({
      tag: "Team O-Line · Pass Protection",
      summary: `${fmtInt(pp.sacks_allowed)} sacks · ${fmtInt(pp.pressures_allowed)} pressures (${fmtPct(pp.pressure_rate_allowed)}) · ${fmtInt(pp.hurries_allowed)} hurries`,
      right: `${fmtPct(pp.clean_pocket_completion_pct)} Clean`,
      rightColor: teamInk,
    });
  }
  if (primaryRole === "rushing" && trenches?.run_blocking) {
    const rb = trenches.run_blocking;
    extraRows.push({
      tag: "Team O-Line · Run Blocking",
      summary: `Line Yds: ${fmtDec(rb.line_yards_per_rush, 1)}/r · Opp: ${fmtPct(rb.opportunity_rate)} · Stuff: ${fmtPct(rb.stuff_rate)}`,
      right: `${fmtDec(rb.highlight_yards_per_rush, 1)} Hlt/R`,
      rightColor: teamInk,
    });
  }
  if (primaryRole === "rushing" && player.rushing) {
    const r = player.rushing;
    extraRows.push({
      tag: "Efficiency Splits",
      summary: `Opp Rate: ${fmtPct(r.opportunity_rate)} · Power: ${fmtInt(r.power_successes)}/${fmtInt(r.power_attempts)} · Stopped: ${fmtPct(r.stop_rate)}`,
      right: `${fmtInt(r.stuffed_carries)} Stuffs`,
      rightColor: "text.secondary",
    });
  }
  if (primaryRole === "receiving" && player.receiving) {
    const r = player.receiving;
    extraRows.push({
      tag: "Situational Receiving",
      summary: `3rd Down: ${fmtInt(r.third_down_conversions)} conv (${fmtInt(r.third_down_receptions)} rec) · Deep: ${fmtInt(r.deep_receptions)}/${fmtInt(r.deep_targets)}`,
      right: `${fmtDec(r.yards_after_catch_per_reception, 1)} YAC/R`,
      rightColor: teamInk,
    });
  }
  if (primaryRole === "defense" && player.defense) {
    const d = player.defense;
    extraRows.push({
      tag: "Situational",
      summary: `3rd Down Stops: ${fmtInt(d.third_down_stops)} · Crucial: ${fmtInt(d.crucial_down_stops)} · RZ Disruptions: ${fmtInt(d.red_zone_disruptions)}`,
      right: `${fmtInt(d.havocCount)} Havoc`,
      rightColor: d.havocCount > 0 ? "var(--gg-pos)" : "text.muted",
    });
    if (d.sacks_third_down > 0 || d.tfl_third_down > 0) {
      extraRows.push({
        tag: "3rd Down Impact",
        summary: `${fmtHalf(d.sacks_third_down)} sacks · ${fmtHalf(d.tfl_third_down)} TFL on 3rd down`,
        right: "CLUTCH",
        rightColor: teamInk,
      });
    }
  }

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
      {/* Top team-colored spotlight header with secondary trim */}
      <Flex
        align="center"
        justify="space-between"
        px="1.35rem"
        py="0.48rem"
        bg={teamTheme.primary}
        color={teamTheme.onPrimary}
        borderBottom="0.22rem solid"
        borderColor={teamTheme.trim}
        flexShrink={0}
      >
        <Flex align="center" gap="0.55rem">
          <Text {...caps} fontSize="0.92rem" color={teamTheme.onPrimary} letterSpacing="0.1em">
            {teamShortName(teamId)} · Player Spotlight
          </Text>
          {player.position && (
            <Box px="0.45rem" py="0.08rem" bg={teamTheme.trim} color={teamTheme.onSecondary}>
              <Text {...caps} fontSize="0.72rem" color={teamTheme.onSecondary}>{player.position}</Text>
            </Box>
          )}
          {[
            player.passing && { id: "passing", label: "PASS" },
            player.rushing && { id: "rushing", label: "RUSH" },
            player.receiving && { id: "receiving", label: "REC" },
            player.defense && { id: "defense", label: "DEF" },
            player.kicker && { id: "kicker", label: "K" },
            player.punter && { id: "punter", label: "P" },
            (player.koReturn || player.puntReturn) && { id: "returns", label: "RET" },
            player.stCoverage && { id: "stCoverage", label: "ST" },
          ]
            .filter(Boolean)
            .map((pill) => {
              const active = primaryRole === pill.id;
              return (
                <Box
                  key={pill.id}
                  as="button"
                  type="button"
                  onClick={() => onSelectRole?.(pill.id)}
                  px="0.48rem"
                  py="0.08rem"
                  bg={active ? teamTheme.trim : "rgba(0,0,0,0.24)"}
                  color={active ? teamTheme.onSecondary : teamTheme.onPrimary}
                  cursor={onSelectRole ? "pointer" : "default"}
                >
                  <Text {...caps} fontSize="0.72rem" color={active ? teamTheme.onSecondary : teamTheme.onPrimary}>
                    {pill.label}
                  </Text>
                </Box>
              );
            })}
        </Flex>
        <Flex align="center" gap="0.65rem">
          {player.par?.total != null && (
            <Box px="0.5rem" py="0.08rem" bg={teamTheme.trim} color={teamTheme.onSecondary}>
              <Text {...caps} fontSize="0.74rem" color={teamTheme.onSecondary} style={tab}>
                PAR {fmtSigned(player.par.total, 1)}
              </Text>
            </Box>
          )}
          <Text {...caps} fontSize="0.76rem" color={teamTheme.onPrimary} opacity={0.85}>
            Live Selection
          </Text>
        </Flex>
      </Flex>

      {/* Top Hero Card: Left = Headshot + Name + 3×4 Stats, Right = Spatial / Role Grid */}
      <Grid
        templateColumns="minmax(0, 1.25fr) minmax(0, 0.95fr)"
        gap="0"
        borderBottom="0.125rem solid"
        borderColor="line.strong"
        bg="bg.secondary"
        flexShrink={0}
      >
        {/* Left: Headshot + Name + Dense Stats */}
        <Flex direction="column" p="1.15rem" borderRight="0.125rem solid" borderColor="line.strong" minW={0}>
          <Flex align="center" gap="1rem" mb="0.85rem">
            <Box w="5.2rem" h="5.2rem" bg="bg.card" border="0.125rem solid" borderColor={teamTheme.primary} overflow="hidden" flexShrink={0} display="flex" alignItems="center" justifyContent="center">
              {photo ? (
                <Image src={photo} alt={player.name} w="full" h="full" objectFit="cover" objectPosition="top center" />
              ) : (
                <Image src={teamLogo(teamId)} alt="" w="3.2rem" h="3.2rem" objectFit="contain" opacity={0.85} />
              )}
            </Box>
            <Box minW={0}>
              <Text {...heavy} fontStyle="italic" fontSize="2.2rem" lineHeight={1} textTransform="uppercase" color={teamInk} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                {player.name}
              </Text>
              <Text {...caps} fontSize="0.82rem" color="text.secondary" mt="0.28rem">
                {[teamShortName(teamId), bio.jersey != null ? `#${bio.jersey}` : null, player.position, bio.classYear, `${primaryRole ? primaryRole.toUpperCase() : "PLAYER"} PRODUCTION`].filter(Boolean).join(" · ")}
              </Text>
            </Box>
          </Flex>

          <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.4rem">
            {heroStats.map((s) => (
              <Box key={s.l} bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.65rem" py="0.42rem" minW={0}>
                <Text {...caps} fontSize="0.68rem" color="text.muted" whiteSpace="nowrap">{s.l}</Text>
                <Text {...heavy} fontStyle="italic" fontSize="1.38rem" lineHeight={1.15} color={s.color || "text.primary"} whiteSpace="nowrap" style={tab}>
                  {s.v}
                </Text>
              </Box>
            ))}
          </Grid>
        </Flex>

        {/* Right: Adaptive Spatial / Breakdown Grid */}
        <Box p="1rem" bg="bg.raised" minW={0}>
          {primaryRole === "passing" && <TargetZoneGrid breakdown={player.passing?.direction_breakdown} zoneEpa={zoneEpa} mode="passing" teamTheme={teamTheme} activeScope={activeScope} onSelectScope={handleSelectScope} />}
          {primaryRole === "receiving" && <TargetZoneGrid breakdown={player.receiving?.direction_breakdown} zoneEpa={zoneEpa} mode="receiving" teamTheme={teamTheme} activeScope={activeScope} onSelectScope={handleSelectScope} />}
          {primaryRole === "rushing" && <RushDirectionGrid game={game} playerKey={player.key} breakdown={player.rushing?.direction_breakdown} teamTheme={teamTheme} activeScope={activeScope} onSelectScope={handleSelectScope} />}
          {primaryRole === "defense" && <DefenseHavocGrid def={player.defense} teamInk={teamInk} activeScope={activeScope} onSelectScope={handleSelectScope} />}
          {(primaryRole === "kicker" || primaryRole === "punter" || primaryRole === "returns" || primaryRole === "stCoverage") && (
            <SpecialTeamsDetailGrid player={player} primaryRole={primaryRole} teamInk={teamInk} />
          )}
        </Box>
      </Grid>

      {/* Bottom Half: Left = Secondary Roles & Splits, Right = Key Game Plays */}
      <Grid flex="1" minH={0} templateColumns="minmax(0, 0.92fr) minmax(0, 1.28fr)" gap="0" overflow="hidden">
        {/* Splits & Other Roles */}
        <Flex direction="column" minH={0} borderRight="0.125rem solid" borderColor="line.strong" overflow="hidden">
          <Flex align="center" justify="space-between" px="1.15rem" py="0.44rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
            <Text {...caps} fontSize="0.84rem" color="text.secondary">PAR, Splits & Secondary Roles</Text>
          </Flex>
          <Flex direction="column" flex="1" minH={0} overflow="hidden">
            {extraRows.length === 0 ? (
              <Flex flex="1" align="center" justify="center" p="1.25rem">
                <Text fontSize="0.96rem" color="text.muted">Single-role game appearance — see primary production above.</Text>
              </Flex>
            ) : (
              extraRows.slice(0, 5).map((row, idx) => (
                <Flex
                  key={row.tag}
                  flex="1"
                  maxH="4.8rem"
                  minH={0}
                  align="center"
                  justify="space-between"
                  gap="0.75rem"
                  px="1.15rem"
                  py="0.5rem"
                  bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"}
                  borderBottom="0.0625rem solid"
                  borderColor="line.strong"
                >
                  <Box minW={0}>
                    <Text {...caps} fontSize="0.74rem" color={teamInk}>{row.tag}</Text>
                    <Text fontSize="0.94rem" fontWeight="700" color="text.primary" mt="0.1rem" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis" style={tab}>{row.summary}</Text>
                  </Box>
                  <Text {...heavy} fontSize="1.02rem" color={row.rightColor} whiteSpace="nowrap" style={tab}>{row.right}</Text>
                </Flex>
              ))
            )}
          </Flex>
        </Flex>

        {/* Key Game Plays with inline field strips + chart-click filter + click-to-zoom */}
        <Flex direction="column" minH={0} overflow="hidden">
          <Flex align="center" justify="space-between" gap="0.5rem" px="1.15rem" py="0.42rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
            <Flex align="center" gap="0.5rem" minW={0}>
              {zoomedPlay && (
                <Box
                  as="button"
                  type="button"
                  onClick={() => setZoomedPlayId(null)}
                  px="0.5rem"
                  py="0.12rem"
                  bg={teamTheme.primary}
                  color={teamTheme.onPrimary}
                  cursor="pointer"
                  flexShrink={0}
                >
                  <Text {...caps} fontSize="0.7rem" color={teamTheme.onPrimary}>← All Plays</Text>
                </Box>
              )}
              <Text {...caps} fontSize="0.82rem" color="text.secondary" whiteSpace="nowrap">
                {zoomedPlay ? "Play Zoom" : activeScope ? activeScope.label : "Key Game Plays"}
              </Text>
              {activeScope && !zoomedPlay && (
                <Box
                  as="button"
                  type="button"
                  onClick={() => handleSelectScope(null)}
                  px="0.45rem"
                  py="0.08rem"
                  bg={teamTheme.primary}
                  color={teamTheme.onPrimary}
                  cursor="pointer"
                  flexShrink={0}
                >
                  <Text {...caps} fontSize="0.66rem" color={teamTheme.onPrimary}>× Clear</Text>
                </Box>
              )}
            </Flex>
            <Flex align="center" gap="0.4rem" flexShrink={0}>
              <Text {...caps} fontSize="0.74rem" color="text.muted" style={tab}>
                {zoomedPlay ? `${zoomedPlay.quarter} · ${zoomedPlay.clock}` : `${filteredPlays.length} plays`}
              </Text>
              {!zoomedPlay && playTotalPages > 1 && (
                <>
                  <Box as="button" type="button" onClick={() => safePlayPage > 0 && setPlayPage(safePlayPage - 1)} disabled={safePlayPage === 0} px="0.4rem" py="0.1rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong" opacity={safePlayPage > 0 ? 1 : 0.4} cursor={safePlayPage > 0 ? "pointer" : "default"}>
                    <Text {...caps} fontSize="0.68rem">▲</Text>
                  </Box>
                  <Box as="button" type="button" onClick={() => safePlayPage < playTotalPages - 1 && setPlayPage(safePlayPage + 1)} disabled={safePlayPage >= playTotalPages - 1} px="0.4rem" py="0.1rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong" opacity={safePlayPage < playTotalPages - 1 ? 1 : 0.4} cursor={safePlayPage < playTotalPages - 1 ? "pointer" : "default"}>
                    <Text {...caps} fontSize="0.68rem">▼</Text>
                  </Box>
                </>
              )}
            </Flex>
          </Flex>

          {/* Full-size GptFieldGraph only when zoomed into a play */}
          {zoomedPlay?.rawPlay && (
            <Box px="0.85rem" py="0.45rem" bg="bg.raised" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
              <GptFieldGraph
                plays={[zoomedPlay.rawPlay]}
                highlightPlayId={zoomedPlay.id}
                teamId={zoomedPlay.offenseTeam || teamId}
                variant="standard"
                h="7.4rem"
              />
            </Box>
          )}

          {/* Either zoomed single-play card OR clickable list of key plays */}
          {zoomedPlay ? (
            <Flex direction="column" flex="1" minH={0} p="1rem" justify="space-between" bg="bg.secondary">
              <Box>
                <Flex align="center" justify="space-between" gap="0.5rem" mb="0.35rem">
                  <Text {...caps} fontSize="0.8rem" color={teamInk} style={tab}>
                    {[zoomedPlay.quarter, zoomedPlay.clock, zoomedPlay.downDist, zoomedPlay.spot && zoomedPlay.spotAfter ? `${zoomedPlay.spot} → ${zoomedPlay.spotAfter}` : zoomedPlay.spot].filter(Boolean).join(" · ")}
                  </Text>
                  <Flex align="center" gap="0.5rem">
                    {zoomedPlay.isScoring && (
                      <Box px="0.42rem" py="0.06rem" bg={teamTheme.primary} color={teamTheme.onPrimary}>
                        <Text {...caps} fontSize="0.68rem" color={teamTheme.onPrimary}>SCORE</Text>
                      </Box>
                    )}
                    {zoomedPlay.isHavoc && (
                      <Box px="0.42rem" py="0.06rem" bg="var(--gg-pos)" color="white">
                        <Text {...caps} fontSize="0.68rem" color="white">HAVOC</Text>
                      </Box>
                    )}
                  </Flex>
                </Flex>
                <Text fontSize="1.08rem" fontWeight="800" color="text.primary" lineHeight={1.28}>
                  {zoomedPlay.text}
                </Text>
              </Box>

              <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.4rem" my="0.5rem">
                <Box bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.65rem" py="0.4rem">
                  <Text {...caps} fontSize="0.64rem" color="text.muted">Yards</Text>
                  <Text {...heavy} fontStyle="italic" fontSize="1.35rem" color={teamInk} style={tab}>
                    {zoomedPlay.yards != null ? (zoomedPlay.yards > 0 ? `+${zoomedPlay.yards}` : zoomedPlay.yards) : "—"}
                  </Text>
                </Box>
                <Box bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.65rem" py="0.4rem">
                  <Text {...caps} fontSize="0.64rem" color="text.muted">EPA</Text>
                  <Text {...heavy} fontStyle="italic" fontSize="1.35rem" color={epaColor(zoomedPlay.epa)} style={tab}>
                    {fmtSigned(zoomedPlay.epa, 2)}
                  </Text>
                </Box>
                <Box bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.65rem" py="0.4rem">
                  <Text {...caps} fontSize="0.64rem" color="text.muted">EP Shift</Text>
                  <Text {...heavy} fontSize="1.05rem" color="text.primary" style={tab}>
                    {zoomedPlay.epPre != null && zoomedPlay.epPost != null ? `${zoomedPlay.epPre.toFixed(1)} → ${zoomedPlay.epPost.toFixed(1)}` : "—"}
                  </Text>
                </Box>
                <Box bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.65rem" py="0.4rem">
                  <Text {...caps} fontSize="0.64rem" color="text.muted">WP Shift</Text>
                  <Text {...heavy} fontSize="1.05rem" color={epaColor(zoomedPlay.wpa)} style={tab}>
                    {zoomedPlay.wpa != null ? `${zoomedPlay.wpa > 0 ? "+" : zoomedPlay.wpa < 0 ? "−" : ""}${(Math.abs(zoomedPlay.wpa) * 100).toFixed(1)}%` : "—"}
                  </Text>
                </Box>
              </Grid>

              {zoomedPlay.participants.length > 0 && (
                <Flex align="center" gap="0.4rem" flexWrap="wrap">
                  {zoomedPlay.participants.slice(0, 4).map((pt, i) => (
                    <Box key={`${pt.player_id}-${pt.role}-${i}`} px="0.5rem" py="0.16rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong">
                      <Text {...caps} fontSize="0.66rem" color="text.secondary">
                        {pt.role}: {formatPlayerName(pt.name)}
                      </Text>
                    </Box>
                  ))}
                </Flex>
              )}
            </Flex>
          ) : (
            <Flex direction="column" flex="1" minH={0} overflow="hidden">
              {keyPlays.length === 0 ? (
                <Flex flex="1" align="center" justify="center" p="1.25rem">
                  <Text fontSize="0.96rem" color="text.muted">No tagged play-by-play snaps found for this player.</Text>
                </Flex>
              ) : (
                keyPlays.map((pl, idx) => (
                  <Grid
                    key={pl.id}
                    flex="1"
                    minH={0}
                    templateColumns="minmax(0, 1fr) 13.5rem"
                    alignItems="center"
                    gap="0.75rem"
                    px="1.05rem"
                    py="0.35rem"
                    bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"}
                    borderBottom="0.0625rem solid"
                    borderColor="line.strong"
                    cursor="pointer"
                    onClick={() => setZoomedPlayId(pl.id)}
                    _hover={{ bg: "bg.raised" }}
                  >
                    <Box minW={0}>
                      <Flex align="center" justify="space-between" gap="0.45rem" mb="0.08rem">
                        <Flex align="center" gap="0.38rem" minW={0}>
                          <Text {...caps} fontSize="0.72rem" color="text.secondary" whiteSpace="nowrap" style={tab}>
                            {[pl.quarter, pl.clock, pl.downDist, pl.spot].filter(Boolean).join(" · ")}
                          </Text>
                          {pl.isScoring && (
                            <Box px="0.34rem" py="0.03rem" bg={teamTheme.primary} color={teamTheme.onPrimary} flexShrink={0}>
                              <Text {...caps} fontSize="0.6rem" color={teamTheme.onPrimary}>SCORE</Text>
                            </Box>
                          )}
                          {pl.isHavoc && (
                            <Box px="0.34rem" py="0.03rem" bg="var(--gg-pos)" color="white" flexShrink={0}>
                              <Text {...caps} fontSize="0.6rem" color="white">HAVOC</Text>
                            </Box>
                          )}
                        </Flex>
                        <Flex align="center" gap="0.45rem" flexShrink={0}>
                          {pl.yards != null && (
                            <Text {...heavy} fontSize="0.84rem" color="text.primary" style={tab}>
                              {pl.yards > 0 ? `+${pl.yards}` : pl.yards}y
                            </Text>
                          )}
                          {pl.epa != null && (
                            <Text {...heavy} fontSize="0.8rem" color={epaColor(pl.epa)} style={tab}>
                              {fmtSigned(pl.epa, 2)}
                            </Text>
                          )}
                        </Flex>
                      </Flex>
                      <Text fontSize="0.86rem" color="text.primary" lineHeight={1.2} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                        {pl.text}
                      </Text>
                    </Box>

                    {/* Compact inline field strip showing where this play occurred */}
                    <Box w="full" flexShrink={0}>
                      {pl.rawPlay && (
                        <GptFieldGraph
                          plays={[pl.rawPlay]}
                          highlightPlayId={pl.id}
                          teamId={pl.offenseTeam || teamId}
                          variant="strip"
                          h="2.15rem"
                        />
                      )}
                    </Box>
                  </Grid>
                ))
              )}
            </Flex>
          )}
        </Flex>
      </Grid>
    </Flex>
  );
};

export default FauxAiPlayerGameCard;
