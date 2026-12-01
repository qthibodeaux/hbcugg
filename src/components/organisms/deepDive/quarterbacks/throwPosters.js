import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  Frame, Panel, Label, Board, PersonLead, Logo, Scatter, fgOf, caps, tab, inkOf, nameOf,
  T, rowsOf, byQb, sortBy, short, shade, f1, sg2, sg3, p0, p1, LEAD,
} from "./qbKit";

// ─────────────────────────────────────────────────────────────────────────────
// Quarterbacks > How They Throw: how far downfield against what the receivers add after the catch, the
// league's depth by lane grid, the best passer at each depth, where interceptions happen, and the plays
// where the receiver did the work.
// Depth bands are the backend's: short under 4 air yards, medium 4 to 12, deep over 12.
// ─────────────────────────────────────────────────────────────────────────────

const G = "How They Throw";
const DEPTHS = [["deep", "Deep", "13+ air yards"], ["medium", "Medium", "4 to 12"], ["short", "Short", "Under 4"]];

// ── 1. Push it or let them run ──
const AdotYac = ({ pal, innerRef }) => {
  const yac = byQb("yac");
  const rows = rowsOf("adot").map((r) => ({ ...r, yac: yac[r.qb]?.yac_per_cmp }));
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="YAC x | Depth of Target">
      <Scatter pal={pal} rows={rows} x={(r) => r.adot} y={(r) => r.yac} h={50}
        xLabel="Average depth of target, air yards" yLabel="Yards after the catch, per completion"
        hot={["Cam'Ron McCoy", "Tevin Carter", "Jaylon Tolbert", "Ja'Shawn Scroggins", "Marqui Adams"]} />
    </Frame>
  );
};

// ── 2. The field: depth by lane ──
const Field = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const cell = (d, l) => T.grid.find((r) => r.depth === d && r.dir === l);
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Where the | yards are">
      <Panel pal={pal} gap="0.75rem">
        <Label pal={pal} mb="0.5rem">Every throw by the 22 qualified passers, EPA per attempt</Label>
        <Grid templateColumns="11rem repeat(3, minmax(0, 1fr))" gap="0.75rem">
          <Box />
          {["Left", "Middle", "Right"].map((l) => <Text key={l} textAlign="center" fontSize="1.5rem" {...caps}>{l}</Text>)}
          {DEPTHS.map(([d, label, sub]) => [
            <Flex key={d} direction="column" justify="center">
              <Text fontSize="2rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{label}</Text>
              <Text fontSize="1.125rem" fontWeight="800" color={fg(0.6)} mt="0.25rem">{sub}</Text>
            </Flex>,
            ...["left", "middle", "right"].map((l) => {
              const c = cell(d, l);
              return (
                <Flex key={`${d}-${l}`} direction="column" align="center" justify="center" h="13rem" borderRadius="0.5rem" bg={shade(pal, c.epa, 0, 1.2)} border={`0.0625rem solid ${fg(0.12)}`}>
                  <Text fontSize="4.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{sg2(c.epa)}</Text>
                  <Text fontSize="1.375rem" fontWeight="900" mt="0.5rem" {...tab}>{p0(c.cmp)} completed</Text>
                  <Text fontSize="1.125rem" fontWeight="800" color={fg(0.65)} {...tab}>{c.att} throws · {f1(c.ypa)} yds each</Text>
                </Flex>
              );
            }),
          ])}
        </Grid>
        <Grid templateColumns="11rem minmax(0, 1fr)" gap="0.75rem" mt="0.25rem">
          <Box />
          <Box h="0.5rem" bg={pal.brand} borderRadius="full" />
        </Grid>
        <Grid templateColumns="11rem minmax(0, 1fr)" gap="0.75rem">
          <Box />
          <Text textAlign="center" fontSize="1.125rem" color={fg(0.6)} {...caps}>Line of scrimmage</Text>
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── 3. Best at each depth ──
const BestBand = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Best at | every depth">
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.5rem">
        {DEPTHS.map(([d, label, sub]) => (
          <Panel key={d} pal={pal} gap="1rem">
            <Box>
              <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>{label}</Text>
              <Text fontSize="1.125rem" fontWeight="800" color={fg(0.6)}>{sub} · 15+ attempts</Text>
            </Box>
            {T.best_band.filter((r) => r.depth === d).map((r, i) => (
              <Box key={r.qb} pt="1rem" borderTop={`0.0625rem solid ${fg(0.12)}`}>
                <Flex align="center" gap="0.75rem">
                  <Text fontSize="2rem" fontWeight="950" color={fg(0.35)} w="1.75rem" {...tab}>{i + 1}</Text>
                  <Logo id={r.team} size={2.75} />
                  <Box minW={0}>
                    <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap">{short(r.qb)}</Text>
                    <Text fontSize="1rem" fontWeight="900" color={inkOf(r.team)} {...caps}>{nameOf(r.team)}</Text>
                  </Box>
                </Flex>
                <Grid templateColumns="repeat(3, minmax(0, 1fr))" mt="0.75rem" pl="2.5rem">
                  {[[sg3(r.epa), "EPA / att", true], [p1(r.cmp), "Cmp"], [r.att, "Att"]].map(([v, l, hot]) => (
                    <Box key={l}>
                      <Text fontSize={hot ? "2.25rem" : "1.75rem"} fontWeight="950" lineHeight={1} color={hot ? inkOf(r.team) : pal.ink} {...tab}>{v}</Text>
                      <Text fontSize="0.9375rem" color={fg(0.6)} mt="0.25rem" {...caps}>{l}</Text>
                    </Box>
                  ))}
                </Grid>
              </Box>
            ))}
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── 4. Where the interceptions happen ──
const Picks = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const depth = DEPTHS.map(([d, label, sub]) => ({ ...T.int_depth.find((r) => r.depth === d), label, sub }));
  const max = Math.max(...depth.map((r) => r.int_rate));
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Where the | picks happen">
      <Panel pal={pal}>
        <Label pal={pal} mb="1.25rem">Interception rate by depth of the throw</Label>
        <Grid templateColumns="repeat(3, minmax(0, 1fr))" columnGap="1.5rem" alignItems="end" h="24rem" borderBottom={`0.125rem solid ${fg(0.25)}`}>
          {depth.map((r) => (
            <Flex key={r.depth} direction="column" justify="flex-end" h="100%">
              <Flex h={`${Math.max((r.int_rate / max) * 100, 22)}%`} bg={r.depth === "deep" ? pal.down : fg(0.18)} borderRadius="0.5rem 0.5rem 0 0" direction="column" align="center" pt="1rem" color={r.depth === "deep" ? "#FFFFFF" : pal.ink}>
                <Text fontSize="5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} {...tab}>{p1(r.int_rate)}</Text>
                <Text fontSize="1.25rem" fontWeight="900" mt="0.5rem" {...tab}>{r.int} of {r.att}</Text>
              </Flex>
            </Flex>
          ))}
        </Grid>
        <Grid templateColumns="repeat(3, minmax(0, 1fr))" columnGap="1.5rem" mt="1rem">
          {depth.map((r) => (
            <Box key={r.depth} textAlign="center">
              <Text fontSize="1.625rem" fontWeight="950" {...caps}>{r.label}</Text>
              <Text fontSize="1.125rem" fontWeight="800" color={fg(0.6)}>{p0(r.share_of_ints)} of all picks</Text>
            </Box>
          ))}
        </Grid>
      </Panel>
      <Panel pal={pal}>
        <Board pal={pal} grid rows={rowsOf("int_qb").slice(0, 10)} lead={PersonLead(pal)} leadW={LEAD} rowH="3.25rem" cols={[
          { h: "INT", w: "minmax(0, 1fr)", v: (r) => r.int, align: "center", heat: "min" },
          { h: "On deep throws", w: "minmax(0, 1fr)", v: (r) => r.deep, align: "center" },
          { h: "On 3rd down", w: "minmax(0, 1fr)", v: (r) => r.third, align: "center" },
          { h: "In the 4th", w: "minmax(0, 1fr)", v: (r) => r.q4, align: "center" },
        ]} />
      </Panel>
    </Frame>
  );
};

// ── 5. The receiver did the rest ──
const YacPlays = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = T.yac_plays.slice(0, 10);
  const max = Math.max(...rows.map((r) => Math.max(r.air, 0) + r.yac));
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="The receiver | did the rest">
      <Panel pal={pal}>
        <Flex gap="2rem" mb="1rem">
          <Flex align="center" gap="0.5rem"><Box w="1.5rem" h="1.5rem" bg={fg(0.3)} /><Text fontSize="1rem" color={fg(0.7)} {...caps}>In the air</Text></Flex>
          <Flex align="center" gap="0.5rem"><Box w="1.5rem" h="1.5rem" bg={pal.brand} /><Text fontSize="1rem" color={fg(0.7)} {...caps}>After the catch</Text></Flex>
        </Flex>
        {rows.map((r, i) => (
          <Grid key={i} templateColumns="4rem 22rem minmax(0, 1fr) 5.5rem" columnGap="1.25rem" alignItems="center" py="0.75rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
            <Text fontSize="1.125rem" color={pal.orange} {...caps}>Wk {r.week}</Text>
            <Flex align="center" gap="0.75rem" minW={0}>
              <Logo id={r.team} size={2.25} />
              <Box minW={0}>
                <Text fontSize="1.375rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap">{r.receiver}</Text>
                <Text fontSize="1rem" fontWeight="800" color={fg(0.6)} whiteSpace="nowrap">from {short(r.qb)} vs {nameOf(r.opp)}</Text>
              </Box>
            </Flex>
            <Flex h="2.25rem" bg={fg(0.05)} borderRadius="0.25rem" overflow="hidden">
              {r.air > 0 && <Box w={`${(r.air / max) * 100}%`} bg={fg(0.3)} />}
              <Flex w={`${(r.yac / max) * 100}%`} bg={pal.brand} align="center" justify="flex-end" pr="0.625rem">
                <Text fontSize="1.25rem" fontWeight="950" color="#FFFFFF" {...tab}>{r.yac}</Text>
              </Flex>
            </Flex>
            <Text fontSize="1.75rem" fontWeight="950" textAlign="right" {...tab}>{r.yards}{r.td ? <Box as="span" fontSize="1rem" color={pal.up} ml="0.25rem">TD</Box> : null}</Text>
          </Grid>
        ))}
      </Panel>
    </Frame>
  );
};

// ── 6. Who makes it after the catch for each passer ──
const YacReceivers = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = rowsOf("yac_receivers");
  const yac = sortBy(rowsOf("yac"), (r) => r.yac_per_cmp);
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Room after | the catch">
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1.5rem" alignItems="start">
        <Panel pal={pal}>
          <Label pal={pal} mb="1rem">YAC per completion, by passer</Label>
          <Board pal={pal} rows={yac.slice(0, 12)} lead={PersonLead(pal)} leadW={LEAD} rowH="3.25rem" cols={[
            { h: "YAC / Cmp", w: "minmax(0, 0.8fr)", v: (r) => r.yac_per_cmp, f: f1, bar: "pos", ink: (r) => inkOf(r.team) },
          ]} />
        </Panel>
        <Panel pal={pal}>
          <Label pal={pal} mb="1rem">His best catch and run receiver</Label>
          {rows.slice(0, 12).map((r, i) => (
            <Grid key={i} templateColumns="2.5rem minmax(0, 1fr) 6rem" columnGap="0.875rem" alignItems="center" h="3.25rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
              <Logo id={r.team} size={2.25} />
              <Box minW={0}>
                <Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{r.receiver}</Text>
                <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.6)} whiteSpace="nowrap">from {short(r.qb)} · {r.catches} catches</Text>
              </Box>
              <Text fontSize="1.75rem" fontWeight="950" textAlign="right" color={inkOf(r.team)} {...tab}>{f1(r.yac)}</Text>
            </Grid>
          ))}
        </Panel>
      </Grid>
    </Frame>
  );
};

export const THROW_POSTERS = [
  { id: "adot-yac", chip: "YAC x Depth of Target", Poster: AdotYac },
  { id: "field", chip: "Depth by Lane", Poster: Field },
  { id: "best-band", chip: "Best at Every Depth", Poster: BestBand },
  { id: "picks", chip: "Interceptions", Poster: Picks },
  { id: "yac-plays", chip: "Biggest YAC Plays", Poster: YacPlays },
  { id: "yac-receivers", chip: "Room After the Catch", Poster: YacReceivers },
];
