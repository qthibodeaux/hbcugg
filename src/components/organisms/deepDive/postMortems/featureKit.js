import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Panel, RankChip, fgOf, caps, tab, inkOf, nameOf, teamLogo, textOn, plain, tidy } from "./pmKit";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: the parts the feature pages draw with. Each feature is designed for its team's own story; these are
// the charts they pick from:
//   Dots18     one measure, all 18 teams on a line, the team picked out (how far, not just which place)
//   Scatter18  two measures at once across the 18, the team picked out
//   RankWall   a column of ranks, when the ranks themselves are the story (ten #18s)
//   CarryBars  every carry by how far it went, the ones at zero or less in red
//   WinLine    one game's win chance, every snap, with numbered moments
// The 18's values come from the published team profiles (d.the18, keyed "unit.key"); best is always right or up.
// ─────────────────────────────────────────────────────────────────────────────

const valuesOf = (d, key) => (d.the18?.[key]?.values ?? []).filter((v) => v[1] != null);

export const Dots18 = ({ pal, d, k, fmt = (v) => tidy(v), H = 150 }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const vals = valuesOf(d, k);
  if (!vals.length) return null;
  const lower = d.the18[k].better === "lower";
  const nums = vals.map((v) => v[1]);
  const lo = Math.min(...nums), hi = Math.max(...nums);
  const W = 1200, pad = 60;
  const x = (v) => {
    const t = hi === lo ? 0.5 : (v - lo) / (hi - lo);
    return pad + (lower ? 1 - t : t) * (W - 2 * pad);
  };
  const me = vals.find((v) => v[0] === team);
  const y = H - 34;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
      <line x1={pad} x2={W - pad} y1={y} y2={y} stroke={fg(0.2)} strokeWidth={2} />
      <text x={pad} y={H - 6} fill={fg(0.5)} style={{ fontSize: "15px", fontWeight: 900, letterSpacing: "0.08em" }}>WORST</text>
      <text x={W - pad} y={H - 6} textAnchor="end" fill={fg(0.5)} style={{ fontSize: "15px", fontWeight: 900, letterSpacing: "0.08em" }}>BEST</text>
      {vals.filter((v) => v[0] !== team).map((v) => (
        <image key={v[0]} href={teamLogo(v[0])} x={x(v[1]) - 15} y={y - 15} width={30} height={30} opacity={0.55} />
      ))}
      {me && (
        <g>
          <line x1={x(me[1])} x2={x(me[1])} y1={y - 30} y2={y} stroke={inkOf(team)} strokeWidth={3} />
          <image href={teamLogo(team)} x={x(me[1]) - 30} y={y - 96} width={60} height={60} />
          <text x={x(me[1]) + 38} y={y - 58} fill={inkOf(team)} style={{ fontSize: "30px", fontWeight: 950, fontStyle: "italic" }}>{fmt(me[1])}</text>
        </g>
      )}
    </svg>
  );
};

export const Scatter18 = ({ pal, d, xk, yk, xLabel, yLabel, W = 760, H = 640 }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const xs = Object.fromEntries(valuesOf(d, xk).map((v) => [v[0], v[1]]));
  const ys = Object.fromEntries(valuesOf(d, yk).map((v) => [v[0], v[1]]));
  const ids = Object.keys(xs).filter((t) => ys[t] != null);
  if (!ids.length) return null;
  const pad = 70;
  const scale = (vals, better, a, b) => {
    const lo = Math.min(...vals), hi = Math.max(...vals);
    return (v) => { const t = hi === lo ? 0.5 : (v - lo) / (hi - lo); return a + (better === "lower" ? 1 - t : t) * (b - a); };
  };
  const sx = scale(ids.map((t) => xs[t]), d.the18[xk].better, pad, W - 24);
  const sy = scale(ids.map((t) => ys[t]), d.the18[yk].better, H - pad, 24);
  const mid = (vals) => { const s = [...vals].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
  const mx = sx(mid(ids.map((t) => xs[t]))), my = sy(mid(ids.map((t) => ys[t])));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
      <line x1={mx} x2={mx} y1={24} y2={H - pad} stroke={fg(0.18)} strokeDasharray="6 6" />
      <line x1={pad} x2={W - 24} y1={my} y2={my} stroke={fg(0.18)} strokeDasharray="6 6" />
      {ids.filter((t) => t !== team).map((t) => <image key={t} href={teamLogo(t)} x={sx(xs[t]) - 18} y={sy(ys[t]) - 18} width={36} height={36} opacity={0.6} />)}
      {xs[team] != null && (
        <g>
          <circle cx={sx(xs[team])} cy={sy(ys[team])} r={40} fill="none" stroke={inkOf(team)} strokeWidth={4} />
          <image href={teamLogo(team)} x={sx(xs[team]) - 30} y={sy(ys[team]) - 30} width={60} height={60} />
        </g>
      )}
      <text x={(pad + W) / 2} y={H - 22} textAnchor="middle" fill={fg(0.7)} style={{ fontSize: "19px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.06em" }}>{xLabel} →</text>
      <text x={22} y={(H - pad) / 2} textAnchor="middle" transform={`rotate(-90 22 ${(H - pad) / 2})`} fill={fg(0.7)} style={{ fontSize: "19px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.06em" }}>{yLabel} →</text>
    </svg>
  );
};

// A column of ranks: chip, measure, value, the 18's value.
export const RankWall = ({ pal, rows, label = {} }) => {
  const fg = fgOf(pal);
  return (
    <Box>
      {rows.map((r, i) => (
        <Grid key={r.metric + i} templateColumns="5rem minmax(0, 1fr) 6rem 6.5rem" columnGap="1rem" alignItems="center" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"}>
          <RankChip pal={pal} r={r} w="4.5rem" fs="1.5rem" />
          <Text fontSize="1.1875rem" fontWeight="850" lineHeight={1.15}>{label[r.metric] ?? plain(r.metric)}</Text>
          <Text fontSize="1.5rem" fontWeight="950" textAlign="right" {...tab}>{tidy(r.value)}</Text>
          <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.55)} textAlign="right" {...tab}>The 18: {tidy(r.league)}</Text>
        </Grid>
      ))}
    </Box>
  );
};

// Every carry, bucketed by yards gained.
const BUCKETS = [["Loss of 5+", (y) => y <= -5], ["Loss", (y) => y < 0 && y > -5], ["0", (y) => y === 0], ["1 to 3", (y) => y >= 1 && y <= 3], ["4 to 6", (y) => y >= 4 && y <= 6], ["7 to 9", (y) => y >= 7 && y <= 9], ["10 to 19", (y) => y >= 10 && y <= 19], ["20+", (y) => y >= 20]];
export const CarryBars = ({ pal, rushes, ink, h = "16rem" }) => {
  const fg = fgOf(pal);
  const counts = BUCKETS.map(([l, f], i) => ({ l, n: rushes.filter(f).length, bad: i <= 2 }));
  const max = Math.max(...counts.map((c) => c.n), 1);
  return (
    <Grid templateColumns={`repeat(${counts.length}, minmax(0, 1fr))`} gap="0.5rem" alignItems="end">
      {counts.map((c) => (
        <Flex key={c.l} direction="column" align="center" gap="0.375rem">
          <Text fontSize="1.375rem" fontWeight="950" {...tab}>{c.n}</Text>
          <Flex h={h} w="100%" align="flex-end"><Box w="100%" h={`${(c.n / max) * 100}%`} bg={c.bad ? pal.down : ink} opacity={c.bad ? 0.85 : 0.8} /></Flex>
          <Text fontSize="0.8125rem" color={fg(0.6)} textAlign="center" lineHeight={1.1} {...caps}>{c.l}</Text>
        </Flex>
      ))}
    </Grid>
  );
};

// One game's win chance (the team above the middle, the opponent below), with numbered moments.
// marks: [{ n, t, team, end }]; `end` puts the mark on the final.
export const WinLine = ({ pal, g, team, marks = [], W = 1232, H = 440, lowLabel = true }) => {
  const fg = fgOf(pal);
  const reg = g.wp.filter((w) => w[0] <= 3600);
  const end = 3600;
  const padL = 140, padR = 20, padT = 16, padB = 40;
  const x = (t) => padL + (Math.min(t, end) / end) * (W - padL - padR);
  const y = (p) => padT + (1 - p) * (H - padT - padB);
  const fin = g.result === "W" ? 1 : 0;
  const pts = [[0, reg[0][1]], ...reg, [end, fin]];
  const d = pts.map(([t, p], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(p).toFixed(1)}`).join(" ");
  const area = `${d} L${x(end)},${y(0.5)} L${x(0)},${y(0.5)} Z`;
  const low = reg.reduce((a, b) => (b[1] < a[1] ? b : a));
  const id = `fw-${g.id}`;
  const opp = g.opp_id;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
      <defs>
        <clipPath id={`${id}-t`}><rect x={0} y={0} width={W} height={y(0.5)} /></clipPath>
        <clipPath id={`${id}-b`}><rect x={0} y={y(0.5)} width={W} height={H} /></clipPath>
      </defs>
      {[1, 2, 3].map((q) => <line key={q} x1={x(q * 900)} x2={x(q * 900)} y1={padT} y2={H - padB} stroke={fg(0.12)} strokeWidth={1.5} />)}
      <path d={area} fill={inkOf(team)} fillOpacity={0.42} clipPath={`url(#${id}-t)`} />
      <path d={area} fill={inkOf(opp)} fillOpacity={0.42} clipPath={`url(#${id}-b)`} />
      <line x1={padL} x2={W - padR} y1={y(0.5)} y2={y(0.5)} stroke={fg(0.4)} strokeWidth={1.5} />
      <path d={d} fill="none" stroke={pal.ink} strokeWidth={3.5} strokeLinejoin="round" />
      <g style={{ fontSize: "19px", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.06em" }}>
        {[1, 2, 3, 4].map((q) => <text key={q} x={x((q - 0.5) * 900)} y={H - 10} textAnchor="middle" fill={fg(0.55)}>Q{q}</text>)}
        <image href={teamLogo(team)} x={8} y={padT + 6} width={42} height={42} />
        <text x={58} y={padT + 32} fill={inkOf(team)}>{nameOf(team)}</text>
        <image href={teamLogo(opp)} x={8} y={H - padB - 48} width={42} height={42} />
        <text x={58} y={H - padB - 20} fill={inkOf(opp)}>{nameOf(opp)}</text>
      </g>
      {lowLabel && g.result === "W" && (
        <g>
          <circle cx={x(low[0])} cy={y(low[1])} r={11} fill={pal.panel} stroke={inkOf(team)} strokeWidth={4} />
          <text x={x(low[0]) + 18} y={y(low[1]) + 9} fill={inkOf(team)} stroke={pal.panel} strokeWidth={8} paintOrder="stroke" style={{ fontSize: "28px", fontWeight: 950, fontStyle: "italic" }}>{Math.round(low[1] * 100)}%</text>
        </g>
      )}
      {marks.map((m) => {
        const t = m.end ? end : m.t;
        const p = m.end ? fin : (reg.find((w) => w[0] > m.t) ?? reg[reg.length - 1])[1];
        return (
          <g key={m.n} transform={`translate(${x(t)},${y(p)})`}>
            <circle r={18} fill={inkOf(m.team)} stroke={pal.panel} strokeWidth={4} />
            <text y={7} textAnchor="middle" fill={textOn(inkOf(m.team))} style={{ fontSize: "20px", fontWeight: 950 }}>{m.n}</text>
          </g>
        );
      })}
    </svg>
  );
};

export const Moment = ({ pal, n, when, team, text }) => {
  const fg = fgOf(pal);
  return (
    <Flex gap="0.875rem" bg={pal.bg} px="1.125rem" py="1rem" borderTop={`0.375rem solid ${inkOf(team)}`} minW={0}>
      <Flex flexShrink={0} w="2.25rem" h="2.25rem" borderRadius="full" bg={inkOf(team)} align="center" justify="center">
        <Text fontSize="1.25rem" fontWeight="950" color={textOn(inkOf(team))}>{n}</Text>
      </Flex>
      <Box minW={0}>
        <Text fontSize="0.875rem" color={fg(0.6)} mb="0.25rem" {...caps}>{when}</Text>
        <Text fontSize="1.125rem" fontWeight="800" lineHeight={1.3}>{text}</Text>
      </Box>
    </Flex>
  );
};

// A game told in full: the win chance line, its moments, the box score strip.
export const GameStory = ({ pal, d, g, moments, BoxStrip, H = 440, cols }) => {
  const team = d.team;
  return (
    <Panel pal={pal} gap="1rem">
      <WinLine pal={pal} g={g} team={team} H={H} marks={moments.map((m, i) => ({ n: i + 1, t: m.t, end: m.end, team: m.team }))} />
      <Grid templateColumns={`repeat(${cols ?? (moments.length > 4 ? 3 : moments.length)}, minmax(0, 1fr))`} gap="0.625rem">
        {moments.map((m, i) => <Moment key={i} pal={pal} n={i + 1} when={m.when} team={m.team} text={m.text} />)}
      </Grid>
      {BoxStrip && g.box && <BoxStrip pal={pal} g={g} team={team} />}
    </Panel>
  );
};
