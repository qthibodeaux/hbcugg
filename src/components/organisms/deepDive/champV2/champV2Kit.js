import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { ExportWordmark } from "../../../molecules/export/ExportWordmark";
import { Logo, Panel, Label, fgOf, caps, tab, nameOf } from "../specialTeams/stKit";
import { A, P, META } from "./champV2Data";

// ─────────────────────────────────────────────────────────────────────────────
// SWAC Championship V2 shared kit.
// Flat solid surfaces, Light & Night adaptive team inks (AAMU Crimson vs PVAMU Gold),
// purple reserved strictly for the HBCUGG wordmark. Every size in rem (px only in SVG).
// ─────────────────────────────────────────────────────────────────────────────

export { Logo, Panel, Label, fgOf, caps, tab, nameOf, A, P };
export const POSTER_W_REM = 87.5;

const isDark = (pal) => pal.ink === "#FFFFFF" || pal.ink === "#F4F4F5";

// High-contrast team inks tuned for both Light and Night schemes.
export const teamInk = (pal, id) => {
  const dark = isDark(pal);
  if (id === A) return dark ? "#E8455C" : "#9E152C";
  if (id === P) return dark ? "#A86BF5" : "#5B21B6";
  return pal.ink;
};

// Solid slab fills (with readable text color) for hero banners and cover blocks.
export const teamSlab = (id) => {
  if (id === A) return { fill: "#7A0D20", ink: "#FFFFFF" };
  if (id === P) return { fill: "#4B0082", ink: "#FFFFFF" };
  return { fill: "#1A1A1D", ink: "#FFFFFF" };
};

export const idOf = (side) => (side === "a" ? A : side === "p" ? P : null);
export const sideInk = (pal, side) => teamInk(pal, idOf(side));

// Standard poster frame: wordmark on top, slim matchup tag, bold two-tone headline, then body.
export const Frame = ({ pal, innerRef, headline, kicker, children }) => {
  const fg = fgOf(pal);
  const [first, second] = String(headline ?? "").split("|").map((t) => t.trim());
  return (
    <Flex ref={innerRef} direction="column" w={`${POSTER_W_REM}rem`} bg={pal.bg} color={pal.ink} px="3.5rem" pt="2.25rem" pb="2.75rem" gap="1.35rem" overflow="hidden">
      <Flex align="center" justify="space-between" pb="0.9rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
        <ExportWordmark ink={pal.ink} accent={pal.brand} size="2.125rem" />
        <Flex align="center" gap="0.75rem">
          <Logo id={A} size={1.75} />
          <Text fontSize="1rem" color={fg(0.65)} {...caps}>{kicker ?? "SWAC Championship · Dec 5"}</Text>
          <Logo id={P} size={1.75} />
        </Flex>
      </Flex>
      {first && (
        <Text fontSize="4.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.92} letterSpacing="-0.04em">
          <Box as="span" color={teamInk(pal, A)}>{first}</Box>
          {second && <Box as="span" color={teamInk(pal, P)}> {second}</Box>}
        </Text>
      )}
      {children}
    </Flex>
  );
};

// Compact two-team header strip used above head-to-head visuals.
export const VsBar = ({ pal, rightSub, leftSub }) => {
  const fg = fgOf(pal);
  return (
    <Grid templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" alignItems="center" gap="1.25rem">
      <Flex align="center" gap="0.875rem" bg={pal.panel} px="1.25rem" py="0.75rem" borderLeft={`0.45rem solid ${teamInk(pal, A)}`}>
        <Logo id={A} size={3} />
        <Box minW={0}>
          <Text fontSize="1.625rem" fontWeight="950" textTransform="uppercase" lineHeight={1} color={teamInk(pal, A)}>{nameOf(A)}</Text>
          <Text fontSize="0.95rem" color={fg(0.6)} mt="0.2rem" {...caps}>{leftSub ?? META.records.a}</Text>
        </Box>
      </Flex>
      <Text fontSize="1.25rem" fontWeight="950" fontStyle="italic" color={fg(0.45)} {...caps}>VS</Text>
      <Flex align="center" justify="flex-end" flexDirection="row-reverse" gap="0.875rem" bg={pal.panel} px="1.25rem" py="0.75rem" borderRight={`0.45rem solid ${teamInk(pal, P)}`}>
        <Logo id={P} size={3} />
        <Box textAlign="right" minW={0}>
          <Text fontSize="1.625rem" fontWeight="950" textTransform="uppercase" lineHeight={1} color={teamInk(pal, P)}>{nameOf(P)}</Text>
          <Text fontSize="0.95rem" color={fg(0.6)} mt="0.2rem" {...caps}>{rightSub ?? META.records.p}</Text>
        </Box>
      </Flex>
    </Grid>
  );
};

// SVG 6-axis comparison radar: plots AAMU and PVAMU percentiles among The 18.
export const ComparisonRadar = ({ pal, axes, size = 430 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const R = size * 0.34;
  const n = axes.length;
  const rankToR = (rk) => ((19 - rk) / 18) * R;
  const pt = (i, r) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  };
  const poly = (idx) => axes.map((a, i) => pt(i, rankToR(a[idx])).map((v) => v.toFixed(1)).join(",")).join(" ");
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);
  const gridStroke = `rgba(${pal.fg}, 0.14)`;
  const textFill = `rgba(${pal.fg}, 0.85)`;

  return (
    <Box w={`${size / 16}rem`} h={`${size / 16}rem`} mx="auto">
      <svg viewBox={`0 0 ${size} ${size}`} width="100%" height="100%">
        {[0.33, 0.66, 1].map((s) => (
          <polygon
            key={s}
            points={axes.map((_, i) => pt(i, R * s).map((v) => v.toFixed(1)).join(",")).join(" ")}
            fill="none"
            stroke={gridStroke}
            strokeWidth={s === 1 ? "1.5" : "1"}
          />
        ))}
        {axes.map((_, i) => {
          const [x, y] = pt(i, R);
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke={gridStroke} strokeWidth="1" />;
        })}
        <polygon points={poly(1)} fill={aCol} fillOpacity="0.24" stroke={aCol} strokeWidth="3.5" strokeLinejoin="round" />
        <polygon points={poly(2)} fill={pCol} fillOpacity="0.24" stroke={pCol} strokeWidth="3.5" strokeLinejoin="round" />
        {axes.map((a, i) => {
          const [ax, ay] = pt(i, rankToR(a[1]));
          const [px, py] = pt(i, rankToR(a[2]));
          const [lx, ly] = pt(i, R + 34);
          return (
            <g key={a[0]}>
              <circle cx={ax} cy={ay} r="5.5" fill={aCol} />
              <circle cx={px} cy={py} r="5.5" fill={pCol} />
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill={textFill} fontSize="14px" fontWeight="900" letterSpacing="1px">
                {a[0].toUpperCase()}
              </text>
            </g>
          );
        })}
      </svg>
    </Box>
  );
};

// SVG Ring Gauge for big percentage callouts.
export const RingGauge = ({ pal, pct, color, label, sub, size = 148, stroke = 16 }) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const track = `rgba(${pal.fg}, 0.1)`;
  return (
    <Flex direction="column" align="center" gap="0.5rem">
      <Box position="relative" w={`${size / 16}rem`} h={`${size / 16}rem`}>
        <svg viewBox={`0 0 ${size} ${size}`} width="100%" height="100%" style={{ transform: "rotate(-90deg)" }}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeDasharray={`${(c * pct) / 100} ${c}`} />
        </svg>
        <Flex position="absolute" inset={0} align="center" justify="center">
          <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" color={color} {...tab}>{pct}%</Text>
        </Flex>
      </Box>
      <Text fontSize="1.05rem" fontWeight="950" textAlign="center" {...caps}>{label}</Text>
      {sub && <Text fontSize="0.875rem" color={fgOf(pal)(0.6)} textAlign="center" fontWeight="700">{sub}</Text>}
    </Flex>
  );
};

// 18-slot horizontal rank rail (18 on left -> 1 on right) plotting BOTH teams on one line.
export const DualRankRail = ({ pal, aRank, pRank }) => {
  const fg = fgOf(pal);
  const pos = (rk) => ((18 - rk) / 17) * 100;
  const ax = pos(aRank);
  const px = pos(pRank);
  const left = Math.min(ax, px);
  const width = Math.abs(ax - px);
  const winnerColor = aRank < pRank ? teamInk(pal, A) : teamInk(pal, P);
  return (
    <Box position="relative" h="1.75rem" mx="0.5rem">
      <Box position="absolute" left={0} right={0} top="50%" h="0.1875rem" bg={fg(0.14)} transform="translateY(-50%)" />
      <Box position="absolute" top="50%" h="0.375rem" bg={winnerColor} opacity={0.45} transform="translateY(-50%)" style={{ left: `${left}%`, width: `${width}%` }} />
      <Box position="absolute" top="50%" w="1rem" h="1rem" borderRadius="full" bg={teamInk(pal, A)} border={`0.125rem solid ${pal.bg}`} transform="translate(-50%, -50%)" style={{ left: `${ax}%` }} />
      <Box position="absolute" top="50%" w="1rem" h="1rem" borderRadius="full" bg={teamInk(pal, P)} border={`0.125rem solid ${pal.bg}`} transform="translate(-50%, -50%)" style={{ left: `${px}%` }} />
    </Box>
  );
};

// Confidence meter pills (High / Medium / Low).
export const ConfidenceMeter = ({ pal, level }) => {
  const fg = fgOf(pal);
  const count = level === "high" ? 3 : level === "medium" ? 2 : 1;
  const color = level === "high" ? pal.up : level === "medium" ? teamInk(pal, P) : fg(0.45);
  return (
    <Flex align="center" gap="0.5rem" justify="flex-end">
      <Flex gap="0.2rem">
        {[1, 2, 3].map((n) => (
          <Box key={n} w="0.75rem" h="0.75rem" bg={n <= count ? color : fg(0.12)} />
        ))}
      </Flex>
      <Text w="4.5rem" fontSize="0.875rem" fontWeight="900" color={color} textAlign="right" {...caps}>{level}</Text>
    </Flex>
  );
};
