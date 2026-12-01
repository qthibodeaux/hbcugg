import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { WIDE_W } from "../../game/export/PosterChrome";
import { matchupInks, teamLogo, teamShort, teamShortName } from "../../game/export/exportData";
import { FauxAiFit } from "./FauxAiFit";
import { SLIDE_H } from "./FauxAiSummarySlide";
import { buildTeamPlayersData, buildTeamRushLaneBreakdown, filterPlaysByChartScope, getTeamTheme } from "./fauxAiTeamPlayersModel";
import { FauxAiPlayerGameCard } from "./FauxAiPlayerGameCard";
import { GptFieldGraph } from "./GptFieldGraph";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Production Team Players Spotlight (`away` & `home` tabs).
//
// Master-Detail Presentation Layout (18rem Remote | 30rem Player List | 1fr Live Spotlight):
//   - Left Remote: Team toggle (GSU/SU), Unit (Offense / Defense / Special Teams),
//     Group filter, and Unit Snapshot.
//   - Middle Player List: Paginated roster for the active unit/group (zero scroll).
//     Clicking any player highlights them and updates the right stage live.
//   - Right Live Spotlight: Always-on Player Hero Card + adaptive Spatial Grid
//     (QB 3×3 zones, WR 3×3 targets, RB 3-lane direction, DEF 3-lane havoc, ST profile)
//     + Secondary Roles/Splits + Key Game Plays.
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };

const fmtInt = (v) => (typeof v === "number" && Number.isFinite(v) ? String(Math.round(v)) : "—");
const fmtDec = (v, d = 1) => (typeof v === "number" && Number.isFinite(v) ? v.toFixed(d) : "—");
const fmtHalf = (v) => (typeof v === "number" && Number.isFinite(v) ? (v % 1 ? v.toFixed(1) : String(Math.round(v))) : "—");
const fmtSigned = (v, d = 1) => (typeof v === "number" && Number.isFinite(v) ? `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}` : "—");

const UNITS = [
  { id: "offense", label: "Offense" },
  { id: "defense", label: "Defense" },
  { id: "special", label: "Special Teams" },
];

const ROLES_BY_UNIT = {
  offense: [
    { id: "all", label: "All Offense" },
    { id: "passing", label: "Passing" },
    { id: "rushing", label: "Rushing" },
    { id: "receiving", label: "Receiving" },
    { id: "oline", label: "O-Line" },
  ],
  defense: [
    { id: "all", label: "All Defense" },
    { id: "tacklers", label: "Tacklers" },
    { id: "passRush", label: "Pass Rush" },
    { id: "coverage", label: "Coverage & Havoc" },
  ],
  special: [
    { id: "all", label: "All ST" },
    { id: "kicking", label: "Kicking" },
    { id: "punting", label: "Punting" },
    { id: "returns", label: "Returns" },
    { id: "coverage", label: "Coverage" },
  ],
};

const DotLabel = ({ children, mb = "0.38rem", dotColor = "brand.500" }) => (
  <Flex align="center" gap="0.45rem" mb={mb} minW={0}>
    <Box w="0.5rem" h="0.5rem" borderRadius="full" bg={dotColor} flexShrink={0} />
    <Text {...caps} fontSize="0.82rem" color="text.secondary" whiteSpace="nowrap">{children}</Text>
  </Flex>
);

const Panel = ({ children, ...props }) => (
  <Box bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderRadius="0" px="0.9rem" py="0.65rem" minW={0} minH={0} {...props}>
    {children}
  </Box>
);

const fmtPct = (v) => (typeof v === "number" && Number.isFinite(v) ? `${Math.round(v * 100)}%` : "—");

// Build clickable role pills for every stat role this player recorded in the game.
const getPlayerRolePills = (p) => {
  if (!p) return [];
  const pills = [];
  if (p.passing) pills.push({ id: "passing", label: "PASS" });
  if (p.rushing) pills.push({ id: "rushing", label: "RUSH" });
  if (p.receiving) pills.push({ id: "receiving", label: "REC" });
  if (p.defense) pills.push({ id: "defense", label: "DEF" });
  if (p.kicker) pills.push({ id: "kicker", label: "K" });
  if (p.punter) pills.push({ id: "punter", label: "P" });
  if (p.koReturn || p.puntReturn) pills.push({ id: "returns", label: "RET" });
  if (p.stCoverage) pills.push({ id: "stCoverage", label: "ST" });
  return pills;
};

// Build a rich, scannable sub-line + headline metric for a given role lens.
const formatRowForLens = (p, lens) => {
  if (!p) return { line: "", metric: "—" };
  if (lens === "passing" && p.passing) {
    const x = p.passing;
    const bits = [
      `${fmtInt(x.completions)}/${fmtInt(x.attempts)} (${fmtPct(x.completion_pct)})`,
      `${fmtInt(x.touchdowns)} TD · ${fmtInt(x.interceptions)} INT`,
      `${fmtSigned(x.epa_total, 1)} EPA`,
    ];
    if (p.rushing?.yards) bits.push(`${fmtInt(p.rushing.yards)} rush`);
    return { line: bits.join(" · "), metric: `${fmtInt(x.yards)}y` };
  }
  if (lens === "rushing" && p.rushing) {
    const x = p.rushing;
    const bits = [
      `${fmtInt(x.attempts)} car · ${fmtDec(x.yards_per_carry, 1)} ypc`,
      x.touchdowns > 0 ? `${fmtInt(x.touchdowns)} TD` : null,
      `${fmtPct(x.success_rate)} SR`,
      `${fmtSigned(x.epa_total, 1)} EPA`,
    ].filter(Boolean);
    if (p.receiving?.yards) bits.push(`${fmtInt(p.receiving.yards)} rec`);
    return { line: bits.join(" · "), metric: `${fmtInt(x.yards)}y` };
  }
  if (lens === "receiving" && p.receiving) {
    const x = p.receiving;
    const bits = [
      `${fmtInt(x.receptions)}/${fmtInt(x.targets)} rec · ${fmtDec(x.yards_per_reception, 1)} y/r`,
      x.touchdowns > 0 ? `${fmtInt(x.touchdowns)} TD` : null,
      x.yards_after_catch != null ? `${fmtInt(x.yards_after_catch)} YAC` : null,
      `${fmtSigned(x.epa_total, 1)} EPA`,
    ].filter(Boolean);
    return { line: bits.join(" · "), metric: `${fmtInt(x.yards)}y` };
  }
  if (lens === "defense" && p.defense) {
    const d = p.defense;
    const bits = [`${fmtInt(d.solo_tackles)} solo · ${fmtInt(d.assisted_tackles)} ast`];
    if (d.sacks > 0) bits.push(`${fmtHalf(d.sacks)} SCK`);
    if (d.tfl > 0) bits.push(`${fmtHalf(d.tfl)} TFL`);
    if (d.qb_hurries > 0) bits.push(`${fmtInt(d.qb_hurries)} QBH`);
    if (d.interceptions > 0) bits.push(`${fmtInt(d.interceptions)} INT`);
    if (d.passes_defended > 0) bits.push(`${fmtInt(d.passes_defended)} PD`);
    if (d.havocCount > 0) bits.push(`${fmtInt(d.havocCount)} HAV`);
    return { line: bits.join(" · "), metric: `${fmtHalf(d.tackles)} TKL` };
  }
  if (lens === "kicker" && p.kicker) {
    const k = p.kicker;
    return { line: `FG ${k.fgMade}/${k.fgAtt} · PAT ${k.patMade}/${k.patAtt} · ${k.koKicks} KO (${k.koTB} TB)`, metric: `${k.points} PTS` };
  }
  if (lens === "punter" && p.punter) {
    const u = p.punter;
    return { line: `${u.punts} punts · Net ${fmtDec(u.avgNet, 1)} · Lng ${fmtInt(u.long)} · I20 ${u.inside20}`, metric: `${fmtDec(u.avgGross, 1)} AVG` };
  }
  if (lens === "returns" && (p.koReturn || p.puntReturn)) {
    const kr = p.koReturn;
    const pr = p.puntReturn;
    const bits = [];
    if (kr) bits.push(`KO ${kr.returns}-${kr.yards}y (${fmtDec(kr.avg, 1)})`);
    if (pr) bits.push(`PR ${pr.returns}-${pr.yards}y (${fmtDec(pr.avg, 1)})`);
    return { line: bits.join(" · "), metric: `${(kr?.yards ?? 0) + (pr?.yards ?? 0)}y` };
  }
  if (lens === "stCoverage" && p.stCoverage) {
    const c = p.stCoverage;
    return { line: `KO ${c.kickoff} · Punt ${c.punt}${c.avgStopSpot != null ? ` · Stop Own ${Math.round(c.avgStopSpot)}` : ""}`, metric: `${c.tackles} TKL` };
  }
  return { line: "", metric: "—" };
};

// Build the ordered list of roster items for the middle Player List column.
const buildPlayerList = (data, unit, role) => {
  const seen = new Set();
  const out = [];
  const pushUnique = (key, defaultLens) => {
    const p = data.byKey[key];
    if (!key || !p || seen.has(key)) return;
    seen.add(key);
    out.push({ key, player: p, defaultLens, pills: getPlayerRolePills(p) });
  };

  if (unit === "offense") {
    if (role === "all" || role === "passing" || role === "oline") {
      for (const p of data.offense.passing) pushUnique(p.key, "passing");
    }
    if (role === "all" || role === "rushing" || role === "oline") {
      for (const r of data.offense.rushing) pushUnique(r.key, "rushing");
    }
    if (role === "all" || role === "receiving") {
      for (const r of data.offense.receiving) pushUnique(r.key, "receiving");
    }
    return out;
  }

  if (unit === "defense") {
    const src =
      role === "tacklers" ? data.defense.tacklers
        : role === "passRush" ? data.defense.passRush
          : role === "coverage" ? data.defense.coverage
            : data.defense.all;
    for (const d of src) pushUnique(d.key, "defense");
    return out;
  }

  // Special Teams
  if (role === "all" || role === "kicking") {
    for (const k of data.specialTeams.kickers) pushUnique(k.key, "kicker");
  }
  if (role === "all" || role === "punting") {
    for (const p of data.specialTeams.punters) pushUnique(p.key, "punter");
  }
  if (role === "all" || role === "returns") {
    for (const r of [...data.specialTeams.koReturners, ...data.specialTeams.puntReturners]) pushUnique(r.key, "returns");
  }
  if (role === "all" || role === "coverage") {
    for (const c of data.specialTeams.coverage) pushUnique(c.key, "stCoverage");
  }
  return out;
};

// ── Dedicated Full-Width O-Line / Trenches Panel (50% Run Blocking | 50% Pass Protection, clickable Rush Lanes) ──
const OlineTrenchesPanel = ({ game, teamId, teamTheme }) => {
  const [laneFilter, setLaneFilter] = useState(null);
  const [playPage, setPlayPage] = useState(0);
  const tr = game?.trenches?.[teamId] ?? null;
  const rb = tr?.run_blocking ?? null;
  const pp = tr?.pass_protection ?? null;

  const dirs = useMemo(
    () => buildTeamRushLaneBreakdown(game, teamId, rb),
    [game, teamId, rb]
  );

  const activeScope = laneFilter?.teamId === teamId ? laneFilter.scope : null;

  const filteredRushPlays = useMemo(
    () => (activeScope ? filterPlaysByChartScope(game, { teamId, player: null, scope: activeScope }) : []),
    [game, teamId, activeScope]
  );

  const toggleLane = (lane, band, label) => {
    const same = activeScope?.lane === lane && activeScope?.band === band;
    setLaneFilter(same ? null : { teamId, scope: { kind: "rushLane", lane, band, label } });
    setPlayPage(0);
  };

  const pressurePlays = useMemo(() => {
    const pbp = Array.isArray(game?.play_by_play) ? game.play_by_play : [];
    return pbp
      .filter((p) => {
        if (p.no_play || p.nullified) return false;
        if ((p.offense_team ?? p.offense_team_id) !== teamId) return false;
        const txt = String(p.raw_text ?? p.description ?? "").toLowerCase();
        return txt.includes("sacked") || txt.includes("hurried") || (Array.isArray(p.actions) && p.actions.some((a) => a?.pressure_detected || a?.type === "SACK"));
      })
      .slice(0, 4);
  }, [game, teamId]);

  if (!rb && !pp) {
    return (
      <Flex flex="1" align="center" justify="center" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
        <Text fontSize="1.05rem" color="text.muted">No O-Line trenches data published for this game.</Text>
      </Flex>
    );
  }

  const maxPos = Math.max(10, ...dirs.map((d) => d.posYds));
  const maxNeg = Math.max(5, ...dirs.map((d) => d.negYds));
  const hasNeg = dirs.some((d) => d.negYds > 0);
  const lineColor = teamTheme.primary;
  const hltColor = teamTheme.trim !== teamTheme.primary ? teamTheme.trim : teamTheme.zoneFill;

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderLeft="none" overflow="hidden">
      <Flex align="center" justify="space-between" px="1.35rem" py="0.48rem" bg={teamTheme.primary} color={teamTheme.onPrimary} borderBottom="0.22rem solid" borderColor={teamTheme.trim} flexShrink={0}>
        <Text {...caps} fontSize="0.92rem" color={teamTheme.onPrimary} letterSpacing="0.1em">
          {teamShortName(teamId)} · Offensive Line & Trenches
        </Text>
        <Text {...caps} fontSize="0.76rem" color={teamTheme.onPrimary} opacity={0.85}>
          Run Blocking · Pass Protection
        </Text>
      </Flex>

      {/* 50 / 50 Split: Left = Run Blocking, Right = Pass Protection */}
      <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="0" overflow="hidden">
        {/* LEFT: RUN BLOCKING */}
        <Flex direction="column" minH={0} borderRight="0.125rem solid" borderColor="line.strong" overflow="hidden">
          <Flex align="center" justify="space-between" px="1.2rem" py="0.46rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
            <Text {...caps} fontSize="0.86rem" color="text.primary">Run Blocking</Text>
            <Text {...caps} fontSize="0.74rem" color="text.muted" style={tab}>
              {fmtInt(rb?.rushes)} rushes · {fmtInt(rb?.rush_yards)} yds
            </Text>
          </Flex>

          <Flex direction="column" flex="1" minH={0} p="1.15rem" justify="space-between" gap="0.85rem">
            {/* 3×2 Run Blocking KPIs */}
            <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.45rem" flexShrink={0}>
              {[
                { l: "Line Yds / Rush", v: fmtDec(rb?.line_yards_per_rush, 1), accent: true },
                { l: "Hlt Yds / Rush", v: fmtDec(rb?.highlight_yards_per_rush, 1) },
                { l: "Yds / Carry", v: fmtDec(rb?.yards_per_carry, 1) },
                { l: "Opportunity %", v: fmtPct(rb?.opportunity_rate) },
                { l: "Stuff Rate", v: fmtPct(rb?.stuff_rate) },
                { l: "Power Conv", v: rb?.power ? `${rb.power.made}/${rb.power.attempts}` : "—" },
              ].map((s) => (
                <Box key={s.l} bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.75rem" py="0.5rem">
                  <Text {...caps} fontSize="0.68rem" color="text.muted">{s.l}</Text>
                  <Text {...heavy} fontStyle="italic" fontSize="1.6rem" color={s.accent ? teamTheme.ink : "text.primary"} style={tab}>{s.v}</Text>
                </Box>
              ))}
            </Grid>

            {/* Per-Rush Team Lanes Chart (Line + Secondary Highlight above 0-line, Negative losses below) */}
            <Flex direction="column" flex="1" minH={0} p="0.9rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong">
              <Flex align="center" justify="space-between" mb="0.35rem" flexShrink={0}>
                <Text {...caps} fontSize="0.74rem" color="text.muted">Team Rush Lanes (Click bar to filter plays)</Text>
                <Flex align="center" gap="0.5rem">
                  <Flex align="center" gap="0.2rem"><Box w="0.55rem" h="0.55rem" bg={lineColor} /><Text {...caps} fontSize="0.62rem" color="text.muted">Line</Text></Flex>
                  <Flex align="center" gap="0.2rem"><Box w="0.55rem" h="0.55rem" bg={hltColor} /><Text {...caps} fontSize="0.62rem" color="text.muted">Hlt</Text></Flex>
                  <Flex align="center" gap="0.2rem"><Box w="0.55rem" h="0.55rem" bg="var(--gg-neg)" /><Text {...caps} fontSize="0.62rem" color="text.muted">Loss</Text></Flex>
                </Flex>
              </Flex>

              <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.75rem" mb="0.2rem" flexShrink={0}>
                {dirs.map((d) => (
                  <Text key={d.key} {...heavy} fontStyle="italic" fontSize="1.4rem" textAlign="center" color={d.att === 0 ? "text.muted" : d.netYds < 0 ? "var(--gg-neg)" : teamTheme.ink} style={tab}>
                    {d.att > 0 ? `${Math.round(d.netYds)}y` : "—"}
                  </Text>
                ))}
              </Grid>

              <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.75rem" flex="1" minH="6rem">
                {dirs.map((d) => {
                  const posPct = d.posYds > 0 ? Math.max(12, Math.round((d.posYds / maxPos) * 100)) : 0;
                  const hltShare = d.posYds > 0 && d.hltYds > 0 ? Math.min(85, Math.round((d.hltYds / d.posYds) * 100)) : 0;
                  const hltOn = activeScope?.lane === d.key && activeScope?.band === "hlt";
                  const posOn = activeScope?.lane === d.key && activeScope?.band === "pos";
                  return (
                    <Flex key={d.key} align="flex-end" justify="center" px="0.7rem" h="full">
                      {posPct > 0 && (
                        <Flex direction="column" w="full" style={{ height: `${posPct}%` }} overflow="hidden">
                          {hltShare > 0 && (
                            <Box
                              as="button"
                              type="button"
                              onClick={() => toggleLane(d.key, "hlt", `${d.label} · Highlight Runs`)}
                              w="full"
                              bg={hltColor}
                              cursor="pointer"
                              outline={hltOn ? "0.1875rem solid" : "none"}
                              outlineColor="brand.500"
                              outlineOffset="-0.1875rem"
                              style={{ height: `${hltShare}%` }}
                              title={`Filter ${d.label} highlight runs (5+ yds)`}
                            />
                          )}
                          <Box
                            as="button"
                            type="button"
                            onClick={() => toggleLane(d.key, "pos", `${d.label} · Positive Runs`)}
                            w="full"
                            flex="1"
                            bg={lineColor}
                            cursor="pointer"
                            outline={posOn ? "0.1875rem solid" : "none"}
                            outlineColor="brand.500"
                            outlineOffset="-0.1875rem"
                            title={`Filter ${d.label} positive runs`}
                          />
                        </Flex>
                      )}
                    </Flex>
                  );
                })}
              </Grid>

              {/* Single continuous level 0-axis */}
              <Box h="0.125rem" w="full" bg="text.muted" flexShrink={0} />

              <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.75rem" h={hasNeg ? "2.6rem" : "1rem"} flexShrink={0}>
                {dirs.map((d) => {
                  const negPct = d.negYds > 0 ? Math.max(24, Math.round((d.negYds / maxNeg) * 100)) : 0;
                  const negOn = activeScope?.lane === d.key && activeScope?.band === "neg";
                  return (
                    <Flex key={d.key} align="flex-start" justify="center" px="0.7rem" h="full">
                      {negPct > 0 && (
                        <Box
                          as="button"
                          type="button"
                          onClick={() => toggleLane(d.key, "neg", `${d.label} · Losses / Stuffs`)}
                          w="full"
                          bg="var(--gg-neg)"
                          cursor="pointer"
                          outline={negOn ? "0.1875rem solid" : "none"}
                          outlineColor="brand.500"
                          outlineOffset="-0.1875rem"
                          style={{ height: `${negPct}%` }}
                          title={`Filter ${d.label} negative / stuffed runs`}
                        />
                      )}
                    </Flex>
                  );
                })}
              </Grid>

              <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.75rem" mt="0.22rem" flexShrink={0}>
                {dirs.map((d) => {
                  const allOn = activeScope?.lane === d.key && activeScope?.band === "all";
                  return (
                    <Box
                      key={d.key}
                      as={d.att > 0 ? "button" : "div"}
                      type={d.att > 0 ? "button" : undefined}
                      onClick={d.att > 0 ? () => toggleLane(d.key, "all", `${d.label} · All Runs`) : undefined}
                      textAlign="center"
                      opacity={d.att > 0 ? 1 : 0.45}
                      cursor={d.att > 0 ? "pointer" : "default"}
                      borderBottom={allOn ? "0.1875rem solid" : "0.1875rem solid transparent"}
                      borderBottomColor={allOn ? "brand.500" : "transparent"}
                    >
                      <Text {...caps} fontSize="0.78rem" color="text.primary">{d.label}</Text>
                      <Text fontSize="0.72rem" fontWeight="700" color="text.secondary" style={tab}>
                        {d.att > 0 ? `${d.att} car · ${fmtDec(d.ypc, 1)} ypc` : "0 car"}
                      </Text>
                      <Text fontSize="0.66rem" fontWeight="800" color="var(--gg-neg)" minH="0.9rem" style={tab}>
                        {d.stuffed > 0 ? `${d.stuffed} stuffed` : d.negYds > 0 ? `−${Math.round(d.negYds)}y loss` : " "}
                      </Text>
                    </Box>
                  );
                })}
              </Grid>
            </Flex>

            {/* Run Success by Down */}
            {rb?.by_down && (
              <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.45rem" flexShrink={0}>
                {["1st", "2nd", "3rd"].map((dn) => {
                  const d = rb.by_down[dn];
                  return (
                    <Flex key={dn} align="center" justify="space-between" bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.8rem" py="0.48rem">
                      <Text {...caps} fontSize="0.72rem" color="text.muted">{dn} Down SR</Text>
                      <Text {...heavy} fontSize="1.1rem" color="text.primary" style={tab}>{d ? fmtPct(d.rate) : "—"}</Text>
                    </Flex>
                  );
                })}
              </Grid>
            )}
          </Flex>
        </Flex>

        {/* RIGHT: PASS PROTECTION */}
        <Flex direction="column" minH={0} overflow="hidden">
          <Flex align="center" justify="space-between" px="1.2rem" py="0.46rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
            <Text {...caps} fontSize="0.86rem" color="text.primary">Pass Protection</Text>
            <Text {...caps} fontSize="0.74rem" color="text.muted" style={tab}>
              {fmtInt(pp?.dropbacks)} dropbacks · {fmtInt(pp?.sacks_allowed)} sacks
            </Text>
          </Flex>

          <Flex direction="column" flex="1" minH={0} p="1.15rem" justify="space-between" gap="0.85rem">
            {/* 3×2 Pass Protection KPIs */}
            <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.45rem" flexShrink={0}>
              {[
                { l: "Dropbacks", v: fmtInt(pp?.dropbacks) },
                { l: "Sacks Allowed", v: fmtInt(pp?.sacks_allowed), accent: true },
                { l: "Sack Yds Lost", v: fmtInt(pp?.sack_yards_lost) },
                { l: "Pressures", v: fmtInt(pp?.pressures_allowed) },
                { l: "Pressure Rate", v: fmtPct(pp?.pressure_rate_allowed) },
                { l: "Clean Pocket Cmp%", v: fmtPct(pp?.clean_pocket_completion_pct), accent: true },
              ].map((s) => (
                <Box key={s.l} bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.75rem" py="0.5rem">
                  <Text {...caps} fontSize="0.68rem" color="text.muted">{s.l}</Text>
                  <Text {...heavy} fontStyle="italic" fontSize="1.6rem" color={s.accent ? teamTheme.ink : "text.primary"} style={tab}>{s.v}</Text>
                </Box>
              ))}
            </Grid>

            {/* Sack Rate by Down */}
            {pp?.sack_rate_by_down && (
              <Box bg="bg.raised" border="0.0625rem solid" borderColor="line.strong" p="0.9rem" flexShrink={0}>
                <Text {...caps} fontSize="0.74rem" color="text.muted" mb="0.55rem">Sacks Allowed by Down</Text>
                <Flex direction="column" gap="0.5rem">
                  {["1st", "2nd", "3rd"].map((dn) => {
                    const d = pp.sack_rate_by_down[dn] ?? { sacks: 0, dropbacks: 0, rate: 0 };
                    const barW = Math.min(100, Math.round((d.rate ?? 0) * 100));
                    return (
                      <Box key={dn}>
                        <Flex align="center" justify="space-between" mb="0.18rem">
                          <Text {...caps} fontSize="0.76rem" color="text.secondary">{dn} Down</Text>
                          <Text {...heavy} fontSize="0.9rem" color={d.sacks > 0 ? "var(--gg-neg)" : "var(--gg-pos)"} style={tab}>
                            {d.sacks} sacks / {d.dropbacks} DB ({fmtPct(d.rate)})
                          </Text>
                        </Flex>
                        <Box h="0.55rem" w="full" bg="bg.card" border="0.0625rem solid" borderColor="line.strong" overflow="hidden">
                          {barW > 0 && <Box h="full" bg="var(--gg-neg)" style={{ width: `${barW}%` }} />}
                        </Box>
                      </Box>
                    );
                  })}
                </Flex>
              </Box>
            )}

            {/* Filtered Rush Plays Log (when a Rush Lane bar is clicked) OR Pressure / Sack Events Log */}
            {(() => {
              const totalFilteredPages = Math.max(1, Math.ceil(filteredRushPlays.length / 4));
              const safePg = Math.min(playPage, totalFilteredPages - 1);
              const visibleFiltered = filteredRushPlays.slice(safePg * 4, (safePg + 1) * 4);
              return (
                <Flex direction="column" flex="1" minH={0} bg="bg.secondary" border="0.0625rem solid" borderColor="line.strong" overflow="hidden">
                  <Flex align="center" justify="space-between" gap="0.5rem" px="0.9rem" py="0.38rem" bg="bg.card" borderBottom="0.0625rem solid" borderColor="line.strong" flexShrink={0}>
                    <Flex align="center" gap="0.45rem" minW={0}>
                      <Text {...caps} fontSize="0.74rem" color="text.secondary" whiteSpace="nowrap">
                        {activeScope ? activeScope.label : "Pressures & Sacks Faced"}
                      </Text>
                      {activeScope && (
                        <Box as="button" type="button" onClick={() => setLaneFilter(null)} px="0.42rem" py="0.06rem" bg={teamTheme.primary} color={teamTheme.onPrimary} cursor="pointer">
                          <Text {...caps} fontSize="0.64rem" color={teamTheme.onPrimary}>× Clear</Text>
                        </Box>
                      )}
                    </Flex>
                    <Flex align="center" gap="0.35rem" flexShrink={0}>
                      <Text {...caps} fontSize="0.7rem" color="text.muted" style={tab}>
                        {activeScope ? `${filteredRushPlays.length} plays` : `${pressurePlays.length} plays`}
                      </Text>
                      {activeScope && totalFilteredPages > 1 && (
                        <>
                          <Box as="button" type="button" onClick={() => safePg > 0 && setPlayPage(safePg - 1)} disabled={safePg === 0} px="0.38rem" py="0.08rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong" opacity={safePg > 0 ? 1 : 0.4} cursor={safePg > 0 ? "pointer" : "default"}>
                            <Text {...caps} fontSize="0.66rem">▲</Text>
                          </Box>
                          <Box as="button" type="button" onClick={() => safePg < totalFilteredPages - 1 && setPlayPage(safePg + 1)} disabled={safePg >= totalFilteredPages - 1} px="0.38rem" py="0.08rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong" opacity={safePg < totalFilteredPages - 1 ? 1 : 0.4} cursor={safePg < totalFilteredPages - 1 ? "pointer" : "default"}>
                            <Text {...caps} fontSize="0.66rem">▼</Text>
                          </Box>
                        </>
                      )}
                    </Flex>
                  </Flex>
                  <Flex direction="column" flex="1" minH={0} overflow="hidden">
                    {activeScope ? (
                      visibleFiltered.length === 0 ? (
                        <Flex flex="1" align="center" justify="center" p="1rem">
                          <Text fontSize="0.88rem" color="text.muted">No matching rush plays for this filter.</Text>
                        </Flex>
                      ) : (
                        visibleFiltered.map((pl, idx) => (
                          <Grid
                            key={pl.id}
                            flex="1"
                            minH={0}
                            templateColumns="minmax(0, 1fr) 11.5rem"
                            alignItems="center"
                            gap="0.6rem"
                            px="0.9rem"
                            py="0.3rem"
                            bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"}
                            borderBottom="0.0625rem solid"
                            borderColor="line.strong"
                          >
                            <Box minW={0}>
                              <Flex align="center" justify="space-between" gap="0.4rem">
                                <Text {...caps} fontSize="0.68rem" color="text.muted" whiteSpace="nowrap" style={tab}>
                                  {[pl.quarter, pl.clock, pl.downDist, pl.spot].filter(Boolean).join(" · ")}
                                </Text>
                                <Text {...heavy} fontSize="0.8rem" color={pl.yards <= 0 ? "var(--gg-neg)" : "text.primary"} style={tab}>
                                  {pl.yards > 0 ? `+${pl.yards}y` : `${pl.yards}y`}
                                </Text>
                              </Flex>
                              <Text fontSize="0.82rem" color="text.primary" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                                {pl.text}
                              </Text>
                            </Box>
                            {pl.rawPlay && (
                              <GptFieldGraph plays={[pl.rawPlay]} highlightPlayId={pl.id} teamId={teamId} variant="strip" h="1.95rem" />
                            )}
                          </Grid>
                        ))
                      )
                    ) : pressurePlays.length === 0 ? (
                      <Flex flex="1" align="center" justify="center" p="1rem">
                        <Text {...caps} fontSize="0.86rem" color="var(--gg-pos)">Clean Pocket — No Sacks or Hurries Logged</Text>
                      </Flex>
                    ) : (
                      pressurePlays.map((pl, idx) => (
                        <Flex key={pl.play_id ?? idx} flex="1" minH={0} direction="column" justify="center" px="0.9rem" py="0.35rem" bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"} borderBottom="0.0625rem solid" borderColor="line.strong">
                          <Text {...caps} fontSize="0.68rem" color="text.muted" style={tab}>
                            Q{pl.quarter} · {pl.clock} · {pl.down}&amp;{pl.distance} · {pl.spot?.display || ""}
                          </Text>
                          <Text fontSize="0.84rem" color="text.primary" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                            {String(pl.description ?? pl.raw_text ?? "").replace(/\([^)]*\)/g, " ").replace(/#\d+\s*/g, "").replace(/\s+/g, " ").trim()}
                          </Text>
                        </Flex>
                      ))
                    )}
                  </Flex>
                </Flex>
              );
            })()}
          </Flex>
        </Flex>
      </Grid>
    </Flex>
  );
};

const LIST_PAGE_SIZE = 9;

export const FauxAiTeamPlayersSpotlight = ({ game, header, teamId, onSection, onSpot }) => {
  const [unit, setUnit] = useState("offense");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(0);
  const [selectedPlayerKey, setSelectedPlayerKey] = useState(null);
  const [roleOverride, setRoleOverride] = useState(null);

  const { away: awayInk, home: homeInk } = matchupInks(header.awayId, header.homeId);
  const teamInk = teamId === header.homeId ? homeInk : awayInk;
  const teamTheme = useMemo(() => getTeamTheme(teamId, teamInk), [teamId, teamInk]);
  const data = useMemo(() => buildTeamPlayersData(game, teamId), [game, teamId]);
  const playerList = useMemo(() => buildPlayerList(data, unit, role), [data, unit, role]);

  const totalPages = Math.max(1, Math.ceil(playerList.length / LIST_PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visibleList = playerList.slice(safePage * LIST_PAGE_SIZE, (safePage + 1) * LIST_PAGE_SIZE);

  // Always show a live player on the right: user's active selection if in the current list, else #1 in list.
  const activeKey =
    selectedPlayerKey && playerList.some((p) => p.key === selectedPlayerKey)
      ? selectedPlayerKey
      : playerList[0]?.key ?? null;
  const activePlayer = activeKey ? data.byKey[activeKey] ?? null : null;

  const roleOptions = ROLES_BY_UNIT[unit] ?? ROLES_BY_UNIT.offense;
  const activeUnitLabel = UNITS.find((u) => u.id === unit)?.label ?? "Players";
  const activeRoleLabel = roleOptions.find((r) => r.id === role)?.label ?? "All";

  const handleUnit = (nextUnit) => {
    setUnit(nextUnit);
    setRole("all");
    setPage(0);
    setSelectedPlayerKey(null);
    setRoleOverride(null);
  };

  const handleRole = (nextRole) => {
    setRole(nextRole);
    setPage(0);
    setSelectedPlayerKey(null);
    setRoleOverride(null);
  };

  const handleSwitchTeam = (sec) => {
    setPage(0);
    setSelectedPlayerKey(null);
    setRoleOverride(null);
    onSection?.(sec);
  };

  const unitSnapshot =
    unit === "offense"
      ? [
          { l: "Pass Yds", v: fmtInt(data.offense.totals.passYards) },
          { l: "Rush Yds", v: fmtInt(data.offense.totals.rushYards) },
          { l: "Off TDs", v: fmtInt(data.offense.totals.passTD + data.offense.totals.rushTD) },
          { l: "Total EPA", v: fmtSigned(data.offense.totals.totalEpa, 1) },
        ]
      : unit === "defense"
        ? [
            { l: "Sacks", v: fmtHalf(data.defense.totals.sacks) },
            { l: "TFL", v: fmtHalf(data.defense.totals.tfl) },
            { l: "Havoc", v: fmtInt(data.defense.totals.havoc) },
            { l: "3rd Stops", v: fmtInt(data.defense.totals.thirdStops) },
          ]
        : [
            { l: "FG", v: `${data.specialTeams.totals.fgMade}/${data.specialTeams.totals.fgAtt}` },
            { l: "PAT", v: `${data.specialTeams.totals.patMade}/${data.specialTeams.totals.patAtt}` },
            { l: "Punt Avg", v: fmtDec(data.specialTeams.totals.puntAvg, 1) },
            { l: "Ret Yds", v: fmtInt(data.specialTeams.totals.retYards) },
          ];

  const handleOpenCompare = () => {
    const group =
      unit === "defense" ? "def"
        : unit === "special" ? "st"
          : role === "rushing" ? "rb"
            : role === "receiving" ? "wr"
              : "qb";
    onSpot?.({ kind: "compare", group });
    onSection?.("compare");
  };

  const isOline = unit === "offense" && role === "oline";

  return (
    <FauxAiFit w={WIDE_W / 16} h={SLIDE_H} fillHeight>
      <Grid
        data-gg-poster=""
        w="full"
        h="full"
        templateColumns={isOline ? "18.5rem minmax(0, 1fr)" : "18.5rem 29.5rem minmax(0, 1fr)"}
        gap="0"
        p="0"
        bg="bg.primary"
        color="text.primary"
        overflow="hidden"
      >
        {/* Col 1: Compact Remote */}
        <Flex direction="column" gap="0" minH={0}>
          <Panel py="0.65rem">
            <DotLabel mb="0.35rem" dotColor={teamTheme.primary}>Team / VS</DotLabel>
            <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr) 3.4rem" gap="0.28rem">
              {[
                { sec: "away", id: header.awayId, ink: awayInk },
                { sec: "home", id: header.homeId, ink: homeInk },
              ].map((t) => {
                const on = teamId === t.id;
                const th = getTeamTheme(t.id, t.ink);
                return (
                  <Box
                    key={t.id}
                    as="button"
                    type="button"
                    onClick={() => handleSwitchTeam(t.sec)}
                    aria-pressed={on}
                    px="0.42rem"
                    py="0.42rem"
                    borderRadius="0"
                    bg={on ? th.primary : "bg.card"}
                    color={on ? th.onPrimary : "text.primary"}
                    borderBottom={on ? "0.18rem solid" : "0.18rem solid transparent"}
                    borderBottomColor={on ? th.trim : "transparent"}
                    cursor="pointer"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    gap="0.3rem"
                    _hover={on ? undefined : { bg: "bg.raised" }}
                  >
                    <Image src={teamLogo(t.id)} alt="" w="1.15rem" h="1.15rem" objectFit="contain" />
                    <Text {...heavy} fontSize="0.86rem" color={on ? th.onPrimary : "text.primary"}>{teamShort(t.id)}</Text>
                  </Box>
                );
              })}
              <Box
                as="button"
                type="button"
                onClick={handleOpenCompare}
                px="0.35rem"
                py="0.42rem"
                borderRadius="0"
                bg="bg.raised"
                color="text.primary"
                border="0.0625rem solid"
                borderColor="line.strong"
                cursor="pointer"
                _hover={{ bg: "brand.500", color: "white", borderColor: "brand.500" }}
                title="Compare players head-to-head"
              >
                <Text {...heavy} fontStyle="italic" fontSize="0.88rem">VS</Text>
              </Box>
            </Grid>
          </Panel>

          <Panel py="0.65rem">
            <DotLabel mb="0.35rem" dotColor={teamTheme.primary}>Unit</DotLabel>
            <Flex direction="column" gap="0.28rem">
              {UNITS.map((u) => {
                const on = unit === u.id;
                return (
                  <Box
                    key={u.id}
                    as="button"
                    type="button"
                    onClick={() => handleUnit(u.id)}
                    aria-pressed={on}
                    px="0.72rem"
                    py="0.44rem"
                    borderRadius="0"
                    textAlign="left"
                    cursor="pointer"
                    bg={on ? teamTheme.primary : "bg.card"}
                    color={on ? teamTheme.onPrimary : "text.primary"}
                    borderLeft={on ? "0.24rem solid" : "0.24rem solid transparent"}
                    borderLeftColor={on ? teamTheme.trim : "transparent"}
                    _hover={on ? undefined : { bg: "bg.raised" }}
                  >
                    <Text {...heavy} fontSize="0.96rem" textTransform="uppercase" letterSpacing="0.03em">{u.label}</Text>
                  </Box>
                );
              })}
            </Flex>
          </Panel>

          <Panel py="0.65rem">
            <DotLabel mb="0.35rem" dotColor={teamTheme.primary}>Group</DotLabel>
            <Flex direction="column" gap="0.24rem">
              {roleOptions.map((r) => {
                const on = role === r.id;
                return (
                  <Box
                    key={r.id}
                    as="button"
                    type="button"
                    onClick={() => handleRole(r.id)}
                    aria-pressed={on}
                    px="0.72rem"
                    py="0.36rem"
                    borderRadius="0"
                    textAlign="left"
                    cursor="pointer"
                    bg={on ? teamTheme.primary : "bg.raised"}
                    color={on ? teamTheme.onPrimary : "text.secondary"}
                    borderLeft={on ? "0.24rem solid" : "0.24rem solid transparent"}
                    borderLeftColor={on ? teamTheme.trim : "transparent"}
                    _hover={on ? undefined : { color: "text.primary" }}
                  >
                    <Text {...caps} fontSize="0.8rem">{r.label}</Text>
                  </Box>
                );
              })}
            </Flex>
          </Panel>

          <Panel flex="1" display="flex" flexDirection="column" justifyContent="space-between" py="0.65rem">
            <Box>
              <DotLabel mb="0.4rem" dotColor={teamTheme.primary}>{teamShortName(teamId)} · {activeUnitLabel}</DotLabel>
              <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.35rem">
                {unitSnapshot.map((s) => (
                  <Box key={s.l} bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.55rem" py="0.4rem">
                    <Text {...caps} fontSize="0.64rem" color="text.muted">{s.l}</Text>
                    <Text {...heavy} fontStyle="italic" fontSize="1.25rem" color={teamInk} style={tab}>{s.v}</Text>
                  </Box>
                ))}
              </Grid>
            </Box>
          </Panel>
        </Flex>

        {/* Col 2: Live Player List (hidden on O-Line unit view so Run Blocking + Pass Protection take full width) */}
        {!isOline && (
        <Flex direction="column" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderLeft="none" overflow="hidden">
          <Flex
            align="center"
            justify="space-between"
            gap="0.5rem"
            px="1rem"
            py="0.48rem"
            bg={teamTheme.primary}
            color={teamTheme.onPrimary}
            borderBottom="0.22rem solid"
            borderColor={teamTheme.trim}
            flexShrink={0}
          >
            <Text {...caps} fontSize="0.88rem" color={teamTheme.onPrimary} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
              {activeRoleLabel} ({playerList.length})
            </Text>
            {totalPages > 1 && (
              <Flex align="center" gap="0.3rem" flexShrink={0}>
                <Text {...caps} fontSize="0.74rem" color={teamTheme.onPrimary} opacity={0.9} style={tab}>
                  {safePage + 1}/{totalPages}
                </Text>
                <Box
                  as="button"
                  type="button"
                  onClick={() => safePage > 0 && setPage(safePage - 1)}
                  disabled={safePage === 0}
                  px="0.45rem"
                  py="0.16rem"
                  bg="rgba(0,0,0,0.2)"
                  color={teamTheme.onPrimary}
                  opacity={safePage > 0 ? 1 : 0.4}
                  cursor={safePage > 0 ? "pointer" : "default"}
                >
                  <Text {...caps} fontSize="0.72rem" color={teamTheme.onPrimary}>▲</Text>
                </Box>
                <Box
                  as="button"
                  type="button"
                  onClick={() => safePage < totalPages - 1 && setPage(safePage + 1)}
                  disabled={safePage >= totalPages - 1}
                  px="0.45rem"
                  py="0.16rem"
                  bg="rgba(0,0,0,0.28)"
                  color={teamTheme.onPrimary}
                  opacity={safePage < totalPages - 1 ? 1 : 0.4}
                  cursor={safePage < totalPages - 1 ? "pointer" : "default"}
                >
                  <Text {...caps} fontSize="0.72rem" color={teamTheme.onPrimary}>▼</Text>
                </Box>
              </Flex>
            )}
          </Flex>

          <Flex direction="column" flex="1" minH={0} overflow="hidden">
            {visibleList.length === 0 ? (
              <Flex flex="1" align="center" justify="center" p="1.5rem">
                <Text fontSize="0.98rem" color="text.muted">No players recorded for this group.</Text>
              </Flex>
            ) : (
              visibleList.map((item, idx) => {
                const isSelected = item.key === activeKey;
                const activeLens = isSelected && roleOverride && item.pills.some((pl) => pl.id === roleOverride)
                  ? roleOverride
                  : item.defaultLens;
                const { line, metric } = formatRowForLens(item.player, activeLens);

                return (
                  <Flex
                    key={item.key}
                    flex="1"
                    maxH="5.4rem"
                    minH={0}
                    align="center"
                    justify="space-between"
                    gap="0.65rem"
                    px="0.95rem"
                    bg={isSelected ? "bg.raised" : idx % 2 === 1 ? "bg.card" : "bg.secondary"}
                    borderBottom="0.0625rem solid"
                    borderColor="line.strong"
                    borderLeft="0.3rem solid"
                    borderLeftColor={isSelected ? teamTheme.primary : "transparent"}
                    cursor="pointer"
                    onClick={() => {
                      if (role === "oline") setRole("all");
                      setSelectedPlayerKey(item.key);
                      setRoleOverride(item.defaultLens);
                    }}
                    _hover={{ bg: "bg.raised" }}
                  >
                    <Box minW={0} flex="1">
                      <Flex align="center" gap="0.35rem" flexWrap="nowrap" overflow="hidden">
                        <Text {...heavy} fontSize="1.05rem" color={isSelected ? teamInk : "text.primary"} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                          {item.player.name}
                        </Text>
                        <Flex align="center" gap="0.22rem" flexShrink={0}>
                          {item.pills.map((pill) => {
                            const pillOn = isSelected && activeLens === pill.id;
                            return (
                              <Box
                                key={pill.id}
                                as="button"
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedPlayerKey(item.key);
                                  setRoleOverride(pill.id);
                                }}
                                px="0.38rem"
                                py="0.06rem"
                                bg={pillOn ? teamTheme.primary : "bg.card"}
                                color={pillOn ? teamTheme.onPrimary : "text.secondary"}
                                border="0.0625rem solid"
                                borderColor={pillOn ? teamTheme.primary : "line.strong"}
                                cursor="pointer"
                                _hover={pillOn ? undefined : { borderColor: teamTheme.primary, color: "text.primary" }}
                              >
                                <Text {...caps} fontSize="0.62rem" color={pillOn ? teamTheme.onPrimary : undefined}>
                                  {pill.label}
                                </Text>
                              </Box>
                            );
                          })}
                        </Flex>
                      </Flex>
                      <Text fontSize="0.8rem" fontWeight="700" color="text.secondary" mt="0.14rem" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis" style={tab}>
                        {line}
                      </Text>
                    </Box>
                    <Text {...heavy} fontStyle="italic" fontSize="1.25rem" color={isSelected ? teamInk : "text.primary"} whiteSpace="nowrap" flexShrink={0} style={tab}>
                      {metric}
                    </Text>
                  </Flex>
                );
              })
            )}
          </Flex>
        </Flex>
        )}

        {/* Col 3: Live Changing Player Spotlight (or Full-Width O-Line Trenches Panel) */}
        <Flex direction="column" minW={0} minH={0} overflow="hidden">
          {isOline ? (
            <OlineTrenchesPanel game={game} teamId={teamId} teamTheme={teamTheme} />
          ) : (
            <FauxAiPlayerGameCard
              player={activePlayer}
              teamId={teamId}
              teamInk={teamInk}
              game={game}
              unit={unit}
              role={role}
              roleOverride={roleOverride}
              onSelectRole={setRoleOverride}
            />
          )}
        </Flex>
      </Grid>
    </FauxAiFit>
  );
};

export default FauxAiTeamPlayersSpotlight;
