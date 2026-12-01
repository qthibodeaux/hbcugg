import { Box, Grid, Text } from "@chakra-ui/react";
import { OFF_DEF_MIXED } from "../../../molecules/charts/scatterZones";
import { Frame, Panel, Label, Board, AbbrLead, Scatter, TEAMS, off, def, sortBy, f1, f2, p0, p1 } from "./fsKit";

// ─────────────────────────────────────────────────────────────────────────────
// Final Stretch > teams. Adjusted EPA: offense against defense, and against success rate. How they played: 3rd down, three and outs, explosive plays and
// points per drive, power runs and stuffs.
// ─────────────────────────────────────────────────────────────────────────────

const B = "Adjusted EPA";
const P = "How They Played";
// ── Offense against defense ──
const OffDef = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={B} headline="Adjusted EPA: Offense | vs Defense">
    <Scatter pal={pal} rows={TEAMS} x={(t) => off(t, "adj_epa_per_play")} y={(t) => def(t, "adj_epa_per_play")} invertY h={48} mixed={OFF_DEF_MIXED}
      xLabel="Offense, adjusted EPA per play" yLabel="Defense, adjusted EPA per play allowed" hot={["swacpvamu", "swacalc", "meacnccu", "meacscsu", "swacmvsu", "swacfamu"]} />
  </Frame>
);

// ── Adjusted EPA against success rate: offense, then defense ──
const EpaSrOff = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={B} headline="Offense: Adjusted EPA | vs Success Rate">
    <Scatter pal={pal} rows={TEAMS} x={(t) => off(t, "success_rate")} y={(t) => off(t, "adj_epa_per_play")} xf={p0} h={48}
      xLabel="Success rate" yLabel="Adjusted EPA per play" hot={["swacalc", "meacmsu", "swacmvsu"]} />
  </Frame>
);

const EpaSrDef = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={B} headline="Defense: Adjusted EPA | vs Success Rate">
    <Scatter pal={pal} rows={TEAMS} x={(t) => def(t, "success_rate")} y={(t) => def(t, "adj_epa_per_play")} xf={p0} h={48} invertY betterX={-1}
      xLabel="Success rate allowed" yLabel="Adjusted EPA per play allowed" hot={["meacscsu", "swacpvamu", "swacmvsu"]} />
  </Frame>
);

// Offense on the left, defense on the right, each side ranked on its own, team abbreviations.
const Split = ({ pal, innerRef, headline, offSort, offCols, defSort, defCols, notes = null }) => {
  const side = (title, rows, cols) => (
    <Panel pal={pal} px="1.25rem">
      <Label pal={pal} mb="0.75rem">{title}</Label>
      <Board pal={pal} grid rows={rows} lead={AbbrLead(pal)} leadW="minmax(0, 1fr)" rowH="3.25rem" fs="1.375rem" headFs="0.6875rem" cols={cols} />
    </Panel>
  );
  return (
    <Frame pal={pal} innerRef={innerRef} group={P} headline={headline}>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="start">
        {side("Offense", offSort(TEAMS), offCols)}
        {side("Defense", defSort(TEAMS), defCols)}
      </Grid>
      {notes && (
        <Panel pal={pal} py="1.125rem">
          <Grid templateColumns={`repeat(${notes.length}, minmax(0, 1fr))`} columnGap="1.5rem">
            {notes.map(([term, text]) => (
              <Box key={term}>
                <Text fontSize="1.125rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.04em">{term}</Text>
                <Text fontSize="1.0625rem" fontWeight="700" lineHeight={1.35} mt="0.25rem" color={`rgba(${pal.fg}, 0.72)`}>{text}</Text>
              </Box>
            ))}
          </Grid>
        </Panel>
      )}
    </Frame>
  );
};

// ── 3rd down ──
const Third = (props) => (
  <Split {...props} headline="3rd | Down"
    offSort={(t) => sortBy(t, (x) => off(x, "third_down_conversion"))}
    offCols={[
      { h: "Avg distance", w: "5.25rem", v: (t) => off(t, "third_down_distance"), f: f1, heat: "min" },
      { h: "Converted", w: "6.25rem", v: (t) => off(t, "third_down_conversion"), f: p1, heat: "max" },
      { h: "In 3rd and long", w: "6rem", v: (t) => off(t, "third_long_share"), f: p0, heat: "min" },
      { h: "3rd and long conversion", w: "6.25rem", v: (t) => off(t, "third_long_conversion"), f: p1, heat: "max" },
    ]}
    defSort={(t) => sortBy(t, (x) => def(x, "third_down_conversion"), 1)}
    defCols={[
      { h: "Distance faced", w: "5.25rem", v: (t) => def(t, "third_down_distance"), f: f1, heat: "max" },
      { h: "Allowed", w: "6.25rem", v: (t) => def(t, "third_down_conversion"), f: p1, heat: "min" },
      { h: "Forced 3rd and long", w: "6rem", v: (t) => def(t, "third_long_share"), f: p0, heat: "max" },
      { h: "3rd and long conversion allowed", w: "6.25rem", v: (t) => def(t, "third_long_conversion"), f: p1, heat: "min" },
    ]} />
);

// ── Three and outs ──
const ThreeOut = (props) => (
  <Split {...props} headline="Three | and Outs"
    offSort={(t) => sortBy(t, (x) => off(x, "three_and_out_rate"), 1)}
    offCols={[{ h: "Three and out rate", w: "minmax(0, 1.6fr)", v: (t) => off(t, "three_and_out_rate"), f: p1, bar: "pos", ink: () => props.pal.down }]}
    defSort={(t) => sortBy(t, (x) => def(x, "three_and_out_rate"))}
    defCols={[{ h: "Three and outs forced", w: "minmax(0, 1.6fr)", v: (t) => def(t, "three_and_out_rate"), f: p1, bar: "pos", ink: () => props.pal.up }]} />
);

// ── Explosive plays and points per drive ──
const Explosive = (props) => (
  <Split {...props} headline="Explosive Plays and | Points per Drive"
    offSort={(t) => sortBy(t, (x) => off(x, "points_per_drive"))}
    offCols={[
      { h: "Points per drive", w: "minmax(0, 1fr)", v: (t) => off(t, "points_per_drive"), f: f2, heat: "max" },
      { h: "Explosive play rate", w: "minmax(0, 1fr)", v: (t) => off(t, "explosive_rate"), f: p1, heat: "max" },
    ]}
    defSort={(t) => sortBy(t, (x) => def(x, "points_per_drive"), 1)}
    defCols={[
      { h: "Points allowed per drive", w: "minmax(0, 1fr)", v: (t) => def(t, "points_per_drive"), f: f2, heat: "min" },
      { h: "Explosive plays allowed", w: "minmax(0, 1fr)", v: (t) => def(t, "explosive_rate"), f: p1, heat: "min" },
    ]} />
);

// ── Power runs and stuffs ──
const Power = (props) => (
  <Split {...props} headline="Power Runs and | Stuffs"
    notes={[
      ["Power run", "A carry on 3rd or 4th down with 2 or fewer yards to go."],
      ["Power success", "The share of power runs that picked up the first down or scored."],
      ["Stuffed", "The share of all carries stopped at or behind the line of scrimmage."],
      ["Stuff rate", "On defense: the share of opponents' carries it stopped at or behind the line."],
    ]}
    offSort={(t) => sortBy(t, (x) => off(x, "power_success"))}
    offCols={[
      { h: "Power success", w: "minmax(0, 1fr)", v: (t) => off(t, "power_success"), f: p0, heat: "max" },
      { h: "Power runs", w: "4.5rem", v: (t) => off(t, "power_attempts"), align: "center" },
      { h: "Stuffed", w: "minmax(0, 1fr)", v: (t) => off(t, "stuff_rate"), f: p1, heat: "min" },
    ]}
    defSort={(t) => sortBy(t, (x) => def(x, "stuff_rate"))}
    defCols={[
      { h: "Stuff rate", w: "minmax(0, 1fr)", v: (t) => def(t, "stuff_rate"), f: p1, heat: "max" },
      { h: "Power success allowed", w: "minmax(0, 1fr)", v: (t) => def(t, "power_success"), f: p0, heat: "min" },
    ]} />
);

export const EPA_POSTERS = [
  { id: "off-def", chip: "Offense vs Defense", Poster: OffDef },
  { id: "epa-sr-off", chip: "Offense: EPA vs Success Rate", Poster: EpaSrOff },
  { id: "epa-sr-def", chip: "Defense: EPA vs Success Rate", Poster: EpaSrDef },
];

export const PLAYED_POSTERS = [
  { id: "third", chip: "3rd Down", Poster: Third },
  { id: "three-out", chip: "Three and Outs", Poster: ThreeOut },
  { id: "explosive", chip: "Explosive Plays and Points per Drive", Poster: Explosive },
  { id: "power", chip: "Power Runs and Stuffs", Poster: Power },
];
