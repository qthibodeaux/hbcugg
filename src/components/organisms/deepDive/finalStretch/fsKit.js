import { Box, Grid, Text } from "@chakra-ui/react";
import { Frame as StFrame, Panel, Label, Big, Board, PersonLead, TeamLead, Logo, fgOf, caps, tab, nameOf, inkOf, dash, f1, f2, sg1, sg2, sg3, p0, p1 } from "../specialTeams/stKit";
import { teamMeta } from "../../../game/export/exportData";
import DATA from "../../../../data/finalStretch2026.json";
import { buildScatterZones, ScatterZones, placeScatterLabels, AverageLines } from "../../../molecules/charts/scatterZones";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Final Stretch: the shared parts. How every team finished, Weeks 8 to 12 (games from Oct 19
// on). Every number is the backend's final stretch exploration (zThinking/explorations/2026-11-23_final_stretch:
// FINAL_STRETCH.md, MORE_TABLES.md, LEADERS.md, IMPACT.md and output/final_stretch_2026.json, corrected 2026-11-24), copied into
// src/data/finalStretch2026.json with our team ids. Computed for the dive, not published. Games between two of the 18
// only, garbage time in. No before and after: the MEAC had 0 to 2 such games before Oct 19, so the backend withdrew it.
// ─────────────────────────────────────────────────────────────────────────────

export { DATA, Panel, Label, Big, Board, PersonLead, TeamLead, Logo, fgOf, caps, tab, nameOf, inkOf, dash, f1, f2, sg1, sg2, sg3, p0, p1 };
export const POSTER_W_REM = 87.5;
export const TEAMS = DATA.teams.map((t) => ({ ...t, id: t.team_id }));
export const M = DATA.more;
export const L = DATA.leaders;
export const LEAD = "19rem";

export const off = (t, k) => t.stretch?.offense?.[k] ?? null;
export const def = (t, k) => t.stretch?.defense?.[k] ?? null;
export const sortBy = (rows, get, dir = -1) => [...rows].sort((a, b) => dir * ((get(a) ?? -1e9) - (get(b) ?? -1e9)));
// Players as the leads read them.
export const person = (r) => ({ ...r, id: r.team, name: r.player });

export const Frame = ({ group, ...props }) => (
  <StFrame {...props} tag={`${DATA.season} · Final Stretch · Weeks 8 to 12 · ${group}`} />
);

// A team lead with the abbreviation (ALCN, PVAMU), for boards drawn at half width. teams.json `shortName`, not
// `bannerShort` (Alcorn's banner short is "ASU", which reads as Bama State).
export const AbbrLead = (pal) => (r, i) => (
  <Box display="flex" alignItems="center" gap="0.75rem" minW={0}>
    <Text w="1.75rem" fontSize="1.125rem" fontWeight="900" color={fgOf(pal)(0.45)} textAlign="right" {...tab}>{i + 1}</Text>
    <Logo id={r.id} size={2.25} />
    <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1} whiteSpace="nowrap">{teamMeta(r.id)?.shortName ?? r.id}</Text>
  </Box>
);

// A scatter of team logos. `invertY` puts lower values on top (a defense, where less allowed is better). The cross
// lines: zero when zero is on the axis, else the average of the 18. Zones: molecules/charts/scatterZones.js.
export const Scatter = ({ pal, rows, x, y, xLabel, yLabel, xf = sg2, yf = sg2, h = 46, invertY = false, betterX = 1, betterY = null, bands = true, label = (r) => nameOf(r.id), hot = [], plotW = 71.5, mixed = null }) => {
  const fg = fgOf(pal);
  const pts = rows.filter((r) => typeof x(r) === "number" && typeof y(r) === "number");
  const span = (vals) => {
    const lo = Math.min(...vals), hi = Math.max(...vals), d = hi - lo || 1;
    return [lo - d * 0.1, hi + d * 0.1];
  };
  const [x0, x1] = span(pts.map(x));
  const [y0, y1] = span(pts.map(y));
  const px = (v) => ((v - x0) / (x1 - x0)) * 100;
  // The average lines: the average of the teams shown.
  const mean = (f) => pts.reduce((a, r) => a + f(r), 0) / (pts.length || 1);
  const xMid = mean(x);
  const yMid = mean(y);
  const py = (v) => (invertY ? ((v - y0) / (y1 - y0)) * 100 : 100 - ((v - y0) / (y1 - y0)) * 100);
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const tick = { fontSize: "1rem", fontWeight: "800", color: fg(0.5), ...tab };
  // Exceptional / good / average / not good (molecules/charts/scatterZones.js).
  const zones = bands ? buildScatterZones({ points: pts.map((r) => ({ x: x(r), y: y(r) })), domain: { x0, x1, y0, y1 }, to: (vx, vy) => [px(vx), py(vy)], betterX, betterY: betterY ?? (invertY ? -1 : 1), midX: xMid, midY: yMid, aspect: plotW / h, mixed }) : [];
  // Names placed so they don't collide (hot teams first, so they get the best spots).
  const isHot = (r) => hot.includes(r.id);
  const marks = [...pts].sort((a, b) => isHot(b) - isHot(a)).map((r) => ({ key: r.id, r, x: px(x(r)), y: py(y(r)) }));
  const spots = placeScatterLabels({ marks, plotW, plotH: h, logo: (m) => (isHot(m.r) ? 3.25 : 2.5), size: (m) => { const f = isHot(m.r) ? 1.375 : 1.0625; return { w: String(label(m.r)).length * f * 0.7, h: f * 1.25 }; } });
  const yAt = (t) => (invertY ? y0 + (y1 - y0) * t : y1 - (y1 - y0) * t);
  return (
    <Panel pal={pal} pt="1.25rem" flex="1">
      <Label pal={pal} mb="1rem">{yLabel}</Label>
      <Grid templateColumns="5.5rem minmax(0, 1fr)" templateRows={`${h}rem 3rem`}>
        <Box position="relative">
          {ticks.map((t) => <Text key={t} position="absolute" right="0.75rem" top={`${t * 100}%`} transform="translateY(-50%)" {...tick}>{yf(yAt(t))}</Text>)}
        </Box>
        <Box position="relative" borderLeft={`0.125rem solid ${fg(0.3)}`} borderBottom={`0.125rem solid ${fg(0.3)}`}>
          <ScatterZones zones={zones} pal={pal} />
          {ticks.slice(0, 4).map((t) => <Box key={t} position="absolute" left={0} right={0} top={`${t * 100}%`} h="0.0625rem" bg={fg(0.07)} />)}
          <AverageLines x={px(xMid)} y={py(yMid)} pal={pal} />
          {pts.map((r) => (
            <Box key={r.id} position="absolute" left={`${px(x(r))}%`} top={`${py(y(r))}%`} transform="translate(-50%, -50%)" zIndex={isHot(r) ? 2 : 1}>
              <Logo id={r.id} size={isHot(r) ? 3.25 : 2.5} />
            </Box>
          ))}
          {pts.map((r) => {
            const on = isHot(r);
            const sp = spots[r.id];
            return (
              <Text key={`${r.id}-l`} position="absolute" left={`${sp.left}%`} top={`${sp.top}%`} zIndex={3} lineHeight={1.25}
                fontSize={on ? "1.375rem" : "1.0625rem"} fontWeight={on ? "950" : "800"} color={on ? inkOf(r.id) : fg(0.78)} whiteSpace="nowrap" textTransform="uppercase"
                style={{ textShadow: `0 0 0.25rem ${pal.panel}, 0 0 0.25rem ${pal.panel}` }}>{label(r)}</Text>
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
