import { Box, Grid, Text } from "@chakra-ui/react";
import { Frame as StFrame, Panel, Label, Big, Board, PersonLead, Logo, Tiles, Fact, fgOf, caps, tab, nameOf, inkOf, dash, f1, sg1, sg2, sg3, p0, p1, int } from "../specialTeams/stKit";
import DATA from "../../../../data/qbDive2026W11.json";
import { buildScatterZones, ScatterZones, placeScatterLabels, AverageLines } from "../../../molecules/charts/scatterZones";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Quarterbacks: the shared parts. Posters are 87.5rem wide like the other dives.
// Every number is the backend's published passing production (stats/production/passing/2026.json, through
// Week 11, garbage time in), the box line from stats/counting/player_2026.json and each passer's grid from his
// profile, copied into src/data/qbDive2026W11.json with our team ids (refresh: rebuild that copy, or move the
// dive to fetch the published files).
// Nothing here computes a stat: the posters only sort, join and draw the tables. Boards are the 22 QBs with
// 50+ dropbacks.
// ─────────────────────────────────────────────────────────────────────────────

export { DATA, Panel, Label, Big, Board, PersonLead, Logo, Tiles, Fact, fgOf, caps, tab, nameOf, inkOf, dash, f1, sg1, sg2, sg3, p0, p1, int };
export const POSTER_W_REM = 87.5;
// The name column: wide enough for the longest passer ("Cornelious Brown IV", which steps down a size).
export const LEAD = "21rem";
export const T = DATA.tables;

// A row with the parts every lead and chart reads: the team id and the passer's name.
export const qb = (r) => ({ ...r, id: r.team, name: r.qb });
export const rowsOf = (key) => (T[key] ?? []).map(qb);
// "J. Tolbert": short enough for a chart label, and the two Fryes and two Browns stay apart.
export const short = (name) => {
  const parts = String(name ?? "").replace(/,? (Jr\.|Sr\.|II|III|IV)$/, "").split(" ");
  return parts.length > 1 ? `${parts[0][0]}. ${parts.slice(1).join(" ")}` : name;
};
export const byQb = (key) => Object.fromEntries((T[key] ?? []).map((r) => [r.qb, r]));
export const sortBy = (rows, get, dir = -1) => [...rows].sort((a, b) => dir * ((get(a) ?? -1e9) - (get(b) ?? -1e9)));
export const DOWN = ["", "1st", "2nd", "3rd", "4th"];

export const Frame = ({ group, ...props }) => (
  <StFrame {...props} tag={`${DATA.season} · Through Week ${DATA.week} · Quarterbacks · ${group}`} />
);

// A scatter of logos: x and y read from each row, a short name beside each logo. `hot` names the rows
// that get a bigger, team colored label. Zero lines show when zero is inside the range.
// `betterX` / `betterY` (1 higher is better, -1 lower is better) turn on the exceptional / good / average / not good
// zones (molecules/charts/scatterZones.js). A style chart (how far he throws) passes neither and gets none.
export const Scatter = ({ pal, rows, x, y, xLabel, yLabel, xf = f1, yf = f1, h = 50, hot = [], betterX = 0, betterY = 0, plotW = 71.5 }) => {
  const fg = fgOf(pal);
  const pts = rows.filter((r) => typeof x(r) === "number" && typeof y(r) === "number");
  const span = (vals) => {
    const lo = Math.min(...vals), hi = Math.max(...vals), d = hi - lo || 1;
    return [lo - d * 0.08, hi + d * 0.08];
  };
  const [x0, x1] = span(pts.map(x));
  const [y0, y1] = span(pts.map(y));
  const px = (v) => ((v - x0) / (x1 - x0)) * 100;
  const py = (v) => 100 - ((v - y0) / (y1 - y0)) * 100;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const tick = { fontSize: "1rem", fontWeight: "800", color: fg(0.5), ...tab };
  const xAvg = pts.reduce((a, r) => a + x(r), 0) / (pts.length || 1);
  const yAvg = pts.reduce((a, r) => a + y(r), 0) / (pts.length || 1);
  const zones = buildScatterZones({ points: pts.map((r) => ({ x: x(r), y: y(r) })), domain: { x0, x1, y0, y1 }, to: (vx, vy) => [px(vx), py(vy)], betterX, betterY, midX: xAvg, midY: yAvg, aspect: plotW / h });
  // Names placed so they don't collide (hot passers first, so they get the best spots).
  const keyOf = (r) => `${r.qb}-${r.team}`;
  const isHot = (r) => hot.includes(r.qb);
  const marks = [...pts].sort((a, b) => isHot(b) - isHot(a)).map((r) => ({ key: keyOf(r), r, x: px(x(r)), y: py(y(r)) }));
  const spots = placeScatterLabels({ marks, plotW, plotH: h, logo: (m) => (isHot(m.r) ? 3.25 : 2.5), size: (m) => { const f = isHot(m.r) ? 1.375 : 1.0625; return { w: short(m.r.qb).length * f * 0.72, h: f * 1.25 }; } });
  return (
    <Panel pal={pal} pt="1.25rem">
      <Label pal={pal} mb="1rem">{yLabel}</Label>
      <Grid templateColumns="5.5rem minmax(0, 1fr)" templateRows={`${h}rem 3rem`}>
        <Box position="relative">
          {ticks.map((t) => (
            <Text key={t} position="absolute" right="0.75rem" top={`${t * 100}%`} transform="translateY(-50%)" {...tick}>{yf(y1 - (y1 - y0) * t)}</Text>
          ))}
        </Box>
        <Box position="relative" borderLeft={`0.125rem solid ${fg(0.3)}`} borderBottom={`0.125rem solid ${fg(0.3)}`}>
          <ScatterZones zones={zones} pal={pal} />
          {ticks.slice(0, 4).map((t) => <Box key={t} position="absolute" left={0} right={0} top={`${t * 100}%`} h="0.0625rem" bg={fg(0.07)} />)}
          <AverageLines x={px(xAvg)} y={py(yAvg)} pal={pal} />
          {pts.map((r) => (
            <Box key={keyOf(r)} position="absolute" left={`${px(x(r))}%`} top={`${py(y(r))}%`} transform="translate(-50%, -50%)" zIndex={isHot(r) ? 2 : 1}>
              <Logo id={r.team} size={isHot(r) ? 3.25 : 2.5} />
            </Box>
          ))}
          {pts.map((r) => {
            const on = isHot(r);
            const sp = spots[keyOf(r)];
            return (
              <Text key={`${keyOf(r)}-l`} position="absolute" left={`${sp.left}%`} top={`${sp.top}%`} zIndex={3} lineHeight={1.25}
                fontSize={on ? "1.375rem" : "1.0625rem"} fontWeight={on ? "950" : "800"} color={on ? inkOf(r.team) : fg(0.78)} whiteSpace="nowrap" textTransform="uppercase" letterSpacing="0.02em"
                style={{ textShadow: `0 0 0.25rem ${pal.panel}, 0 0 0.25rem ${pal.panel}` }}>{short(r.qb)}</Text>
            );
          })}
        </Box>
        <Box />
        <Box position="relative">
          {ticks.map((t) => (
            <Text key={t} position="absolute" top="0.625rem" left={`${t * 100}%`} transform={t === 0 ? "none" : t === 1 ? "translateX(-100%)" : "translateX(-50%)"} {...tick}>{xf(x0 + (x1 - x0) * t)}</Text>
          ))}
        </Box>
      </Grid>
      <Label pal={pal} textAlign="right" mt="0.5rem">{xLabel}</Label>
    </Panel>
  );
};

// A board of passers in one situation against their own season: EPA per dropback there, how far that is
// from the season, then the line. Used by the two minute drill, the opening drive, the drive after a
// giveaway and the late and close games.
export const VsSeasonBoard = ({ pal, rows }) => (
  <Panel pal={pal}>
    <Board pal={pal} grid rows={sortBy(rows, (r) => r.epa_per_db)} lead={PersonLead(pal)} leadW={LEAD} rowH="3.5rem" fs="1.375rem" cols={[
      { h: "DB", w: "4.5rem", v: (r) => r.db },
      { h: "EPA / DB", w: "minmax(0, 1fr)", v: (r) => r.epa_per_db, f: sg3, bar: "div" },
      { h: "vs his season", w: "minmax(0, 1fr)", v: (r) => r.vs_season, f: sg3, bar: "div" },
      { h: "Success", w: "6.5rem", v: (r) => r.succ, f: p0, heat: "max" },
      { h: "Yds / DB", w: "6rem", v: (r) => r.yds_per_db, f: f1, heat: "max" },
      { h: "TD", w: "4rem", v: (r) => r.td, align: "center" },
      { h: "INT", w: "4rem", v: (r) => r.int, align: "center" },
    ]} />
  </Panel>
);

// Shaded cell: green for good, red for bad, by how far the value is from zero (or a mid point).
export const shade = (pal, v, mid = 0, span = 1) => {
  if (typeof v !== "number") return "transparent";
  const t = Math.max(-1, Math.min(1, (v - mid) / span));
  return `color-mix(in srgb, ${t >= 0 ? pal.up : pal.down} ${Math.round(Math.abs(t) * 70)}%, transparent)`;
};

// A face card for one passer: logo, name, team, and a big number.
export const Hero = ({ pal, r, value, label, children }) => {
  const fg = fgOf(pal);
  const ink = inkOf(r.team);
  return (
    <Panel pal={pal} direction="row" align="center" gap="2.5rem" borderTop={`0.375rem solid ${ink}`}>
      <Logo id={r.team} size={8} />
      <Box flex="1" minW={0}>
        <Text fontSize="3.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{r.qb}</Text>
        <Text fontSize="1.375rem" fontWeight="800" color={fg(0.7)} mt="0.5rem" {...caps}>{nameOf(r.team)}</Text>
        {children}
      </Box>
      {value != null && (
        <Box textAlign="right">
          <Text fontSize="8rem" fontWeight="950" fontStyle="italic" lineHeight={0.85} color={ink} {...tab}>{value}</Text>
          <Text fontSize="1.25rem" fontWeight="900" color={fg(0.7)} {...caps}>{label}</Text>
        </Box>
      )}
    </Panel>
  );
};
