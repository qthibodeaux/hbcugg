import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame as StFrame, Panel, Label, Logo, fgOf, caps, tab, nameOf, inkOf } from "../specialTeams/stKit";
import { teamLogo, contrast } from "../../../game/export/exportData";
import DATA from "../../../../data/bayouClassic2026.json";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Bayou Classic: the shared parts. Data: src/data/bayouClassic2026.json, the backend's Bayou
// Classic dossier tables (parser4 zThinking/explorations/2026-11-27_bayou_classic) plus each game's pre snap win
// chance from the published game pages, and the 2026 Louisiana hometowns from the maps dive copy.
// ─────────────────────────────────────────────────────────────────────────────

export { DATA, Panel, Label, Logo, fgOf, caps, tab, nameOf, inkOf };
export const SOU = "swacsu";
export const GRAM = "swacgsu";
export const POSTER_W_REM = 87.5;
export const GAME = Object.fromEntries(DATA.games.map((g) => [g.year, g]));
export const other = (id) => (id === SOU ? GRAM : SOU);

// No tag line top right on these posters: just the wordmark.
// Purple stays on the HBCUGG wordmark only: a "plain | accent" headline is drawn in the two schools' colors,
// Southern then Grambling.
export const Frame = ({ group, headline, ...props }) => {
  const [a, b] = typeof headline === "string" ? headline.split("|").map((t) => t.trim()) : [];
  const head = typeof headline === "string"
    ? <><Box as="span" color={inkOf(SOU)}>{a}</Box>{b && <Box as="span" color={inkOf(GRAM)}> {b}</Box>}</>
    : headline;
  return <StFrame {...props} headline={head} tag="" />;
};
// White or near black, whichever reads on a team color.
export const textOn = (c) => (contrast(c, "#FFFFFF") >= 3 ? "#FFFFFF" : "#111114");

// Three big numbers in a row: [{ value, label, team?, ink? }]
export const Hero = ({ pal, items }) => {
  const fg = fgOf(pal);
  return (
    <Grid templateColumns={`repeat(${items.length}, minmax(0, 1fr))`} gap="1rem">
      {items.map((it) => (
        <Flex key={it.label} align="center" gap="1rem" bg={pal.panel} px="1.5rem" py="1.125rem" borderTop={`0.375rem solid ${it.team ? inkOf(it.team) : fg(0.25)}`} minW={0}>
          {it.team && <Logo id={it.team} size={3.25} />}
          <Text flexShrink={0} fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} letterSpacing="-0.03em" color={it.ink ?? (it.team ? inkOf(it.team) : pal.ink)} whiteSpace="nowrap" {...tab}>{it.value}</Text>
          <Text flex="1" minW={0} fontSize="1rem" fontWeight="900" color={fg(0.7)} lineHeight={1.2} {...caps}>{it.label}</Text>
        </Flex>
      ))}
    </Grid>
  );
};

// A game's score: both teams, the winner in full ink.
export const ScoreLine = ({ pal, game, size = 2.5 }) => {
  const fg = fgOf(pal);
  return (
    <Flex direction="column" gap="0.375rem">
      {[game.home === SOU ? GRAM : SOU, game.home].map((id) => {
        const won = game.winner === id;
        return (
          <Flex key={id} align="center" gap="0.75rem" opacity={won ? 1 : 0.55}>
            <Logo id={id} size={size * 0.9} />
            <Text flex="1" fontSize={`${size * 0.55}rem`} fontWeight="950" textTransform="uppercase" lineHeight={1}>{nameOf(id)}</Text>
            <Text fontSize={`${size}rem`} fontWeight="950" fontStyle="italic" lineHeight={0.95} color={won ? inkOf(id) : fg(0.8)} {...tab}>{game.score[id]}</Text>
          </Flex>
        );
      })}
    </Flex>
  );
};

// ── The win chance line ──
// Southern's chance on top, Grambling's below the middle line, so the line leans toward whoever is winning. Each
// point is a snap's pre snap win chance; the line ends at the final. `marks`: [{ n, t, p }] numbered dots;
// `low`: ring the winner's lowest point and print it.
const QUARTER = 900;
export const lineOf = (game) => {
  const pts = game.wp.map(([t, p]) => [t, p]);
  const last = pts[pts.length - 1];
  const end = game.winner === SOU ? 1 : 0;
  return [[0, pts[0][1]], ...pts, [Math.min(3600, last[0] + 4), end], [3600, end]];
};
export const lowOf = (game) => {
  const win = game.winner === SOU;
  return game.wp.reduce((best, w) => {
    const v = win ? w[1] : 1 - w[1];
    return v < best.v ? { v, t: w[0], p: w[1] } : best;
  }, { v: 2 });
};

export const WinChart = ({ pal, game, W = 1232, H = 560, marks = [], low = false, compact = false }) => {
  const fg = fgOf(pal);
  const padL = compact ? 8 : 150, padR = compact ? 8 : 24, padT = compact ? 10 : 20, padB = compact ? 10 : 44;
  const x = (t) => padL + (t / 3600) * (W - padL - padR);
  const y = (p) => padT + (1 - p) * (H - padT - padB);
  const pts = lineOf(game);
  const d = pts.map(([t, p], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(p).toFixed(1)}`).join(" ");
  const area = `${d} L${x(3600)},${y(0.5)} L${x(0)},${y(0.5)} Z`;
  const id = `wc-${game.year}-${compact ? "s" : "b"}`;
  const lo = low ? lowOf(game) : null;
  const fs = compact ? 0 : 20;
  return (
    <Box w="100%" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ display: "block", fontFamily: "inherit" }}>
        <defs>
          <clipPath id={`${id}-top`}><rect x={0} y={0} width={W} height={y(0.5)} /></clipPath>
          <clipPath id={`${id}-bot`}><rect x={0} y={y(0.5)} width={W} height={H} /></clipPath>
        </defs>
        {[1, 2, 3].map((q) => <line key={q} x1={x(q * QUARTER)} x2={x(q * QUARTER)} y1={padT} y2={H - padB} stroke={fg(0.12)} strokeWidth={1.5} />)}
        {[0.25, 0.75].map((p) => <line key={p} x1={padL} x2={W - padR} y1={y(p)} y2={y(p)} stroke={fg(0.07)} strokeWidth={1} />)}
        <path d={area} fill={inkOf(SOU)} fillOpacity={0.42} clipPath={`url(#${id}-top)`} />
        <path d={area} fill={inkOf(GRAM)} fillOpacity={0.42} clipPath={`url(#${id}-bot)`} />
        <line x1={padL} x2={W - padR} y1={y(0.5)} y2={y(0.5)} stroke={fg(0.4)} strokeWidth={1.5} />
        <path d={d} fill="none" stroke={pal.ink} strokeWidth={compact ? 2.5 : 3.5} strokeLinejoin="round" />
        {!compact && (
          <g style={{ fontSize: `${fs}px`, fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {[1, 2, 3, 4].map((q) => <text key={q} x={x((q - 0.5) * QUARTER)} y={H - 12} textAnchor="middle" fill={fg(0.55)}>Q{q}</text>)}
            <image href={teamLogo(SOU)} x={10} y={padT + 6} width={44} height={44} />
            <text x={62} y={padT + 26} fill={inkOf(SOU)}>{nameOf(SOU)}</text>
            <text x={62} y={padT + 48} fill={fg(0.55)} style={{ fontSize: `${fs * 0.8}px` }}>ahead</text>
            <image href={teamLogo(GRAM)} x={10} y={H - padB - 50} width={44} height={44} />
            <text x={62} y={H - padB - 30} fill={inkOf(GRAM)}>{nameOf(GRAM)}</text>
            <text x={62} y={H - padB - 8} fill={fg(0.55)} style={{ fontSize: `${fs * 0.8}px` }}>ahead</text>
            <text x={padL - 12} y={y(0.5) + 7} textAnchor="end" fill={fg(0.5)}>50%</text>
          </g>
        )}
        {lo && (() => {
          const ink = inkOf(game.winner);
          const r = compact ? 7 : 11;
          const up = lo.p > 0.5;
          const fsz = compact ? 24 : 26;
          // Under (or over) the dot, unless that runs off the chart: then beside it, on the roomier side.
          const ty0 = y(lo.p) + (up ? -(r + 10) : r + fsz + 6);
          const fits = ty0 - fsz > 0 && ty0 < H - 2;
          const right = x(lo.t) < W / 2;
          const tx = fits ? Math.min(Math.max(x(lo.t), padL + 60), W - padR - 60) : x(lo.t) + (right ? r + 6 : -(r + 6));
          const ty = fits ? ty0 : y(lo.p) + fsz * 0.35;
          return (
            <g>
              <circle cx={x(lo.t)} cy={y(lo.p)} r={r} fill={pal.panel} stroke={ink} strokeWidth={compact ? 3 : 4} />
              <text x={tx} y={ty} textAnchor={fits ? "middle" : right ? "start" : "end"} fill={ink} stroke={pal.panel} strokeWidth={compact ? 6 : 8} paintOrder="stroke"
                style={{ fontSize: `${fsz}px`, fontWeight: 950, fontStyle: "italic" }}>{Math.round(lo.v * 100)}%</text>
            </g>
          );
        })()}
        {marks.map((m) => (
          <g key={m.n} transform={`translate(${x(m.t)},${y(m.p)})`}>
            <circle r={19} fill={inkOf(m.team)} stroke={pal.panel} strokeWidth={4} />
            <text y={8} textAnchor="middle" fill={textOn(inkOf(m.team))} style={{ fontSize: "22px", fontWeight: 950 }}>{m.n}</text>
          </g>
        ))}
      </svg>
    </Box>
  );
};

// A numbered moment under a finish chart.
export const Moment = ({ pal, n, when, team, text }) => {
  const fg = fgOf(pal);
  return (
    <Flex gap="1rem" bg={pal.panel} px="1.5rem" py="1.25rem" borderTop={`0.375rem solid ${inkOf(team)}`} minW={0}>
      <Flex flexShrink={0} w="2.75rem" h="2.75rem" borderRadius="full" bg={inkOf(team)} align="center" justify="center">
        <Text fontSize="1.5rem" fontWeight="950" color={textOn(inkOf(team))}>{n}</Text>
      </Flex>
      <Box minW={0}>
        <Flex align="center" gap="0.5rem" mb="0.375rem">
          <Logo id={team} size={1.5} />
          <Text fontSize="1rem" color={fg(0.6)} {...caps}>{when}</Text>
        </Flex>
        <Text fontSize="1.375rem" fontWeight="800" lineHeight={1.3}>{text}</Text>
      </Box>
    </Flex>
  );
};

// Where a numbered dot sits: game time from quarter and clock, then the win chance at that snap. pick: "next" (the
// first snap after the play), "min" or "max" (Southern's chance among snaps at that clock), "end" (the final).
export const tOf = (q, clock) => {
  const [m, s] = clock.split(":").map(Number);
  return (q - 1) * 900 + (900 - (m * 60 + s));
};
export const markAt = (game, n, q, clock, pick = "next") => {
  const t = tOf(q, clock);
  if (pick === "end") return { n, t: Math.min(3600, t + 4), p: game.winner === SOU ? 1 : 0 };
  const same = game.wp.filter((w) => w[0] === t);
  const w = pick === "min" && same.length ? same.reduce((a, b) => (b[1] < a[1] ? b : a))
    : pick === "max" && same.length ? same.reduce((a, b) => (b[1] > a[1] ? b : a))
    : game.wp.find((x) => x[0] > t) ?? game.wp[game.wp.length - 1];
  return { n, t, p: w[1] };
};
