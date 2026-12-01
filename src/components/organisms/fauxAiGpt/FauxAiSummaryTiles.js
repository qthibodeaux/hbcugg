import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { CARD_BG, HAIRLINE, shadeVsLeague } from "../../game/export/PosterChrome";
import { buildAdvancedRows, buildBoxscore, buildCountingRows, contrast, matchupInks, num, rate1, teamLogo, teamMeta, teamShort } from "../../game/export/exportData";
import { PosterTerm } from "../../game/export/posterTermContext";
import { barPct, barRange, barSegment } from "../../../utils/statBars";
import { buildScoringPlays } from "../../../utils/gameSummary/scoringPlaysModel";
import { useAllPlayersByYear } from "../../../hooks/useSWACData";
import { GptFieldGraph } from "./GptFieldGraph";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Game Summary > Retooled live jump-off tiles.
//
// Each tile is a presentation-ready launchpad into its deeper spotlight:
//   - TeamStatsSummaryTile     2-face live tile (Offense | Situational) — 4 big unclipped rows per face
//   - ScoringPlaysSummaryTile  1 big scoring play at a time + score box + GptFieldGraph strip + play pills
//   - MetricsSummaryTile       2-face live tile (Top 5 Efficiency | Series Flow stacked bars)
//   - PerformersSummaryTile    2-face live tile (Offense | Defense) with clean First Last names + headshots
//
// CSS-driven rotation (`onAnimationIteration`, paused on hover, skipped on reduced motion) — zero useEffect.
// ─────────────────────────────────────────────────────────────────────────────

const TILE_CSS = `
  @keyframes gptSumTick { 0%, 100% { opacity: 1; } }
  .gpt-sum-tick { animation: gptSumTick var(--gpt-sum-ms, 9000ms) linear infinite; }
  .gpt-sum-tile:hover .gpt-sum-tick { animation-play-state: paused; }
  @media (prefers-reduced-motion: reduce) { .gpt-sum-tick { animation: none !important; } }
`;

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };
const faint = (a) => `rgba(var(--gg-fg), calc(${a} + var(--gg-faint-boost, 0)))`;

const splitName = (raw) => {
  const s = String(raw ?? "").trim();
  if (!s) return { first: "", last: "—" };
  if (s.includes(",")) {
    const [last, first] = s.split(",").map((part) => part.trim());
    return { first: first ?? "", last: last || "—" };
  }
  const parts = s.split(/\s+/);
  if (parts.length === 1) return { first: "", last: parts[0] };
  return { first: parts[0], last: parts.slice(1).join(" ") };
};

const cleanName = (raw) => {
  const { first, last } = splitName(raw);
  return first ? `${first} ${last}` : last;
};

const cleanPlayLine = (line) => String(line ?? "").replace(/\s*\(\([^)]*\)\)\s*/g, "").trim();
const mmss = (secs) => `${Math.floor((Number(secs) || 0) / 60)}:${String(Math.round(Number(secs) || 0) % 60).padStart(2, "0")}`;

const primaryFill = (teamId) => {
  const bg = teamMeta(teamId)?.colors?.primary ?? "#A855F7";
  const color = contrast("#FFFFFF", bg) >= contrast("#0B0B0D", bg) ? "#FFFFFF" : "#0B0B0D";
  return { bg, color };
};

const TileHead = ({ title, right = null, interactive = true }) => (
  <Flex align="center" justify="space-between" gap="0.75rem" bg="brand.500" color="white" px="1.125rem" py="0.55rem" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
    <Flex align="center" gap="0.55rem" minW={0}>
      <Box w="0.45rem" h="0.45rem" bg="white" borderRadius="full" flexShrink={0} />
      <Text fontSize="1rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.14em" color="white" whiteSpace="nowrap">
        {title}
      </Text>
    </Flex>
    <Flex align="center" gap="0.75rem" flexShrink={0}>
      {right}
      {interactive && <Text fontSize="1.15rem" fontWeight="950" color="white" lineHeight={1}>→</Text>}
    </Flex>
  </Flex>
);

const TeamKey = ({ awayId, homeId }) => (
  <Flex align="center" gap="0.9rem">
    {[awayId, homeId].map((id) => (
      <Flex key={id} align="center" gap="0.35rem">
        <Image src={teamLogo(id)} alt="" w="1.35rem" h="1.35rem" objectFit="contain" />
        <Text fontSize="0.88rem" fontWeight="900" letterSpacing="0.1em" color="white">{teamShort(id)}</Text>
      </Flex>
    ))}
  </Flex>
);

const FaceTabs = ({ faces, active, onSelect }) => (
  <Flex align="center" gap="0" borderBottom="0.0625rem solid" borderColor="line.strong" bg="bg.raised" flexShrink={0} position="relative" zIndex={4}>
    {faces.map((f, i) => {
      const on = i === active;
      return (
        <Box
          key={f}
          as="button"
          type="button"
          flex="1"
          py="0.35rem"
          px="0.75rem"
          bg={on ? "bg.secondary" : "transparent"}
          borderBottom="0.1875rem solid"
          borderBottomColor={on ? "brand.500" : "transparent"}
          color={on ? "text.primary" : "text.muted"}
          cursor="pointer"
          onClick={(e) => { e.stopPropagation(); onSelect(i); }}
          _hover={{ color: "text.primary" }}
        >
          <Text {...caps} fontSize="0.82rem" textAlign="center">{f}</Text>
        </Box>
      );
    })}
  </Flex>
);

const TileFrame = ({ children, onOpen, label, rotateMs = null, onRotate = null, ...props }) => (
  <Box
    className="gpt-sum-tile"
    position="relative"
    bg={CARD_BG}
    boxShadow="none"
    borderRadius="0"
    border="0.125rem solid"
    borderColor="line.strong"
    minW={0}
    minH={0}
    display="flex"
    flexDirection="column"
    overflow="hidden"
    css={{ "&:hover .faux-ai-ring": { opacity: 1 } }}
    {...props}
  >
    <style>{TILE_CSS}</style>
    {rotateMs && onRotate && (
      <Box className="gpt-sum-tick" w={0} h={0} overflow="hidden" style={{ "--gpt-sum-ms": `${rotateMs}ms` }} onAnimationIteration={onRotate} />
    )}
    {children}
    {onOpen && (
      <>
        <Box className="faux-ai-ring" position="absolute" inset={0} borderRadius="0" border="0.1875rem solid" borderColor="brand.500" pointerEvents="none" opacity={0} transition="opacity 0.15s" zIndex={3} />
        <Box as="button" type="button" position="absolute" inset={0} zIndex={2} cursor="pointer" aria-label={`Open ${label}`} onClick={onOpen} />
      </>
    )}
  </Box>
);

// ── 1. TEAM STATS: 2-face live tile (Offense | Situational) ──
const OFFENSE_KEYS = ["totYds", "passYds", "rushYds", "ypp"];
const SITUATION_KEYS = ["third", "fourth", "to", "top"];

export const TeamStatsSummaryTile = ({ game, header, leagueAvg, onOpen }) => {
  const [face, setFace] = useState(0);
  const { away: awayInk, home: homeInk } = matchupInks(header.awayId, header.homeId);
  const allRows = useMemo(() => buildCountingRows(game, leagueAvg), [game, leagueAvg]);
  const offense = allRows.filter((r) => OFFENSE_KEYS.includes(r.key));
  const situational = allRows.filter((r) => SITUATION_KEYS.includes(r.key));
  const faces = situational.length > 0 ? ["Offense", "Situational"] : ["Offense"];
  const rows = face === 1 && situational.length > 0 ? situational : offense;

  return (
    <TileFrame flex="1.15" onOpen={onOpen} label="Team Stats" rotateMs={faces.length > 1 ? 9500 : null} onRotate={() => setFace((f) => (f + 1) % faces.length)}>
      <TileHead title="Team Stats" interactive={Boolean(onOpen)} right={<TeamKey awayId={header.awayId} homeId={header.homeId} />} />
      {faces.length > 1 && <FaceTabs faces={faces} active={face} onSelect={setFace} />}
      <Flex direction="column" flex="1" minH={0} px="1.25rem" py="0.35rem">
        {rows.map((row, idx) => {
          const range = barRange(row.away, row.home, row.league, row.fallbackMax);
          const avgPct = row.league?.avg == null ? null : barPct(row.league.avg, range);
          const tie = row.away == null || row.home == null || row.away === row.home;
          const awayWins = !tie && (row.lowerIsBetter ? row.away < row.home : row.away > row.home);
          const homeWins = !tie && !awayWins;
          const renderBar = (val, isHome, wins) => {
            const seg = barSegment(val, range);
            return (
              <Box position="relative" h="1.55rem" bg="var(--gg-bar-track)" overflow="hidden">
                <Box
                  position="absolute"
                  top={0}
                  bottom={0}
                  bg={wins ? (isHome ? homeInk : awayInk) : "rgba(var(--gg-fg), calc(0.28 + var(--gg-faint-boost, 0)))"}
                  style={isHome
                    ? { left: `${seg.from}%`, width: `${seg.width}%` }
                    : { right: `${seg.from}%`, width: `${seg.width}%` }}
                />
                {avgPct != null && (
                  <Box
                    position="absolute"
                    top={0}
                    bottom={0}
                    w="0.1875rem"
                    bg="var(--gg-ink)"
                    opacity={0.75}
                    style={isHome ? { left: `${avgPct}%` } : { right: `${avgPct}%` }}
                  />
                )}
              </Box>
            );
          };
          return (
            <Flex key={row.key} direction="column" justify="center" flex="1" borderTop={idx ? "0.0625rem solid" : "none"} borderColor={HAIRLINE}>
              <Flex justify="center" align="baseline" gap="0.6rem" mb="0.4rem">
                <Text {...caps} fontSize="1.1rem" color="text.primary">{row.label}</Text>
                {row.league && (
                  <Text fontSize="0.88rem" fontWeight="800" color={faint(0.55)} style={tab}>
                    Lg Avg {row.fmt === num ? rate1(row.league.avg) : row.fmt(row.league.avg)}
                  </Text>
                )}
              </Flex>
              <Grid templateColumns="6.6rem minmax(0, 1fr) 0.25rem minmax(0, 1fr) 6.6rem" columnGap="0" alignItems="center">
                <Box textAlign="right" pr="0.75rem">
                  <Text {...heavy} fontStyle="italic" fontSize="2.15rem" lineHeight={1} color={awayWins ? "text.primary" : faint(0.65)} style={tab}>{row.fmt(row.away)}</Text>
                  {row.awaySub && <Text fontSize="0.88rem" fontWeight="800" color={faint(0.55)} mt="0.1rem" style={tab}>{row.awaySub}</Text>}
                </Box>
                {renderBar(row.away, false, awayWins)}
                <Box h="2rem" bg="text.primary" opacity={0.85} />
                {renderBar(row.home, true, homeWins)}
                <Box textAlign="left" pl="0.75rem">
                  <Text {...heavy} fontStyle="italic" fontSize="2.15rem" lineHeight={1} color={homeWins ? "text.primary" : faint(0.65)} style={tab}>{row.fmt(row.home)}</Text>
                  {row.homeSub && <Text fontSize="0.88rem" fontWeight="800" color={faint(0.55)} mt="0.1rem" style={tab}>{row.homeSub}</Text>}
                </Box>
              </Grid>
            </Flex>
          );
        })}
      </Flex>
    </TileFrame>
  );
};

// ── 2. SCORING PLAYS: 1 big live play at a time + score box + GptFieldGraph strip + play pills ──
export const ScoringPlaysSummaryTile = ({ game, header, onOpen }) => {
  const plays = useMemo(
    () => buildScoringPlays({ scoringPlays: game?.scoring_plays, driveSummary: game?.drive_summary, awayId: header.awayId, homeId: header.homeId, identity: null }),
    [game, header.awayId, header.homeId]
  );
  const byPlay = useMemo(() => new Map((game?.play_by_play ?? []).map((p) => [p.play_id, p])), [game]);
  const driveById = useMemo(() => new Map((game?.drive_summary ?? []).map((d) => [d.drive_id, d])), [game]);
  const [idx, setIdx] = useState(0);
  const safeIdx = plays.length ? idx % plays.length : 0;
  const play = plays[safeIdx] ?? null;
  const pbp = play ? byPlay.get(play.key) ?? null : null;
  const rawDrive = pbp?.drive_id ? driveById.get(pbp.drive_id) ?? null : null;
  const drivePlays = rawDrive ? (rawDrive.play_ids ?? []).map((id) => byPlay.get(id)).filter(Boolean) : [];
  const drive = rawDrive ? {
    startYardsToGo: 100 - (Number(rawDrive.start_yardline_absolute) || 0),
    endYardsToGo: 100 - (Number(rawDrive.end_yardline_absolute) || 0),
    plays: Number(rawDrive.plays_total) || 0,
    yards: Number(rawDrive.yards_net) || 0,
    seconds: Number(rawDrive.time_of_possession_seconds) || 0,
  } : null;

  const awayFill = primaryFill(header.awayId);
  const homeFill = primaryFill(header.homeId);
  const isAwayScore = play?.teamId === header.awayId;
  const ptsDelta = play?.points ? `+${play.points}` : null;

  return (
    <TileFrame flex="1" onOpen={onOpen} label="Scoring" rotateMs={plays.length > 1 ? 7500 : null} onRotate={() => setIdx((i) => (i + 1) % plays.length)}>
      <TileHead
        title="Scoring Plays"
        interactive={Boolean(onOpen)}
        right={plays.length > 0 ? <Text {...caps} fontSize="0.88rem" color="white" style={tab}>{safeIdx + 1} / {plays.length}</Text> : null}
      />
      {play ? (
        <Flex direction="column" flex="1" minH={0} px="1.25rem" py="0.85rem" justify="space-between" gap="0.7rem">
          {/* Play headline + score box */}
          <Grid templateColumns="minmax(0, 1fr) auto" gap="1rem" alignItems="center">
            <Box minW={0}>
              <Flex align="center" gap="0.5rem" mb="0.3rem">
                <Image src={teamLogo(play.teamId)} alt="" w="1.75rem" h="1.75rem" objectFit="contain" flexShrink={0} />
                <Text {...caps} fontSize="0.95rem" color="brand.500" style={tab}>
                  {play.quarter > 4 ? "OT" : `Q${play.quarter}`} · {String(play.clock ?? "").replace(/^0(?=\d:)/, "")}
                  {ptsDelta ? ` · ${ptsDelta} ${play.typeLabel ?? ""}` : ""}
                </Text>
              </Flex>
              <Text {...heavy} fontStyle="italic" fontSize="1.85rem" textTransform="uppercase" lineHeight={1.02} color="text.primary" lineClamp={2}>
                {cleanPlayLine(play.line)}
              </Text>
              {play.scorer && (
                <Text fontSize="0.95rem" fontWeight="800" color="text.secondary" mt="0.25rem" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                  {cleanName(play.scorer)} · {teamShort(play.teamId)}
                </Text>
              )}
            </Box>

            {/* Score snapshot box */}
            <Grid templateColumns="1fr 1fr" border="0.125rem solid" borderColor="line.strong" flexShrink={0} minW="11rem">
              <Flex direction="column" align="center" justify="center" px="0.85rem" py="0.45rem" bg={isAwayScore ? awayFill.bg : "bg.raised"} color={isAwayScore ? awayFill.color : "text.primary"}>
                <Text {...caps} fontSize="0.78rem" opacity={0.85}>{teamShort(header.awayId)}</Text>
                <Text {...heavy} fontStyle="italic" fontSize="2.35rem" lineHeight={1} style={tab}>{play.awayScore ?? "—"}</Text>
              </Flex>
              <Flex direction="column" align="center" justify="center" px="0.85rem" py="0.45rem" borderLeft="0.125rem solid" borderColor="line.strong" bg={!isAwayScore ? homeFill.bg : "bg.raised"} color={!isAwayScore ? homeFill.color : "text.primary"}>
                <Text {...caps} fontSize="0.78rem" opacity={0.85}>{teamShort(header.homeId)}</Text>
                <Text {...heavy} fontStyle="italic" fontSize="2.35rem" lineHeight={1} style={tab}>{play.homeScore ?? "—"}</Text>
              </Flex>
            </Grid>
          </Grid>

          {/* Drive field chart with individual play notches */}
          {drive && (
            <Flex direction="column" flex="1" minH="6.5rem" gap="0.3rem">
              <Box flex="1" minH="5.5rem" border="0.0625rem solid" borderColor="line.strong">
                <GptFieldGraph
                  teamId={play.teamId}
                  drive={drive}
                  plays={drivePlays}
                  highlightPlayId={pbp?.play_id ?? play.key}
                  variant="standard"
                />
              </Box>
              <Text {...caps} fontSize="0.88rem" color="text.secondary" style={tab}>
                {drive.plays} plays · {drive.yards} yds · {mmss(drive.seconds)}
              </Text>
            </Flex>
          )}

          {/* Clickable score pills */}
          {plays.length > 1 && (
            <Flex gap="0.3rem" wrap="wrap" position="relative" zIndex={4}>
              {plays.slice(0, 10).map((p, i) => {
                const on = i === safeIdx;
                return (
                  <Box
                    key={p.key}
                    as="button"
                    type="button"
                    px="0.55rem"
                    py="0.22rem"
                    bg={on ? "brand.500" : "bg.raised"}
                    color={on ? "white" : "text.secondary"}
                    border="0.0625rem solid"
                    borderColor={on ? "brand.500" : "line.strong"}
                    cursor="pointer"
                    onClick={(e) => { e.stopPropagation(); setIdx(i); }}
                    _hover={on ? undefined : { color: "text.primary" }}
                  >
                    <Text {...caps} fontSize="0.78rem" style={tab}>{p.awayScore}–{p.homeScore}</Text>
                  </Box>
                );
              })}
            </Flex>
          )}
        </Flex>
      ) : (
        <Flex flex="1" align="center" justify="center">
          <Text fontSize="1.3rem" fontWeight="800" color="text.muted">No scoring plays on file</Text>
        </Flex>
      )}
    </TileFrame>
  );
};

// ── 3. METRICS: 2-face live tile (Top 5 Efficiency | Series Flow stacked bars) ──
const CORE_METRICS = ["sr", "expl", "rzEpa", "ypd", "start"];
const CHAIN_SEGMENTS = [
  { key: "1st", label: "1st", bg: "#16A34A", ink: "#FFFFFF" },
  { key: "2nd", label: "2nd", bg: "#A855F7", ink: "#FFFFFF" },
  { key: "3rd", label: "3rd", bg: "#0284C7", ink: "#FFFFFF" },
  { key: "4th", label: "4th", bg: "#D97706", ink: "#FFFFFF" },
  { key: "none", label: "Stop", bg: "#DC2626", ink: "#FFFFFF" },
];
const RESULT_SEGMENTS = [
  { key: "td", label: "TD", bg: "#16A34A", ink: "#FFFFFF" },
  { key: "first_down", label: "1st", bg: "#A855F7", ink: "#FFFFFF" },
  { key: "fg", label: "FG", bg: "#0284C7", ink: "#FFFFFF" },
  { key: "punt", label: "Punt", bg: "#D97706", ink: "#FFFFFF" },
  { key: "turnover", label: "TO", bg: "#DC2626", ink: "#FFFFFF" },
];

const StackedBarGroup = ({ title, teams, segments, getCounts }) => (
  <Flex direction="column" gap="0.5rem" flex="1" justify="center">
    <Flex align="center" justify="space-between" gap="0.5rem">
      <Text {...caps} fontSize="0.95rem" color="text.primary">{title}</Text>
      <Flex gap="0.65rem" wrap="wrap">
        {segments.map((s) => (
          <Flex key={s.key} align="center" gap="0.3rem">
            <Box w="0.65rem" h="0.65rem" bg={s.bg} />
            <Text {...caps} fontSize="0.75rem" color="text.secondary">{s.label}</Text>
          </Flex>
        ))}
      </Flex>
    </Flex>
    {teams.map((id) => {
      const counts = getCounts(id);
      const total = segments.reduce((sum, s) => sum + (Number(counts?.[s.key]) || 0), 0);
      return (
        <Grid key={id} templateColumns="5.8rem minmax(0, 1fr)" alignItems="center" gap="0.65rem">
          <Flex align="center" gap="0.4rem">
            <Image src={teamLogo(id)} alt="" w="1.6rem" h="1.6rem" objectFit="contain" />
            <Text {...heavy} fontSize="1rem" color="text.primary">{teamShort(id)}</Text>
          </Flex>
          <Flex h="2.4rem" w="100%" bg="bg.raised" overflow="hidden" border="0.0625rem solid" borderColor="line.strong">
            {total > 0 && segments.map((s) => {
              const count = Number(counts?.[s.key]) || 0;
              if (!count) return null;
              const pct = Math.round((count / total) * 100);
              return (
                <Flex key={s.key} align="center" justify="center" bg={s.bg} color={s.ink} style={{ width: `${(count / total) * 100}%` }} overflow="hidden">
                  {pct >= 12 && <Text {...heavy} fontSize="1rem" style={tab}>{pct}%</Text>}
                </Flex>
              );
            })}
          </Flex>
        </Grid>
      );
    })}
  </Flex>
);

export const MetricsSummaryTile = ({ game, header, leagueAvg, onOpen }) => {
  const [face, setFace] = useState(0);
  const rows = useMemo(() => buildAdvancedRows(game, leagueAvg).filter((r) => CORE_METRICS.includes(r.key)), [game, leagueAvg]);
  const ss = game?.series_summary ?? null;
  const hasSeries = Boolean(ss && (ss[header.awayId] || ss[header.homeId]));
  const faces = hasSeries ? ["Efficiency", "Series Flow"] : ["Efficiency"];
  const teams = [header.awayId, header.homeId];

  const cell = (r, v) => (
    <Flex justify="center">
      <Box bg={shadeVsLeague(v, r.league, { lowerIsBetter: r.lowerIsBetter }) ?? "transparent"} borderRadius="0" minW="7rem" px="0.75rem" py="0.25rem" textAlign="center">
        <Text {...heavy} fontSize="1.75rem" lineHeight={1.1} whiteSpace="nowrap" style={tab}>{v == null ? "—" : r.fmt(v)}</Text>
      </Box>
    </Flex>
  );

  return (
    <TileFrame flex="1.15" onOpen={onOpen} label="Advanced Stats" rotateMs={faces.length > 1 ? 10500 : null} onRotate={() => setFace((f) => (f + 1) % faces.length)}>
      <TileHead title="Metrics" interactive={Boolean(onOpen)} right={<TeamKey awayId={header.awayId} homeId={header.homeId} />} />
      {faces.length > 1 && <FaceTabs faces={faces} active={face} onSelect={setFace} />}
      {face === 1 && hasSeries ? (
        <Flex direction="column" flex="1" minH={0} px="1.25rem" py="0.75rem" gap="0.9rem">
          <StackedBarGroup title="When They Moved The Chains" teams={teams} segments={CHAIN_SEGMENTS} getCounts={(id) => ss[id]?.chains_moved_on} />
          <Box h="0.0625rem" bg="line.strong" />
          <StackedBarGroup title="Series Results" teams={teams} segments={RESULT_SEGMENTS} getCounts={(id) => ss[id]?.results} />
        </Flex>
      ) : (
        <Flex direction="column" flex="1" minH={0} px="1.25rem" py="0.35rem">
          {rows.map((r, i) => (
            <Grid key={r.key} flex="1" templateColumns="minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1fr)" alignItems="center" columnGap="0.75rem" borderTop={i ? "0.0625rem solid" : "none"} borderColor={HAIRLINE}>
              {cell(r, r.away)}
              <Box textAlign="center" position="relative" zIndex={4}>
                <PosterTerm rowKey={r.key}>
                  <Text fontSize="1.125rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.04em" lineHeight={1.1}>{r.label}</Text>
                </PosterTerm>
                <Text fontSize="0.82rem" fontWeight="800" color={faint(0.48)} mt="0.15rem" style={tab}>
                  {r.league ? `Lg Avg ${r.fmt(r.league.avg)}` : "Lg Avg —"}
                </Text>
              </Box>
              {cell(r, r.home)}
            </Grid>
          ))}
        </Flex>
      )}
    </TileFrame>
  );
};

// ── 4. TOP PERFORMERS: 2-face live tile (Offense | Defense) with clean names & headshots ──
const fmtPass = (p) => (p ? [p.completions != null && p.attempts != null ? `${p.completions}/${p.attempts}` : null, p.yards != null ? `${p.yards} YDS` : null, p.touchdowns ? `${p.touchdowns} TD` : null].filter(Boolean).join(" · ") : "—");
const fmtRush = (p) => (p ? [p.attempts != null ? `${p.attempts} CAR` : null, p.yards != null ? `${p.yards} YDS` : null, p.touchdowns ? `${p.touchdowns} TD` : null].filter(Boolean).join(" · ") : "—");
const fmtRec = (p) => (p ? [p.receptions != null ? `${p.receptions} REC` : null, p.yards != null ? `${p.yards} YDS` : null, p.touchdowns ? `${p.touchdowns} TD` : null].filter(Boolean).join(" · ") : "—");
const fmtTkl = (p) => (p ? [`${p.tackles} TKL`, p.tfl ? `${p.tfl} TFL` : null, p.sacks ? `${p.sacks} SK` : null].filter(Boolean).join(" · ") : "—");
const fmtHavoc = (p) => {
  if (!p) return "—";
  const hvc = Array.isArray(p.havoc_events) ? p.havoc_events.length : 0;
  return [hvc ? `${hvc} HVC` : null, p.sacks ? `${p.sacks} SK` : null, p.tfl ? `${p.tfl} TFL` : null, p.interceptions ? `${p.interceptions} INT` : null, p.passes_defended ? `${p.passes_defended} PD` : null].filter(Boolean).join(" · ") || `${p.tackles ?? 0} TKL`;
};

export const PerformersSummaryTile = ({ game, header, onOpen }) => {
  const [face, setFace] = useState(0);
  const { away: awayInk, home: homeInk } = matchupInks(header.awayId, header.homeId);
  const season = Number(game?.season) || 2026;
  const { players: rosterCurrent } = useAllPlayersByYear(season);
  const { players: rosterFallback } = useAllPlayersByYear(2025);
  const photoLookup = useMemo(() => {
    const byId = new Map();
    const byTeamLast = new Map();
    [...(rosterFallback ?? []), ...(rosterCurrent ?? [])].forEach((p) => {
      if (!p?.image_url) return;
      if (p.person_id) byId.set(p.person_id, p.image_url);
      if (p.team_id && p.last_name) {
        byTeamLast.set(`${String(p.team_id).replace(/25$/, "")}:${String(p.last_name).toLowerCase()}`, p.image_url);
      }
    });
    return (teamId, player) => {
      if (!player) return null;
      const key = player.key ?? player.player_key ?? player.id;
      if (key && byId.has(key)) return byId.get(key);
      const { last } = splitName(player.name);
      return byTeamLast.get(`${String(teamId ?? "").replace(/25$/, "")}:${String(last).toLowerCase()}`) ?? null;
    };
  }, [rosterCurrent, rosterFallback]);

  const awayBox = useMemo(() => buildBoxscore(game, header.awayId), [game, header.awayId]);
  const homeBox = useMemo(() => buildBoxscore(game, header.homeId), [game, header.homeId]);
  const defOf = (id) => game?.individual_stats?.[id]?.defense ?? [];
  const topTackler = (id) => [...defOf(id)].sort((a, b) => (Number(b.tackles) || 0) - (Number(a.tackles) || 0))[0] ?? null;
  const topHavoc = (id) => [...defOf(id)].sort((a, b) => ((b.havoc_events?.length || 0) + (Number(b.sacks) || 0) + (Number(b.interceptions) || 0)) - ((a.havoc_events?.length || 0) + (Number(a.sacks) || 0) + (Number(a.interceptions) || 0)))[0] ?? null;

  const offenseRows = [
    ["Passing", awayBox.passers?.[0], homeBox.passers?.[0], fmtPass],
    ["Rushing", awayBox.rushers?.[0], homeBox.rushers?.[0], fmtRush],
    ["Receiving", awayBox.receivers?.[0], homeBox.receivers?.[0], fmtRec],
  ];
  const defenseRows = [
    ["Tackles", topTackler(header.awayId), topTackler(header.homeId), fmtTkl],
    ["Havoc", topHavoc(header.awayId), topHavoc(header.homeId), fmtHavoc],
  ].filter(([, a, h]) => a || h);

  const faces = defenseRows.length > 0 ? ["Offense", "Defense"] : ["Offense"];
  const rows = face === 1 && defenseRows.length > 0 ? defenseRows : offenseRows;

  const side = (id, p, fmt, right) => {
    const photo = photoLookup(id, p);
    const ink = right ? homeInk : awayInk;
    const { first, last } = splitName(p?.name);
    const lastSize = last.length > 10 ? "1.35rem" : "1.55rem";
    return (
      <Flex align="center" gap="0.7rem" direction={right ? "row-reverse" : "row"} minW={0} pl={right ? 0 : "0.65rem"} pr={right ? "0.65rem" : 0} borderLeft={right ? "none" : "0.25rem solid"} borderRight={right ? "0.25rem solid" : "none"} borderColor={ink}>
        <Box w="4rem" h="4rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong" overflow="hidden" flexShrink={0} display="flex" alignItems="center" justifyContent="center">
          {photo ? <Image src={photo} alt="" w="full" h="full" objectFit="cover" objectPosition="top" /> : <Image src={teamLogo(id)} alt="" w="2.4rem" h="2.4rem" objectFit="contain" />}
        </Box>
        <Box minW={0} textAlign={right ? "right" : "left"}>
          {first && (
            <Text fontSize="0.88rem" fontWeight="800" color={faint(0.6)} lineHeight={1} whiteSpace="nowrap">
              {first}
            </Text>
          )}
          <Text {...heavy} fontStyle="italic" fontSize={lastSize} textTransform="uppercase" lineHeight={1.02} whiteSpace="nowrap" color="text.primary">
            {last}
          </Text>
          <Text fontSize="0.98rem" fontWeight="900" color={faint(0.68)} mt="0.2rem" whiteSpace="nowrap" style={tab}>
            {fmt(p)}
          </Text>
        </Box>
      </Flex>
    );
  };

  return (
    <TileFrame flex="1" onOpen={onOpen} label="the players" rotateMs={faces.length > 1 ? 8500 : null} onRotate={() => setFace((f) => (f + 1) % faces.length)}>
      <TileHead title="Top Performers" interactive={Boolean(onOpen)} right={<TeamKey awayId={header.awayId} homeId={header.homeId} />} />
      {faces.length > 1 && <FaceTabs faces={faces} active={face} onSelect={setFace} />}
      <Flex direction="column" flex="1" minH={0} px="1.1rem" py="0.35rem">
        {rows.map(([label, a, h, fmt], i) => (
          <Grid key={label} flex="1" templateColumns="minmax(0, 1fr) 6.2rem minmax(0, 1fr)" alignItems="center" borderTop={i ? "0.0625rem solid" : "none"} borderColor={HAIRLINE} columnGap="0.45rem">
            {side(header.awayId, a, fmt, false)}
            <Text textAlign="center" {...caps} fontSize="0.9rem" color={faint(0.55)}>{label}</Text>
            {side(header.homeId, h, fmt, true)}
          </Grid>
        ))}
      </Flex>
    </TileFrame>
  );
};
