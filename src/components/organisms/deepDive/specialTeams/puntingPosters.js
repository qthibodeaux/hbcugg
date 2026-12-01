import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  Frame, Panel, Label, Board, PersonLead, TeamLead, Logo, fgOf, caps, tab, nameOf, inkOf,
  f1, int, sg1, p0, startLabel, rowsOf,
} from "./stKit";

// ─────────────────────────────────────────────────────────────────────────────
// Special Teams > Punting, Punt coverage and Punt return.
// ─────────────────────────────────────────────────────────────────────────────

// Until the returned-punt fields land (Backend Notes 2026-11-13 (5)), these fall back to the file's net
// average and the punter's returned count from his return rate.
const retCount = (r) => r.returned_punts ?? (r.return_rate != null ? Math.round(r.return_rate * r.punts) : null);
const retNet = (r) => r.returned_net ?? r.net;
const retDist = (r) => r.returned_distance ?? r.gross;
const PUNTERS = rowsOf("punter_board").map((r) => ({ ...r, id: r.team_id, name: r.punter }));
const FLIP = rowsOf("flip_the_field").map((r) => ({ ...r, id: r.team_id, name: r.punter }));
const PIN = rowsOf("pin_them_deep").map((r) => ({ ...r, id: r.team_id, name: r.punter }));
const PCOV = rowsOf("punt_coverage_board").map((r) => ({ ...r, id: r.team_id }));
const PRET = rowsOf("punt_return_board").map((r) => ({ ...r, id: r.team_id }));
const PRETURNERS = rowsOf("punt_returners").map((r) => ({ ...r, id: r.team_id, name: r.returner }));

const Card = ({ pal, value, label, ink, size = 4 }) => (
  <Box>
    <Text fontSize={`${size}rem`} fontWeight="950" fontStyle="italic" lineHeight={0.95} color={ink ?? pal.ink} {...tab}>{value}</Text>
    <Text fontSize="1.0625rem" mt="0.5rem" color={fgOf(pal)(0.65)} lineHeight={1.2} {...caps}>{label}</Text>
  </Box>
);

const Hero = ({ pal, id, title, sub, big, bigLabel }) => {
  const fg = fgOf(pal);
  const ink = inkOf(id);
  return (
    <Panel pal={pal} direction="row" align="center" gap="3rem" borderTop={`0.375rem solid ${ink}`}>
      <Logo id={id} size={9} />
      <Box flex="1">
        <Text fontSize="3.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{title}</Text>
        <Text fontSize="1.375rem" fontWeight="800" color={fg(0.7)} mt="0.5rem" {...caps}>{sub}</Text>
      </Box>
      <Box textAlign="right">
        <Text fontSize="8.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.85} color={ink} {...tab}>{big}</Text>
        <Text fontSize="1.25rem" fontWeight="900" color={fg(0.7)} {...caps}>{bigLabel}</Text>
      </Box>
    </Panel>
  );
};

// ── Punting 1. Where to punt ──
const WhereToPunt = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = rowsOf("where_to_punt");
  const max = Math.max(...rows.map((r) => Math.abs(r.epa_kicking)));
  return (
    <Frame pal={pal} innerRef={innerRef} group="punt" headline="Where punting | is the right call">
      <Panel pal={pal} gap="0">
        <Label pal={pal} mb="0.75rem">Every punt by where it was snapped from: where the opponent starts, and the value for the punting team</Label>
        {rows.map((r, i) => {
          const good = r.epa_kicking > 0;
          return (
            <Grid key={r.snapped_from} templateColumns="minmax(0, 1.3fr) 4.5rem 5rem 6rem 6rem 7rem minmax(0, 1.4fr)" columnGap="1.25rem" alignItems="center" py="1.125rem"
              borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"} bg={good ? `rgba(${pal.fg}, 0.04)` : "transparent"}>
              <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1} color={good ? pal.up : pal.ink}>{r.snapped_from}</Text>
              <Box textAlign="right"><Text fontSize="1.625rem" fontWeight="950" {...tab}>{r.punts}</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Punts</Text></Box>
              <Box textAlign="right"><Text fontSize="1.625rem" fontWeight="950" {...tab}>{f1(r.net)}</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Net</Text></Box>
              <Box textAlign="right"><Text fontSize="1.625rem" fontWeight="950" {...tab}>{p0(r.inside_10_rate)}</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Inside 10</Text></Box>
              <Box textAlign="right"><Text fontSize="1.625rem" fontWeight="950" {...tab}>{p0(r.return_rate)}</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Returned</Text></Box>
              <Box textAlign="right"><Text fontSize="1.625rem" fontWeight="950" {...tab}>{startLabel(r.opp_avg_start)}</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Opp start</Text></Box>
              <Box position="relative" h="2.75rem" bg={fg(0.06)} borderRadius="0.25rem">
                <Box position="absolute" top={0} bottom={0} left={good ? "50%" : `${50 - (Math.abs(r.epa_kicking) / max) * 50}%`} w={`${(Math.abs(r.epa_kicking) / max) * 50}%`} bg={good ? pal.up : pal.down} />
                <Box position="absolute" top="-0.25rem" bottom="-0.25rem" left="50%" w="0.125rem" bg={fg(0.5)} />
                <Text position="absolute" inset={0} display="flex" alignItems="center" justifyContent={good ? "flex-start" : "flex-end"} px="0.75rem" fontSize="1.375rem" fontWeight="950" {...tab}>{sg1(r.epa_kicking)}</Text>
              </Box>
            </Grid>
          );
        })}
      </Panel>
    </Frame>
  );
};

// ── Punting 2. Flip the field ──
const Flip = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="punt" headline="Flipping | the field">
    <Panel pal={pal}>
      <Label pal={pal} mb="1rem">Punts from his own side of the 50: where the opponent starts (deeper is better)</Label>
      <Board pal={pal} rows={FLIP} lead={PersonLead(pal)} leadW="minmax(0, 1fr)" cols={[
        { h: "Punts", w: "4.5rem", v: (r) => r.flip_punts },
        { h: "Punted from", w: "5.5rem", v: (r) => r.flip_avg_snap_spot ?? null, f: startLabel },
        { h: "Punt distance", w: "5.5rem", v: (r) => r.flip_gross ?? null, f: f1, hl: "max" },
        ...(FLIP.some((r) => r.flip_returned_punts != null) ? [{ h: "Returned", w: "5.75rem", v: (r) => r.flip_returned_punts }] : []),
        { h: "Distance minus return", w: "7rem", v: (r) => r.flip_returned_net ?? r.flip_net, f: f1, hl: "max" },
        { h: "Opponent start", w: "15rem", v: (r) => 50 - r.flip_opp_start, f: (v) => startLabel(50 - v), bar: "pos", max: 30, ink: (r) => inkOf(r.team_id) },
        { h: "Fair catch", w: "5.5rem", v: (r) => r.flip_fair_catch_rate, f: p0, hl: "max" },
        { h: "Out of bounds", w: "6rem", v: (r) => r.flip_oob_rate, f: p0 },
      ]} />
    </Panel>
  </Frame>
);

// ── Punting 3. Pin them deep ──
const Pin = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = [...PIN].filter((r) => r.pin_punts > 0).sort((a, b) => (b.pin_inside_10_rate - a.pin_inside_10_rate) || (b.pin_inside_5_rate - a.pin_inside_5_rate) || (b.pin_punts - a.pin_punts));
  const segs = [["Inside the 5", pal.up], ["Inside the 10", "#7FC79A"], ["Touchback", pal.down]];
  return (
    <Frame pal={pal} innerRef={innerRef} group="punt" headline="Pinning them | deep">
      <Panel pal={pal}>
        <Flex justify="space-between" align="center" mb="1rem" wrap="wrap" gap="1rem">
          <Label pal={pal}>Punts from midfield and beyond</Label>
          <Flex gap="1.5rem">{segs.map(([l, c]) => <Flex key={l} align="center" gap="0.5rem"><Box w="1rem" h="1rem" borderRadius="0.1875rem" bg={c} /><Text fontSize="1rem" color={fg(0.7)} {...caps}>{l}</Text></Flex>)}</Flex>
        </Flex>
        <Board pal={pal} rows={rows} lead={PersonLead(pal)} leadW="minmax(0, 1fr)" cols={[
          { h: "Punts", w: "4.5rem", v: (r) => r.pin_punts },
          { h: "Punted from", w: "5.5rem", v: (r) => r.pin_avg_snap_spot ?? null, f: startLabel },
          { h: "Punt distance", w: "5.5rem", v: (r) => r.pin_gross ?? null, f: f1 },
          { h: "", w: "22rem", align: "left", node: (r) => {
            const in5 = r.pin_inside_5_rate;
            const in10 = Math.max(0, r.pin_inside_10_rate - in5);
            const tb = r.pin_touchback_rate;
            return (
              <Flex h="2.25rem" bg={fg(0.06)} borderRadius="0.25rem" overflow="hidden">
                {[[in5, segs[0][1]], [in10, segs[1][1]], [tb, segs[2][1]]].map(([v, c], i) => v > 0 && (
                  <Flex key={i} w={`${v * 100}%`} bg={c} align="center" justify="center"><Text fontSize="1rem" fontWeight="950" color="#FFFFFF" {...tab}>{p0(v)}</Text></Flex>
                ))}
              </Flex>
            );
          } },
          { h: "Inside 10", w: "5.5rem", v: (r) => r.pin_inside_10_rate, f: p0, hl: "max" },
          { h: "Inside 5", w: "5.5rem", v: (r) => r.pin_inside_5_rate, f: p0, hl: "max" },
        ]} />
      </Panel>
    </Frame>
  );
};

// ── Punting 4. Punter board, gross against net ──
const PunterBoard = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const LO = 25;
  const HI = 50;
  const at = (v) => `${((v - LO) / (HI - LO)) * 100}%`;
  return (
    <Frame pal={pal} innerRef={innerRef} group="punt" headline="Punter | board">
      <Panel pal={pal}>
        <Board pal={pal} rows={PUNTERS} lead={PersonLead(pal)} leadW="minmax(0, 1fr)" fs="1.375rem" gap="0.75rem" headFs="0.8125rem" cols={[
          { h: "Punts", w: "3.75rem", v: (r) => r.punts },
          { h: "Returned punts: ○ distance  ● minus return", w: "20rem", align: "left", node: (r) => (retNet(r) == null ? <Box /> :
            <Box position="relative" h="2.25rem">
              {[30, 35, 40, 45].map((y) => <Box key={y} position="absolute" top={0} bottom={0} left={at(y)} w="0.0625rem" bg={fg(0.12)} />)}
              <Box position="absolute" top="50%" h="0.3125rem" transform="translateY(-50%)" left={at(retNet(r))} w={`${((retDist(r) - retNet(r)) / (HI - LO)) * 100}%`} bg={pal.down} opacity={0.7} borderRadius="full" />
              <Box position="absolute" top="50%" left={at(retNet(r))} w="1.125rem" h="1.125rem" borderRadius="full" bg={inkOf(r.team_id)} transform="translate(-50%, -50%)" />
              <Box position="absolute" top="50%" left={at(retDist(r))} w="1.125rem" h="1.125rem" borderRadius="full" border={`0.1875rem solid ${pal.ink}`} transform="translate(-50%, -50%)" />
            </Box>
          ) },
          { h: "Punt distance", w: "5.5rem", v: (r) => r.gross, f: f1, hl: "max" },
          { h: "Returned", w: "5.75rem", v: retCount },
          { h: "Distance minus return", w: "7rem", v: retNet, f: f1, hl: "max" },
          { h: "In 20", w: "4rem", v: (r) => r.inside_20_rate, f: p0 },
          { h: "Ret", w: "3.75rem", v: (r) => r.return_rate, f: p0, hl: "min" },
          { h: "Opp start", w: "4.75rem", v: (r) => r.opp_avg_start, f: startLabel, hl: "min" },
        ]} />
      </Panel>
    </Frame>
  );
};

// ── Punting 5. The biggest leg ──
const BiggestLeg = ({ pal, innerRef }) => {
  const r = [...PUNTERS].sort((a, b) => b.gross - a.gross)[0];
  return (
    <Frame pal={pal} innerRef={innerRef} group="punt" headline="The biggest | leg" headInk={inkOf(r.team_id)}>
      <Hero pal={pal} id={r.team_id} title={r.name} sub={`${nameOf(r.team_id)} · ${r.punts} punts`} big={f1(r.gross)} bigLabel="Average punt distance" />
      <Panel pal={pal}>
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="2rem">
          <Card pal={pal} value={f1(retNet(r))} label="Distance minus return" ink={inkOf(r.team_id)} />
          <Card pal={pal} value={int(retCount(r))} label="Punts returned" />
          <Card pal={pal} value={p0(r.inside_20_rate)} label="Inside the 20" />
          <Card pal={pal} value={r.rank} label="Punter board" size={3} />
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── Punt coverage 1. Nothing gets started ──
const NothingStarted = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const fewest = [...PCOV].filter((r) => r.returns_allowed >= 5).sort((a, b) => a.avg_return_allowed - b.avg_return_allowed)[0];
  const lowRate = [...PCOV].sort((a, b) => a.return_rate - b.return_rate)[0];
  const lowest = [...PCOV].sort((a, b) => a.avg_return_allowed - b.avg_return_allowed)[0];
  const cards = [
    [fewest, f1(fewest.avg_return_allowed), `Yards a return allowed, on ${fewest.returns_allowed} returns`],
    [lowest, `${lowest.returns_allowed}`, `Punt returned all season, for ${lowest.return_yards_allowed} yards`],
    [lowRate, p0(lowRate.return_rate), `Of ${lowRate.punts} punts returned at all`],
  ].filter((c, i, arr) => arr.findIndex((x) => x[0].team_id === c[0].team_id) === i);
  return (
    <Frame pal={pal} innerRef={innerRef} group="pcov" headline="Nothing | gets started">
      <Grid templateColumns={`repeat(${cards.length}, minmax(0, 1fr))`} gap="1.5rem">
        {cards.map(([r, v, l]) => (
          <Panel key={r.team_id} pal={pal} borderTop={`0.375rem solid ${inkOf(r.team_id)}`} gap="1.25rem" align="center" textAlign="center">
            <Logo id={r.team_id} size={7} />
            <Text fontSize="2rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{nameOf(r.team_id)}</Text>
            <Text fontSize="7rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} color={inkOf(r.team_id)} {...tab}>{v}</Text>
            <Text fontSize="1.125rem" fontWeight="900" color={fg(0.7)} lineHeight={1.25} {...caps}>{l}</Text>
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── Punt coverage 2. The board ──
const PuntCoverageBoard = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="pcov" headline="Punt coverage | board">
    <Panel pal={pal}>
      <Label pal={pal} mb="1rem">Returned punts only</Label>
      <Board pal={pal} rows={PCOV} lead={TeamLead(pal)} leadW="minmax(0, 1fr)" fs="1.375rem" gap="0.75rem" headFs="0.8125rem" cols={[
        { h: "Punts", w: "4rem", v: (r) => r.punts },
        { h: "Returned", w: "5.75rem", v: (r) => r.returns_allowed },
        { h: "Rate", w: "4.25rem", v: (r) => r.return_rate, f: p0, hl: "min" },
        { h: "Yards a return allowed", w: "16rem", v: (r) => r.avg_return_allowed, f: f1, bar: "pos", max: 30, ink: (r) => inkOf(r.team_id) },
        { h: "Expl", w: "3.75rem", v: (r) => r.explosives_allowed, hl: "min" },
        { h: "TD", w: "3rem", v: (r) => r.tds_allowed },
        { h: "FC", w: "3.25rem", v: (r) => r.fair_catches },
        { h: "Blk", w: "3.25rem", v: (r) => r.blocked },
        { h: "Distance minus return", w: "7rem", v: (r) => r.returned_net ?? r.net, f: f1, hl: "max" },
      ]} />
    </Panel>
  </Frame>
);

// ── Punt return 1. The fair catch call ──
const FairCatch = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = PRETURNERS.filter((r) => r.avg_return != null);
  const X = (v) => `${v * 100}%`;
  const YMAX = 32;
  const Y = (v) => `${100 - (v / YMAX) * 100}%`;
  const labelled = new Set([...[...rows].sort((a, b) => b.fair_catch_rate - a.fair_catch_rate).slice(0, 1), ...[...rows].sort((a, b) => b.avg_return - a.avg_return).slice(0, 3)].map((r) => r.name));
  return (
    <Frame pal={pal} innerRef={innerRef} group="pret" headline="The fair | catch call">
      <Panel pal={pal}>
        <Label pal={pal} mb="0.5rem">Punt returners with 5 or more punts handled</Label>
        <Flex>
          <Flex w="2.5rem" align="center" justify="center"><Text fontSize="1rem" color={fg(0.6)} whiteSpace="nowrap" transform="rotate(-90deg)" {...caps}>Yards a return</Text></Flex>
          <Box flex="1">
            <Box position="relative" h="36rem" ml="3rem" mr="3rem" mt="1.5rem" mb="1rem">
              {[0, 10, 20, 30].map((v) => <Box key={v} position="absolute" left={0} right={0} top={Y(v)} h="0.0625rem" bg={fg(0.1)}><Text position="absolute" left="-2.5rem" top="-0.75rem" fontSize="1.125rem" fontWeight="800" color={fg(0.55)} {...tab}>{v}</Text></Box>)}
              {[0, 0.25, 0.5, 0.75, 1].map((v) => <Box key={v} position="absolute" top={0} bottom={0} left={X(v)} w="0.0625rem" bg={fg(0.1)}><Text position="absolute" bottom="-2rem" left="-1.5rem" w="3rem" textAlign="center" fontSize="1.125rem" fontWeight="800" color={fg(0.55)} {...tab}>{p0(v)}</Text></Box>)}
              {rows.map((r) => (
                <Box key={r.name} position="absolute" left={X(r.fair_catch_rate)} top={Y(r.avg_return)} zIndex={labelled.has(r.name) ? 2 : 1}>
                  <Box position="absolute" transform="translate(-50%, -50%)"><Logo id={r.team_id} size={2.75} /></Box>
                  {labelled.has(r.name) && <Text position="absolute" left="1.75rem" top="-0.875rem" whiteSpace="nowrap" fontSize="1.25rem" fontWeight="950" textTransform="uppercase">{r.name} <Box as="span" color={fg(0.6)} fontWeight="800" fontSize="1rem">{p0(r.fair_catch_rate)} · {f1(r.avg_return)}</Box></Text>}
                </Box>
              ))}
            </Box>
            <Text textAlign="center" mt="2.25rem" fontSize="1rem" color={fg(0.6)} {...caps}>Fair catch rate</Text>
          </Box>
        </Flex>
      </Panel>
    </Frame>
  );
};

// ── Punt return 2. The board ──
const PuntReturnBoard = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="pret" headline="Punt return | board">
    <Panel pal={pal}>
      <Board pal={pal} rows={PRET} lead={TeamLead(pal)} leadW="minmax(0, 1fr)" fs="1.375rem" gap="0.75rem" headFs="0.8125rem" cols={[
        { h: "Punts received", w: "5.5rem", v: (r) => r.punts_faced },
        { h: "Ret", w: "3.25rem", v: (r) => r.returns },
        { h: "Rate", w: "4rem", v: (r) => r.return_rate, f: p0 },
        { h: "FC", w: "3.25rem", v: (r) => r.fair_catches },
        { h: "Catch", w: "4.5rem", v: (r) => r.avg_catch_spot, f: startLabel },
        { h: "Yards a return", w: "14rem", v: (r) => r.avg_return, f: f1, bar: "pos", max: 30, ink: (r) => inkOf(r.team_id) },
        { h: "Expl", w: "3.5rem", v: (r) => r.explosives, hl: "max" },
        { h: "Expl %", w: "4rem", v: (r) => r.explosive_rate, f: p0 },
        { h: "TD", w: "3rem", v: (r) => r.tds },
        { h: "Muffs", w: "3.75rem", v: (r) => (r.muffs || r.muffs_lost ? `${r.muffs_lost}/${r.muffs + r.muffs_lost}` : null) },
      ]} />
    </Panel>
  </Frame>
);

// ── Punt return 3. Best punt return ──
const BestPuntReturn = ({ pal, innerRef }) => {
  const t = [...PRET].filter((r) => r.returns >= 5).sort((a, b) => b.avg_return - a.avg_return)[0];
  const who = [...PRETURNERS].filter((r) => r.team_id === t.team_id && r.returns >= 3).sort((a, b) => b.returns - a.returns)[0];
  const ink = inkOf(t.team_id);
  return (
    <Frame pal={pal} innerRef={innerRef} group="pret" headline="The best | punt return" headInk={ink}>
      <Hero pal={pal} id={t.team_id} title={`${nameOf(t.team_id)} punt return`} sub={`${t.returns} returns · ${t.punts_faced} punts faced`} big={f1(t.avg_return)} bigLabel="Yards a return" />
      <Panel pal={pal}>
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="2rem">
          <Card pal={pal} value={int(t.explosives)} label="Explosive returns (12+)" ink={ink} />
          <Card pal={pal} value={int(t.tds)} label="Return touchdowns" />
          <Card pal={pal} value={startLabel(t.avg_catch_spot)} label="Average catch spot" />
          {who && <Card pal={pal} value={f1(who.avg_return)} label={`${who.name}, ${who.returns} returns`} ink={ink} />}
        </Grid>
      </Panel>
    </Frame>
  );
};

export const PUNT_POSTERS = [
  { id: "punt-where", chip: "Where to punt", Poster: WhereToPunt },
  { id: "punt-flip", chip: "Flip the field", Poster: Flip },
  { id: "punt-pin", chip: "Pin them deep", Poster: Pin },
  { id: "punt-board", chip: "Punter board", Poster: PunterBoard },
  { id: "punt-leg", chip: "Biggest leg", Poster: BiggestLeg },
];
export const PCOV_POSTERS = [
  { id: "pcov-nothing", chip: "Nothing gets started", Poster: NothingStarted },
  { id: "pcov-board", chip: "Coverage board", Poster: PuntCoverageBoard },
];
export const PRET_POSTERS = [
  { id: "pret-fc", chip: "The fair catch call", Poster: FairCatch },
  { id: "pret-board", chip: "Return board", Poster: PuntReturnBoard },
  { id: "pret-best", chip: "Best punt return", Poster: BestPuntReturn },
];
