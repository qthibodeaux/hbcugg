import { Box, Grid, Text } from "@chakra-ui/react";
import {
  DATA, Frame, Panel, Big, Board, PersonLead, Scatter, Hero, fgOf, caps, tab, inkOf,
  T, rowsOf, sortBy, f1, sg1, sg3, p0, p1, LEAD,
} from "./qbKit";

// ─────────────────────────────────────────────────────────────────────────────
// Quarterbacks > The Leaderboard: the real board (EPA per dropback), total EPA, Tolbert's season on one
// poster, and touchdowns against interceptions.
// ─────────────────────────────────────────────────────────────────────────────

const G = "The Leaderboard";
const BOARD = rowsOf("board");
const TOLBERT = BOARD.find((r) => r.qb === "Jaylon Tolbert");

// ── 1. The real leaderboard ──
const RealBoard = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline="The QB | Leaderboard">
    <Panel pal={pal}>
      <Board pal={pal} grid rows={BOARD} lead={PersonLead(pal)} leadW={LEAD} rowH="3.375rem" fs="1.3125rem" headFs="0.8125rem" cols={[
        { h: "DB", w: "4.25rem", v: (r) => r.db },
        { h: "EPA / dropback", w: "minmax(0, 1fr)", v: (r) => r.epa_per_db, f: sg3, bar: "div" },
        { h: "Success", w: "5.75rem", v: (r) => r.succ, f: p0, heat: "max" },
        { h: "Yds / DB", w: "5.5rem", v: (r) => r.yds_per_db, f: f1, heat: "max" },
        { h: "Cmp %", w: "5.5rem", v: (r) => r.cmp_pct, f: p0, heat: "max" },
        { h: "TD", w: "3.75rem", v: (r) => r.td, align: "center", heat: "max" },
        { h: "INT", w: "3.75rem", v: (r) => r.int, align: "center", heat: "min" },
        { h: "Sack %", w: "5.5rem", v: (r) => r.sk_pct, f: p1, heat: "min" },
      ]} />
    </Panel>
  </Frame>
);

// ── 2. Total EPA ──
const TotalEpa = ({ pal, innerRef }) => {
  const rows = rowsOf("total_epa");
  const [top, ...rest] = rows;
  const nextThree = rest.slice(0, 3).reduce((s, r) => s + r.epa, 0);
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Volume and quality | together">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.5rem">
        <Panel pal={pal} borderTop={`0.375rem solid ${inkOf(top.team)}`}>
          <Big pal={pal} value={sg1(top.epa)} label={`${top.qb}, total EPA`} ink={inkOf(top.team)} size={6} />
        </Panel>
        <Panel pal={pal}>
          <Big pal={pal} value={sg1(nextThree)} label={`The next three combined: ${rest.slice(0, 3).map((r) => r.qb.split(" ").slice(-1)[0]).join(", ")}`} size={6} />
        </Panel>
      </Grid>
      <Panel pal={pal}>
        <Board pal={pal} rows={rows} lead={PersonLead(pal)} leadW="minmax(0, 0.8fr)" rowH="3.5rem" cols={[
          { h: "Dropbacks", w: "7rem", v: (r) => r.db },
          { h: "EPA / DB", w: "7rem", v: (r) => r.epa_per_db, f: sg3 },
          { h: "Total EPA", w: "minmax(0, 1.4fr)", v: (r) => r.epa, f: sg1, bar: "div", ink: (r) => (r.epa >= 0 ? inkOf(r.team) : pal.down) },
        ]} />
      </Panel>
    </Frame>
  );
};

// ── 3. Tolbert ──
const Tolbert = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const ink = inkOf(TOLBERT.team);
  const third = T.third.find((r) => r.qb === TOLBERT.qb);
  const deep = T.best_band.find((r) => r.qb === TOLBERT.qb && r.depth === "deep");
  const shortB = T.best_band.find((r) => r.qb === TOLBERT.qb && r.depth === "short");
  const wpa = sortBy(T.wpa, (r) => r.wpa);
  const late = T.late_close.find((r) => r.qb === TOLBERT.qb);
  const next = BOARD[1];
  const tile = (value, label, sub) => (
    <Panel pal={pal} gap="0.5rem" borderTop={`0.375rem solid ${ink}`}>
      <Text fontSize="4.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} color={ink} {...tab}>{value}</Text>
      <Text fontSize="1.25rem" color={fg(0.85)} {...caps}>{label}</Text>
      {sub && <Text fontSize="1.25rem" fontWeight="700" color={fg(0.6)} lineHeight={1.25}>{sub}</Text>}
    </Panel>
  );
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="A different | league" headInk={ink}>
      <Hero pal={pal} r={TOLBERT} value={sg3(TOLBERT.epa_per_db)} label="EPA per dropback">
        <Text fontSize="1.5rem" fontWeight="800" color={fg(0.75)} mt="1rem" {...tab}>Next best: {next.qb}, {sg3(next.epa_per_db)}</Text>
      </Hero>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.5rem">
        {tile(`${TOLBERT.td} to ${TOLBERT.int}`, "Touchdowns to interceptions")}
        {tile(f1(TOLBERT.yds_per_db), "Yards per dropback")}
        {tile(sg1(wpa[0].wpa), "Win chance added", `Next: ${wpa[1].qb}, ${sg1(wpa[1].wpa)}`)}
        {tile(p0(third["7_plus_conv"]), "3rd and 7 or more", `${Math.round(third["7_plus_conv"] * third["7_plus_att"])} of ${third["7_plus_att"]}. League: ${p0(DATA.league.third_long)}`)}
        {tile(p1(deep.cmp), "Deep balls completed", `${deep.att} attempts, ${sg1(deep.epa)} EPA each`)}
        {tile(p1(shortB.cmp), "Short throws completed", `${shortB.att} attempts`)}
      </Grid>
      <Panel pal={pal} direction="row" align="center" gap="2.5rem" borderLeft={`0.5rem solid ${pal.down}`}>
        <Box>
          <Text fontSize="4.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} {...tab}>{sg3(late.epa_per_db)}</Text>
          <Text fontSize="1.125rem" color={fg(0.65)} mt="0.5rem" {...caps}>EPA per dropback</Text>
        </Box>
        <Box flex="1">
          <Text fontSize="2rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05}>The one soft spot: 4th quarter, one score game</Text>
          <Text fontSize="1.375rem" fontWeight="700" color={fg(0.7)} mt="0.5rem" lineHeight={1.3}>4th quarter or overtime, within 8 points. {late.db} dropbacks, {sg3(late.vs_season)} from his season.</Text>
        </Box>
      </Panel>
    </Frame>
  );
};

// ── 4. Touchdowns against interceptions ──
const TdInt = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline="Touchdowns | vs interceptions">
    <Scatter pal={pal} rows={rowsOf("td_int")} x={(r) => r.int_pct} y={(r) => r.td_pct} xf={p1} yf={p1} h={46} betterX={-1} betterY={1}
      xLabel="Interception rate" yLabel="Touchdown rate" hot={["Jaylon Tolbert", "Armond Parker", "Christian Johnson", "Garrison Davis", "Da'Jean Golmond"]} />
  </Frame>
);

export const BOARD_POSTERS = [
  { id: "real-board", chip: "QB Leaderboard", Poster: RealBoard },
  { id: "total-epa", chip: "Total EPA", Poster: TotalEpa },
  { id: "tolbert", chip: "Tolbert", Poster: Tolbert },
  { id: "td-int", chip: "TD vs INT", Poster: TdInt },
];
