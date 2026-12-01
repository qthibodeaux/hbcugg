import { Box, Grid, Text } from "@chakra-ui/react";
import {
  Frame, Panel, Label, Board, PersonLead, Logo, Scatter, Hero, fgOf, tab, inkOf,
  T, rowsOf, short, f1, sg1, p0, LEAD,
} from "./qbKit";

// ─────────────────────────────────────────────────────────────────────────────
// Quarterbacks > Legs: what the QB adds to the run game. There is no scramble flag, so every QB carry is a
// run, designed or not; sacks are not runs.
// ─────────────────────────────────────────────────────────────────────────────

const G = "Legs";

// ── 1. QB runners ──
const Runners = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline="Dual | Threats">
    <Panel pal={pal}>
      <Board pal={pal} grid rows={rowsOf("runners")} lead={PersonLead(pal)} leadW={LEAD} rowH="3.5rem" cols={[
        { h: "Carries", w: "5.5rem", v: (r) => r.car, align: "center" },
        { h: "Yards", w: "5.5rem", v: (r) => r.yds, align: "center" },
        { h: "Per carry", w: "6rem", v: (r) => r.ypc, f: f1, heat: "max" },
        { h: "Success", w: "6rem", v: (r) => r.succ, f: p0, heat: "max" },
        { h: "Rush EPA", w: "minmax(0, 1fr)", v: (r) => r.epa, f: sg1, bar: "div" },
        { h: "TD", w: "4rem", v: (r) => r.td, align: "center" },
        { h: "10+ runs", w: "5.5rem", v: (r) => r["10_plus_runs"], align: "center", heat: "max" },
        { h: "Long", w: "4.5rem", v: (r) => r.long, align: "center" },
      ]} />
    </Panel>
  </Frame>
);

// ── 2. Passing against running ──
const PassRun = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline="Rushing EPA x | Passing EPA">
    <Scatter pal={pal} rows={rowsOf("total_both")} x={(r) => r.epa} y={(r) => r.rush_epa} xf={sg1} yf={sg1} h={48} betterX={1} betterY={1}
      xLabel="Passing EPA, season" yLabel="Rushing EPA, season" hot={["Jaylon Tolbert", "Cam'Ron McCoy", "Aaron Frye", "Joshua Brown", "Tevin Carter"]} />
  </Frame>
);

// ── 3. Rushing moves the order ──
const Slope = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = rowsOf("total_both");
  const n = rows.length;
  const rowH = 2.75;
  const side = (r, rank, right) => (
    <Box key={`${r.qb}-${right}`} position="absolute" top={`${(rank - 1) * rowH}rem`} h={`${rowH}rem`} left={0} right={0} display="flex" alignItems="center" gap="0.625rem" flexDirection={right ? "row" : "row-reverse"}>
      <Text fontSize="1.125rem" fontWeight="900" color={fg(0.45)} w="2rem" textAlign={right ? "left" : "right"} {...tab}>{rank}</Text>
      <Logo id={r.team} size={1.875} />
      <Text fontSize="1.1875rem" fontWeight={Math.abs(r.moved) >= 4 ? "950" : "800"} color={Math.abs(r.moved) >= 4 ? inkOf(r.team) : pal.ink} textTransform="uppercase" whiteSpace="nowrap">{short(r.qb)}</Text>
    </Box>
  );
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Running moves | the order">
      <Panel pal={pal}>
        <Grid templateColumns="20rem minmax(0, 1fr) 20rem" mb="1rem">
          <Label pal={pal} textAlign="right">Passing EPA rank</Label>
          <Box />
          <Label pal={pal}>Passing and running rank</Label>
        </Grid>
        <Grid templateColumns="20rem minmax(0, 1fr) 20rem" h={`${n * rowH}rem`}>
          <Box position="relative">{rows.map((r) => side(r, r.pass_rank, false))}</Box>
          <Box position="relative">
            <svg width="100%" height="100%" viewBox={`0 0 100 ${n * 10}`} preserveAspectRatio="none" style={{ display: "block" }}>
              {rows.map((r) => {
                const big = Math.abs(r.moved) >= 4;
                return (
                  <line key={r.qb} x1="2" x2="98" y1={(r.pass_rank - 0.5) * 10} y2={(r.total_rank - 0.5) * 10}
                    stroke={big ? (r.moved > 0 ? pal.up : pal.down) : `rgba(${pal.fg}, 0.22)`} strokeWidth={big ? 4 : 2} vectorEffect="non-scaling-stroke" />
                );
              })}
            </svg>
          </Box>
          <Box position="relative" pl="0.75rem">{rows.map((r) => side(r, r.total_rank, true))}</Box>
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── 4. Part of the run game ──
const RunShare = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const brown = rowsOf("run_share")[0];
  const runner = T.runners.find((r) => r.qb === brown.qb);
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Importance in | Run Game">
      <Hero pal={pal} r={brown} value={p0(brown.share_of_rush_yds)} label="Of his team's rush yards">
        <Text fontSize="1.5rem" fontWeight="800" color={fg(0.75)} mt="1rem" {...tab}>{p0(brown.share_of_carries)} of the carries · {runner?.td} rushing TD · {p0(brown["3rd_per_4th_conv"])} on 3rd and 4th down runs</Text>
      </Hero>
      <Panel pal={pal}>
        <Board pal={pal} grid rows={rowsOf("run_share")} lead={PersonLead(pal)} leadW={LEAD} rowH="3.25rem" cols={[
          { h: "Share of carries", w: "minmax(0, 1fr)", v: (r) => r.share_of_carries, f: p0, bar: "pos", ink: (r) => inkOf(r.team) },
          { h: "Share of rush yards", w: "minmax(0, 1fr)", v: (r) => r.share_of_rush_yds, f: p0, bar: "pos", ink: (r) => inkOf(r.team) },
          { h: "Success", w: "6rem", v: (r) => r.succ, f: p0, heat: "max" },
          { h: "vs other runners", w: "minmax(0, 1fr)", v: (r) => r.succ_vs_team_non_qb, f: (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v * 100).toFixed(1)}`, bar: "div" },
          { h: "3rd and 4th", w: "7rem", v: (r) => (r["3rd_per_4th_car"] ? `${Math.round(r["3rd_per_4th_conv"] * r["3rd_per_4th_car"])} of ${r["3rd_per_4th_car"]}` : null), align: "center" },
        ]} />
      </Panel>
    </Frame>
  );
};

export const LEGS_POSTERS = [
  { id: "runners", chip: "Dual Threats", Poster: Runners },
  { id: "arm-legs", chip: "Rushing EPA x Passing EPA", Poster: PassRun },
  { id: "order", chip: "Running Moves the Order", Poster: Slope },
  { id: "run-share", chip: "Importance in Run Game", Poster: RunShare },
];
