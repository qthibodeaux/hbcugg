import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Panel, Board, TeamLead, M, LEAD, fgOf, caps, tab, inkOf, sg3 } from "./fsKit";

// ─────────────────────────────────────────────────────────────────────────────
// Final Stretch > finishes: the last 3 games against the rest, quarterback changes, one score games, and records
// against top, middle and bottom teams.
// ─────────────────────────────────────────────────────────────────────────────

const G = "Finishes";
const withId = (r) => ({ ...r, id: r.team });

// ── Strong finish or slow fade ──
const Finish = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline="Last 3 Games | vs the Rest">
    <Panel pal={pal}>
      <Board pal={pal} grid rows={M.strong_finish_or_slow_fade_last_3_games_vs_the_rest.rows.map(withId)} lead={TeamLead(pal)} leadW={LEAD} rowH="3.25rem" fs="1.375rem" headFs="0.8125rem" cols={[
        { h: "Last 3", w: "5.5rem", v: (r) => r.last_3_record, align: "center" },
        { h: "Offense EPA, earlier", w: "8rem", v: (r) => r.off_epa_earlier, f: sg3 },
        { h: "Last 3", w: "7rem", v: (r) => r.off_epa_last_3, f: sg3, heat: "max" },
        { h: "Defense EPA, earlier", w: "8rem", v: (r) => r.def_epa_earlier, f: sg3 },
        { h: "Last 3", w: "7rem", v: (r) => r.def_epa_last_3, f: sg3, heat: "min" },
        { h: "Net change", w: "minmax(0, 1fr)", v: (r) => r.net_change, f: sg3, bar: "div" },
      ]} />
    </Panel>
  </Frame>
);

// ── Quarterback changes ──
const QbChanges = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rs = M.quarterback_changes_and_how_the_team_finished.rows.map(withId);
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Quarterback | Changes">
      <Panel pal={pal}>
        {rs.map((r, i) => {
          const weeks = String(r.starters_by_week ?? "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => { const [w, ...n] = x.split(" "); return { w, n: n.join(" ") }; });
          return (
            <Grid key={r.id} templateColumns={`${LEAD} 4rem minmax(0, 1fr) 7rem 7rem`} columnGap="1rem" alignItems="center" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
              {TeamLead(pal)(r, i)}
              <Text fontSize="2rem" fontWeight="950" textAlign="center" color={r.qb_changes ? inkOf(r.id) : fg(0.3)} {...tab}>{r.qb_changes}</Text>
              <Flex gap="0.25rem" wrap="wrap">
                {weeks.map((x, k) => {
                  const changed = k > 0 && weeks[k - 1].n !== x.n;
                  return (
                    <Box key={x.w} px="0.4rem" py="0.15rem" borderRadius="0.25rem" bg={changed ? inkOf(r.id) : fg(0.07)}>
                      <Text fontSize="0.8125rem" fontWeight="900" color={changed ? "#FFFFFF" : pal.ink} whiteSpace="nowrap">{x.w} {x.n}</Text>
                    </Box>
                  );
                })}
              </Flex>
              <Box textAlign="right"><Text fontSize="1.25rem" fontWeight="950" {...tab}>{r.record_before} to {r.record_stretch}</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Record</Text></Box>
              <Box textAlign="right"><Text fontSize="1.25rem" fontWeight="950" {...tab}>{sg3(r.net_stretch)}</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Net adj EPA</Text></Box>
            </Grid>
          );
        })}
      </Panel>
    </Frame>
  );
};

// ── Close games ──
const Close = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rs = M.close_games_one_score_8_points_or_less.rows.map(withId);
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="One Score | Games">
      <Panel pal={pal}>
        {rs.map((r, i) => (
          <Grid key={r.id} templateColumns={`${LEAD} 6rem 6rem 6rem minmax(0, 1fr)`} columnGap="1rem" alignItems="center" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
            {TeamLead(pal)(r, i)}
            {[["Before", r.before], ["Weeks 8 to 12", r.stretch], ["Season", r.season]].map(([l, v]) => (
              <Box key={l} textAlign="center"><Text fontSize="1.5rem" fontWeight="950" {...tab}>{v ?? "—"}</Text><Text fontSize="0.75rem" color={fg(0.55)} {...caps}>{l}</Text></Box>
            ))}
            <Flex gap="0.375rem" wrap="wrap">
              {String(r.stretch_close_games ?? "").split(",").map((x) => x.trim()).filter(Boolean).map((x) => {
                const won = x.split(" ")[1] === "W";
                return <Box key={x} px="0.5rem" py="0.2rem" borderRadius="0.25rem" bg={`color-mix(in srgb, ${won ? pal.up : pal.down} 22%, transparent)`}><Text fontSize="0.9375rem" fontWeight="900" whiteSpace="nowrap">{x}</Text></Box>;
              })}
            </Flex>
          </Grid>
        ))}
      </Panel>
    </Frame>
  );
};

// ── Against good, middle and bad teams ──
const Tiers = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline="Against Top, Middle | and Bottom Teams">
    <Panel pal={pal}>
      <Board pal={pal} grid rows={M.against_good_middle_and_bad_teams_season.rows.map(withId)} lead={TeamLead(pal)} leadW={LEAD} rowH="3.25rem" fs="1.25rem" headFs="0.75rem" cols={[
        { h: "vs top 6", w: "5rem", v: (r) => r.vs_top_6, align: "center" },
        { h: "Off EPA", w: "minmax(0, 1fr)", v: (r) => r.off, f: sg3, heat: "max" },
        { h: "Def EPA", w: "minmax(0, 1fr)", v: (r) => r.def, f: sg3, heat: "min" },
        { h: "vs middle 6", w: "5rem", v: (r) => r.vs_middle_6, align: "center" },
        { h: "Off EPA", w: "minmax(0, 1fr)", v: (r) => r.off_2, f: sg3, heat: "max" },
        { h: "Def EPA", w: "minmax(0, 1fr)", v: (r) => r.def_2, f: sg3, heat: "min" },
        { h: "vs bottom 6", w: "5rem", v: (r) => r.vs_bottom_6, align: "center" },
        { h: "Off EPA", w: "minmax(0, 1fr)", v: (r) => r.off_3, f: sg3, heat: "max" },
        { h: "Def EPA", w: "minmax(0, 1fr)", v: (r) => r.def_3, f: sg3, heat: "min" },
      ]} />
    </Panel>
  </Frame>
);

export const UNIT_POSTERS = [
  { id: "finish", chip: "Last 3 Games vs the Rest", Poster: Finish },
  { id: "qb-changes", chip: "Quarterback Changes", Poster: QbChanges },
  { id: "close", chip: "One Score Games", Poster: Close },
  { id: "tiers", chip: "Good, Middle and Bad Teams", Poster: Tiers },
];
