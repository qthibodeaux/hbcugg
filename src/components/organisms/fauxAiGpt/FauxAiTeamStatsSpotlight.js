import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { WIDE_W } from "../../game/export/PosterChrome";
import { buildCountingRows, matchupInks, teamLogo, teamShort, teamShortName } from "../../game/export/exportData";
import { PosterTerm } from "../../game/export/posterTermContext";
import { FauxAiFit } from "./FauxAiFit";
import { SLIDE_H } from "./FauxAiSummarySlide";
import { useSeasonTeamBenchmarks, resolveRowBenchmarks, formatBenchVal, formatDelta } from "./fauxAiTeamBenchmarks";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Unified Team Stats Spotlight (`team` & `spot-counting`).
//
// Organized into 6 clear football categories (matching box-score / PDF structure + published drive stats):
//   1. Total Offense          4. Conversions & Red Zone
//   2. Passing                5. Drives & Field Position
//   3. Rushing                6. Pressure, Turnovers & Penalties
//
// Dual benchmark testing modes (both active so you can compare live):
//   Mode 1 — Remote Baseline Toggle: Game Only | 18 Avg | Team Avg | Opp Allowed
//            Overlays the selected baseline + green/red delta right on each category table row.
//   Mode 2 — Click any row in a category table -> opens the 4-Way Benchmark Strip at the bottom
//            comparing Tonight vs The 18 Avg vs Team Season Avg vs Opp Defense Allowed side by side.
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };

const fmtPct = (v) => (typeof v === "number" && Number.isFinite(v) ? `${Math.round(v * 100)}%` : "—");
const fmtDec = (v, d = 1) => (typeof v === "number" && Number.isFinite(v) ? v.toFixed(d) : "—");
const fmtInt = (v) => (typeof v === "number" && Number.isFinite(v) ? String(Math.round(v)) : "—");
const fmtSigned = (v, d = 2) => (typeof v === "number" && Number.isFinite(v) ? `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}` : "—");
const fmtSignedInt = (v) => (typeof v === "number" && Number.isFinite(v) ? `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(Math.round(v))}` : "—");
const fmtOwn = (v) => (typeof v === "number" && Number.isFinite(v) ? `Own ${Math.round(v)}` : "—");
const fmtYds = (v) => (typeof v === "number" && Number.isFinite(v) ? `${Math.round(v)} yds` : "—");

const BASELINE_OPTIONS = [
  { id: "none", label: "Game Only" },
  { id: "league", label: "18 Avg" },
  { id: "team", label: "Team Avg" },
  { id: "opp", label: "Opp Allowed" },
];

const DotLabel = ({ children, mb = "0.45rem" }) => (
  <Flex align="center" gap="0.5rem" mb={mb} minW={0}>
    <Box w="0.55rem" h="0.55rem" borderRadius="full" bg="brand.500" flexShrink={0} />
    <Text {...caps} fontSize="0.92rem" color="text.secondary" whiteSpace="nowrap">{children}</Text>
  </Flex>
);

const Panel = ({ children, ...props }) => (
  <Box bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderRadius="0" px="1.1rem" py="0.72rem" minW={0} minH={0} {...props}>
    {children}
  </Box>
);

const Chip = ({ on, onClick, children }) => (
  <Box
    as="button"
    type="button"
    onClick={onClick}
    aria-pressed={on}
    px="0.7rem"
    py="0.3rem"
    borderRadius="0"
    bg={on ? "brand.500" : "bg.raised"}
    color={on ? "white" : "text.secondary"}
    cursor="pointer"
    _hover={on ? undefined : { color: "text.primary" }}
    _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.500" }}
  >
    <Text {...caps} fontSize="0.84rem" whiteSpace="nowrap">{children}</Text>
  </Box>
);

// ── Single-line delta pill for dedicated inline Δ column ──
const DeltaPill = ({ gameVal, benchVal, kind, lowerIsBetter, compact = false }) => {
  const delta = formatDelta(gameVal, benchVal, kind, lowerIsBetter);
  if (!delta) {
    return (
      <Text {...heavy} fontSize={compact ? "1rem" : "1.1rem"} color="text.muted" style={tab}>—</Text>
    );
  }
  const pillBg = delta.good ? "var(--gg-pos)" : delta.bad ? "var(--gg-neg)" : "bg.raised";
  const pillColor = delta.good || delta.bad ? "white" : "text.secondary";

  return (
    <Box display="inline-flex" alignItems="center" justifyContent="center" px="0.55rem" py="0.16rem" bg={pillBg} color={pillColor} borderRadius="0" lineHeight={1.1}>
      <Text {...heavy} fontSize={compact ? "1.02rem" : "1.14rem"} color={pillColor} whiteSpace="nowrap" style={tab}>
        {delta.text}
      </Text>
    </Box>
  );
};

// ── Bottom 4-Way Benchmark Comparison Strip (Mode 2 — click any row) ──
const BenchmarkStrip = ({ row, bench, header, awayInk, homeInk, onClose }) => {
  const awayShort = teamShort(header.awayId);
  const homeShort = teamShort(header.homeId);

  const Cell = ({ gameVal, benchVal, sub }) => {
    const delta = formatDelta(gameVal, benchVal, row.kind, row.lowerIsBetter);
    return (
      <Flex direction="column" align="center" justify="center" minW={0}>
        <Flex align="baseline" gap="0.5rem">
          <Text {...heavy} fontSize="1.6rem" lineHeight={1} color="text.primary" style={tab}>
            {formatBenchVal(benchVal, row.kind)}
          </Text>
          {delta && (
            <Text {...heavy} fontSize="1.2rem" lineHeight={1} color={delta.color} style={tab}>
              {delta.text}
            </Text>
          )}
        </Flex>
        {sub && (
          <Text {...caps} fontSize="0.72rem" color="text.muted" mt="0.18rem" whiteSpace="nowrap">
            {sub}
          </Text>
        )}
      </Flex>
    );
  };

  const teams = [
    {
      id: header.awayId,
      name: teamShortName(header.awayId),
      ink: awayInk,
      gameText: row.awayText,
      gameRaw: row.awayRaw,
      teamAvg: bench.awayTeam,
      oppAvg: bench.awayOpp,
      oppLabel: `${homeShort} Def Allowed`,
    },
    {
      id: header.homeId,
      name: teamShortName(header.homeId),
      ink: homeInk,
      gameText: row.homeText,
      gameRaw: row.homeRaw,
      teamAvg: bench.homeTeam,
      oppAvg: bench.homeOpp,
      oppLabel: `${awayShort} Def Allowed`,
    },
  ];

  return (
    <Flex direction="column" flexShrink={0} bg="bg.raised" borderTop="0.1875rem solid" borderColor="brand.500">
      {/* Header bar */}
      <Flex align="center" justify="space-between" px="1.5rem" py="0.45rem" bg="brand.500" color="white">
        <Flex align="center" gap="0.65rem">
          <Text {...caps} fontSize="0.95rem" color="white" letterSpacing="0.1em">{row.label}</Text>
          <Text {...caps} fontSize="0.82rem" color="white" opacity={0.85}>· 4-Way Season Benchmark</Text>
        </Flex>
        <Box
          as="button"
          type="button"
          onClick={onClose}
          px="0.65rem"
          py="0.18rem"
          bg="rgba(0,0,0,0.22)"
          color="white"
          cursor="pointer"
          _hover={{ bg: "rgba(0,0,0,0.38)" }}
        >
          <Text {...caps} fontSize="0.82rem" color="white">Close ×</Text>
        </Box>
      </Flex>

      {/* Column labels */}
      <Grid
        templateColumns="minmax(0, 1.15fr) minmax(0, 0.85fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.1fr)"
        alignItems="center"
        px="1.5rem"
        py="0.35rem"
        bg="bg.card"
        borderBottom="0.0625rem solid"
        borderColor="line.strong"
      >
        <Text {...caps} fontSize="0.78rem" color="text.muted">Team</Text>
        <Text {...caps} fontSize="0.78rem" color="text.muted" textAlign="center">Tonight</Text>
        <Text {...caps} fontSize="0.78rem" color="text.muted" textAlign="center">The 18 Avg (Δ)</Text>
        <Text {...caps} fontSize="0.78rem" color="text.muted" textAlign="center">Team Season Avg (Δ)</Text>
        <Text {...caps} fontSize="0.78rem" color="text.muted" textAlign="center">Opp Def Allowed (Δ)</Text>
      </Grid>

      {/* Both teams */}
      {teams.map((t, idx) => (
        <Grid
          key={t.id}
          templateColumns="minmax(0, 1.15fr) minmax(0, 0.85fr) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.1fr)"
          alignItems="center"
          px="1.5rem"
          py="0.55rem"
          bg={idx === 0 ? "bg.secondary" : "bg.card"}
          borderTop={idx ? "0.0625rem solid" : "none"}
          borderColor="line.strong"
        >
          <Flex align="center" gap="0.55rem" minW={0}>
            <Image src={teamLogo(t.id)} alt="" w="1.8rem" h="1.8rem" objectFit="contain" flexShrink={0} />
            <Text {...heavy} fontStyle="italic" fontSize="1.35rem" textTransform="uppercase" color={t.ink} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
              {t.name}
            </Text>
          </Flex>
          <Text {...heavy} fontStyle="italic" fontSize="1.75rem" lineHeight={1} color={t.ink} textAlign="center" style={tab}>
            {t.gameText}
          </Text>
          <Cell gameVal={t.gameRaw} benchVal={bench.league} />
          <Cell gameVal={t.gameRaw} benchVal={t.teamAvg} />
          <Cell gameVal={t.gameRaw} benchVal={t.oppAvg} sub={t.oppAvg != null ? t.oppLabel : null} />
        </Grid>
      ))}
    </Flex>
  );
};

// ── Overview: 2×3 grid of clickable football category jump-off cards ──
const CategoryOverview = ({ categories, header, awayInk, homeInk, teamFocus, onSelect }) => {
  const awayDim = teamFocus && teamFocus !== header.awayId ? 0.3 : 1;
  const homeDim = teamFocus && teamFocus !== header.homeId ? 0.3 : 1;

  return (
    <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" templateRows="repeat(3, minmax(0, 1fr))" gap="0" overflow="hidden">
      {categories.map((cat) => (
        <Box
          key={cat.id}
          as="button"
          type="button"
          onClick={() => onSelect(cat.id)}
          textAlign="left"
          bg="bg.secondary"
          border="0.125rem solid"
          borderColor="line.strong"
          borderRadius="0"
          display="flex"
          flexDirection="column"
          overflow="hidden"
          cursor="pointer"
          transition="background 0.12s"
          _hover={{ bg: "bg.card" }}
          _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.500", outlineOffset: "-0.1875rem" }}
        >
          {/* Solid purple CTA header bar */}
          <Flex align="center" justify="space-between" gap="0.75rem" px="1.25rem" py="0.5rem" bg="brand.500" color="white" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
            <Text {...caps} fontSize="1rem" color="white" letterSpacing="0.12em" whiteSpace="nowrap">{cat.title}</Text>
            <Flex align="center" gap="0.7rem" flexShrink={0}>
              <Text {...caps} fontSize="0.82rem" color="white" opacity={0.88}>{cat.rows.length} stats</Text>
              <Text fontSize="1.15rem" fontWeight="950" color="white" lineHeight={1}>→</Text>
            </Flex>
          </Flex>

          {/* Top 4 headline stats for this category */}
          <Flex direction="column" flex="1" minH={0} px="1.25rem" py="0.3rem">
            {cat.rows.slice(0, 4).map((r, idx) => {
              const aNum = Number(r.awayRaw);
              const bNum = Number(r.homeRaw);
              const comparable = Number.isFinite(aNum) && Number.isFinite(bNum) && aNum !== bNum;
              const aWin = comparable && (r.lowerIsBetter ? aNum < bNum : aNum > bNum);
              const bWin = comparable && !aWin;
              return (
                <Grid
                  key={r.label}
                  flex="1"
                  minH={0}
                  templateColumns="minmax(0, 1fr) minmax(0, 1.35fr) minmax(0, 1fr)"
                  alignItems="center"
                  borderTop={idx ? "0.0625rem solid" : "none"}
                  borderColor="line"
                >
                  <Text {...heavy} fontStyle="italic" fontSize="1.85rem" lineHeight={1} opacity={awayDim} color={aWin ? awayInk : "text.primary"} whiteSpace="nowrap" style={tab}>
                    {r.awayText}
                  </Text>
                  <Text {...caps} fontSize="0.95rem" color="text.secondary" textAlign="center" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                    {r.shortLabel ?? r.label}
                  </Text>
                  <Text {...heavy} fontStyle="italic" fontSize="1.85rem" lineHeight={1} textAlign="right" opacity={homeDim} color={bWin ? homeInk : "text.primary"} whiteSpace="nowrap" style={tab}>
                    {r.homeText}
                  </Text>
                </Grid>
              );
            })}
          </Flex>
        </Box>
      ))}
    </Grid>
  );
};

// ── Deep Category View: full-stage head-to-head table with Mode 1 baseline + Mode 2 click-a-row strip ──
const PAGE_SIZE = 9;

const CategoryDetail = ({
  category,
  page,
  onPageChange,
  onBack,
  header,
  awayInk,
  homeInk,
  teamFocus,
  baseline,
  leagueAvg,
  benchmarks,
  selectedRowLabel,
  onSelectRow,
}) => {
  const awayDim = teamFocus && teamFocus !== header.awayId ? 0.3 : 1;
  const homeDim = teamFocus && teamFocus !== header.homeId ? 0.3 : 1;
  const totalPages = Math.max(1, Math.ceil(category.rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const visible = category.rows.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const canPrev = safePage > 0;
  const canNext = safePage < totalPages - 1;

  const activeRow = visible.find((r) => r.label === selectedRowLabel) ?? null;
  const activeBench = activeRow
    ? resolveRowBenchmarks(activeRow.benchKey, { awayId: header.awayId, homeId: header.homeId, leagueAvg, benchmarks })
    : null;

  const baselineBadge =
    baseline === "league" ? "vs The 18 Avg"
      : baseline === "team" ? "vs Team Season Avg"
        : baseline === "opp" ? "vs Opp Def Allowed"
          : null;

  const hasBase = baseline !== "none";
  const awayShort = teamShort(header.awayId);
  const homeShort = teamShort(header.homeId);
  const awayBaseLabel =
    baseline === "league" ? "18 Avg" : baseline === "team" ? `${awayShort} Avg` : `${homeShort} Allowed`;
  const homeBaseLabel =
    baseline === "league" ? "18 Avg" : baseline === "team" ? `${homeShort} Avg` : `${awayShort} Allowed`;
  const colTemplate = hasBase
    ? "minmax(0, 0.95fr) minmax(0, 0.72fr) minmax(0, 0.68fr) minmax(0, 1.45fr) minmax(0, 0.68fr) minmax(0, 0.72fr) minmax(0, 0.95fr)"
    : "minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 1fr)";

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
      {/* Top category bar with Back + hint + ▲ / ▼ controls */}
      <Flex align="center" justify="space-between" gap="1rem" px="1.5rem" py="0.58rem" bg="bg.raised" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
        <Flex align="center" gap="0.9rem" minW={0}>
          <Box
            as="button"
            type="button"
            onClick={onBack}
            px="0.75rem"
            py="0.32rem"
            bg="bg.secondary"
            border="0.0625rem solid"
            borderColor="line.strong"
            cursor="pointer"
            flexShrink={0}
            _hover={{ borderColor: "brand.500", color: "brand.500" }}
          >
            <Text {...caps} fontSize="0.86rem">← All Categories</Text>
          </Box>
          <Text {...heavy} fontStyle="italic" fontSize="1.6rem" textTransform="uppercase" color="text.primary" whiteSpace="nowrap">{category.title}</Text>
          {baselineBadge && (
            <Box px="0.6rem" py="0.2rem" bg="brand.500" color="white" flexShrink={0}>
              <Text {...caps} fontSize="0.78rem" color="white">{baselineBadge}</Text>
            </Box>
          )}
        </Flex>

        <Flex align="center" gap="0.75rem" flexShrink={0}>
          {!activeRow && (
            <Text {...caps} fontSize="0.78rem" color="text.muted" whiteSpace="nowrap">
              Click any row for 4-way benchmark
            </Text>
          )}
          {totalPages > 1 && (
            <Flex align="center" gap="0.4rem">
              <Text {...caps} fontSize="0.88rem" color="text.secondary" mr="0.25rem" style={tab}>
                {safePage + 1} / {totalPages}
              </Text>
              <Box
                as="button"
                type="button"
                onClick={() => canPrev && onPageChange(safePage - 1)}
                disabled={!canPrev}
                px="0.75rem"
                py="0.3rem"
                bg={canPrev ? "bg.secondary" : "bg.card"}
                border="0.0625rem solid"
                borderColor={canPrev ? "line.strong" : "line"}
                color={canPrev ? "text.primary" : "text.muted"}
                opacity={canPrev ? 1 : 0.45}
                cursor={canPrev ? "pointer" : "default"}
              >
                <Text {...caps} fontSize="0.86rem">▲ Prev</Text>
              </Box>
              <Box
                as="button"
                type="button"
                onClick={() => canNext && onPageChange(safePage + 1)}
                disabled={!canNext}
                px="0.75rem"
                py="0.3rem"
                bg={canNext ? "brand.500" : "bg.card"}
                border="0.0625rem solid"
                borderColor={canNext ? "brand.500" : "line"}
                color={canNext ? "white" : "text.muted"}
                opacity={canNext ? 1 : 0.45}
                cursor={canNext ? "pointer" : "default"}
              >
                <Text {...caps} fontSize="0.86rem">▼ More</Text>
              </Box>
            </Flex>
          )}
        </Flex>
      </Flex>

      {/* Team column header */}
      <Grid templateColumns={colTemplate} alignItems="center" px="1.6rem" py="0.62rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
        <Flex align="center" gap="0.65rem" opacity={awayDim}>
          <Image src={teamLogo(header.awayId)} alt="" w="2.1rem" h="2.1rem" objectFit="contain" />
          <Text {...heavy} fontStyle="italic" fontSize="1.65rem" textTransform="uppercase" color={awayInk} whiteSpace="nowrap">{teamShortName(header.awayId)}</Text>
        </Flex>
        {hasBase && (
          <>
            <Text {...caps} fontSize="0.82rem" color="text.muted" textAlign="center" opacity={awayDim} whiteSpace="nowrap">{awayBaseLabel}</Text>
            <Text {...caps} fontSize="0.82rem" color="text.muted" textAlign="center" opacity={awayDim}>Δ</Text>
          </>
        )}
        <Text {...caps} fontSize="0.95rem" color="text.muted" textAlign="center">Metric</Text>
        {hasBase && (
          <>
            <Text {...caps} fontSize="0.82rem" color="text.muted" textAlign="center" opacity={homeDim}>Δ</Text>
            <Text {...caps} fontSize="0.82rem" color="text.muted" textAlign="center" opacity={homeDim} whiteSpace="nowrap">{homeBaseLabel}</Text>
          </>
        )}
        <Flex align="center" justify="flex-end" gap="0.65rem" opacity={homeDim}>
          <Text {...heavy} fontStyle="italic" fontSize="1.65rem" textTransform="uppercase" color={homeInk} whiteSpace="nowrap">{teamShortName(header.homeId)}</Text>
          <Image src={teamLogo(header.homeId)} alt="" w="2.1rem" h="2.1rem" objectFit="contain" />
        </Flex>
      </Grid>

      {/* Stat rows */}
      <Flex direction="column" flex="1" minH={0} overflow="hidden">
        {visible.map((r, idx) => {
          const aNum = Number(r.awayRaw);
          const bNum = Number(r.homeRaw);
          const comparable = Number.isFinite(aNum) && Number.isFinite(bNum) && aNum !== bNum;
          const aWin = comparable && (r.lowerIsBetter ? aNum < bNum : aNum > bNum);
          const bWin = comparable && !aWin;
          const isSelected = selectedRowLabel === r.label;
          const bench = hasBase
            ? resolveRowBenchmarks(r.benchKey, { awayId: header.awayId, homeId: header.homeId, leagueAvg, benchmarks })
            : null;

          const awayBenchVal = baseline === "league" ? bench?.league : baseline === "team" ? bench?.awayTeam : baseline === "opp" ? bench?.awayOpp : null;
          const homeBenchVal = baseline === "league" ? bench?.league : baseline === "team" ? bench?.homeTeam : baseline === "opp" ? bench?.homeOpp : null;

          return (
            <Grid
              key={r.label}
              flex="1"
              maxH={activeRow ? "4.6rem" : "5.6rem"}
              minH={0}
              templateColumns={colTemplate}
              alignItems="center"
              px="1.6rem"
              borderBottom="0.0625rem solid"
              borderColor="line.strong"
              borderLeft={isSelected ? "0.3rem solid" : "0.3rem solid transparent"}
              borderLeftColor={isSelected ? "brand.500" : "transparent"}
              bg={isSelected ? "bg.raised" : idx % 2 === 1 ? "bg.card" : "bg.secondary"}
              cursor="pointer"
              onClick={() => onSelectRow(isSelected ? null : r.label)}
              _hover={{ bg: "bg.raised" }}
            >
              {/* Away game value */}
              <Box opacity={awayDim}>
                <Text {...heavy} fontStyle="italic" fontSize={activeRow ? "1.95rem" : "2.2rem"} lineHeight={1} color={aWin ? awayInk : "text.primary"} whiteSpace="nowrap" style={tab}>
                  {r.awayText}
                </Text>
              </Box>

              {/* Away baseline + Δ columns (single line, no stacking) */}
              {hasBase && (
                <>
                  <Text {...heavy} fontSize={activeRow ? "1.2rem" : "1.35rem"} color="text.secondary" textAlign="center" opacity={awayDim} whiteSpace="nowrap" style={tab}>
                    {formatBenchVal(awayBenchVal, r.kind)}
                  </Text>
                  <Flex justify="center" opacity={awayDim}>
                    <DeltaPill gameVal={r.awayRaw} benchVal={awayBenchVal} kind={r.kind} lowerIsBetter={r.lowerIsBetter} compact={Boolean(activeRow)} />
                  </Flex>
                </>
              )}

              {/* Metric label */}
              <Box textAlign="center" minW={0} onClick={(e) => r.termKey && e.stopPropagation()}>
                {r.termKey ? (
                  <PosterTerm rowKey={r.termKey}>
                    <Text {...caps} fontSize={activeRow ? "1.08rem" : "1.18rem"} color="text.primary">{r.label}</Text>
                  </PosterTerm>
                ) : (
                  <Text {...caps} fontSize={activeRow ? "1.08rem" : "1.18rem"} color="text.secondary">{r.label}</Text>
                )}
              </Box>

              {/* Home Δ + baseline columns (single line, no stacking) */}
              {hasBase && (
                <>
                  <Flex justify="center" opacity={homeDim}>
                    <DeltaPill gameVal={r.homeRaw} benchVal={homeBenchVal} kind={r.kind} lowerIsBetter={r.lowerIsBetter} compact={Boolean(activeRow)} />
                  </Flex>
                  <Text {...heavy} fontSize={activeRow ? "1.2rem" : "1.35rem"} color="text.secondary" textAlign="center" opacity={homeDim} whiteSpace="nowrap" style={tab}>
                    {formatBenchVal(homeBenchVal, r.kind)}
                  </Text>
                </>
              )}

              {/* Home game value */}
              <Box textAlign="right" opacity={homeDim}>
                <Text {...heavy} fontStyle="italic" fontSize={activeRow ? "1.95rem" : "2.2rem"} lineHeight={1} color={bWin ? homeInk : "text.primary"} whiteSpace="nowrap" style={tab}>
                  {r.homeText}
                </Text>
              </Box>
            </Grid>
          );
        })}
      </Flex>

      {/* Mode 2: 4-Way Benchmark Strip when a row is clicked */}
      {activeRow && activeBench && (
        <BenchmarkStrip
          row={activeRow}
          bench={activeBench}
          header={header}
          awayInk={awayInk}
          homeInk={homeInk}
          onClose={() => onSelectRow(null)}
        />
      )}
    </Flex>
  );
};

export const FauxAiTeamStatsSpotlight = ({ game, header, leagueAvg = null }) => {
  const [selectedId, setSelectedId] = useState("overview");
  const [page, setPage] = useState(0);
  const [teamFocus, setTeamFocus] = useState(null);
  const [baseline, setBaseline] = useState("league");
  const [selectedRowLabel, setSelectedRowLabel] = useState(null);
  const { away: awayInk, home: homeInk } = matchupInks(header.awayId, header.homeId);

  const benchmarks = useSeasonTeamBenchmarks(game?.season ?? header?.season ?? 2026);
  const countingRows = useMemo(() => buildCountingRows(game, leagueAvg), [game, leagueAvg]);
  const cByKey = useMemo(() => Object.fromEntries(countingRows.map((r) => [r.key, r])), [countingRows]);

  const aBox = game?.team_box?.[header.awayId] ?? {};
  const hBox = game?.team_box?.[header.homeId] ?? {};
  const aPen = game?.penalty_profile?.[header.awayId]?.discipline_overview ?? {};
  const hPen = game?.penalty_profile?.[header.homeId]?.discipline_overview ?? {};
  const aPass = game?.passing_splits?.[header.awayId]?.total ?? {};
  const hPass = game?.passing_splits?.[header.homeId]?.total ?? {};
  const aRush = game?.rushing_splits?.[header.awayId]?.total ?? {};
  const hRush = game?.rushing_splits?.[header.homeId]?.total ?? {};
  const aAdv = game?.advanced_team?.[header.awayId] ?? {};
  const hAdv = game?.advanced_team?.[header.homeId] ?? {};

  const fromC = (key, label, shortLabel, benchKey, kind) => {
    const r = cByKey[key];
    return {
      label: label ?? r?.label ?? key,
      shortLabel: shortLabel ?? label ?? r?.label ?? key,
      benchKey,
      kind,
      awayText: r ? `${r.fmt(r.away)}${r.awaySub ? ` (${r.awaySub})` : ""}` : "—",
      homeText: r ? `${r.fmt(r.home)}${r.homeSub ? ` (${r.homeSub})` : ""}` : "—",
      awayRaw: r?.away,
      homeRaw: r?.home,
      lowerIsBetter: r?.lowerIsBetter,
    };
  };

  const categories = [
    {
      id: "offense",
      title: "Total Offense",
      rows: [
        { label: "Total Yards", benchKey: "total_yards", kind: "int", awayText: fmtInt(aBox.total_yards ?? cByKey.totYds?.away), homeText: fmtInt(hBox.total_yards ?? cByKey.totYds?.home), awayRaw: aBox.total_yards ?? cByKey.totYds?.away, homeRaw: hBox.total_yards ?? cByKey.totYds?.home },
        { label: "Total Plays", benchKey: "plays_offense", kind: "int", awayText: fmtInt(aBox.plays_offense), homeText: fmtInt(hBox.plays_offense), awayRaw: aBox.plays_offense, homeRaw: hBox.plays_offense },
        { label: "Yards / Play", benchKey: "yards_per_play", kind: "dec1", awayText: fmtDec(aBox.yards_per_play ?? cByKey.ypp?.away, 1), homeText: fmtDec(hBox.yards_per_play ?? cByKey.ypp?.home, 1), awayRaw: aBox.yards_per_play ?? cByKey.ypp?.away, homeRaw: hBox.yards_per_play ?? cByKey.ypp?.home },
        { label: "Points / Drive", benchKey: "points_per_drive", kind: "dec2", awayText: fmtDec(aBox.points_per_drive, 2), homeText: fmtDec(hBox.points_per_drive, 2), awayRaw: aBox.points_per_drive, homeRaw: hBox.points_per_drive },
        { label: "Total EPA", termKey: "epaTotal", benchKey: "epa_total", kind: "signed1", awayText: fmtSigned(aAdv.epa_total, 1), homeText: fmtSigned(hAdv.epa_total, 1), awayRaw: aAdv.epa_total, homeRaw: hAdv.epa_total },
        { label: "EPA / Play", termKey: "epaPlay", benchKey: "epa_per_play", kind: "signed2", awayText: fmtSigned(aAdv.epa_per_play, 2), homeText: fmtSigned(hAdv.epa_per_play, 2), awayRaw: aAdv.epa_per_play, homeRaw: hAdv.epa_per_play },
        { label: "Success Rate", termKey: "sr", benchKey: "success_rate", kind: "pct", awayText: fmtPct(aAdv.success_rate), homeText: fmtPct(hAdv.success_rate), awayRaw: aAdv.success_rate, homeRaw: hAdv.success_rate },
        { label: "Explosive Play Rate", termKey: "expl", benchKey: "explosive_rate", kind: "pct", awayText: fmtPct(aAdv.explosive_rate_yardage), homeText: fmtPct(hAdv.explosive_rate_yardage), awayRaw: aAdv.explosive_rate_yardage, homeRaw: hAdv.explosive_rate_yardage },
      ],
    },
    {
      id: "passing",
      title: "Passing",
      rows: [
        { label: "Passing Yards", shortLabel: "Pass Yards", benchKey: "pass_yards", kind: "int", awayText: fmtInt(aPass.yards ?? aBox.pass_yards), homeText: fmtInt(hPass.yards ?? hBox.pass_yards), awayRaw: aPass.yards ?? aBox.pass_yards, homeRaw: hPass.yards ?? hBox.pass_yards },
        { label: "Completions / Attempts", shortLabel: "Comp / Att", kind: "int", awayText: aPass.attempts != null ? `${aPass.completions}/${aPass.attempts}` : "—", homeText: hPass.attempts != null ? `${hPass.completions}/${hPass.attempts}` : "—", awayRaw: aPass.completions, homeRaw: hPass.completions },
        { label: "Yards / Attempt", shortLabel: "Yds / Att", benchKey: "pass_ypa", kind: "dec1", awayText: fmtDec(aPass.yards_per_attempt, 1), homeText: fmtDec(hPass.yards_per_attempt, 1), awayRaw: aPass.yards_per_attempt, homeRaw: hPass.yards_per_attempt },
        { label: "Passing TDs", shortLabel: "Pass TDs", benchKey: "pass_tds", kind: "int", awayText: fmtInt(aPass.touchdowns ?? aBox.pass_touchdowns), homeText: fmtInt(hPass.touchdowns ?? hBox.pass_touchdowns), awayRaw: aPass.touchdowns ?? aBox.pass_touchdowns, homeRaw: hPass.touchdowns ?? hBox.pass_touchdowns },
        { label: "Completion %", benchKey: "pass_comp_pct", kind: "pct", awayText: fmtPct(aPass.completion_pct), homeText: fmtPct(hPass.completion_pct), awayRaw: aPass.completion_pct, homeRaw: hPass.completion_pct },
        { label: "Yards / Completion", benchKey: "pass_ypc", kind: "dec1", awayText: fmtDec(aPass.yards_per_completion, 1), homeText: fmtDec(hPass.yards_per_completion, 1), awayRaw: aPass.yards_per_completion, homeRaw: hPass.yards_per_completion },
        { label: "Interceptions Thrown", benchKey: "ints_thrown", kind: "int", awayText: fmtInt(aPass.interceptions ?? aBox.interceptions_thrown), homeText: fmtInt(hPass.interceptions ?? hBox.interceptions_thrown), awayRaw: aPass.interceptions ?? aBox.interceptions_thrown, homeRaw: hPass.interceptions ?? hBox.interceptions_thrown, lowerIsBetter: true },
        { label: "Sacks Allowed", benchKey: "sacks_allowed", kind: "int", awayText: fmtInt(aPass.sacks ?? aBox.sacks_allowed), homeText: fmtInt(hPass.sacks ?? hBox.sacks_allowed), awayRaw: aPass.sacks ?? aBox.sacks_allowed, homeRaw: hPass.sacks ?? hBox.sacks_allowed, lowerIsBetter: true },
        { label: "Sack Yards Allowed", benchKey: "sack_yards_allowed", kind: "yds", awayText: fmtYds(aBox.sack_yards_allowed ?? aPass.sack_yards), homeText: fmtYds(hBox.sack_yards_allowed ?? hPass.sack_yards), awayRaw: aBox.sack_yards_allowed ?? aPass.sack_yards, homeRaw: hBox.sack_yards_allowed ?? hPass.sack_yards, lowerIsBetter: true },
        { label: "Pass Success Rate", termKey: "passSr", benchKey: "pass_sr", kind: "pct", awayText: fmtPct(aPass.success_rate), homeText: fmtPct(hPass.success_rate), awayRaw: aPass.success_rate, homeRaw: hPass.success_rate },
        { label: "Pass EPA / Play", termKey: "epaPlay", benchKey: "pass_epa", kind: "signed2", awayText: fmtSigned(aPass.epa_per_play, 2), homeText: fmtSigned(hPass.epa_per_play, 2), awayRaw: aPass.epa_per_play, homeRaw: hPass.epa_per_play },
        { label: "Avg Depth of Target", kind: "dec1", awayText: fmtDec(aPass.adot, 1), homeText: fmtDec(hPass.adot, 1), awayRaw: aPass.adot, homeRaw: hPass.adot },
      ],
    },
    {
      id: "rushing",
      title: "Rushing",
      rows: [
        { label: "Rushing Yards", shortLabel: "Rush Yards", benchKey: "rush_yards", kind: "int", awayText: fmtInt(aRush.yards ?? aBox.rush_yards), homeText: fmtInt(hRush.yards ?? hBox.rush_yards), awayRaw: aRush.yards ?? aBox.rush_yards, homeRaw: hRush.yards ?? hBox.rush_yards },
        { label: "Carries", benchKey: "rush_att", kind: "int", awayText: fmtInt(aRush.attempts ?? aBox.rush_attempts), homeText: fmtInt(hRush.attempts ?? hBox.rush_attempts), awayRaw: aRush.attempts ?? aBox.rush_attempts, homeRaw: hRush.attempts ?? hBox.rush_attempts },
        { label: "Yards / Carry", shortLabel: "Yds / Carry", benchKey: "ypc", kind: "dec1", awayText: fmtDec(aRush.yards_per_carry ?? aBox.yards_per_carry, 1), homeText: fmtDec(hRush.yards_per_carry ?? hBox.yards_per_carry, 1), awayRaw: aRush.yards_per_carry ?? aBox.yards_per_carry, homeRaw: hRush.yards_per_carry ?? hBox.yards_per_carry },
        { label: "Rushing TDs", shortLabel: "Rush TDs", benchKey: "rush_tds", kind: "int", awayText: fmtInt(aRush.touchdowns ?? aBox.rush_touchdowns), homeText: fmtInt(hRush.touchdowns ?? hBox.rush_touchdowns), awayRaw: aRush.touchdowns ?? aBox.rush_touchdowns, homeRaw: hRush.touchdowns ?? hBox.rush_touchdowns },
        { label: "Explosive Runs", termKey: "expl", benchKey: "expl_runs", kind: "int", awayText: fmtInt(aRush.explosive_carries), homeText: fmtInt(hRush.explosive_carries), awayRaw: aRush.explosive_carries, homeRaw: hRush.explosive_carries },
        { label: "Rush Success Rate", termKey: "rushSr", benchKey: "rush_sr", kind: "pct", awayText: fmtPct(aRush.success_rate), homeText: fmtPct(hRush.success_rate), awayRaw: aRush.success_rate, homeRaw: hRush.success_rate },
        { label: "Stuff Rate", benchKey: "stuff_rate", kind: "pct", awayText: fmtPct(aRush.stuff_rate), homeText: fmtPct(hRush.stuff_rate), awayRaw: aRush.stuff_rate, homeRaw: hRush.stuff_rate, lowerIsBetter: true },
        { label: "Line Yards / Rush", benchKey: "line_yards", kind: "dec1", awayText: fmtDec(aRush.line_yards_per_rush, 1), homeText: fmtDec(hRush.line_yards_per_rush, 1), awayRaw: aRush.line_yards_per_rush, homeRaw: hRush.line_yards_per_rush },
        { label: "Highlight Yards / Rush", benchKey: "highlight_yards", kind: "dec1", awayText: fmtDec(aRush.highlight_yards_per_rush, 1), homeText: fmtDec(hRush.highlight_yards_per_rush, 1), awayRaw: aRush.highlight_yards_per_rush, homeRaw: hRush.highlight_yards_per_rush },
        { label: "Rush EPA / Play", termKey: "epaPlay", benchKey: "rush_epa", kind: "signed2", awayText: fmtSigned(aRush.epa_per_play, 2), homeText: fmtSigned(hRush.epa_per_play, 2), awayRaw: aRush.epa_per_play, homeRaw: hRush.epa_per_play },
      ],
    },
    {
      id: "conversions",
      title: "Conversions & Red Zone",
      rows: [
        fromC("third", "3rd Down Conversion", "3rd Down", "third_down", "pct"),
        fromC("fourth", "4th Down Conversion", "4th Down", "fourth_down", "pct"),
        { label: "Red Zone TD Rate", shortLabel: "RZ TD %", benchKey: "rz_td_rate", kind: "pct", awayText: fmtPct(aAdv.red_zone_td_rate), homeText: fmtPct(hAdv.red_zone_td_rate), awayRaw: aAdv.red_zone_td_rate, homeRaw: hAdv.red_zone_td_rate },
        { label: "Red Zone Opportunities", shortLabel: "RZ Trips", benchKey: "rz_trips", kind: "int", awayText: fmtInt(aAdv.red_zone_opportunities), homeText: fmtInt(hAdv.red_zone_opportunities), awayRaw: aAdv.red_zone_opportunities, homeRaw: hAdv.red_zone_opportunities },
        { label: "Red Zone Pts / Opp", benchKey: "rz_ppo", kind: "dec2", awayText: fmtDec(aAdv.red_zone_points_per_opportunity, 2), homeText: fmtDec(hAdv.red_zone_points_per_opportunity, 2), awayRaw: aAdv.red_zone_points_per_opportunity, homeRaw: hAdv.red_zone_points_per_opportunity },
        { label: "3rd Down Avg Distance", benchKey: "third_dist", kind: "dec1", awayText: fmtDec(aBox.third_down_avg_distance, 1), homeText: fmtDec(hBox.third_down_avg_distance, 1), awayRaw: aBox.third_down_avg_distance, homeRaw: hBox.third_down_avg_distance, lowerIsBetter: true },
        { label: "2-Pt Conversions", kind: "int", awayText: `${aBox.two_point_successes ?? 0}/${aBox.two_point_attempts ?? 0}`, homeText: `${hBox.two_point_successes ?? 0}/${hBox.two_point_attempts ?? 0}`, awayRaw: aBox.two_point_successes ?? 0, homeRaw: hBox.two_point_successes ?? 0 },
      ],
    },
    {
      id: "drives",
      title: "Drives & Field Position",
      rows: [
        { label: "Offensive Drives", shortLabel: "Drives", benchKey: "drives", kind: "int", awayText: fmtInt(aBox.drives_offense), homeText: fmtInt(hBox.drives_offense), awayRaw: aBox.drives_offense, homeRaw: hBox.drives_offense },
        { label: "Scoring Drives", benchKey: "scoring_drives", kind: "int", awayText: fmtInt(aBox.scoring_drives), homeText: fmtInt(hBox.scoring_drives), awayRaw: aBox.scoring_drives, homeRaw: hBox.scoring_drives },
        { label: "Avg Start Position", shortLabel: "Avg Start", termKey: "start", benchKey: "avg_start", kind: "own", awayText: fmtOwn(aBox.avg_start_field_position), homeText: fmtOwn(hBox.avg_start_field_position), awayRaw: aBox.avg_start_field_position, homeRaw: hBox.avg_start_field_position },
        fromC("top", "Time of Possession", "Possession", "top", "top"),
        { label: "Quality Drive Rate", benchKey: "quality_drive", kind: "pct", awayText: fmtPct(aAdv.quality_drive_rate), homeText: fmtPct(hAdv.quality_drive_rate), awayRaw: aAdv.quality_drive_rate, homeRaw: hAdv.quality_drive_rate },
        { label: "Explosive Drives", benchKey: "expl_drives", kind: "int", awayText: fmtInt(aBox.explosive_drives), homeText: fmtInt(hBox.explosive_drives), awayRaw: aBox.explosive_drives, homeRaw: hBox.explosive_drives },
        { label: "Negative Drives", benchKey: "neg_drives", kind: "int", awayText: fmtInt(aBox.negative_drives), homeText: fmtInt(hBox.negative_drives), awayRaw: aBox.negative_drives, homeRaw: hBox.negative_drives, lowerIsBetter: true },
        { label: "Long Field Drives", benchKey: "long_drives", kind: "int", awayText: fmtInt(aBox.long_field_drives), homeText: fmtInt(hBox.long_field_drives), awayRaw: aBox.long_field_drives, homeRaw: hBox.long_field_drives, lowerIsBetter: true },
        { label: "Punts", benchKey: "punts", kind: "int", awayText: fmtInt(aBox.drive_results?.Punt ?? 0), homeText: fmtInt(hBox.drive_results?.Punt ?? 0), awayRaw: aBox.drive_results?.Punt ?? 0, homeRaw: hBox.drive_results?.Punt ?? 0, lowerIsBetter: true },
      ],
    },
    {
      id: "discipline",
      title: "Pressure, Turnovers & Penalties",
      rows: [
        fromC("to", "Turnovers Committed", "Turnovers", "turnovers", "int"),
        { label: "Turnover Margin", benchKey: "to_margin", kind: "signed1", awayText: fmtSignedInt(aBox.turnover_margin), homeText: fmtSignedInt(hBox.turnover_margin), awayRaw: aBox.turnover_margin, homeRaw: hBox.turnover_margin },
        { label: "Sacks Made", benchKey: "sacks_made", kind: "int", awayText: fmtInt(aBox.sacks_made), homeText: fmtInt(hBox.sacks_made), awayRaw: aBox.sacks_made, homeRaw: hBox.sacks_made },
        fromC("pen", "Penalties", "Penalties", "penalties", "int"),
        { label: "Turnovers Forced", benchKey: "to_forced", kind: "int", awayText: fmtInt(aBox.turnovers_forced), homeText: fmtInt(hBox.turnovers_forced), awayRaw: aBox.turnovers_forced, homeRaw: hBox.turnovers_forced },
        { label: "Sack Yards Made", benchKey: "sack_yards_made", kind: "yds", awayText: fmtYds(aBox.sack_yards_made), homeText: fmtYds(hBox.sack_yards_made), awayRaw: aBox.sack_yards_made, homeRaw: hBox.sack_yards_made },
        { label: "Havoc Rate Forced", benchKey: "havoc_forced", kind: "pct", awayText: fmtPct(aAdv.havoc_rate_forced), homeText: fmtPct(hAdv.havoc_rate_forced), awayRaw: aAdv.havoc_rate_forced, homeRaw: hAdv.havoc_rate_forced },
        { label: "Penalties Drawn", benchKey: "pen_drawn", kind: "int", awayText: aPen.drawn_count != null ? `${aPen.drawn_count} (${aPen.drawn_yards ?? 0} yds)` : "—", homeText: hPen.drawn_count != null ? `${hPen.drawn_count} (${hPen.drawn_yards ?? 0} yds)` : "—", awayRaw: aPen.drawn_count, homeRaw: hPen.drawn_count },
        { label: "Net Penalty Yards", benchKey: "net_pen_yds", kind: "signed1", awayText: fmtSignedInt(aPen.net_penalty_yards), homeText: fmtSignedInt(hPen.net_penalty_yards), awayRaw: aPen.net_penalty_yards, homeRaw: hPen.net_penalty_yards },
      ],
    },
  ];

  const selectCategory = (id) => {
    setSelectedId(id);
    setPage(0);
    setSelectedRowLabel(null);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    setSelectedRowLabel(null);
  };

  const activeCat = categories.find((c) => c.id === selectedId) ?? null;

  return (
    <FauxAiFit w={WIDE_W / 16} h={SLIDE_H} fillHeight>
      <Grid data-gg-poster="" w="full" h="full" templateColumns="24rem minmax(0, 1fr)" gap="0" p="0" bg="bg.primary" color="text.primary" overflow="hidden">
        {/* Remote (left) */}
        <Flex direction="column" gap="0" minH={0}>
          <Panel py="0.7rem">
            <DotLabel mb="0.4rem">Categories</DotLabel>
            <Flex direction="column" gap="0.3rem">
              <Box
                as="button"
                type="button"
                onClick={() => selectCategory("overview")}
                aria-pressed={selectedId === "overview"}
                px="0.8rem"
                py="0.44rem"
                borderRadius="0"
                textAlign="left"
                cursor="pointer"
                bg={selectedId === "overview" ? "brand.500" : "bg.card"}
                color={selectedId === "overview" ? "white" : "text.primary"}
                _hover={selectedId === "overview" ? undefined : { bg: "bg.raised" }}
              >
                <Text {...heavy} fontSize="1rem" textTransform="uppercase" letterSpacing="0.04em">All Categories</Text>
              </Box>
              {categories.map((cat) => {
                const on = selectedId === cat.id;
                return (
                  <Box
                    key={cat.id}
                    as="button"
                    type="button"
                    onClick={() => selectCategory(cat.id)}
                    aria-pressed={on}
                    px="0.8rem"
                    py="0.42rem"
                    borderRadius="0"
                    textAlign="left"
                    cursor="pointer"
                    bg={on ? "brand.500" : "bg.card"}
                    color={on ? "white" : "text.primary"}
                    _hover={on ? undefined : { bg: "bg.raised" }}
                  >
                    <Text {...heavy} fontSize="0.96rem" textTransform="uppercase" letterSpacing="0.03em" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                      {cat.title}
                    </Text>
                  </Box>
                );
              })}
            </Flex>
          </Panel>

          {/* Mode 1: Remote Baseline Toggle */}
          <Panel py="0.7rem">
            <DotLabel mb="0.4rem">Baseline</DotLabel>
            <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.3rem">
              {BASELINE_OPTIONS.map((opt) => {
                const on = baseline === opt.id;
                return (
                  <Box
                    key={opt.id}
                    as="button"
                    type="button"
                    onClick={() => setBaseline(opt.id)}
                    aria-pressed={on}
                    px="0.65rem"
                    py="0.38rem"
                    borderRadius="0"
                    bg={on ? "brand.500" : "bg.raised"}
                    color={on ? "white" : "text.secondary"}
                    cursor="pointer"
                    _hover={on ? undefined : { color: "text.primary" }}
                    _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.500" }}
                  >
                    <Text {...caps} fontSize="0.82rem" whiteSpace="nowrap">{opt.label}</Text>
                  </Box>
                );
              })}
            </Grid>
            {selectedId === "overview" && baseline !== "none" && (
              <Text fontSize="0.78rem" color="text.muted" mt="0.4rem">
                Open any category to view inline deltas.
              </Text>
            )}
          </Panel>

          <Panel py="0.68rem">
            <DotLabel mb="0.38rem">Team Focus</DotLabel>
            <Flex gap="0.32rem" wrap="wrap">
              <Chip on={!teamFocus} onClick={() => setTeamFocus(null)}>Both</Chip>
              <Chip on={teamFocus === header.awayId} onClick={() => setTeamFocus(header.awayId)}>{teamShort(header.awayId)}</Chip>
              <Chip on={teamFocus === header.homeId} onClick={() => setTeamFocus(header.homeId)}>{teamShort(header.homeId)}</Chip>
            </Flex>
          </Panel>

          <Panel flex="1" display="flex" flexDirection="column" justifyContent="space-between" py="0.68rem">
            <Box>
              <DotLabel mb="0.45rem">Play Share</DotLabel>
              {[header.awayId, header.homeId].map((id) => {
                const passShare = Math.round((Number(game?.passing_splits?.[id]?.total?.pass_share) || 0) * 100);
                const rushShare = Math.round((Number(game?.rushing_splits?.[id]?.total?.rush_share) || 0) * 100);
                const ink = id === header.homeId ? homeInk : awayInk;
                return (
                  <Box key={id} mb="0.6rem">
                    <Flex align="center" justify="space-between" mb="0.2rem">
                      <Flex align="center" gap="0.38rem">
                        <Image src={teamLogo(id)} alt="" w="1.3rem" h="1.3rem" objectFit="contain" />
                        <Text {...heavy} fontSize="1rem">{teamShort(id)}</Text>
                      </Flex>
                      <Text {...caps} fontSize="0.78rem" color="text.secondary" style={tab}>
                        {passShare}% Pass · {rushShare}% Rush
                      </Text>
                    </Flex>
                    <Flex h="0.8rem" bg="bg.raised" overflow="hidden">
                      <Box h="100%" bg={ink} style={{ width: `${passShare}%` }} />
                      <Box h="100%" bg={ink} opacity={0.45} style={{ width: `${rushShare}%` }} />
                    </Flex>
                  </Box>
                );
              })}
            </Box>
          </Panel>
        </Flex>

        {/* Evidence stage (right) */}
        <Flex direction="column" minW={0} minH={0} overflow="hidden">
          {activeCat ? (
            <CategoryDetail
              category={activeCat}
              page={page}
              onPageChange={handlePageChange}
              onBack={() => selectCategory("overview")}
              header={header}
              awayInk={awayInk}
              homeInk={homeInk}
              teamFocus={teamFocus}
              baseline={baseline}
              leagueAvg={leagueAvg}
              benchmarks={benchmarks}
              selectedRowLabel={selectedRowLabel}
              onSelectRow={setSelectedRowLabel}
            />
          ) : (
            <CategoryOverview
              categories={categories}
              header={header}
              awayInk={awayInk}
              homeInk={homeInk}
              teamFocus={teamFocus}
              onSelect={selectCategory}
            />
          )}
        </Flex>
      </Grid>
    </FauxAiFit>
  );
};

export default FauxAiTeamStatsSpotlight;
