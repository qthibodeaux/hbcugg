import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  DATA, Frame, Panel, Board, PersonLead, Logo, VsSeasonBoard, fgOf, caps, tab, inkOf, nameOf,
  T, rowsOf, sortBy, short, shade, DOWN, sg1, sg3, p0, dash, LEAD,
} from "./qbKit";

// ─────────────────────────────────────────────────────────────────────────────
// Quarterbacks > Situations and Clutch: 3rd down by distance, the red zone, the two minute drill, the
// opening drive, the drive after a giveaway; then win chance added, the biggest throws and the late and
// close games.
// ─────────────────────────────────────────────────────────────────────────────

const S = "Situations";
const C = "Clutch";

// A conversion cell: the rate shaded against the league, the attempts under it.
const ConvCell = ({ pal, rate, att, mid }) => {
  const fg = fgOf(pal);
  if (!att) return <Text textAlign="center" fontSize="1.25rem" color={fg(0.25)}>{dash}</Text>;
  return (
    <Flex direction="column" align="center" justify="center" h="3rem" borderRadius="0.375rem" bg={shade(pal, rate, mid, 0.35)}>
      <Text fontSize="1.375rem" fontWeight="950" lineHeight={1} {...tab}>{p0(rate)}</Text>
      <Text fontSize="0.875rem" fontWeight="800" color={fg(0.65)} {...tab}>{Math.round(rate * att)} of {att}</Text>
    </Flex>
  );
};

// ── 1. 3rd down by distance ──
const Third = ({ pal, innerRef }) => {
  const mid = DATA.league.third_down;
  return (
    <Frame pal={pal} innerRef={innerRef} group={S} headline="3rd | Down">
      <Panel pal={pal}>
        <Board pal={pal} grid rows={rowsOf("third")} lead={PersonLead(pal)} leadW={LEAD} rowH="3.625rem" cols={[
          { h: "3rd down DB", w: "6rem", v: (r) => r["3rd_db"], align: "center" },
          { h: "Converted", w: "9.5rem", v: (r) => r.conv, f: p0, heat: "max" },
          { h: "1 to 3", w: "8rem", align: "center", node: (r) => <ConvCell pal={pal} rate={r["1_3_conv"]} att={r["1_3_att"]} mid={mid} /> },
          { h: "4 to 6", w: "8rem", align: "center", node: (r) => <ConvCell pal={pal} rate={r["4_6_conv"]} att={r["4_6_att"]} mid={mid} /> },
          { h: "7 or more", w: "8rem", align: "center", node: (r) => <ConvCell pal={pal} rate={r["7_plus_conv"]} att={r["7_plus_att"]} mid={DATA.league.third_long} /> },
          { h: "EPA / DB", w: "minmax(0, 1fr)", v: (r) => r["3rd_epa"], f: sg3, bar: "div" },
        ]} />
      </Panel>
    </Frame>
  );
};

// ── 2. Red zone ──
const RedZone = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={S} headline="Red zone | passing">
    <Panel pal={pal}>
      <Board pal={pal} grid rows={rowsOf("redzone")} lead={PersonLead(pal)} leadW={LEAD} rowH="3.375rem" cols={[
        { h: "RZ DB", w: "5.5rem", v: (r) => r.rz_db, align: "center" },
        { h: "TD", w: "4.5rem", v: (r) => r.rz_td, align: "center", heat: "max" },
        { h: "INT", w: "4.5rem", v: (r) => r.rz_int, align: "center" },
        { h: "TD per DB", w: "7rem", v: (r) => r.td_per_rz_db, f: p0, heat: "max" },
        { h: "Success", w: "6.5rem", v: (r) => r.rz_succ, f: p0, heat: "max" },
        { h: "EPA / DB", w: "minmax(0, 1fr)", v: (r) => r.rz_epa, f: sg3, bar: "div" },
        { h: "Goal to go", w: "7rem", v: (r) => (r.gtg_db ? `${r.gtg_td} of ${r.gtg_db}` : null), align: "center" },
      ]} />
    </Panel>
  </Frame>
);

const vsSeason = (key, headline, group = S) => ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={group} headline={headline}>
    <VsSeasonBoard pal={pal} rows={rowsOf(key)} />
  </Frame>
);

// ── 3. Win chance added ──
const Wpa = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={C} headline="Win chance | added">
    <Panel pal={pal}>
      <Board pal={pal} grid rows={sortBy(rowsOf("wpa"), (r) => r.wpa)} lead={PersonLead(pal)} leadW={LEAD} rowH="3.375rem" cols={[
        { h: "Dropbacks", w: "7rem", v: (r) => r.db, align: "center" },
        { h: "Win chance added, points", w: "minmax(0, 1.2fr)", v: (r) => r.wpa, f: sg1, bar: "div" },
        { h: "Per 10 dropbacks", w: "9rem", v: (r) => r.per_10_db, f: sg1, heat: "max" },
      ]} />
    </Panel>
  </Frame>
);

// ── 4. The biggest throws ──
const BigThrows = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = T.big_throws.slice(0, 8);
  return (
    <Frame pal={pal} innerRef={innerRef} group={C} headline="The biggest | throws">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem">
        {rows.map((r, i) => {
          const ink = inkOf(r.team);
          return (
            <Panel key={i} pal={pal} gap="0.875rem" borderTop={`0.375rem solid ${ink}`}>
              <Flex align="center" justify="space-between">
                <Text fontSize="1.125rem" color={pal.orange} {...caps}>Week {r.week} · Q{r.quarter} {r.clock.replace(/^0/, "")} · {DOWN[r.down]} and {r.dist}</Text>
                <Flex align="center" gap="0.5rem"><Logo id={r.team} size={2.25} /><Text fontSize="0.9375rem" color={fg(0.5)} {...caps}>vs</Text><Logo id={r.opp} size={2.25} /></Flex>
              </Flex>
              <Box>
                <Text fontSize="1.75rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05}>{short(r.qb)} to {r.receiver}</Text>
                <Text fontSize="1.25rem" fontWeight="800" color={fg(0.7)} mt="0.25rem">{r.yards} yards{r.td ? ", touchdown" : ""} · {nameOf(r.team)} vs {nameOf(r.opp)}</Text>
              </Box>
              <Flex align="center" gap="1rem">
                <Text fontSize="2rem" fontWeight="950" color={fg(0.55)} {...tab}>{p0(r.before)}</Text>
                <Box flex="1" position="relative" h="1.25rem" bg={fg(0.08)} borderRadius="full">
                  <Box position="absolute" top={0} bottom={0} left={`${r.before * 100}%`} w={`${(r.after - r.before) * 100}%`} bg={ink} borderRadius="full" />
                </Box>
                <Text fontSize="2rem" fontWeight="950" color={ink} {...tab}>{p0(r.after)}</Text>
                <Text fontSize="2.75rem" fontWeight="950" fontStyle="italic" color={pal.up} minW="7rem" textAlign="right" {...tab}>{sg1(r.wp_swing)}</Text>
              </Flex>
            </Panel>
          );
        })}
      </Grid>
    </Frame>
  );
};

// ── 5. Go ahead touchdowns and winning drives ──
const GoAhead = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={C} headline="Taking the | lead for good">
    <Panel pal={pal}>
      <Board pal={pal} grid rows={rowsOf("go_ahead")} lead={PersonLead(pal)} leadW={LEAD} rowH="3.5rem" cols={[
        { h: "Go ahead TD passes", w: "10rem", v: (r) => r.go_ahead_td_passes, align: "center", heat: "max" },
        { h: "Winning drives", w: "9rem", v: (r) => r.winning_drives, align: "center", heat: "max" },
        { h: "Dropbacks on them", w: "10rem", v: (r) => r.db_on_them, align: "center" },
        { h: "EPA on them", w: "minmax(0, 1fr)", v: (r) => r.epa_on_them, f: sg1, bar: "pos", ink: (r) => inkOf(r.team) },
      ]} />
    </Panel>
  </Frame>
);

export const SITUATION_POSTERS = [
  { id: "third", chip: "3rd Down", Poster: Third },
  { id: "red-zone", chip: "Red Zone", Poster: RedZone },
  { id: "two-minute", chip: "Two Minute Drill", Poster: vsSeason("two_min", "Two Minute | Drill") },
  { id: "opening", chip: "Opening Drive", Poster: vsSeason("opening", "Opening | Drive") },
  { id: "after-giveaway", chip: "After a Turnover", Poster: vsSeason("after_giveaway", "After a | Turnover") },
];

export const CLUTCH_POSTERS = [
  { id: "wpa", chip: "Win Chance Added", Poster: Wpa },
  { id: "big-throws", chip: "Biggest Throws", Poster: BigThrows },
  { id: "late-close", chip: "4th Quarter, One Score Game", Poster: vsSeason("late_close", "4th Quarter, | One Score Game", C) },
  { id: "go-ahead", chip: "Go Ahead Scores", Poster: GoAhead },
];
