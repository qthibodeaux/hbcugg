import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { useAllPlayersByYear } from "../../../../hooks/useSWACData";
import { fetchJson, FE_DOCS_BASE } from "../../../../utils/gameCenterPayloads";
import { teamLogo, teamMascot, teamShort, teamShortName } from "../../../game/export/exportData";
import { PosterTerm } from "../../../game/export/posterTermContext";
import { GamePreviewScoutPoster } from "../../../game/preview/scout/poster/GamePreviewScoutPoster";
import { FauxAiFit } from "../FauxAiFit";
import { getTeamTheme, lastNameOf } from "../fauxAiTeamPlayersModel";
import { SWAC_CHAMP_DATA } from "./swacChampDeepDiveData";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Presenter-First Game Preview & Deep Dive Slides
//
// ZERO left sidebar chrome. Every slide owns the full 120rem canvas with a giant
// dual-team-colored italic headline and a bespoke data visualization:
//   1. ScatterLandscapeSlide  — Live 18-team conference SVG scatter (AAMU & PVAMU highlighted)
//   2. TaleOfTapeSlide        — Full-bleed edge-accented Tape + Breaking Points + Last-3 Form
//   3. ThroughTheAirSlide     — Deep-ball comparison bars + aDOT/YAC callouts + target collision
//   4. RunOrPassSlide         — Mirrored 100% Run/Pass proportion bars + Mismatch Board
//   5. WhyDrivesDieSlide      — 4-row scoreless-drive collision matrix + Coordinator Plans + Red Team
//   6. RematchRealitySlide    — Diverging 9-opponent AAMU defense chart + Week 10 Skill vs Luck + Oct 12
//   7. GameDayVerdictSlide    — People to Watch + 3 Paths / Watch Sheet + 8-Claim Ledger + Debate + Scout Poster
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };

// Shared full-bleed presenter slide header: giant dual-team italic title + subtle top-right view pills.
const SlideHeader = ({ leftWord, rightWord, awayTheme, homeTheme, pills = null, activePill = null, onPill = null, subtitle = null }) => (
  <Flex align="flex-end" justify="space-between" gap="1.5rem" px="2.2rem" pt="1.1rem" pb="0.75rem" borderBottom="0.125rem solid" borderColor="line.strong" bg="bg.secondary" flexShrink={0}>
    <Box>
      <Flex align="baseline" gap="0.85rem" flexWrap="wrap">
        <Text {...heavy} fontStyle="italic" fontSize="3.2rem" lineHeight={0.95} textTransform="uppercase" color={awayTheme.ink} letterSpacing="-0.02em">
          {leftWord}
        </Text>
        <Text {...heavy} fontStyle="italic" fontSize="3.2rem" lineHeight={0.95} textTransform="uppercase" color={homeTheme.ink} letterSpacing="-0.02em">
          {rightWord}
        </Text>
      </Flex>
      {subtitle && (
        <Text fontSize="0.98rem" fontWeight="700" color="text.secondary" mt="0.28rem">{subtitle}</Text>
      )}
    </Box>

    {pills && pills.length > 0 && (
      <Flex align="center" gap="0.3rem" flexShrink={0}>
        {pills.map((p) => {
          const on = activePill === p.id;
          return (
            <Box
              key={p.id}
              as="button"
              type="button"
              onClick={() => onPill?.(p.id)}
              aria-pressed={on}
              px="0.75rem"
              py="0.34rem"
              bg={on ? "brand.500" : "bg.raised"}
              color={on ? "white" : "text.secondary"}
              border="0.0625rem solid"
              borderColor={on ? "brand.500" : "line.strong"}
              cursor="pointer"
              _hover={on ? undefined : { color: "text.primary" }}
            >
              <Text {...caps} fontSize="0.78rem" color={on ? "white" : undefined} whiteSpace="nowrap">{p.label}</Text>
            </Box>
          );
        })}
      </Flex>
    )}
  </Flex>
);

// ── 1. LIVE 18-TEAM CONFERENCE SCATTER SLIDE (with quadrant shading, AVG lines, diagonal tiers & clickable teams) ──
const useAdvanced2026 = () => {
  const { data } = useQuery({
    queryKey: ["gpt-preview-adv-2026"],
    queryFn: () => fetchJson(`${FE_DOCS_BASE}/stats/team-analytics/advanced_2026.json`).catch(() => null),
    staleTime: Infinity,
    retry: false,
  });
  return data;
};

const useCounting2026 = () => {
  const { data } = useQuery({
    queryKey: ["gpt-preview-counting-2026"],
    queryFn: () => fetchJson(`${FE_DOCS_BASE}/stats/counting/team_2026.json`).catch(() => null),
    staleTime: Infinity,
    retry: false,
  });
  return data;
};

const SCATTER_MODES = [
  {
    id: "adjEpa",
    label: "Adj Off vs Adj Def EPA",
    termKey: "epaPlay",
    xLabel: "OFFENSIVE ADJUSTED EPA / PLAY → (BETTER)",
    yLabel: "DEFENSIVE ADJUSTED EPA / PLAY · LESS IS UP",
    readX: (t) => t?.offense?.adj_epa_per_play,
    readY: (t) => t?.defense?.adj_epa_per_play,
    invertY: true,
    fmt: (v) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}`,
    quadrants: ["DEFENSE-LED", "GOOD ON BOTH", "UNGOOD ON BOTH", "OFFENSE-LED"],
  },
  {
    id: "sr",
    label: "Success Rate (Off vs Def)",
    termKey: "sr",
    xLabel: "OFFENSE SUCCESS RATE → (BETTER)",
    yLabel: "DEFENSE SUCCESS ALLOWED · LESS IS UP",
    readX: (t) => t?.offense?.success_rate,
    readY: (t) => t?.defense?.success_rate,
    invertY: true,
    fmt: (v) => `${Math.round(v * 100)}%`,
    quadrants: ["GRINDERS", "GOOD ON BOTH", "UNGOOD ON BOTH", "SHOOTOUT"],
  },
  {
    id: "expl",
    label: "Explosive vs Havoc",
    termKey: "expl",
    xLabel: "OFFENSE EXPLOSIVE RATE → (BETTER)",
    yLabel: "DEFENSE HAVOC RATE · HIGHER IS UP",
    readX: (t) => t?.offense?.explosive_rate,
    readY: (t) => t?.defense?.havoc_rate,
    invertY: false,
    fmt: (v) => `${Math.round(v * 100)}%`,
    quadrants: ["CHAOS DEFENSE", "GOOD ON BOTH", "UNGOOD ON BOTH", "EXPLOSIVE OFFENSE"],
  },
];

export const ScatterLandscapeSlide = ({ awayId, homeId, awayTheme, homeTheme, onSelectTeam }) => {
  const [modeId, setModeId] = useState("adjEpa");
  const adv = useAdvanced2026();
  const mode = SCATTER_MODES.find((m) => m.id === modeId) ?? SCATTER_MODES[0];

  const points = useMemo(() => {
    const list = Array.isArray(adv?.teams) ? adv.teams : [];
    return list
      .map((t) => ({ id: t.team_id, x: mode.readX(t), y: mode.readY(t) }))
      .filter((p) => typeof p.x === "number" && Number.isFinite(p.x) && typeof p.y === "number" && Number.isFinite(p.y));
  }, [adv, mode]);

  const W = 1000;
  const H = 520;
  const PAD_L = 82;
  const PAD_R = 32;
  const PAD_T = 28;
  const PAD_B = 56;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const { mapped, avgX, avgY, awayPt, homePt, xTicks, yTicks, diagLines } = useMemo(() => {
    if (!points.length) return { mapped: [], avgX: W / 2, avgY: H / 2, awayPt: null, homePt: null, xTicks: [], yTicks: [], diagLines: [] };
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const rawMinX = Math.min(...xs);
    const rawMaxX = Math.max(...xs);
    const rawMinY = Math.min(...ys);
    const rawMaxY = Math.max(...ys);
    const spanX = Math.max(rawMaxX - rawMinX, 0.01);
    const spanY = Math.max(rawMaxY - rawMinY, 0.01);
    const minX = rawMinX - spanX * 0.1;
    const maxX = rawMaxX + spanX * 0.1;
    const minY = rawMinY - spanY * 0.12;
    const maxY = rawMaxY + spanY * 0.12;

    const toPxX = (v) => PAD_L + ((v - minX) / (maxX - minX)) * plotW;
    const toPxY = (v) => {
      const norm = (v - minY) / (maxY - minY);
      return mode.invertY ? PAD_T + norm * plotH : H - PAD_B - norm * plotH;
    };

    const meanX = xs.reduce((a, b) => a + b, 0) / xs.length;
    const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
    const arr = points.map((p) => ({ ...p, cx: toPxX(p.x), cy: toPxY(p.y) }));

    const xt = [0.15, 0.38, 0.62, 0.85].map((f) => {
      const val = minX + (maxX - minX) * f;
      return { val, px: toPxX(val) };
    });
    const yt = [0.15, 0.38, 0.62, 0.85].map((f) => {
      const val = minY + (maxY - minY) * f;
      return { val, px: toPxY(val) };
    });

    // Diagonal iso-tier lines (shifted off the AVG intersection so viewers see UNGOOD / GOOD / EXCEPTIONAL bands)
    const cx0 = toPxX(meanX);
    const cy0 = toPxY(meanY);
    const makeDiag = (offsetPx, label, color) => {
      // Slope = +plotH / plotW in screen coords (top-left to bottom-right = constant net performance!)
      const m = plotH / plotW;
      const b = (cy0 + offsetPx) - m * cx0;
      const pts = [];
      const yAtL = m * PAD_L + b;
      const yAtR = m * (W - PAD_R) + b;
      const xAtT = (PAD_T - b) / m;
      const xAtB = (H - PAD_B - b) / m;
      if (yAtL >= PAD_T && yAtL <= H - PAD_B) pts.push([PAD_L, yAtL]);
      if (xAtT > PAD_L && xAtT < W - PAD_R) pts.push([xAtT, PAD_T]);
      if (yAtR >= PAD_T && yAtR <= H - PAD_B) pts.push([W - PAD_R, yAtR]);
      if (xAtB > PAD_L && xAtB < W - PAD_R) pts.push([xAtB, H - PAD_B]);
      if (pts.length < 2) return null;
      const [p1, p2] = [pts[0], pts[1]];
      return { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], lx: (p1[0] + p2[0]) / 2, ly: (p1[1] + p2[1]) / 2 - 6, label, color };
    };

    const diags = [
      makeDiag(-plotH * 0.3, "EXCEPTIONAL", "#16A34A"),
      makeDiag(-plotH * 0.04, "GOOD", "#16A34A"),
      makeDiag(plotH * 0.26, "UNGOOD", "#EF4444"),
    ].filter(Boolean);

    return {
      mapped: arr,
      avgX: cx0,
      avgY: cy0,
      awayPt: arr.find((p) => p.id === awayId) ?? null,
      homePt: arr.find((p) => p.id === homeId) ?? null,
      xTicks: xt,
      yTicks: yt,
      diagLines: diags,
    };
  }, [points, mode.invertY, awayId, homeId, plotW, plotH]);

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.primary" overflow="hidden">
      <SlideHeader
        leftWord="18-TEAM"
        rightWord="LANDSCAPE"
        awayTheme={awayTheme}
        homeTheme={homeTheme}
        subtitle={
          <Flex align="center" gap="0.5rem" flexWrap="wrap">
            <Text as="span">Click any team logo to zoom into its season profile · Dashed = League Avg ·</Text>
            <PosterTerm rowKey={mode.termKey}>
              <Text as="span" fontWeight="900" color="text.primary">{mode.label}</Text>
            </PosterTerm>
          </Flex>
        }
        pills={SCATTER_MODES.map((m) => ({ id: m.id, label: m.label }))}
        activePill={modeId}
        onPill={setModeId}
      />

      <Grid flex="1" minH={0} templateColumns="minmax(0, 1.58fr) 25rem" gap="0" overflow="hidden">
        {/* Full-bleed 18-team SVG Scatter with quadrant tinting + gridlines + diagonal tier bands */}
        <Box position="relative" bg="bg.secondary" borderRight="0.125rem solid" borderColor="line.strong" p="0.85rem" overflow="hidden">
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
            <defs>
              <clipPath id="gpt-scatter-clip">
                <rect x={PAD_L} y={PAD_T} width={plotW} height={plotH} />
              </clipPath>
            </defs>

            {/* Base plot background */}
            <rect x={PAD_L} y={PAD_T} width={plotW} height={plotH} fill="var(--gg-bg-card)" stroke="var(--gg-line-strong)" strokeWidth="1.5" />

            {/* Quadrant coloration: Green top-right (GOOD ON BOTH) & Red bottom-left (UNGOOD ON BOTH) */}
            <g clipPath="url(#gpt-scatter-clip)">
              <rect x={avgX} y={PAD_T} width={W - PAD_R - avgX} height={Math.max(0, avgY - PAD_T)} fill="#22C55E" opacity="0.1" />
              <rect x={PAD_L} y={avgY} width={Math.max(0, avgX - PAD_L)} height={Math.max(0, H - PAD_B - avgY)} fill="#EF4444" opacity="0.09" />

              {/* Subtle gridlines */}
              {xTicks.map((t, i) => (
                <line key={`xg-${i}`} x1={t.px} y1={PAD_T} x2={t.px} y2={H - PAD_B} stroke="var(--gg-line-strong)" strokeWidth="1" opacity="0.55" />
              ))}
              {yTicks.map((t, i) => (
                <line key={`yg-${i}`} x1={PAD_L} y1={t.px} x2={W - PAD_R} y2={t.px} stroke="var(--gg-line-strong)" strokeWidth="1" opacity="0.55" />
              ))}

              {/* Diagonal tier lines (EXCEPTIONAL / GOOD / UNGOOD) */}
              {diagLines.map((d) => (
                <g key={d.label}>
                  <line x1={d.x1} y1={d.y1} x2={d.x2} y2={d.y2} stroke={d.color} strokeWidth="1.5" strokeDasharray="6 6" opacity="0.48" />
                  <text x={d.lx} y={d.ly} fill={d.color} fontSize="12" fontWeight="900" textAnchor="middle" opacity="0.82">
                    {d.label}
                  </text>
                </g>
              ))}
            </g>

            {/* Bold dashed League Average crosshairs + explicit AVG labels */}
            <line x1={avgX} y1={PAD_T} x2={avgX} y2={H - PAD_B} stroke="var(--gg-text-secondary)" strokeWidth="2" strokeDasharray="7 5" opacity="0.72" />
            <line x1={PAD_L} y1={avgY} x2={W - PAD_R} y2={avgY} stroke="var(--gg-text-secondary)" strokeWidth="2" strokeDasharray="7 5" opacity="0.72" />
            <text x={avgX + 7} y={PAD_T + 17} fill="var(--gg-text-secondary)" fontSize="12" fontWeight="900">AVG</text>
            <text x={W - PAD_R - 8} y={avgY - 7} fill="var(--gg-text-secondary)" fontSize="12" fontWeight="900" textAnchor="end">AVG</text>

            {/* Quadrant corner labels */}
            <text x={PAD_L + 12} y={PAD_T + 20} fill="var(--gg-text-muted)" fontSize="12" fontWeight="900" opacity="0.75">{mode.quadrants[0]}</text>
            <text x={W - PAD_R - 12} y={PAD_T + 20} fill="#16A34A" fontSize="13" fontWeight="900" textAnchor="end" opacity="0.9">{mode.quadrants[1]}</text>
            <text x={PAD_L + 12} y={H - PAD_B - 10} fill="#EF4444" fontSize="13" fontWeight="900" opacity="0.88">{mode.quadrants[2]}</text>
            <text x={W - PAD_R - 12} y={H - PAD_B - 10} fill="var(--gg-text-muted)" fontSize="12" fontWeight="900" textAnchor="end" opacity="0.75">{mode.quadrants[3]}</text>

            {/* Numeric axis tick labels */}
            {xTicks.map((t, i) => (
              <text key={`xt-${i}`} x={t.px} y={H - PAD_B + 18} fill="var(--gg-text-muted)" fontSize="11.5" fontWeight="800" textAnchor="middle">
                {mode.fmt(t.val)}
              </text>
            ))}
            {yTicks.map((t, i) => (
              <text key={`yt-${i}`} x={PAD_L - 10} y={t.px + 4} fill="var(--gg-text-muted)" fontSize="11.5" fontWeight="800" textAnchor="end">
                {mode.fmt(t.val)}
              </text>
            ))}

            {/* Axis titles */}
            <text x={PAD_L + plotW / 2} y={H - 12} fill="var(--gg-text-secondary)" fontSize="12.5" fontWeight="900" textAnchor="middle" letterSpacing="1.1">
              {mode.xLabel}
            </text>
            <text x={20} y={PAD_T + plotH / 2} fill="var(--gg-text-secondary)" fontSize="12.5" fontWeight="900" textAnchor="middle" letterSpacing="1.1" transform={`rotate(-90 20 ${PAD_T + plotH / 2})`}>
              {mode.yLabel}
            </text>

            {/* Connector line between AAMU & PVAMU */}
            {awayPt && homePt && (
              <line x1={awayPt.cx} y1={awayPt.cy} x2={homePt.cx} y2={homePt.cy} stroke="var(--gg-ink)" strokeWidth="2.5" strokeDasharray="8 6" opacity="0.45" />
            )}

            {/* Other 16 teams (clickable context logos) */}
            {mapped
              .filter((p) => p.id !== awayId && p.id !== homeId)
              .map((p) => (
                <g key={p.id} opacity="0.48" style={{ cursor: "pointer" }} onClick={() => onSelectTeam?.(p.id)}>
                  <title>{`${teamShortName(p.id)}: ${mode.fmt(p.x)} / ${mode.fmt(p.y)} (click to zoom)`}</title>
                  <image href={teamLogo(p.id)} x={p.cx - 17} y={p.cy - 17} width="34" height="34" />
                </g>
              ))}

            {/* Highlighted Matchup Teams (clickable full-size with bold team rings + labels) */}
            {[
              awayPt && { pt: awayPt, theme: awayTheme, name: teamShort(awayId) },
              homePt && { pt: homePt, theme: homeTheme, name: teamShort(homeId) },
            ]
              .filter(Boolean)
              .map(({ pt, theme, name }) => (
                <g key={pt.id} style={{ cursor: "pointer" }} onClick={() => onSelectTeam?.(pt.id)}>
                  <title>{`${teamShortName(pt.id)} — click for team profile`}</title>
                  <circle cx={pt.cx} cy={pt.cy} r="31" fill="var(--gg-bg-secondary)" stroke={theme.primary} strokeWidth="5" />
                  <image href={teamLogo(pt.id)} x={pt.cx - 22} y={pt.cy - 22} width="44" height="44" />
                  <rect x={pt.cx - 38} y={pt.cy + 34} width="76" height="22" fill={theme.primary} />
                  <text x={pt.cx} y={pt.cy + 49} fill={theme.onPrimary} fontSize="13" fontWeight="900" textAnchor="middle">
                    {name}
                  </text>
                </g>
              ))}
          </svg>
        </Box>

        {/* Right Presenter Story Callouts (clickable team cards!) */}
        <Flex direction="column" justify="space-between" p="1.4rem" bg="bg.primary" gap="0.9rem">
          <Box>
            <Text {...caps} fontSize="0.76rem" color="brand.500" mb="0.3rem">THE VISUAL STORY</Text>
            <Text {...heavy} fontStyle="italic" fontSize="1.65rem" lineHeight={1.1} textTransform="uppercase" color="text.primary">
              STRENGTH AGAINST STRENGTH — FROM OPPOSITE QUADRANTS
            </Text>
            <Text fontSize="0.98rem" color="text.secondary" mt="0.55rem" lineHeight={1.42}>
              Alabama A&amp;M sits in the <strong>Offense-Led</strong> zone (#2 adjusted offense, #12 defense). Prairie View sits in the <strong>Defense-Led</strong> zone (#2 adjusted defense, #11 offense). Click any team logo on the chart to inspect its full season profile.
            </Text>
          </Box>

          <Flex direction="column" gap="0.6rem">
            {[
              { id: awayId, pt: awayPt, th: awayTheme, note: "Click to zoom · #2 Off EPA · #1 Rush Expl" },
              { id: homeId, pt: homePt, th: homeTheme, note: "Click to zoom · #2 Def EPA · #1 DB Havoc" },
            ].map(({ id, pt, th, note }) => (
              <Box
                key={id}
                as="button"
                type="button"
                textAlign="left"
                onClick={() => onSelectTeam?.(id)}
                bg="bg.secondary"
                border="0.125rem solid"
                borderColor="line.strong"
                borderLeft="0.35rem solid"
                borderLeftColor={th.primary}
                p="0.85rem"
                cursor="pointer"
                _hover={{ bg: "bg.card" }}
              >
                <Flex align="center" justify="space-between">
                  <Text {...heavy} fontStyle="italic" fontSize="1.22rem" color={th.ink} textTransform="uppercase">{teamShortName(id)} →</Text>
                  {pt && (
                    <Text {...caps} fontSize="0.76rem" color="text.primary" style={tab}>
                      {mode.fmt(pt.x)} / {mode.fmt(pt.y)}
                    </Text>
                  )}
                </Flex>
                <Text fontSize="0.86rem" color="text.secondary" mt="0.18rem">{note}</Text>
              </Box>
            ))}
          </Flex>

          <Box bg="bg.secondary" border="0.0625rem solid" borderColor="line.strong" p="0.85rem">
            <Text {...caps} fontSize="0.7rem" color="text.muted">COMPETITIVE SNAPS NOTE</Text>
            <Text fontSize="0.86rem" color="text.secondary" mt="0.16rem" lineHeight={1.36}>
              {SWAC_CHAMP_DATA.competitiveNote}
            </Text>
          </Box>
        </Flex>
      </Grid>
    </Flex>
  );
};

// ── UNIVERSAL 18-TEAM PROFILE ZOOM (works for ANY team clicked on the scatter or preview!) ──
export const PreviewTeamZoomSlide = ({ teamId, onBack }) => {
  const adv = useAdvanced2026();
  const counting = useCounting2026();
  const teamTheme = useMemo(() => getTeamTheme(teamId, null), [teamId]);

  const { advTeam, countTeam, ranks } = useMemo(() => {
    const aList = Array.isArray(adv?.teams) ? adv.teams : [];
    const cList = Array.isArray(counting?.teams) ? counting.teams : [];
    const aT = aList.find((t) => t.team_id === teamId) ?? null;
    const cT = cList.find((t) => t.team_id === teamId) ?? null;
    const rankOf = (getter, asc = false) => {
      const vals = aList.map((t) => ({ id: t.team_id, v: getter(t) })).filter((x) => typeof x.v === "number" && Number.isFinite(x.v));
      vals.sort((a, b) => (asc ? a.v - b.v : b.v - a.v));
      const idx = vals.findIndex((x) => x.id === teamId);
      return idx >= 0 ? idx + 1 : null;
    };
    return {
      advTeam: aT,
      countTeam: cT,
      ranks: {
        oAdjEpa: rankOf((t) => t?.offense?.adj_epa_per_play, false),
        dAdjEpa: rankOf((t) => t?.defense?.adj_epa_per_play, true),
        oSr: rankOf((t) => t?.offense?.success_rate, false),
        dSr: rankOf((t) => t?.defense?.success_rate, true),
        oExpl: rankOf((t) => t?.offense?.explosive_rate, false),
        dHavoc: rankOf((t) => t?.defense?.havoc_rate, false),
      },
    };
  }, [adv, counting, teamId]);

  const fmtPct = (v) => (typeof v === "number" && Number.isFinite(v) ? `${(v * 100).toFixed(1)}%` : "—");
  const fmtSigned = (v, d = 3) => (typeof v === "number" && Number.isFinite(v) ? `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(d)}` : "—");
  const fmtDec = (v, d = 1) => (typeof v === "number" && Number.isFinite(v) ? v.toFixed(d) : "—");

  const offCards = [
    { l: "Adj EPA / Play", v: fmtSigned(advTeam?.offense?.adj_epa_per_play, 3), r: ranks.oAdjEpa, term: "epaPlay" },
    { l: "Success Rate", v: fmtPct(advTeam?.offense?.success_rate), r: ranks.oSr, term: "sr" },
    { l: "Explosive Rate", v: fmtPct(advTeam?.offense?.explosive_rate), r: ranks.oExpl, term: "expl" },
    { l: "Points / Game", v: fmtDec(countTeam?.offense?.scoring?.avg_g, 1) },
    { l: "Total Yds / Game", v: fmtDec(countTeam?.offense?.totals?.avg_g, 1) },
    { l: "Pass / Rush Yds", v: `${fmtDec(countTeam?.offense?.passing?.avg_g, 0)} / ${fmtDec(countTeam?.offense?.rushing?.avg_g, 0)}` },
    { l: "3rd Down Conv %", v: fmtPct(countTeam?.offense?.conversions?.third?.pct) },
    { l: "Avg Drive Start", v: advTeam?.offense?.average_start != null ? `Own ${Math.round(advTeam.offense.average_start)}` : "—", term: "start" },
  ];

  const defCards = [
    { l: "Adj Def EPA / Play", v: fmtSigned(advTeam?.defense?.adj_epa_per_play, 3), r: ranks.dAdjEpa, term: "epaPlay" },
    { l: "Success Allowed", v: fmtPct(advTeam?.defense?.success_rate), r: ranks.dSr, term: "sr" },
    { l: "Havoc Rate Forced", v: fmtPct(advTeam?.defense?.havoc_rate), r: ranks.dHavoc },
    { l: "Points Allowed / G", v: fmtDec(countTeam?.defense?.scoring?.avg_g, 1) },
    { l: "Yds Allowed / Game", v: fmtDec(countTeam?.defense?.totals?.avg_g, 1) },
    { l: "Pass / Rush Allow", v: `${fmtDec(countTeam?.defense?.passing?.avg_g, 0)} / ${fmtDec(countTeam?.defense?.rushing?.avg_g, 0)}` },
    { l: "3rd Down Allowed", v: fmtPct(countTeam?.defense?.conversions?.third?.pct) },
    { l: "Opp Avg Start", v: advTeam?.defense?.average_start != null ? `Own ${Math.round(advTeam.defense.average_start)}` : "—", term: "start" },
  ];

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.primary" overflow="hidden">
      {/* Team Hero Header */}
      <Flex align="center" justify="space-between" px="2.2rem" py="1rem" bg={teamTheme.primary} color={teamTheme.onPrimary} borderBottom="0.25rem solid" borderColor={teamTheme.trim} flexShrink={0}>
        <Flex align="center" gap="1.15rem">
          <Box as="button" type="button" onClick={onBack} px="0.8rem" py="0.35rem" bg="rgba(0,0,0,0.25)" color={teamTheme.onPrimary} cursor="pointer">
            <Text {...caps} fontSize="0.82rem" color={teamTheme.onPrimary}>← Back to Preview</Text>
          </Box>
          <Image src={teamLogo(teamId)} alt="" w="3.8rem" h="3.8rem" objectFit="contain" />
          <Box>
            <Text {...heavy} fontStyle="italic" fontSize="2.4rem" lineHeight={1} textTransform="uppercase" color={teamTheme.onPrimary}>
              {teamShortName(teamId)} {teamMascot(teamId)}
            </Text>
            <Text {...caps} fontSize="0.85rem" color={teamTheme.onPrimary} opacity={0.9} mt="0.18rem" style={tab}>
              2026 Season Profile · {advTeam?.games ?? countTeam?.games ?? "—"} PBP Games · Ranked out of 18
            </Text>
          </Box>
        </Flex>
      </Flex>

      {/* Offense vs Defense Season Grid */}
      <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem" p="1.5rem" overflow="hidden">
        {[
          { title: "Season Offense", cards: offCards },
          { title: "Season Defense", cards: defCards },
        ].map((side) => (
          <Flex key={side.title} direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
            <Flex align="center" justify="space-between" px="1.3rem" py="0.55rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong">
              <Text {...caps} fontSize="0.92rem" color="text.primary">{side.title}</Text>
              <Text {...caps} fontSize="0.74rem" color="text.muted">Click underlined terms for definitions</Text>
            </Flex>
            <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" templateRows="repeat(4, minmax(0, 1fr))" gap="0">
              {side.cards.map((c) => (
                <Flex key={c.l} direction="column" justify="center" px="1.25rem" border="0.0625rem solid" borderColor="line.strong" bg="bg.secondary">
                  <Flex align="center" justify="space-between" gap="0.4rem">
                    {c.term ? (
                      <PosterTerm rowKey={c.term}>
                        <Text {...caps} fontSize="0.76rem" color="text.secondary">{c.l}</Text>
                      </PosterTerm>
                    ) : (
                      <Text {...caps} fontSize="0.76rem" color="text.muted">{c.l}</Text>
                    )}
                    {c.r != null && (
                      <Box px="0.4rem" py="0.06rem" bg={c.r <= 4 ? teamTheme.primary : "bg.raised"} color={c.r <= 4 ? teamTheme.onPrimary : "text.secondary"}>
                        <Text {...heavy} fontSize="0.74rem" color={c.r <= 4 ? teamTheme.onPrimary : "text.secondary"} style={tab}>#{c.r}</Text>
                      </Box>
                    )}
                  </Flex>
                  <Text {...heavy} fontStyle="italic" fontSize="1.95rem" color="text.primary" mt="0.15rem" lineHeight={1.05} style={tab}>
                    {c.v}
                  </Text>
                </Flex>
              ))}
            </Grid>
          </Flex>
        ))}
      </Grid>
    </Flex>
  );
};

// ── 2. TALE OF THE TAPE (Editorial Magazine Spread: 18-Team Rank Ladder + Hidden-Yards Field + Scoring/TO Gauges) ──
const LADDER_METRICS = [
  { label: "Net Adjusted EPA / Play", aVal: "+0.109", aRank: 2, hVal: "+0.049", hRank: 8, term: "epaPlay" },
  { label: "Offense Adjusted EPA", aVal: "+0.109", aRank: 2, hVal: "−0.016", hRank: 11, term: "epaPlay" },
  { label: "Defense Adjusted EPA", aVal: "−0.000", aRank: 12, hVal: "−0.065", hRank: 2, term: "epaPlay" },
  { label: "Offense Success Rate", aVal: "46.0%", aRank: 2, hVal: "42.5%", hRank: 5, term: "sr" },
  { label: "Defense Success Allowed", aVal: "34.2%", aRank: 2, hVal: "34.8%", hRank: 3, term: "sr" },
  { label: "Points / Game", aVal: "37.2", aRank: 2, hVal: "30.5", hRank: 8, term: null },
  { label: "Points Allowed / Game", aVal: "23.9", aRank: 5, hVal: "19.0", hRank: 2, term: null },
  { label: "Rush Yards / Game", aVal: "216", aRank: 4, hVal: "185", hRank: 9, term: null },
  { label: "Pass Yards / Game", aVal: "234", aRank: 2, hVal: "183", hRank: 9, term: null },
];

const BREAKING_GAUGES = [
  { team: "away", metric: "AAMU Rush Success Rate", winVal: 51, lossVal: 47, markVal: 37, markLabel: "WK 10: 37%", min: 25, max: 65, winTxt: "≥ 51%", lossTxt: "≤ 47%", note: "Every AAMU win was 51%+. Every loss was 47% or worse. PV held them to 37% in Week 10." },
  { team: "away", metric: "AAMU Defense EPA / Play", winVal: -0.13, lossVal: 0.13, markVal: 0.18, markLabel: "VS PV: +0.18", min: -0.25, max: 0.25, invert: true, winTxt: "−0.13 AVG", lossTxt: "+0.13 AVG", note: "A 0.26 EPA/play cliff between wins and losses — sharpest defensive swing in the SWAC." },
  { team: "home", metric: "PVAMU Offense EPA / Play", winVal: 0.0, lossVal: -0.15, markVal: 0.13, markLabel: "SINCE OCT 12: +0.13", min: -0.25, max: 0.25, winTxt: "≥ 0.00", lossTxt: "≤ −0.15", note: "PV doesn't need fireworks — just stay above break-even and let defense + ST tilt the field." },
  { team: "home", metric: "PVAMU Completion Rate", winVal: 71, lossVal: 68, markVal: 75, markLabel: "LAST 3: 75%", min: 55, max: 85, winTxt: "≥ 71%", lossTxt: "≤ 68%", note: "Tevin Carter hit 75% over PV's last three wins. Short, crisp throws keep PV on schedule." },
];

export const TaleOfTapeSlide = ({ awayId, homeId, awayTheme, homeTheme, initialSub = "tape", onSelectTeam }) => {
  const [sub, setSub] = useState(initialSub || "tape");
  const { lastThreeForm } = SWAC_CHAMP_DATA;
  const rankPct = (r) => ((18 - r) / 17) * 100; // #18 = 0% (left), #1 = 100% (right)

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.primary" overflow="hidden">
      <SlideHeader
        leftWord="TALE OF"
        rightWord="THE TAPE"
        awayTheme={awayTheme}
        homeTheme={homeTheme}
        subtitle="18-team conference rank ladders, hidden field-position math, and the margins that tilt the title game."
        pills={[
          { id: "tape", label: "Visual Tape" },
          { id: "breaking", label: "Breaking Points" },
          { id: "form", label: "Last 3 Games" },
        ]}
        activePill={sub}
        onPill={setSub}
      />

      {sub === "tape" && (
        <Grid flex="1" minH={0} templateColumns="minmax(0, 1.38fr) minmax(0, 0.92fr)" gap="1.25rem" px="1.8rem" py="1rem" bg="bg.primary" overflow="hidden">
          {/* LEFT: 18-Team Rank Ladder Dumbbell Chart */}
          <Flex direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
            {/* Ladder Header with clickable team pills */}
            <Flex align="center" justify="space-between" px="1.25rem" py="0.65rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
              <Flex align="center" gap="0.85rem">
                <Flex as="button" type="button" onClick={() => onSelectTeam?.(awayId)} align="center" gap="0.45rem" px="0.6rem" py="0.22rem" bg={awayTheme.primary} color={awayTheme.onPrimary} cursor="pointer" _hover={{ opacity: 0.88 }}>
                  <Image src={teamLogo(awayId)} alt="" w="1.35rem" h="1.35rem" objectFit="contain" />
                  <Text {...caps} fontSize="0.78rem" color={awayTheme.onPrimary}>{teamShort(awayId)} · {SWAC_CHAMP_DATA.meta.awayRecord}</Text>
                </Flex>
                <Flex as="button" type="button" onClick={() => onSelectTeam?.(homeId)} align="center" gap="0.45rem" px="0.6rem" py="0.22rem" bg={homeTheme.primary} color={homeTheme.onPrimary} cursor="pointer" _hover={{ opacity: 0.88 }}>
                  <Image src={teamLogo(homeId)} alt="" w="1.35rem" h="1.35rem" objectFit="contain" />
                  <Text {...caps} fontSize="0.78rem" color={homeTheme.onPrimary}>{teamShort(homeId)} · {SWAC_CHAMP_DATA.meta.homeRecord}</Text>
                </Flex>
              </Flex>
              <Text {...caps} fontSize="0.74rem" color="text.muted">RANK OF 18 · #18 ←———→ #1 (ELITE)</Text>
            </Flex>

            {/* 9 Dumbbell Rows */}
            <Flex direction="column" flex="1" minH={0} px="1.25rem" py="0.35rem">
              {LADDER_METRICS.map((m, idx) => {
                const aPos = rankPct(m.aRank);
                const hPos = rankPct(m.hRank);
                const leftPos = Math.min(aPos, hPos);
                const widthPos = Math.max(1.5, Math.abs(aPos - hPos));
                const awayWins = m.aRank < m.hRank;
                const homeWins = m.hRank < m.aRank;
                const gapColor = awayWins ? awayTheme.primary : homeWins ? homeTheme.primary : "var(--gg-text-muted)";

                return (
                  <Grid
                    key={m.label}
                    flex="1"
                    minH={0}
                    templateColumns="14.5rem 6.2rem minmax(0, 1fr) 6.2rem"
                    alignItems="center"
                    gap="0.75rem"
                    borderBottom={idx < LADDER_METRICS.length - 1 ? "0.0625rem solid" : "none"}
                    borderColor="line.strong"
                  >
                    {/* Metric Name (clickable term where defined) */}
                    <Box>
                      {m.term ? (
                        <PosterTerm rowKey={m.term}>
                          <Text {...caps} fontSize="0.8rem" color="text.primary">{m.label}</Text>
                        </PosterTerm>
                      ) : (
                        <Text {...caps} fontSize="0.8rem" color="text.primary">{m.label}</Text>
                      )}
                    </Box>

                    {/* Away Value + Rank */}
                    <Flex align="baseline" justify="flex-end" gap="0.35rem">
                      <Text {...heavy} fontStyle="italic" fontSize="1.15rem" color={awayWins ? awayTheme.ink : "text.secondary"} style={tab}>{m.aVal}</Text>
                      <Text {...caps} fontSize="0.68rem" color={awayWins ? awayTheme.ink : "text.muted"} style={tab}>#{m.aRank}</Text>
                    </Flex>

                    {/* 18-Team Rank Track (#18 left -> #1 right) */}
                    <Box position="relative" h="2rem" display="flex" alignItems="center">
                      {/* Base Track + Midpoint tick (#9.5) */}
                      <Box position="relative" w="full" h="0.32rem" bg="bg.raised">
                        <Box position="absolute" left="50%" top="-0.35rem" bottom="-0.35rem" w="0.0625rem" bg="line.strong" />
                        {/* Connecting delta span */}
                        <Box position="absolute" top="0" bottom="0" bg={gapColor} opacity={0.45} style={{ left: `${leftPos}%`, width: `${widthPos}%` }} />
                      </Box>

                      {/* Away Marker */}
                      <Flex
                        position="absolute"
                        align="center"
                        justify="center"
                        w="1.45rem"
                        h="1.45rem"
                        bg={awayTheme.primary}
                        border="0.125rem solid"
                        borderColor="bg.secondary"
                        style={{ left: `${aPos}%`, transform: "translateX(-50%)", zIndex: awayWins ? 3 : 2 }}
                        title={`${teamShort(awayId)}: ${m.aVal} (#${m.aRank})`}
                      >
                        <Text {...heavy} fontSize="0.62rem" color={awayTheme.onPrimary} style={tab}>{m.aRank}</Text>
                      </Flex>

                      {/* Home Marker */}
                      <Flex
                        position="absolute"
                        align="center"
                        justify="center"
                        w="1.45rem"
                        h="1.45rem"
                        bg={homeTheme.primary}
                        border="0.125rem solid"
                        borderColor="bg.secondary"
                        style={{ left: `${hPos}%`, transform: "translateX(-50%)", zIndex: homeWins ? 3 : 2 }}
                        title={`${teamShort(homeId)}: ${m.hVal} (#${m.hRank})`}
                      >
                        <Text {...heavy} fontSize="0.62rem" color={homeTheme.onPrimary} style={tab}>{m.hRank}</Text>
                      </Flex>
                    </Box>

                    {/* Home Value + Rank */}
                    <Flex align="baseline" gap="0.35rem">
                      <Text {...caps} fontSize="0.68rem" color={homeWins ? homeTheme.ink : "text.muted"} style={tab}>#{m.hRank}</Text>
                      <Text {...heavy} fontStyle="italic" fontSize="1.15rem" color={homeWins ? homeTheme.ink : "text.secondary"} style={tab}>{m.hVal}</Text>
                    </Flex>
                  </Grid>
                );
              })}
            </Flex>
          </Flex>

          {/* RIGHT: 3 Bespoke Visual Story Panels (Hidden Yards Field + Scoring Margin + Turnover Swing) */}
          <Flex direction="column" gap="0.95rem" minH={0} overflow="hidden">
            {/* 1. HIDDEN YARDS FIELD POSITION VISUAL (SVG Football Field) */}
            <Flex direction="column" flex="1.25" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
              <Flex align="center" justify="space-between" px="1.15rem" py="0.48rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong">
                <PosterTerm rowKey="start">
                  <Text {...caps} fontSize="0.82rem" color="text.primary">Hidden Yards · Avg Drive Start</Text>
                </PosterTerm>
                <Box px="0.45rem" py="0.08rem" bg={homeTheme.primary} color={homeTheme.onPrimary}>
                  <Text {...caps} fontSize="0.7rem" color={homeTheme.onPrimary}>PV +9.0 YDS / DRIVE EDGE</Text>
                </Box>
              </Flex>

              <Flex direction="column" flex="1" justify="space-evenly" px="1.15rem" py="0.65rem" gap="0.55rem">
                {[
                  { id: awayId, th: awayTheme, own: 31.1, opp: 32.4, net: "−1.3 yds/drive", ownRank: "#10", oppRank: "#10" },
                  { id: homeId, th: homeTheme, own: 34.6, opp: 26.9, net: "+7.7 yds/drive", ownRank: "#2", oppRank: "#3" },
                ].map((f) => {
                  // Plot yard lines from Own 15 to Own 45 so the 7.7-yard gap is unmistakably vivid
                  const toPct = (yd) => Math.max(4, Math.min(96, ((yd - 18) / 24) * 100));
                  const ownX = toPct(f.own);
                  const oppX = toPct(f.opp);
                  const minX = Math.min(ownX, oppX);
                  const spanX = Math.abs(ownX - oppX);
                  const positive = f.own > f.opp;
                  return (
                    <Box key={f.id}>
                      <Flex align="center" justify="space-between" mb="0.25rem">
                        <Flex align="center" gap="0.4rem">
                          <Image src={teamLogo(f.id)} alt="" w="1.35rem" h="1.35rem" objectFit="contain" />
                          <Text {...heavy} fontSize="0.92rem" color={f.th.ink}>{teamShortName(f.id)}</Text>
                        </Flex>
                        <Text {...heavy} fontStyle="italic" fontSize="0.95rem" color={positive ? "var(--gg-pos)" : "var(--gg-neg)"} style={tab}>{f.net}</Text>
                      </Flex>

                      {/* Mini Yardage Strip (Own 20 -> 25 -> 30 -> 35 -> 40) */}
                      <Box position="relative" h="2.35rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong" overflow="hidden">
                        {[20, 25, 30, 35, 40].map((yd) => (
                          <Box key={yd} position="absolute" top="0" bottom="0" w="0.0625rem" bg="line.strong" opacity={0.65} style={{ left: `${toPct(yd)}%` }}>
                            <Text position="absolute" bottom="0.08rem" left="0.18rem" fontSize="0.56rem" fontWeight="800" color="text.muted" style={tab}>{yd}</Text>
                          </Box>
                        ))}
                        {/* Net Field Position Band */}
                        <Box
                          position="absolute"
                          top="0.35rem"
                          h="1.25rem"
                          bg={positive ? f.th.primary : "var(--gg-neg)"}
                          opacity={0.32}
                          style={{ left: `${minX}%`, width: `${Math.max(2, spanX)}%` }}
                        />
                        {/* Opp Start Marker */}
                        <Box position="absolute" top="0.25rem" h="1.45rem" w="0.28rem" bg="text.muted" style={{ left: `${oppX}%` }} title={`Opp Avg Start: Own ${f.opp}`} />
                        {/* Own Start Marker */}
                        <Box position="absolute" top="0.25rem" h="1.45rem" w="0.35rem" bg={f.th.primary} style={{ left: `${ownX}%` }} title={`Own Avg Start: Own ${f.own}`} />
                      </Box>

                      <Flex justify="space-between" mt="0.18rem">
                        <Text fontSize="0.72rem" fontWeight="800" color="text.secondary" style={tab}>Own Start: <strong>{f.own}</strong> ({f.ownRank})</Text>
                        <Text fontSize="0.72rem" fontWeight="800" color="text.muted" style={tab}>Opp Start: <strong>{f.opp}</strong> ({f.oppRank})</Text>
                      </Flex>
                    </Box>
                  );
                })}
              </Flex>
            </Flex>

            {/* 2. SCORING PROFILE HERO */}
            <Grid flex="0.9" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem">
              {[
                { id: awayId, th: awayTheme, pf: 37.2, pa: 23.9, diff: "+13.3", note: "#2 Scoring · #5 Def" },
                { id: homeId, th: homeTheme, pf: 30.5, pa: 19.0, diff: "+11.5", note: "#8 Scoring · #2 Def" },
              ].map((s) => (
                <Flex key={s.id} direction="column" justify="space-between" p="0.95rem" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderTop="0.3rem solid" borderTopColor={s.th.primary}>
                  <Flex align="center" justify="space-between">
                    <Text {...caps} fontSize="0.74rem" color={s.th.ink}>{teamShort(s.id)} SCORING</Text>
                    <Text {...heavy} fontStyle="italic" fontSize="1.05rem" color="var(--gg-pos)" style={tab}>{s.diff}</Text>
                  </Flex>
                  <Flex align="baseline" gap="0.4rem" my="0.25rem">
                    <Text {...heavy} fontStyle="italic" fontSize="2.25rem" lineHeight={1} color="text.primary" style={tab}>{s.pf}</Text>
                    <Text {...caps} fontSize="0.74rem" color="text.muted">FOR</Text>
                    <Text {...heavy} fontStyle="italic" fontSize="1.65rem" lineHeight={1} color="text.secondary" ml="0.45rem" style={tab}>{s.pa}</Text>
                    <Text {...caps} fontSize="0.7rem" color="text.muted">AGN</Text>
                  </Flex>
                  <Text fontSize="0.74rem" fontWeight="800" color="text.muted">{s.note}</Text>
                </Flex>
              ))}
            </Grid>

            {/* 3. TURNOVER MARGIN DIVERGING SWING */}
            <Flex direction="column" flex="0.85" minH={0} justify="space-between" px="1.15rem" py="0.85rem" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
              <Flex align="center" justify="space-between">
                <Text {...caps} fontSize="0.8rem" color="text.primary">Turnover Margin · 8-Takeaway Swing</Text>
                <Box px="0.45rem" py="0.06rem" bg={awayTheme.primary} color={awayTheme.onPrimary}>
                  <Text {...caps} fontSize="0.68rem" color={awayTheme.onPrimary}>AAMU #1 IN LEAGUE</Text>
                </Box>
              </Flex>
              <Grid templateColumns="6.5rem minmax(0, 1fr) 6.5rem" alignItems="center" gap="0.75rem" my="0.35rem">
                <Box>
                  <Text {...heavy} fontStyle="italic" fontSize="2rem" lineHeight={1} color={awayTheme.ink} style={tab}>+7</Text>
                  <Text {...caps} fontSize="0.66rem" color="text.muted">{teamShort(awayId)} (#1)</Text>
                </Box>
                <Box position="relative" h="1.4rem" bg="bg.raised">
                  <Box position="absolute" top="0" bottom="0" left="50%" w="0.125rem" bg="text.primary" transform="translateX(-50%)" zIndex={2} />
                  {/* Away +7 bar going left from center */}
                  <Box position="absolute" top="0.18rem" bottom="0.18rem" bg={awayTheme.primary} style={{ left: "10%", width: "40%" }} />
                  {/* Home -1 bar tiny sliver */}
                  <Box position="absolute" top="0.18rem" bottom="0.18rem" bg="var(--gg-neg)" style={{ left: "50%", width: "8%" }} />
                </Box>
                <Box textAlign="right">
                  <Text {...heavy} fontStyle="italic" fontSize="2rem" lineHeight={1} color="var(--gg-neg)" style={tab}>−1</Text>
                  <Text {...caps} fontSize="0.66rem" color="text.muted">{teamShort(homeId)} (#10)</Text>
                </Box>
              </Grid>
              <Text fontSize="0.76rem" fontWeight="700" color="text.secondary">
                AAMU protects the football (#1) — yet PV still won Week 10 despite losing MORE turnover EPA (−6.3 vs −4.5).
              </Text>
            </Flex>
          </Flex>
        </Grid>
      )}

      {sub === "breaking" && (
        <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" templateRows="repeat(2, minmax(0, 1fr))" gap="1.15rem" p="1.5rem" bg="bg.primary">
          {BREAKING_GAUGES.map((bp) => {
            const th = bp.team === "away" ? awayTheme : homeTheme;
            const toPct = (v) => {
              const norm = (v - bp.min) / (bp.max - bp.min);
              const clamped = Math.max(4, Math.min(96, norm * 100));
              return bp.invert ? 100 - clamped : clamped;
            };
            const winX = toPct(bp.winVal);
            const lossX = toPct(bp.lossVal);
            const markX = toPct(bp.markVal);
            return (
              <Flex key={bp.metric} direction="column" justify="space-between" p="1.45rem" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderTop="0.35rem solid" borderTopColor={th.primary}>
                <Flex align="center" justify="space-between">
                  <Text {...heavy} fontStyle="italic" fontSize="1.55rem" color={th.ink} textTransform="uppercase">{bp.metric}</Text>
                  <Box px="0.5rem" py="0.12rem" bg={th.primary} color={th.onPrimary}>
                    <Text {...caps} fontSize="0.72rem" color={th.onPrimary}>{bp.markLabel}</Text>
                  </Box>
                </Flex>

                {/* Visual Threshold Gauge Bar */}
                <Box my="0.65rem">
                  <Box position="relative" h="2.2rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong">
                    {/* Red loss zone on left, Green win zone on right */}
                    <Box position="absolute" top="0" bottom="0" left="0" bg="#EF4444" opacity={0.22} style={{ width: `${Math.min(winX, lossX)}%` }} />
                    <Box position="absolute" top="0" bottom="0" right="0" bg="#22C55E" opacity={0.22} style={{ width: `${100 - Math.max(winX, lossX)}%` }} />
                    {/* Loss threshold line */}
                    <Box position="absolute" top="0" bottom="0" w="0.18rem" bg="var(--gg-neg)" style={{ left: `${lossX}%` }} />
                    {/* Win threshold line */}
                    <Box position="absolute" top="0" bottom="0" w="0.18rem" bg="var(--gg-pos)" style={{ left: `${winX}%` }} />
                    {/* Live Marker Pin */}
                    <Box position="absolute" top="-0.2rem" bottom="-0.2rem" w="0.45rem" bg={th.primary} border="0.0625rem solid" borderColor="bg.secondary" style={{ left: `${markX}%`, transform: "translateX(-50%)" }} />
                  </Box>
                  <Flex justify="space-between" mt="0.35rem">
                    <Text {...caps} fontSize="0.76rem" color="var(--gg-neg)" style={tab}>LOSSES: {bp.lossTxt}</Text>
                    <Text {...caps} fontSize="0.76rem" color="var(--gg-pos)" style={tab}>WINS: {bp.winTxt}</Text>
                  </Flex>
                </Box>

                <Text fontSize="1rem" fontWeight="700" color="text.secondary" lineHeight={1.38}>{bp.note}</Text>
              </Flex>
            );
          })}
        </Grid>
      )}

      {sub === "form" && (
        <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem" p="1.5rem" bg="bg.primary">
          {lastThreeForm.map((f) => {
            const th = f.team === "away" ? awayTheme : homeTheme;
            const tid = f.team === "away" ? awayId : homeId;
            const heroStats = f.team === "away"
              ? [
                  { kpi: "384 YDS · 6 TD", sub: "RB Kolton Nero (53 car) — carrying the offense", tone: "var(--gg-pos)" },
                  { kpi: "67 YDS · 8 STUFFS", sub: "RB Perrilliat stalled on 20 carries", tone: "var(--gg-neg)" },
                  { kpi: "58% · 3 TD / 3 INT", sub: "QB Cornelious Brown IV without WR Jarel Williams", tone: "var(--gg-neg)" },
                ]
              : [
                  { kpi: "75% CMP · 4 RUSH TD", sub: "QB Tevin Carter locked in during 5-0 surge", tone: "var(--gg-pos)" },
                  { kpi: "21 REC · 250 YDS", sub: "WR Damien McDaniel — primary chain-mover", tone: "var(--gg-pos)" },
                  { kpi: "17 / 50 STUFFED", sub: "RB Bingmon & Kuykendall ground game dipped since Oct 12", tone: "var(--gg-neg)" },
                ];
            return (
              <Flex key={f.title} direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
                <Flex align="center" gap="0.7rem" px="1.4rem" py="0.65rem" bg={th.primary} color={th.onPrimary} borderBottom="0.22rem solid" borderColor={th.trim}>
                  <Image src={teamLogo(tid)} alt="" w="2rem" h="2rem" objectFit="contain" />
                  <Text {...caps} fontSize="1.05rem" color={th.onPrimary}>{f.title}</Text>
                </Flex>
                <Flex direction="column" flex="1" justify="space-evenly" p="1.35rem" gap="0.9rem">
                  {heroStats.map((s) => (
                    <Box key={s.kpi} bg="bg.card" borderLeft="0.38rem solid" borderLeftColor={s.tone} px="1.25rem" py="0.95rem">
                      <Text {...heavy} fontStyle="italic" fontSize="1.75rem" lineHeight={1.05} color={s.tone} style={tab}>{s.kpi}</Text>
                      <Text fontSize="1.02rem" fontWeight="800" color="text.primary" mt="0.25rem">{s.sub}</Text>
                    </Box>
                  ))}
                </Flex>
              </Flex>
            );
          })}
        </Grid>
      )}
    </Flex>
  );
};

// ── 3. THROUGH THE AIR SLIDE (Air+YAC Yardage Field Diagram + Head-to-Head Deep Clash + Target Share Bars) ──
export const ThroughTheAirSlide = ({ awayId, homeId, awayTheme, homeTheme }) => {
  const targetGroups = [
    { pos: "WIDE RECEIVERS", aShare: 80, aStat: "54% caught (#12)", aNote: "vs PV 50% allowed (#2)", aTag: "PV EDGE", aTone: homeTheme.primary, hShare: 65, hStat: "76% caught (#1)", hNote: "vs AAMU #13 EPA allowed", hTag: "PV ATTACK", hTone: homeTheme.primary },
    { pos: "TIGHT ENDS", aShare: 9, aStat: "#16 yds/target", aNote: "Rarely featured", aTag: "LOW VOL", aTone: "var(--gg-text-muted)", hShare: 17, hStat: "35% RZ share", hNote: "AAMU covers TEs well (#2–4)", hTag: "CLASH", aTone2: awayTheme.primary, hTone: awayTheme.primary },
    { pos: "RUNNING BACKS", aShare: 10, aStat: "#4 EPA/target", aNote: "vs PV #17 RB cov (84% cmp!)", aTag: "AAMU ATTACK", aTone: awayTheme.primary, hShare: 18, hStat: "#17 EPA/target", hNote: "Inefficient checkdowns", hTag: "PV AVOID", hTone: "var(--gg-neg)" },
  ];

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.primary" overflow="hidden">
      <SlideHeader
        leftWord="THROUGH"
        rightWord="THE AIR"
        awayTheme={awayTheme}
        homeTheme={homeTheme}
        subtitle="Two opposite passing blueprints: AAMU stretches vertically + YAC (15.6 yds/comp) vs PVAMU's surgical short-game (9.4 yds/comp)."
      />

      <Grid flex="1" minH={0} templateColumns="minmax(0, 1.18fr) minmax(0, 1fr)" gap="1.25rem" px="1.8rem" py="1rem" overflow="hidden">
        {/* LEFT COLUMN: Stacked Air + YAC Field Yardage Diagram + Head-to-Head Deep Ball Clash */}
        <Flex direction="column" gap="1rem" minH={0}>
          {/* 1. AIR YARDS + YAC FIELD DIAGRAM */}
          <Flex direction="column" flex="1.05" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" p="1.2rem" justify="space-between">
            <Flex align="center" justify="space-between">
              <Text {...caps} fontSize="0.82rem" color="text.primary">Yards Per Completion · Air Yards (aDOT) + YAC</Text>
              <Flex align="center" gap="0.85rem">
                <Flex align="center" gap="0.3rem"><Box w="0.75rem" h="0.75rem" bg="text.primary" /><Text {...caps} fontSize="0.68rem" color="text.muted">Air (aDOT)</Text></Flex>
                <Flex align="center" gap="0.3rem"><Box w="0.75rem" h="0.75rem" bg="brand.500" opacity={0.55} /><Text {...caps} fontSize="0.68rem" color="text.muted">YAC</Text></Flex>
              </Flex>
            </Flex>

            {/* Yardage Scale (0 -> 5 -> 10 -> 15 -> 18 yds) */}
            <Box position="relative" flex="1" display="flex" flexDirection="column" justifyContent="space-evenly" my="0.45rem">
              {[0, 5, 10, 15].map((yd) => (
                <Box key={yd} position="absolute" top="0" bottom="0" w="0.0625rem" bg="line.strong" opacity={0.55} style={{ left: `${(yd / 18) * 100}%` }}>
                  <Text position="absolute" bottom="-1.1rem" left="0" fontSize="0.64rem" fontWeight="800" color="text.muted" style={tab}>{yd}y</Text>
                </Box>
              ))}

              {[
                { id: awayId, th: awayTheme, air: 8.9, yac: 6.7, total: "15.6 yds/cmp", yacRank: "#4 YAC" },
                { id: homeId, th: homeTheme, air: 5.5, yac: 3.9, total: "9.4 yds/cmp", yacRank: "#16 YAC" },
              ].map((t) => (
                <Box key={t.id} position="relative" zIndex={2}>
                  <Flex align="center" justify="space-between" mb="0.22rem">
                    <Flex align="center" gap="0.45rem">
                      <Image src={teamLogo(t.id)} alt="" w="1.4rem" h="1.4rem" objectFit="contain" />
                      <Text {...heavy} fontSize="0.92rem" color={t.th.ink}>{teamShortName(t.id)}</Text>
                    </Flex>
                    <Text {...heavy} fontStyle="italic" fontSize="1.05rem" color="text.primary" style={tab}>{t.total} · {t.yacRank}</Text>
                  </Flex>
                  <Flex h="2.3rem" w="full" bg="bg.raised" overflow="hidden">
                    <Flex align="center" justify="center" bg={t.th.primary} color={t.th.onPrimary} style={{ width: `${(t.air / 18) * 100}%` }}>
                      <Text {...heavy} fontSize="0.88rem" color={t.th.onPrimary} style={tab}>{t.air} air</Text>
                    </Flex>
                    <Flex align="center" justify="center" bg={t.th.primary} opacity={0.55} color={t.th.onPrimary} style={{ width: `${(t.yac / 18) * 100}%` }}>
                      <Text {...heavy} fontSize="0.88rem" color={t.th.onPrimary} style={tab}>+{t.yac} yac</Text>
                    </Flex>
                  </Flex>
                </Box>
              ))}
            </Box>
          </Flex>

          {/* 2. DEEP BALL COLLISION (13+ Air Yards: Offense vs Opponent Defense Allowed) */}
          <Flex direction="column" flex="0.95" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" p="1.2rem" justify="space-between">
            <Text {...caps} fontSize="0.82rem" color="text.primary">Deep Ball Clash · 13+ Air Yards Per Game</Text>
            <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" flex="1" mt="0.5rem">
              {[
                { title: "When AAMU Throws Deep", offLbl: "AAMU Off", offVal: 101, offTxt: "3.3 · 101y", defLbl: "PV Allows", defVal: 89, defTxt: "2.9 · 89y", offCol: awayTheme.primary, defCol: homeTheme.primary, verdict: "GREEN LIGHT — PV yields 89 deep yds/g" },
                { title: "When PV Throws Deep", offLbl: "PV Off", offVal: 71, offTxt: "2.9 · 71y", defLbl: "AAMU Allows", defVal: 65, defTxt: "2.2 · 65y", offCol: homeTheme.primary, defCol: awayTheme.primary, verdict: "CONTAINED — AAMU caps deep shots" },
              ].map((c) => (
                <Flex key={c.title} direction="column" justify="space-between" bg="bg.card" border="0.0625rem solid" borderColor="line.strong" p="0.85rem">
                  <Text {...caps} fontSize="0.74rem" color="text.secondary">{c.title}</Text>
                  <Flex direction="column" gap="0.45rem" my="0.35rem">
                    {[
                      { l: c.offLbl, v: c.offVal, t: c.offTxt, col: c.offCol },
                      { l: c.defLbl, v: c.defVal, t: c.defTxt, col: c.defCol },
                    ].map((b) => (
                      <Box key={b.l}>
                        <Flex justify="space-between" mb="0.12rem">
                          <Text {...caps} fontSize="0.66rem" color="text.muted">{b.l}</Text>
                          <Text {...heavy} fontSize="0.86rem" style={tab}>{b.t}</Text>
                        </Flex>
                        <Box h="0.85rem" bg="bg.raised">
                          <Box h="full" bg={b.col} style={{ width: `${Math.round((b.v / 108) * 100)}%` }} />
                        </Box>
                      </Box>
                    ))}
                  </Flex>
                  <Text fontSize="0.76rem" fontWeight="800" color="text.primary">{c.verdict}</Text>
                </Flex>
              ))}
            </Grid>
          </Flex>
        </Flex>

        {/* RIGHT COLUMN: Positional Target Share & Coverage Clash Cards */}
        <Flex direction="column" gap="0.85rem" minH={0}>
          {targetGroups.map((g) => (
            <Flex key={g.pos} direction="column" flex="1" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
              <Flex align="center" justify="space-between" px="1.15rem" py="0.42rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong">
                <Text {...heavy} fontStyle="italic" fontSize="1.12rem" color="text.primary">{g.pos}</Text>
                <Text {...caps} fontSize="0.68rem" color="text.muted">Target Share · Coverage Verdict</Text>
              </Flex>
              <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="0">
                {/* Away Offense vs Home Def */}
                <Flex direction="column" justify="space-between" p="0.9rem" borderRight="0.0625rem solid" borderColor="line.strong">
                  <Flex align="center" justify="space-between">
                    <Text {...caps} fontSize="0.72rem" color={awayTheme.ink}>{teamShort(awayId)} OFF</Text>
                    <Box px="0.4rem" py="0.05rem" bg={g.aTone} color="white"><Text {...caps} fontSize="0.62rem" color="white">{g.aTag}</Text></Box>
                  </Flex>
                  <Box my="0.25rem">
                    <Flex align="baseline" justify="space-between" mb="0.15rem">
                      <Text {...heavy} fontStyle="italic" fontSize="1.55rem" lineHeight={1} color="text.primary" style={tab}>{g.aShare}%</Text>
                      <Text fontSize="0.82rem" fontWeight="800" color="text.primary">{g.aStat}</Text>
                    </Flex>
                    <Box h="0.5rem" bg="bg.raised"><Box h="full" bg={awayTheme.primary} style={{ width: `${g.aShare}%` }} /></Box>
                  </Box>
                  <Text fontSize="0.78rem" fontWeight="700" color="text.secondary">{g.aNote}</Text>
                </Flex>

                {/* Home Offense vs Away Def */}
                <Flex direction="column" justify="space-between" p="0.9rem">
                  <Flex align="center" justify="space-between">
                    <Text {...caps} fontSize="0.72rem" color={homeTheme.ink}>{teamShort(homeId)} OFF</Text>
                    <Box px="0.4rem" py="0.05rem" bg={g.hTone} color="white"><Text {...caps} fontSize="0.62rem" color="white">{g.hTag}</Text></Box>
                  </Flex>
                  <Box my="0.25rem">
                    <Flex align="baseline" justify="space-between" mb="0.15rem">
                      <Text {...heavy} fontStyle="italic" fontSize="1.55rem" lineHeight={1} color="text.primary" style={tab}>{g.hShare}%</Text>
                      <Text fontSize="0.82rem" fontWeight="800" color="text.primary">{g.hStat}</Text>
                    </Flex>
                    <Box h="0.5rem" bg="bg.raised"><Box h="full" bg={homeTheme.primary} style={{ width: `${g.hShare}%` }} /></Box>
                  </Box>
                  <Text fontSize="0.78rem" fontWeight="700" color="text.secondary">{g.hNote}</Text>
                </Flex>
              </Grid>
            </Flex>
          ))}
        </Flex>
      </Grid>
    </Flex>
  );
};

// ── 4. RUN OR PASS (Mirrored Stacked Tendency Bars + Mismatch Board + Ground/ST) ──
const RUN_PASS_ROWS = [
  { sit: "1ST AND 10", aRun: 57, aSub: "44% success", hRun: 57, hSub: "44% success" },
  { sit: "FIRST SNAP OF A DRIVE", aRun: 64, aSub: "", hRun: 60, hSub: "" },
  { sit: "2ND AND SHORT", aRun: 50, aSub: "50/50 shot", hRun: 76, hSub: "Heavy run tell" },
  { sit: "3RD AND 1 TO 3", aRun: 80, aSub: "72% converted", hRun: 75, hSub: "58% converted" },
  { sit: "3RD AND 4 TO 6", aRun: 32, aSub: "46% converted", hRun: 38, hSub: "59% converted" },
  { sit: "3RD AND 7+", aRun: 17, aSub: "29% converted", hRun: 26, hSub: "30% converted" },
];

export const RunOrPassSlide = ({ awayId, homeId, awayTheme, homeTheme, initialSub = "tendency" }) => {
  const [sub, setSub] = useState(initialSub || "tendency");
  const { mismatches, attackSplits } = SWAC_CHAMP_DATA;

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.primary" overflow="hidden">
      <SlideHeader
        leftWord={sub === "board" ? "MISMATCH" : "RUN OR"}
        rightWord={sub === "board" ? "BOARD" : "PASS"}
        awayTheme={awayTheme}
        homeTheme={homeTheme}
        pills={[
          { id: "tendency", label: "Run or Pass" },
          { id: "board", label: "Mismatch Board" },
          { id: "ground", label: "On the Ground" },
          { id: "special", label: "Special Teams" },
        ]}
        activePill={sub}
        onPill={setSub}
      />

      {sub === "tendency" && (
        <Flex direction="column" flex="1" minH={0} px="2.2rem" py="0.9rem" gap="0.55rem" overflow="hidden">
          <Grid templateColumns="minmax(0, 1fr) 15rem minmax(0, 1fr)" alignItems="center" pb="0.3rem" flexShrink={0}>
            <Flex align="center" gap="0.6rem">
              <Image src={teamLogo(awayId)} alt="" w="2.4rem" h="2.4rem" objectFit="contain" />
              <Text {...heavy} fontStyle="italic" fontSize="1.65rem" color={awayTheme.ink} textTransform="uppercase">{teamShortName(awayId)}</Text>
            </Flex>
            <Text {...caps} fontSize="0.8rem" color="text.muted" textAlign="center">Situation</Text>
            <Flex align="center" justify="flex-end" gap="0.6rem">
              <Text {...heavy} fontStyle="italic" fontSize="1.65rem" color={homeTheme.ink} textTransform="uppercase">{teamShortName(homeId)}</Text>
              <Image src={teamLogo(homeId)} alt="" w="2.4rem" h="2.4rem" objectFit="contain" />
            </Flex>
          </Grid>

          {RUN_PASS_ROWS.map((r) => (
            <Grid key={r.sit} flex="1" minH={0} templateColumns="minmax(0, 1fr) 15rem minmax(0, 1fr)" alignItems="center" gap="1.1rem" bg="bg.secondary" border="0.0625rem solid" borderColor="line.strong" px="1.1rem" py="0.45rem">
              {/* Away mirrored bar: Run on left, Pass on right */}
              <Box>
                <Flex h="2.2rem" w="full" overflow="hidden">
                  <Flex align="center" justify="center" bg={awayTheme.primary} color={awayTheme.onPrimary} style={{ width: `${r.aRun}%` }}>
                    <Text {...heavy} fontSize="0.92rem" color={awayTheme.onPrimary} whiteSpace="nowrap" style={tab}>{r.aRun >= 25 ? `Run ${r.aRun}%` : `${r.aRun}%`}</Text>
                  </Flex>
                  <Flex align="center" justify="center" bg="bg.raised" color="text.primary" style={{ width: `${100 - r.aRun}%` }}>
                    <Text {...heavy} fontSize="0.92rem" whiteSpace="nowrap" style={tab}>{100 - r.aRun >= 25 ? `Pass ${100 - r.aRun}%` : `${100 - r.aRun}%`}</Text>
                  </Flex>
                </Flex>
                <Text fontSize="0.78rem" fontWeight="700" color="text.secondary" mt="0.18rem" minH="1rem">{r.aSub || " "}</Text>
              </Box>

              <Text {...caps} fontSize="0.95rem" color="text.primary" textAlign="center">{r.sit}</Text>

              {/* Home mirrored bar: Pass on left, Run on right */}
              <Box>
                <Flex h="2.2rem" w="full" overflow="hidden">
                  <Flex align="center" justify="center" bg="bg.raised" color="text.primary" style={{ width: `${100 - r.hRun}%` }}>
                    <Text {...heavy} fontSize="0.92rem" whiteSpace="nowrap" style={tab}>{100 - r.hRun >= 25 ? `Pass ${100 - r.hRun}%` : `${100 - r.hRun}%`}</Text>
                  </Flex>
                  <Flex align="center" justify="center" bg={homeTheme.primary} color={homeTheme.onPrimary} style={{ width: `${r.hRun}%` }}>
                    <Text {...heavy} fontSize="0.92rem" color={homeTheme.onPrimary} whiteSpace="nowrap" style={tab}>{r.hRun >= 25 ? `Run ${r.hRun}%` : `${r.hRun}%`}</Text>
                  </Flex>
                </Flex>
                <Text fontSize="0.78rem" fontWeight="700" color="text.secondary" textAlign="right" mt="0.18rem" minH="1rem">{r.hSub || " "}</Text>
              </Box>
            </Grid>
          ))}
        </Flex>
      )}

      {sub === "board" && (
        <Flex direction="column" flex="1" minH={0} px="1.8rem" py="0.9rem" overflow="hidden">
          <Grid templateColumns="15.5rem minmax(0, 1fr) 12.5rem minmax(0, 1fr) 11.5rem" px="1.2rem" py="0.48rem" bg="bg.card" border="0.125rem solid" borderColor="line.strong">
            <Text {...caps} fontSize="0.78rem" color="text.muted">Matchup Edge</Text>
            <Text {...caps} fontSize="0.78rem" color="text.muted">Attacker</Text>
            <Text {...caps} fontSize="0.78rem" color="text.muted" textAlign="center">Edge Swing</Text>
            <Text {...caps} fontSize="0.78rem" color="text.muted" textAlign="right">Defender</Text>
            <Text {...caps} fontSize="0.78rem" color="text.muted" textAlign="center">Verdict</Text>
          </Grid>
          <Flex direction="column" flex="1" minH={0} border="0.125rem solid" borderTop="none" borderColor="line.strong">
            {mismatches.map((m, idx) => {
              const badgeBg = m.favor === "away" ? awayTheme.primary : m.favor === "home" ? homeTheme.primary : "bg.raised";
              const badgeCol = m.favor === "away" ? awayTheme.onPrimary : m.favor === "home" ? homeTheme.onPrimary : "text.primary";
              const isBig = m.badge.includes("BIG");
              const swingW = m.favor === "even" ? 12 : isBig ? 48 : 34;
              return (
                <Grid key={m.edge} flex="1" minH={0} templateColumns="15.5rem minmax(0, 1fr) 12.5rem minmax(0, 1fr) 11.5rem" alignItems="center" gap="0.75rem" px="1.2rem" bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"} borderBottom="0.0625rem solid" borderColor="line.strong">
                  <Text {...heavy} fontSize="0.96rem">{m.edge}</Text>
                  <Text fontSize="0.88rem" fontWeight="700" color="text.secondary" style={tab}>{m.attacker}</Text>
                  {/* Visual Tug-of-War Swing Meter */}
                  <Box position="relative" h="0.85rem" bg="bg.raised">
                    <Box position="absolute" top="0" bottom="0" left="50%" w="0.125rem" bg="text.primary" transform="translateX(-50%)" zIndex={2} />
                    {m.favor === "away" && <Box position="absolute" top="0" bottom="0" bg={awayTheme.primary} style={{ left: `${50 - swingW}%`, width: `${swingW}%` }} />}
                    {m.favor === "home" && <Box position="absolute" top="0" bottom="0" bg={homeTheme.primary} style={{ left: "50%", width: `${swingW}%` }} />}
                    {m.favor === "even" && <Box position="absolute" top="0" bottom="0" bg="text.muted" style={{ left: "44%", width: "12%" }} />}
                  </Box>
                  <Text fontSize="0.88rem" fontWeight="700" color="text.secondary" textAlign="right" style={tab}>{m.defender}</Text>
                  <Flex justify="center">
                    <Box px="0.6rem" py="0.15rem" bg={badgeBg} color={badgeCol}>
                      <Text {...caps} fontSize="0.7rem" color={badgeCol} whiteSpace="nowrap">{m.badge}</Text>
                    </Box>
                  </Flex>
                </Grid>
              );
            })}
          </Flex>
        </Flex>
      )}

      {sub === "ground" && (
        <Flex direction="column" flex="1" minH={0} px="1.8rem" py="1rem" gap="0.9rem" overflow="hidden">
          <Box bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderLeft="0.38rem solid" borderLeftColor={awayTheme.primary} px="1.35rem" py="0.75rem">
            <Text {...heavy} fontSize="1.1rem">{attackSplits.ground.headline}</Text>
          </Box>
          <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" templateRows="repeat(3, minmax(0, 1fr))" gap="0.9rem">
            {[
              { label: "Line Yards / Carry", aTxt: "3.40 (#2)", hTxt: "2.87 (#12)", aPct: 85, hPct: 62, win: "away" },
              { label: "Stuff Rate (Lower is Better)", aTxt: "16.5% (#3)", hTxt: "24.5% (#15)", aPct: 45, hPct: 78, win: "away" },
              { label: "Stopped Rate (0–2 yds)", aTxt: "26.3% (#2)", hTxt: "29.7% (#9)", aPct: 55, hPct: 68, win: "away" },
              { label: "Power Success (Short Ydg)", aTxt: "76% (#4)", hTxt: "74% (#6)", aPct: 76, hPct: 74, win: "away" },
              { label: "Outside Lanes (L / R YPC)", aTxt: "8.0 L · 8.8 R", hTxt: "Allows 5.1 L · 5.8 R", aPct: 88, hPct: 56, win: "away" },
              { label: "QB Run Profile", aTxt: "Brown: 68% SR (#1)", hTxt: "Carter: 31% of carries", aPct: 68, hPct: 52, win: "even" },
            ].map((g) => (
              <Flex key={g.label} direction="column" justify="space-between" p="1.05rem" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
                <Text {...caps} fontSize="0.8rem" color="text.muted">{g.label}</Text>
                <Flex direction="column" gap="0.4rem">
                  <Box>
                    <Flex justify="space-between" mb="0.12rem">
                      <Text {...caps} fontSize="0.72rem" color={awayTheme.ink}>{teamShort(awayId)}</Text>
                      <Text {...heavy} fontStyle="italic" fontSize="1.05rem" color={g.win === "away" ? awayTheme.ink : "text.primary"} style={tab}>{g.aTxt}</Text>
                    </Flex>
                    <Box h="0.7rem" bg="bg.raised"><Box h="full" bg={awayTheme.primary} style={{ width: `${g.aPct}%` }} /></Box>
                  </Box>
                  <Box>
                    <Flex justify="space-between" mb="0.12rem">
                      <Text {...caps} fontSize="0.72rem" color={homeTheme.ink}>{teamShort(homeId)}</Text>
                      <Text {...heavy} fontStyle="italic" fontSize="1.05rem" color={g.win === "home" ? homeTheme.ink : "text.primary"} style={tab}>{g.hTxt}</Text>
                    </Flex>
                    <Box h="0.7rem" bg="bg.raised"><Box h="full" bg={homeTheme.primary} style={{ width: `${g.hPct}%` }} /></Box>
                  </Box>
                </Flex>
              </Flex>
            ))}
          </Grid>
        </Flex>
      )}

      {sub === "special" && (
        <Flex direction="column" flex="1" minH={0} px="1.8rem" py="1rem" gap="0.9rem" overflow="hidden">
          <Box bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderLeft="0.38rem solid" borderLeftColor={homeTheme.primary} px="1.35rem" py="0.75rem">
            <Text {...heavy} fontSize="1.1rem">{attackSplits.special.headline}</Text>
          </Box>
          <Grid flex="1" minH={0} templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem">
            {[
              { title: "Special Teams EPA", aBig: "#11", hBig: "#1", note: "Prairie View leads all 18 HBCU programs in total ST efficiency.", win: "home" },
              { title: "Field Goals Made", aBig: "9 / 14", hBig: "9 / 10", note: "AAMU has range (56 long) but missed 2 FGs in Week 10. PV is automatic.", win: "home" },
              { title: "Kickoff Field Position", aBig: "Own 30.5", hBig: "Own 24.5", note: "PV pins opponents 6 full yards deeper on every kickoff (#2 vs #14).", win: "home" },
            ].map((s) => (
              <Flex key={s.title} direction="column" justify="space-between" p="1.35rem" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderTop="0.35rem solid" borderTopColor={homeTheme.primary}>
                <Text {...caps} fontSize="0.82rem" color="text.muted">{s.title}</Text>
                <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem" my="0.5rem">
                  <Box bg="bg.card" p="0.85rem" borderLeft="0.25rem solid" borderLeftColor={awayTheme.primary}>
                    <Text {...caps} fontSize="0.68rem" color={awayTheme.ink}>{teamShort(awayId)}</Text>
                    <Text {...heavy} fontStyle="italic" fontSize="1.9rem" color="text.secondary" mt="0.1rem" style={tab}>{s.aBig}</Text>
                  </Box>
                  <Box bg="bg.card" p="0.85rem" borderLeft="0.25rem solid" borderLeftColor={homeTheme.primary}>
                    <Text {...caps} fontSize="0.68rem" color={homeTheme.ink}>{teamShort(homeId)}</Text>
                    <Text {...heavy} fontStyle="italic" fontSize="1.9rem" color={homeTheme.ink} mt="0.1rem" style={tab}>{s.hBig}</Text>
                  </Box>
                </Grid>
                <Text fontSize="0.92rem" fontWeight="700" color="text.secondary">{s.note}</Text>
              </Flex>
            ))}
          </Grid>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" flexShrink={0}>
            <Flex align="center" justify="space-between" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" px="1.3rem" py="0.8rem">
              <Box>
                <Text {...caps} fontSize="0.74rem" color={homeTheme.ink}>Punt Return Weapon</Text>
                <Text fontSize="0.96rem" fontWeight="800">PV averages 22.1 yds/ret (#2) vs AAMU's 42% explosive allowed (#14).</Text>
              </Box>
              <Text {...heavy} fontStyle="italic" fontSize="2rem" color={homeTheme.ink} ml="1rem" style={tab}>22.1y</Text>
            </Flex>
            <Flex align="center" justify="space-between" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" px="1.3rem" py="0.8rem">
              <Box>
                <Text {...caps} fontSize="0.74rem" color={awayTheme.ink}>Net Penalty Yardage</Text>
                <Text fontSize="0.96rem" fontWeight="800">AAMU holds a +16 yd/g penalty edge (+4 vs −12); PV holding flags stall drives.</Text>
              </Box>
              <Text {...heavy} fontStyle="italic" fontSize="2rem" color={awayTheme.ink} ml="1rem" style={tab}>+16y</Text>
            </Flex>
          </Grid>
        </Flex>
      )}
    </Flex>
  );
};

// ── 5. WHY DRIVES DIE (4-Row Collision Matrix + Coordinator Plans + Red Team) ──
const AUTOPSY_STRIP = [
  { team: "away", title: "AAMU OFFENSE", rate: "55% of drives scoreless", vals: [20, 16, 2, 8, 19, 5] },
  { team: "home", title: "PRAIRIE VIEW DEFENSE FORCES", rate: "75% of drives scoreless", vals: [21, 10, 9, 13, 12, 16] },
  { team: "home", title: "PRAIRIE VIEW OFFENSE", rate: "59% of drives scoreless", vals: [24, 0, 9, 17, 19, 9] },
  { team: "away", title: "AAMU DEFENSE FORCES", rate: "68% of drives scoreless", vals: [17, 12, 18, 10, 21, 7] },
];
const AUTOPSY_LABELS = ["STUFFED RUN", "2+ INCOMPLETIONS", "SACK", "OWN PENALTY", "TURNOVER", "FAILED 4TH DOWN"];

export const WhyDrivesDieSlide = ({ awayId, homeId, awayTheme, homeTheme, initialSub = "autopsy" }) => {
  const [sub, setSub] = useState(initialSub || "autopsy");
  const { gamePlans, redTeam } = SWAC_CHAMP_DATA;

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.primary" overflow="hidden">
      <SlideHeader
        leftWord={sub === "plans" ? "COORDINATOR" : sub === "redteam" ? "RED TEAM" : "WHY DRIVES"}
        rightWord={sub === "plans" ? "GAME PLANS" : sub === "redteam" ? "AUDIT" : "DIE"}
        awayTheme={awayTheme}
        homeTheme={homeTheme}
        pills={[
          { id: "autopsy", label: "Why Drives Die" },
          { id: "plans", label: "Game Plans" },
          { id: "redteam", label: "Red Team" },
        ]}
        activePill={sub}
        onPill={setSub}
      />

      {sub === "autopsy" && (
        <Flex direction="column" flex="1" minH={0} px="2.2rem" py="0.9rem" gap="0.7rem" overflow="hidden">
          {AUTOPSY_STRIP.map((row) => {
            const th = row.team === "away" ? awayTheme : homeTheme;
            const tid = row.team === "away" ? awayId : homeId;
            const maxVal = Math.max(...row.vals, 1);
            return (
              <Flex key={row.title} direction="column" flex="1" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" px="1.3rem" py="0.65rem" justify="space-between">
                <Flex align="center" justify="space-between" mb="0.35rem">
                  <Flex align="center" gap="0.55rem">
                    <Image src={teamLogo(tid)} alt="" w="1.75rem" h="1.75rem" objectFit="contain" />
                    <Text {...heavy} fontSize="1rem" textTransform="uppercase">{row.title}</Text>
                  </Flex>
                  <Text {...heavy} fontSize="0.96rem" color={th.ink} style={tab}>{row.rate}</Text>
                </Flex>

                <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap="0.6rem" flex="1" minH={0}>
                  {row.vals.map((v, i) => {
                    const isMax = v === maxVal && v > 0;
                    const barH = Math.round((v / 26) * 100);
                    return (
                      <Flex key={AUTOPSY_LABELS[i]} direction="column" justify="flex-end" minH={0}>
                        <Flex flex="1" minH="2.6rem" bg="bg.raised" align="flex-end" overflow="hidden">
                          {v > 0 && <Box w="full" bg={th.primary} opacity={isMax ? 1 : 0.45} style={{ height: `${Math.min(100, barH)}%` }} />}
                        </Flex>
                        <Text {...heavy} fontStyle="italic" fontSize="1.15rem" color={isMax ? th.ink : "text.primary"} mt="0.18rem" lineHeight={1} style={tab}>
                          {v}%
                        </Text>
                        <Text {...caps} fontSize="0.64rem" color="text.muted" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                          {AUTOPSY_LABELS[i]}
                        </Text>
                      </Flex>
                    );
                  })}
                </Grid>
              </Flex>
            );
          })}
        </Flex>
      )}

      {sub === "plans" && (
        <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem" p="1.5rem" overflow="hidden">
          {[
            { plan: gamePlans.away, th: awayTheme, id: awayId },
            { plan: gamePlans.home, th: homeTheme, id: homeId },
          ].map(({ plan, th, id }) => (
            <Flex key={id} direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
              <Flex align="center" gap="0.6rem" px="1.3rem" py="0.55rem" bg={th.primary} color={th.onPrimary} borderBottom="0.22rem solid" borderColor={th.trim}>
                <Image src={teamLogo(id)} alt="" w="1.8rem" h="1.8rem" objectFit="contain" />
                <Text {...caps} fontSize="0.96rem" color={th.onPrimary}>{plan.title}</Text>
              </Flex>
              <Flex direction="column" flex="1" p="1.2rem" justify="space-between" gap="0.7rem">
                <Box>
                  <Text {...caps} fontSize="0.78rem" color="var(--gg-pos)" mb="0.3rem">CALL</Text>
                  {plan.call.map((c, i) => <Text key={i} fontSize="0.98rem" fontWeight="700" mb="0.28rem">• {c}</Text>)}
                </Box>
                <Box>
                  <Text {...caps} fontSize="0.78rem" color="var(--gg-neg)" mb="0.3rem">AVOID</Text>
                  {plan.avoid.map((c, i) => <Text key={i} fontSize="0.94rem" color="text.secondary" mb="0.22rem">• {c}</Text>)}
                </Box>
                <Box bg="bg.card" borderLeft="0.3rem solid" borderLeftColor={th.primary} p="0.8rem">
                  <Text {...caps} fontSize="0.74rem" color={th.ink} mb="0.22rem">ON DEFENSE</Text>
                  {plan.defense.map((c, i) => <Text key={i} fontSize="0.92rem" mb="0.18rem">• {c}</Text>)}
                </Box>
              </Flex>
            </Flex>
          ))}
        </Grid>
      )}

      {sub === "redteam" && (
        <Flex direction="column" flex="1" minH={0} p="1.5rem" gap="1rem" justify="space-between">
          <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem">
            {[
              { label: "Alabama A&M", data: redTeam.away, th: awayTheme },
              { label: "Prairie View A&M", data: redTeam.home, th: homeTheme },
            ].map((s) => (
              <Flex key={s.label} direction="column" p="1.4rem" gap="1rem" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
                <Text {...heavy} fontStyle="italic" fontSize="1.75rem" color={s.th.ink} textTransform="uppercase">{s.label}</Text>
                <Box bg="bg.card" borderLeft="0.35rem solid" borderLeftColor="var(--gg-pos)" p="1.1rem">
                  <Text {...caps} fontSize="0.78rem" color="var(--gg-pos)" mb="0.3rem">Best Case</Text>
                  <Text fontSize="1.08rem" fontWeight="700" lineHeight={1.4}>{s.data.best}</Text>
                </Box>
                <Box bg="bg.card" borderLeft="0.35rem solid" borderLeftColor="var(--gg-neg)" p="1.1rem">
                  <Text {...caps} fontSize="0.78rem" color="var(--gg-neg)" mb="0.3rem">Attack the Case</Text>
                  <Text fontSize="1.08rem" color="text.secondary" lineHeight={1.4}>{s.data.attack}</Text>
                </Box>
              </Flex>
            ))}
          </Grid>
          <Box px="1.6rem" py="0.95rem" bg="brand.500" color="white">
            <Text {...caps} fontSize="0.78rem" color="white" opacity={0.85}>WHAT SURVIVES</Text>
            <Text {...heavy} fontSize="1.25rem" color="white" mt="0.12rem">{redTeam.survives}</Text>
          </Box>
        </Flex>
      )}
    </Flex>
  );
};

// ── 6. REMATCH & REALITY CHECK (Diverging 9-Opponent Chart + Week 10 Audit + Oct 12 Shift) ──
export const RematchRealitySlide = ({ awayId, homeId, awayTheme, homeTheme, initialSub = "reality" }) => {
  const [sub, setSub] = useState(initialSub || "reality");
  const { aamuDefOpponents, intangibles, commonOpponents } = SWAC_CHAMP_DATA;

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.primary" overflow="hidden">
      <SlideHeader
        leftWord="REMATCH &"
        rightWord="REALITY"
        awayTheme={awayTheme}
        homeTheme={homeTheme}
        pills={[
          { id: "reality", label: "Defense Reality & Week 10" },
          { id: "intangibles", label: "Oct 12 Shift & Williams" },
          { id: "common", label: "Common Opponents" },
        ]}
        activePill={sub}
        onPill={setSub}
      />

      {sub === "reality" && (
        <Grid flex="1" minH={0} templateColumns="minmax(0, 1.15fr) minmax(0, 0.95fr)" gap="1.25rem" p="1.4rem" overflow="hidden">
          {/* Left: Diverging bar chart of AAMU Defense vs all 9 opponents */}
          <Flex direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
            <Flex align="center" justify="space-between" px="1.2rem" py="0.55rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong">
              <Text {...caps} fontSize="0.82rem" color="text.primary">AAMU Defense vs Opponent Norm (EPA/Play)</Text>
              <Text {...caps} fontSize="0.72rem" color="text.muted">Green = Held Below · Red = Allowed More</Text>
            </Flex>
            <Flex direction="column" flex="1" minH={0}>
              {aamuDefOpponents.map((o, idx) => {
                const pct = Math.min(50, Math.round((Math.abs(o.diff) / 0.22) * 50));
                const good = o.diff < 0;
                return (
                  <Grid key={o.opp} flex="1" minH={0} templateColumns="14.5rem minmax(0, 1fr) 5.5rem" alignItems="center" gap="0.8rem" px="1.2rem" bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"} borderBottom="0.0625rem solid" borderColor="line.strong">
                    <Flex align="center" gap="0.4rem">
                      <Text {...heavy} fontSize="0.96rem">{o.opp}</Text>
                      {o.winning && <Box px="0.32rem" py="0.04rem" bg="var(--gg-neg)" color="white"><Text {...caps} fontSize="0.58rem" color="white">WIN</Text></Box>}
                    </Flex>
                    <Box position="relative" h="1.15rem" bg="bg.raised">
                      <Box position="absolute" top="0" bottom="0" bg={good ? "var(--gg-pos)" : "var(--gg-neg)"} style={{ left: good ? `${50 - pct}%` : "50%", width: `${pct}%` }} />
                      <Box position="absolute" top="0" bottom="0" left="50%" w="0.125rem" bg="text.primary" transform="translateX(-50%)" />
                    </Box>
                    <Text {...heavy} fontSize="1.1rem" textAlign="right" color={good ? "var(--gg-pos)" : "var(--gg-neg)"} style={tab}>
                      {o.diff > 0 ? `+${o.diff.toFixed(2)}` : `−${Math.abs(o.diff).toFixed(2)}`}
                    </Text>
                  </Grid>
                );
              })}
            </Flex>
          </Flex>

          {/* Right: Week 10 Skill vs Luck (Visual Paired Bars + Turnover Luck Callout) */}
          <Flex direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
            <Flex align="center" justify="space-between" px="1.2rem" py="0.55rem" bg={homeTheme.primary} color={homeTheme.onPrimary} borderBottom="0.2rem solid" borderColor={homeTheme.trim}>
              <Text {...caps} fontSize="0.84rem" color={homeTheme.onPrimary}>Week 10: PV 31, AAMU 10 — Skill or Luck?</Text>
              <Text {...caps} fontSize="0.72rem" color={homeTheme.onPrimary} opacity={0.9}>Verdict: Mostly Skill</Text>
            </Flex>
            <Flex direction="column" flex="1" minH={0} p="1rem" justify="space-between" gap="0.65rem">
              {[
                { label: "Success Rate (Repeats)", aTxt: "31%", hTxt: "44%", aW: 52, hW: 78, note: "+13% PV edge" },
                { label: "Non-Turnover EPA / Play (Decisive)", aTxt: "−0.08", hTxt: "+0.30", aW: 20, hW: 88, note: "0.38 EPA/play gap" },
                { label: "Explosive Plays (Repeatable)", aTxt: "4", hTxt: "9", aW: 36, hW: 84, note: "More than 2×" },
                { label: "3rd Down Conversions", aTxt: "4 / 13 (31%)", hTxt: "10 / 16 (63%)", aW: 38, hW: 78, note: "Above PV norm (45%)" },
              ].map((m) => (
                <Box key={m.label} bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="0.95rem" py="0.6rem">
                  <Flex align="center" justify="space-between" mb="0.32rem">
                    <Text {...caps} fontSize="0.74rem" color="text.primary">{m.label}</Text>
                    <Text fontSize="0.72rem" fontWeight="800" color={homeTheme.ink}>{m.note}</Text>
                  </Flex>
                  <Flex direction="column" gap="0.24rem">
                    <Grid templateColumns="3.8rem minmax(0, 1fr) 5.5rem" alignItems="center" gap="0.55rem">
                      <Text {...caps} fontSize="0.66rem" color={awayTheme.ink}>{teamShort(awayId)}</Text>
                      <Box h="0.65rem" bg="bg.raised"><Box h="full" bg={awayTheme.primary} style={{ width: `${m.aW}%` }} /></Box>
                      <Text {...heavy} fontSize="0.88rem" textAlign="right" style={tab}>{m.aTxt}</Text>
                    </Grid>
                    <Grid templateColumns="3.8rem minmax(0, 1fr) 5.5rem" alignItems="center" gap="0.55rem">
                      <Text {...caps} fontSize="0.66rem" color={homeTheme.ink}>{teamShort(homeId)}</Text>
                      <Box h="0.65rem" bg="bg.raised"><Box h="full" bg={homeTheme.primary} style={{ width: `${m.hW}%` }} /></Box>
                      <Text {...heavy} fontSize="0.88rem" color={homeTheme.ink} textAlign="right" style={tab}>{m.hTxt}</Text>
                    </Grid>
                  </Flex>
                </Box>
              ))}
              <Box bg="bg.card" borderLeft="0.35rem solid" borderLeftColor="var(--gg-pos)" px="1rem" py="0.65rem">
                <Text {...caps} fontSize="0.7rem" color="var(--gg-pos)">THE SMOKING GUN</Text>
                <Text fontSize="0.9rem" fontWeight="800" color="text.primary" mt="0.1rem">
                  PV lost MORE turnover value (−6.3 vs −4.5 EPA), started deeper (Own 27.6 vs 31.3) — and STILL won by 21.
                </Text>
              </Box>
            </Flex>
          </Flex>
        </Grid>
      )}

      {sub === "intangibles" && (
        <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem" p="1.5rem">
          <Flex direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" p="1.35rem" gap="0.7rem">
            <Flex align="center" justify="space-between">
              <Text {...heavy} fontStyle="italic" fontSize="1.65rem" color={homeTheme.ink} textTransform="uppercase">PVAMU · Oct 12 Shift (5–0 Since)</Text>
              <Box px="0.5rem" py="0.1rem" bg={homeTheme.primary} color={homeTheme.onPrimary}><Text {...caps} fontSize="0.68rem" color={homeTheme.onPrimary}>NEW PLAY-CALLER</Text></Box>
            </Flex>
            {[
              { metric: "Offense EPA / Play", before: "−0.08", after: "+0.13", bW: 25, aW: 85, good: true },
              { metric: "Pass Success Rate", before: "37%", after: "43%", bW: 52, aW: 78, good: true },
              { metric: "Sacks / Dropback (Lower Better)", before: "8.5%", after: "2.5%", bW: 85, aW: 25, good: true },
              { metric: "Rush Stuff Rate (Got Worse)", before: "22%", after: "27%", bW: 60, aW: 82, good: false },
              { metric: "Defense EPA / Play", before: "+0.04", after: "−0.05", bW: 62, aW: 88, good: true },
            ].map((r) => (
              <Flex key={r.metric} direction="column" flex="1" justify="center" bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="1rem" py="0.5rem" gap="0.28rem">
                <Flex align="center" justify="space-between">
                  <Text {...caps} fontSize="0.78rem" color="text.secondary">{r.metric}</Text>
                  <Flex align="baseline" gap="0.5rem">
                    <Text {...heavy} fontSize="1.05rem" color="text.muted" style={tab}>{r.before}</Text>
                    <Text fontWeight="900" color="text.muted">→</Text>
                    <Text {...heavy} fontStyle="italic" fontSize="1.35rem" color={r.good ? "var(--gg-pos)" : "var(--gg-neg)"} style={tab}>{r.after}</Text>
                  </Flex>
                </Flex>
                <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.5rem">
                  <Box h="0.45rem" bg="bg.raised"><Box h="full" bg="text.muted" opacity={0.5} style={{ width: `${r.bW}%` }} /></Box>
                  <Box h="0.45rem" bg="bg.raised"><Box h="full" bg={r.good ? homeTheme.primary : "var(--gg-neg)"} style={{ width: `${r.aW}%` }} /></Box>
                </Grid>
              </Flex>
            ))}
          </Flex>
          <Flex direction="column" gap="1rem" justify="space-between">
            <Flex direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" p="1.35rem" gap="0.65rem" flex="1">
              <Flex align="center" justify="space-between">
                <Text {...heavy} fontStyle="italic" fontSize="1.65rem" color={awayTheme.ink} textTransform="uppercase">AAMU · Without WR Jarel Williams</Text>
                <Box px="0.5rem" py="0.1rem" bg="var(--gg-neg)" color="white"><Text {...caps} fontSize="0.68rem" color="white">OUT (SHOULDER)</Text></Box>
              </Flex>
              {[
                { metric: "Pass Yards / Game", withW: "266", withoutW: "171", wW: 92, woW: 59 },
                { metric: "Deep Yards / Game", withW: "129", withoutW: "46", wW: 92, woW: 33 },
                { metric: "Pass Success Rate", withW: "44%", withoutW: "34%", wW: 82, woW: 54 },
              ].map((r) => (
                <Flex key={r.metric} direction="column" flex="1" justify="center" bg="bg.card" border="0.0625rem solid" borderColor="line.strong" px="1rem" py="0.55rem" gap="0.3rem">
                  <Flex align="center" justify="space-between">
                    <Text {...caps} fontSize="0.78rem" color="text.secondary">{r.metric}</Text>
                    <Flex align="baseline" gap="0.5rem">
                      <Text {...heavy} fontSize="1.15rem" color="var(--gg-pos)" style={tab}>{r.withW}</Text>
                      <Text fontWeight="900" color="text.muted">→</Text>
                      <Text {...heavy} fontStyle="italic" fontSize="1.4rem" color="var(--gg-neg)" style={tab}>{r.withoutW}</Text>
                    </Flex>
                  </Flex>
                  <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.5rem">
                    <Box h="0.5rem" bg="bg.raised"><Box h="full" bg="var(--gg-pos)" style={{ width: `${r.wW}%` }} /></Box>
                    <Box h="0.5rem" bg="bg.raised"><Box h="full" bg="var(--gg-neg)" style={{ width: `${r.woW}%` }} /></Box>
                  </Grid>
                </Flex>
              ))}
            </Flex>
            <Box bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" borderLeft="0.35rem solid" borderLeftColor="brand.500" p="1.1rem">
              {intangibles.notes.map((n, i) => <Text key={i} fontSize="0.94rem" fontWeight="700" mb="0.28rem">• {n}</Text>)}
            </Box>
          </Flex>
        </Grid>
      )}

      {sub === "common" && (
        <Flex direction="column" flex="1" minH={0} px="2.2rem" py="1.2rem" gap="0.85rem">
          <Grid templateColumns="minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)" px="1.5rem" py="0.6rem" bg="bg.card" border="0.125rem solid" borderColor="line.strong">
            <Text {...caps} fontSize="0.88rem" color="text.muted">Four Common Opponents</Text>
            <Text {...heavy} fontStyle="italic" fontSize="1.55rem" color={awayTheme.ink} textAlign="center">{teamShortName(awayId)}</Text>
            <Text {...heavy} fontStyle="italic" fontSize="1.55rem" color={homeTheme.ink} textAlign="center">{teamShortName(homeId)}</Text>
          </Grid>
          <Flex direction="column" flex="1" minH={0} bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
            {commonOpponents.map((c, idx) => (
              <Grid key={c.opp} flex="1" minH={0} templateColumns="minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr)" alignItems="center" px="1.5rem" bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"} borderBottom="0.0625rem solid" borderColor="line.strong">
                <Text {...heavy} fontSize="1.5rem">{c.opp}</Text>
                <Text {...heavy} fontStyle="italic" fontSize="2rem" textAlign="center" color="var(--gg-pos)" style={tab}>{c.away}</Text>
                <Text {...heavy} fontStyle="italic" fontSize="2rem" textAlign="center" color={c.home.startsWith("L") ? "var(--gg-neg)" : "var(--gg-pos)"} style={tab}>{c.home}</Text>
              </Grid>
            ))}
          </Flex>
        </Flex>
      )}
    </Flex>
  );
};

// ── 7. GAME DAY VERDICT (People to Watch + Paths/Watch Sheet + Ledger + Debate + Prebuilt Poster) ──
export const GameDayVerdictSlide = ({ awayId, homeId, awayTheme, homeTheme, previewModel, scout, initialSub = "people" }) => {
  const [sub, setSub] = useState(initialSub || "people");
  const { data: players2025 } = useAllPlayersByYear(2025);
  const { peopleToWatch, gameDay } = SWAC_CHAMP_DATA;

  const findImg = (name, teamId) => {
    const ln = lastNameOf(name);
    const tp = [...(previewModel?.topPlayers?.[teamId] ?? []), ...(previewModel?.raw?.top_players?.[teamId] ?? [])];
    const hit1 = tp.find((p) => p?.image_url && lastNameOf(p.last_name || p.name || "") === ln);
    if (hit1) return hit1.image_url;
    if (Array.isArray(players2025)) {
      const hit2 = players2025.find((p) => String(p.team_id || "").replace(/25$|26$/, "") === teamId && p.image_url && lastNameOf(p.last_name || p.full_name || "") === ln);
      if (hit2) return hit2.image_url;
    }
    return null;
  };

  return (
    <Flex direction="column" flex="1" minH={0} bg="bg.primary" overflow="hidden">
      <SlideHeader
        leftWord={sub === "people" ? "PEOPLE TO" : "GAME DAY"}
        rightWord={sub === "people" ? "WATCH" : "VERDICT"}
        awayTheme={awayTheme}
        homeTheme={homeTheme}
        pills={[
          { id: "people", label: "People to Watch" },
          { id: "paths", label: "3 Paths & Watch Sheet" },
          { id: "ledger", label: "Prediction Ledger" },
          { id: "debate", label: "Two-Voice Debate" },
          { id: "poster", label: "Scout Poster" },
        ]}
        activePill={sub}
        onPill={setSub}
      />

      {sub === "people" && (
        <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem" p="1.4rem" overflow="hidden">
          {[
            { id: awayId, th: awayTheme, list: peopleToWatch.filter((p) => p.team === "away") },
            { id: homeId, th: homeTheme, list: peopleToWatch.filter((p) => p.team === "home") },
          ].map(({ id, th, list }) => (
            <Flex key={id} direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
              <Flex align="center" gap="0.6rem" px="1.3rem" py="0.5rem" bg={th.primary} color={th.onPrimary} borderBottom="0.22rem solid" borderColor={th.trim}>
                <Image src={teamLogo(id)} alt="" w="1.7rem" h="1.7rem" objectFit="contain" />
                <Text {...caps} fontSize="0.92rem" color={th.onPrimary}>{teamShortName(id)} · Key Players</Text>
              </Flex>
              <Flex direction="column" flex="1" minH={0}>
                {list.map((p, idx) => {
                  const img = findImg(p.name, id);
                  return (
                    <Flex key={p.name} flex="1" minH={0} align="center" gap="0.95rem" px="1.2rem" py="0.45rem" bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"} borderBottom="0.0625rem solid" borderColor="line.strong">
                      <Box w="3.8rem" h="3.8rem" bg="bg.raised" border="0.125rem solid" borderColor={th.primary} overflow="hidden" flexShrink={0} display="flex" alignItems="center" justifyContent="center">
                        {img ? <Image src={img} alt={p.name} w="full" h="full" objectFit="cover" objectPosition="top center" /> : <Image src={teamLogo(id)} alt="" w="2.2rem" h="2.2rem" objectFit="contain" />}
                      </Box>
                      <Box minW={0} flex="1">
                        <Flex align="center" gap="0.45rem">
                          <Text {...heavy} fontStyle="italic" fontSize="1.28rem" color={th.ink} textTransform="uppercase">{p.name}</Text>
                          <Box px="0.38rem" py="0.04rem" bg={th.primary} color={th.onPrimary}><Text {...caps} fontSize="0.64rem" color={th.onPrimary}>{p.pos}</Text></Box>
                        </Flex>
                        <Text fontSize="0.9rem" fontWeight="800" style={tab}>{p.line}</Text>
                        <Text fontSize="0.84rem" color="text.secondary">{p.why}</Text>
                      </Box>
                    </Flex>
                  );
                })}
              </Flex>
            </Flex>
          ))}
        </Grid>
      )}

      {sub === "paths" && (
        <Grid flex="1" minH={0} templateColumns="minmax(0, 1fr) minmax(0, 1.15fr)" gap="1.25rem" p="1.4rem" overflow="hidden">
          <Flex direction="column" gap="0.75rem" justify="space-between">
            {[
              { id: awayId, th: awayTheme, list: gameDay.paths.away },
              { id: homeId, th: homeTheme, list: gameDay.paths.home },
            ].map(({ id, th, list }) => (
              <Flex key={id} direction="column" flex="1" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
                <Flex align="center" gap="0.5rem" px="1.1rem" py="0.42rem" bg={th.primary} color={th.onPrimary} borderBottom="0.18rem solid" borderColor={th.trim}>
                  <Image src={teamLogo(id)} alt="" w="1.45rem" h="1.45rem" objectFit="contain" />
                  <Text {...caps} fontSize="0.84rem" color={th.onPrimary}>{teamShortName(id)} · 3 Paths to Win</Text>
                </Flex>
                <Flex direction="column" flex="1" justify="space-evenly" px="1.1rem" py="0.5rem">
                  {list.map((p) => (
                    <Box key={p.title}>
                      <Text {...heavy} fontSize="0.98rem" color={th.ink}>{p.title}</Text>
                      <Text fontSize="0.86rem" color="text.secondary">{p.check}</Text>
                    </Box>
                  ))}
                </Flex>
              </Flex>
            ))}
          </Flex>
          <Flex direction="column" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden">
            <Grid templateColumns="9.5rem minmax(0, 1fr) minmax(0, 1fr)" px="1.1rem" py="0.5rem" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong">
              <Text {...caps} fontSize="0.78rem" color="text.muted">Watch Sheet</Text>
              <Text {...caps} fontSize="0.78rem" color={awayTheme.ink}>{teamShort(awayId)} Ball</Text>
              <Text {...caps} fontSize="0.78rem" color={homeTheme.ink}>{teamShort(homeId)} Ball</Text>
            </Grid>
            {gameDay.watchSheet.map((r, idx) => (
              <Grid key={r.down} flex="1" minH={0} templateColumns="9.5rem minmax(0, 1fr) minmax(0, 1fr)" alignItems="center" px="1.1rem" bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"} borderBottom="0.0625rem solid" borderColor="line.strong">
                <Text {...heavy} fontSize="0.96rem">{r.down}</Text>
                <Text fontSize="0.92rem" fontWeight="700">{r.away}</Text>
                <Text fontSize="0.92rem" fontWeight="700">{r.home}</Text>
              </Grid>
            ))}
          </Flex>
        </Grid>
      )}

      {sub === "ledger" && (
        <Flex direction="column" flex="1" minH={0} px="2.2rem" py="1rem" overflow="hidden">
          <Flex direction="column" flex="1" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
            {gameDay.ledger.map((c, idx) => (
              <Grid key={c.num} flex="1" minH={0} templateColumns="4rem minmax(0, 1fr) 9rem" alignItems="center" px="1.5rem" bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"} borderBottom="0.0625rem solid" borderColor="line.strong">
                <Text {...heavy} fontStyle="italic" fontSize="1.45rem" color="brand.500" style={tab}>0{c.num}</Text>
                <Text fontSize="1.15rem" fontWeight="800" color="text.primary">{c.claim}</Text>
                <Flex justify="center">
                  <Box px="0.7rem" py="0.18rem" bg={c.conf === "HIGH" ? "var(--gg-pos)" : c.conf === "MEDIUM" ? "brand.500" : "bg.raised"} color={c.conf === "LOW" ? "text.secondary" : "white"}>
                    <Text {...caps} fontSize="0.76rem" color={c.conf === "LOW" ? "text.secondary" : "white"}>{c.conf}</Text>
                  </Box>
                </Flex>
              </Grid>
            ))}
          </Flex>
        </Flex>
      )}

      {sub === "debate" && (
        <Flex direction="column" flex="1" minH={0} px="2.2rem" py="0.9rem" gap="0.45rem" justify="space-between">
          {gameDay.debate.map((d, i) => {
            const isAway = d.side === "away";
            const th = isAway ? awayTheme : homeTheme;
            return (
              <Flex key={i} justify={isAway ? "flex-start" : "flex-end"}>
                <Box maxW="74%" bg="bg.secondary" border="0.0625rem solid" borderColor="line.strong" borderLeft={isAway ? "0.35rem solid" : "0.0625rem solid"} borderRight={!isAway ? "0.35rem solid" : "0.0625rem solid"} borderLeftColor={isAway ? th.primary : "line.strong"} borderRightColor={!isAway ? th.primary : "line.strong"} px="1.1rem" py="0.42rem">
                  <Text {...caps} fontSize="0.68rem" color={th.ink}>{d.speaker}</Text>
                  <Text fontSize="0.98rem" fontWeight="700" color="text.primary">&ldquo;{d.line}&rdquo;</Text>
                </Box>
              </Flex>
            );
          })}
        </Flex>
      )}

      {sub === "poster" && (
        <Flex flex="1" minH={0} align="center" justify="center" bg="bg.primary" overflow="hidden">
          {scout ? (
            <FauxAiFit w={118} h={74}>
              <GamePreviewScoutPoster m={scout} />
            </FauxAiFit>
          ) : (
            <Text fontSize="1.05rem" color="text.muted">Loading prebuilt scout poster…</Text>
          )}
        </Flex>
      )}
    </Flex>
  );
};
