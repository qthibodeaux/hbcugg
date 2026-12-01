import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  DATA, Frame, Panel, Label, Board, PersonLead, TeamLead, Logo, fgOf, caps, tab, nameOf, inkOf,
  f1, int, sg1, p0, startLabel, rowsOf, sortBy,
} from "./stKit";

// ─────────────────────────────────────────────────────────────────────────────
// Special Teams > Kickoff coverage and Kick return.
// ─────────────────────────────────────────────────────────────────────────────

const COV = rowsOf("coverage_board").map((r) => ({ ...r, id: r.team_id }));
const RET = rowsOf("return_board").map((r) => ({ ...r, id: r.team_id }));
const RETURNERS = rowsOf("kick_returners").map((r) => ({ ...r, id: r.team_id, name: r.returner }));
const LEAGUE_START = DATA.derived.league_fielded_start;
// Where a kick came down, receiving team's frame: below zero is in the end zone.
const landed = (v) => (v == null ? "—" : v < 0 ? `${Math.abs(v).toFixed(1)} deep` : v < 0.5 ? "Goal line" : `Own ${Math.round(v)}`);
// The landing split (Backend Notes 2026-11-13 (3)); shown once the file carries it.
const ZONES = [["end_zone", "End zone"], ["inside_5", "Inside the 5"], ["inside_10", "6 to 10"], ["r11_19", "11 to 19"], ["r20_plus", "20 and beyond"], ["out_of_bounds", "Out of bounds"], ["onside", "Onside"]];
const zoneInk = (pal, i) => [pal.up, "#3FA066", "#7FC79A", pal.orange, pal.down, "#8A8A94", "#5B5B66", "#B4B4BC"][i];

const Card = ({ pal, value, label, ink }) => (
  <Box>
    <Text fontSize="4rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} color={ink ?? pal.ink} {...tab}>{value}</Text>
    <Text fontSize="1.0625rem" mt="0.5rem" color={fgOf(pal)(0.65)} lineHeight={1.2} {...caps}>{label}</Text>
  </Box>
);

// A field from the goal line to midfield with the opponent's average start marked on it.
const StartStrip = ({ pal, v, ink }) => {
  const at = Math.max(0, Math.min(100, (v / 60) * 100));
  return (
    <Box position="relative" h="2rem" bg="#2E6B3F" borderRadius="0.25rem">
      {[10, 20, 30, 40, 50].map((y) => <Box key={y} position="absolute" top={0} bottom={0} left={`${(y / 60) * 100}%`} w="0.0625rem" bg={y === 50 ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.25)"} />)}
      <Box position="absolute" top={0} bottom={0} left={0} w={`${at}%`} bg="rgba(255,255,255,0.18)" />
      <Box position="absolute" top="50%" left={`${at}%`} w="1.25rem" h="1.25rem" borderRadius="full" bg={ink ?? "#FFFFFF"} border="0.1875rem solid #FFFFFF" transform="translate(-50%, -50%)" />
    </Box>
  );
};

// ── Kickoff coverage 1. The kicks ──
// `touchbacks` and `avg_start_all` (every kickoff, touchbacks and out-of-bounds kicks included) are asked
// of the backend in Backend Notes 2026-11-13 (2); they dash until the file carries them.
const KickingBoard = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="ko" headline="Kickoffs | the kicks">
    <Panel pal={pal}>
      <Board pal={pal} rows={sortBy(COV, (r) => r.avg_kick)} lead={TeamLead(pal)} leadW="minmax(0, 1fr)" headFs="0.8125rem" gap="0.75rem" fs="1.375rem" cols={[
        { h: "Kickoffs", w: "4.5rem", v: (r) => r.kickoffs },
        { h: "Avg kickoff distance", w: "6rem", v: (r) => r.avg_kick, f: f1, hl: "max" },
        { h: "Lands, on average", w: "6rem", v: (r) => r.avg_landing_spot ?? null, f: landed, hl: "min" },
        { h: "Touchbacks", w: "6.75rem", v: (r) => r.touchbacks ?? null },
        { h: "Touchback rate", w: "7rem", v: (r) => r.touchback_rate, f: p0, bar: "pos", max: 0.6, ink: (r) => inkOf(r.team_id) },
        { h: "Kicked out of bounds", w: "5.5rem", v: (r) => r.out_of_bounds, hl: "min" },
        { h: "Squib or pooch", w: "5rem", v: (r) => (r.squib_rate ?? r.short_kick_rate), f: p0 },
        { h: "Opp start, all kicks", w: "6rem", v: (r) => r.avg_start_all ?? null, f: startLabel, hl: "min" },
        { h: "Onside", w: "4.5rem", v: (r) => (r.onside_attempts ? `${r.onside_recovered} of ${r.onside_attempts}` : null) },
      ]} />
    </Panel>
  </Frame>
);

// ── Kickoff coverage 2. The returns ──
const ReturnsBoard = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="ko" headline="Kickoff coverage | on returns">
    <Panel pal={pal}>
      <Label pal={pal} mb="1rem">Returned kicks only</Label>
      <Board pal={pal} rows={COV} lead={TeamLead(pal)} leadW="minmax(0, 1fr)" headFs="0.8125rem" cols={[
        { h: "Returns", w: "5rem", v: (r) => r.fielded },
        { h: "Opp start", w: "11rem", v: (r) => 50 - r.avg_start_fielded, f: (v) => startLabel(50 - v), bar: "pos", max: 32, ink: (r) => inkOf(r.team_id) },
        { h: "Yards a return", w: "5.5rem", v: (r) => r.avg_return_allowed, f: f1, hl: "min" },
        { h: "Longest", w: "5rem", v: (r) => r.long_return_allowed, hl: "min" },
        { h: "Explosive (25+)", w: "6rem", v: (r) => r.explosives_allowed, hl: "min" },
        { h: "Explosive rate", w: "6rem", v: (r) => r.explosive_rate_allowed ?? null, f: p0, hl: "min" },
        { h: "TDs", w: "4rem", v: (r) => r.tds_allowed },
        { h: "Forced fumbles", w: "5.5rem", v: (r) => r.forced_turnovers, hl: "max" },
      ]} />
    </Panel>
  </Frame>
);

// ── Kickoff coverage 4. Best coverage ──
const BestCoverage = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const r = [...COV].filter((x) => x.fielded >= 15).sort((a, b) => a.avg_start_fielded - b.avg_start_fielded)[0];
  const ink = inkOf(r.team_id);
  return (
    <Frame pal={pal} innerRef={innerRef} group="ko" headline="Nowhere | to run" headInk={ink}>
      <Panel pal={pal} direction="row" align="center" gap="3rem" borderTop={`0.375rem solid ${ink}`}>
        <Logo id={r.team_id} size={10} />
        <Box flex="1">
          <Text fontSize="3.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{nameOf(r.team_id)} kickoff coverage</Text>
          <Text fontSize="1.375rem" fontWeight="800" color={fg(0.7)} mt="0.5rem" {...caps}>{r.fielded} returns · {r.kickoffs} kickoffs</Text>
        </Box>
      </Panel>
      <Panel pal={pal}>
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="2rem">
          <Card pal={pal} value={f1(r.avg_start_fielded)} label="Opponent start on fielded kicks" ink={ink} />
          <Card pal={pal} value={f1(LEAGUE_START)} label="League" />
          <Card pal={pal} value={f1(r.avg_return_allowed)} label="Yards a return" />
          <Card pal={pal} value={int(r.long_return_allowed)} label="Longest return" />
        </Grid>
      </Panel>
      <Panel pal={pal}>
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="2rem">
          <Card pal={pal} value={landed(r.avg_landing_spot)} label="Where the average kick lands" ink={ink} />
          <Card pal={pal} value={r.touchbacks != null ? `${r.touchbacks}` : p0(r.touchback_rate)} label={r.touchbacks != null ? `Touchbacks, ${p0(r.touchback_rate)} of kickoffs` : "Of kickoffs went for touchbacks"} ink={ink} />
          <Card pal={pal} value={int(r.explosives_allowed)} label="Explosive returns allowed (25+)" />
          <Card pal={pal} value={r.explosive_rate_allowed != null ? p0(r.explosive_rate_allowed) : "—"} label="Explosive return rate" />
        </Grid>
      </Panel>
      {r.landing && (
        <Panel pal={pal}>
          <Label pal={pal} mb="1rem">Where the kickoffs land</Label>
          <Flex h="4rem" borderRadius="0.375rem" overflow="hidden">
            {ZONES.map(([k, l], i) => (r.landing[k] ? (
              <Flex key={k} flex={r.landing[k]} bg={zoneInk(pal, i)} direction="column" align="center" justify="center" color="#FFFFFF" minW={0}>
                <Text fontSize="1.5rem" fontWeight="950" lineHeight={1} {...tab}>{r.landing[k]}</Text>
              </Flex>
            ) : null))}
          </Flex>
          <Flex gap="1.25rem" mt="0.75rem" wrap="wrap">
            {ZONES.filter(([k]) => r.landing[k]).map(([k, l]) => [k, l, ZONES.findIndex((z) => z[0] === k)]).map(([k, l, i]) => <Flex key={k} align="center" gap="0.5rem"><Box w="1rem" h="1rem" borderRadius="0.1875rem" bg={zoneInk(pal, i)} /><Text fontSize="1rem" color={fgOf(pal)(0.7)} {...caps}>{l}</Text></Flex>)}
          </Flex>
        </Panel>
      )}
      <Panel pal={pal}>
        <Label pal={pal} mb="1rem">Where they start</Label>
        <Grid templateColumns="10rem minmax(0, 1fr) 7rem" columnGap="1.5rem" rowGap="1rem" alignItems="center">
          {[["Team", r.avg_start_fielded, ink], ["League", LEAGUE_START, fg(0.5)]].map(([l, v, c]) => (
            <Box key={l} display="contents">
              <Text fontSize="1.375rem" fontWeight="950" {...caps}>{l === "Team" ? nameOf(r.team_id) : l}</Text>
              <StartStrip pal={pal} v={v} ink={c} />
              <Text fontSize="1.5rem" fontWeight="950" textAlign="right" {...tab}>{startLabel(v)}</Text>
            </Box>
          ))}
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── Kick return 1. Deep vs short ──
const DeepShort = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const [deep, short] = rowsOf("deep_vs_short");
  const col = (r, title, ink) => (
    <Panel pal={pal} borderTop={`0.375rem solid ${ink}`} gap="1.5rem">
      <Box><Text fontSize="2.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{title}</Text><Text fontSize="1.125rem" fontWeight="900" color={fg(0.6)} mt="0.25rem" {...caps}>{r.kicks} returns</Text></Box>
      <Grid templateColumns="1fr 1fr" columnGap="1.5rem" rowGap="1.5rem">
        <Card pal={pal} value={f1(r.avg_return_yards)} label="Yards a return" ink={ink} />
        <Card pal={pal} value={startLabel(r.avg_start)} label="Start" />
        <Card pal={pal} value={int(r.explosive_returns)} label="Explosive returns (25+)" ink={ink} />
        <Card pal={pal} value={int(r.return_tds)} label="Return touchdowns" />
        <Card pal={pal} value={sg1(r.vs_touchback)} label="Yards against a touchback" />
        <Card pal={pal} value={`${r.beat_touchback}`} label="Beat the touchback" />
      </Grid>
    </Panel>
  );
  return (
    <Frame pal={pal} innerRef={innerRef} group="kr" headline="Deep kick, | big plays">
      <Grid templateColumns="1fr 1fr" gap="1.5rem">
        {col(deep, "Fielded at the 10 or closer", pal.up)}
        {col(short, "Fielded past the 10", fg(0.4))}
      </Grid>
    </Frame>
  );
};

// ── Kick return 2. Bring it out? ──
const BringOut = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="kr" headline="Bring it out | or take a knee">
    <Panel pal={pal}>
      <Label pal={pal} mb="1rem">Kicks fielded at the 10 or closer and brought out: yards gained or lost against a touchback, per return</Label>
      <Board pal={pal} rows={sortBy(RET, (r) => r.deep_vs_touchback)} lead={TeamLead(pal)} leadW="minmax(0, 1fr)" cols={[
        { h: "Deep returns", w: "6rem", v: (r) => r.deep_returns },
        { h: "Brought out", w: "6rem", v: (r) => r.bring_out_rate, f: p0 },
        { h: "Start", w: "5.5rem", v: (r) => r.deep_avg_start, f: startLabel },
        { h: "Beat TB", w: "5rem", v: (r) => r.deep_beat_touchback },
        { h: "Yards against a touchback, per return", w: "24rem", v: (r) => r.deep_vs_touchback, f: sg1, bar: "div" },
      ]} />
    </Panel>
  </Frame>
);

// ── Kick return 3. The board ──
const ReturnBoard = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="kr" headline="Kick return | board">
    <Panel pal={pal}>
      <Board pal={pal} rows={RET} lead={TeamLead(pal)} leadW="minmax(0, 1fr)" fs="1.1875rem" headFs="0.75rem" grid cols={[
        { h: "Kicks received", w: "4.5rem", v: (r) => r.kickoffs_faced },
        { h: "Ret", w: "3.25rem", v: (r) => r.returns },
        { h: "Catch", w: "5.5rem", v: (r) => r.avg_catch_spot, f: startLabel },
        { h: "Avg", w: "4rem", v: (r) => r.avg_return, f: f1, heat: "max" },
        { h: "Long", w: "3.75rem", v: (r) => r.long_return, heat: "max" },
        { h: "Start", w: "5.5rem", v: (r) => r.avg_start_fielded, f: startLabel, heat: "max" },
        { h: "Expl", w: "3.5rem", v: (r) => r.explosives, heat: "max" },
        { h: "Expl %", w: "4rem", v: (r) => r.explosive_rate, f: p0, heat: "max" },
        { h: "TD", w: "3rem", v: (r) => r.tds, heat: "max" },
        { h: "Deep avg", w: "4.25rem", v: (r) => r.deep_avg_return, f: f1, heat: "max" },
        { h: "Deep start", w: "5.5rem", v: (r) => r.deep_avg_start, f: startLabel, heat: "max" },
        { h: "Short avg", w: "4.25rem", v: (r) => r.short_avg_return, f: f1, heat: "max" },
        { h: "Short start", w: "5.5rem", v: (r) => r.short_avg_start, f: startLabel, heat: "max" },
        { h: "Fum", w: "3.25rem", v: (r) => r.fumbles_lost, heat: "min" },
      ]} />
    </Panel>
  </Frame>
);

// ── Kick return 4. Most dangerous returner ──
const Dangerous = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const r = RETURNERS[0];
  const ink = inkOf(r.team_id);
  return (
    <Frame pal={pal} innerRef={innerRef} group="kr" headline="The most dangerous | kick returner" headInk={ink}>
      <Panel pal={pal} direction="row" align="center" gap="3rem" borderTop={`0.375rem solid ${ink}`}>
        <Logo id={r.team_id} size={9} />
        <Box flex="1">
          <Text fontSize="3.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{r.name}</Text>
          <Text fontSize="1.375rem" fontWeight="800" color={fg(0.7)} mt="0.5rem" {...caps}>{nameOf(r.team_id)} · {r.returns} returns</Text>
        </Box>
        <Box textAlign="right">
          <Text fontSize="9rem" fontWeight="950" fontStyle="italic" lineHeight={0.85} color={ink} {...tab}>{r.explosives}</Text>
          <Text fontSize="1.25rem" fontWeight="900" color={fg(0.7)} {...caps}>Explosive returns of {r.returns}</Text>
        </Box>
      </Panel>
      <Panel pal={pal}>
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="2rem">
          <Card pal={pal} value={f1(r.avg_return)} label="Yards a return" ink={ink} />
          <Card pal={pal} value={int(r.long_return)} label="Longest" />
          <Card pal={pal} value={startLabel(r.avg_start)} label="Average start" />
          <Card pal={pal} value={`${r.deep_beat_touchback} of ${r.deep_returns}`} label="Deep returns that beat a touchback" ink={ink} />
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── Kick return 5. Returners ──
const Returners = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="kr" headline="Kick returners | 5 or more returns">
    <Panel pal={pal}>
      <Board pal={pal} rows={RETURNERS} lead={PersonLead(pal)} leadW="minmax(0, 1fr)" fs="1.375rem" gap="0.75rem" cols={[
        { h: "Ret", w: "3.5rem", v: (r) => r.returns },
        { h: "Catch", w: "4.5rem", v: (r) => r.avg_catch_spot, f: startLabel },
        { h: "Avg", w: "4rem", v: (r) => r.avg_return, f: f1, hl: "max" },
        { h: "Long", w: "3.75rem", v: (r) => r.long_return, hl: "max" },
        { h: "Start", w: "4.5rem", v: (r) => r.avg_start, f: startLabel, hl: "max" },
        { h: "Expl", w: "3.5rem", v: (r) => r.explosives, hl: "max" },
        { h: "Explosive rate", w: "11rem", v: (r) => r.explosive_rate, f: p0, bar: "pos", max: 0.7, ink: (r) => inkOf(r.team_id) },
        { h: "TD", w: "3rem", v: (r) => r.tds },
        { h: "Beat TB", w: "4.5rem", v: (r) => (r.deep_returns ? `${r.deep_beat_touchback}/${r.deep_returns}` : null) },
      ]} />
    </Panel>
  </Frame>
);

export const KO_POSTERS = [
  { id: "ko-kicks", chip: "The kicks", Poster: KickingBoard },
  { id: "ko-returns", chip: "On returns", Poster: ReturnsBoard },
  { id: "ko-best", chip: "Best coverage", Poster: BestCoverage },
];

export const KR_POSTERS = [
  { id: "kr-deep", chip: "Deep vs short", Poster: DeepShort },
  { id: "kr-bring", chip: "Bring it out?", Poster: BringOut },
  { id: "kr-board", chip: "Return board", Poster: ReturnBoard },
  { id: "kr-danger", chip: "Most dangerous", Poster: Dangerous },
  { id: "kr-returners", chip: "Returners", Poster: Returners },
];
