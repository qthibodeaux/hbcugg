import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  DATA, Frame, Panel, Label, Board, PersonLead, Logo, fgOf, caps, tab, nameOf, inkOf,
  f1, sg1, p0, rowsOf, madeAtt, scoreBefore,
} from "./stKit";

// ─────────────────────────────────────────────────────────────────────────────
// Special Teams > Field goals: the 40-yard wall, the kicker board, the most reliable kicker, blocked
// kicks, the kicks with the game on the line, and how far each team can trust its kicker.
// ─────────────────────────────────────────────────────────────────────────────

const G = "fg";
// A kicker with no counting line (every distance cell empty) is left off the board.
const KICKERS = rowsOf("kicker_board").filter((r) => madeAtt(r.u20)).map((r) => ({ ...r, id: r.team_id, name: r.kicker }));
const RETURNS = DATA.derived.block_returns ?? [];
const RANGES = [["u20", "0 to 19"], ["r20s", "20 to 29"], ["r30s", "30 to 39"], ["r40s", "40 to 49"], ["r50", "50+"]];

// A made-attempted cell, shaded by its make rate.
const RangeCell = ({ pal, v }) => {
  const fg = fgOf(pal);
  const c = madeAtt(v);
  if (!c || !c.a) return <Text textAlign="center" fontSize="1.125rem" color={fg(0.25)}>—</Text>;
  const r = c.m / c.a;
  return (
    <Flex h="2.5rem" borderRadius="0.375rem" align="center" justify="center" bg={r === 1 ? pal.up : r >= 0.5 ? `rgba(${pal.fg}, 0.16)` : pal.down} opacity={r === 1 || r < 0.5 ? 0.9 : 1}>
      <Text fontSize="1.25rem" fontWeight="950" color={r === 1 || r < 0.5 ? "#FFFFFF" : pal.ink} {...tab}>{c.m}/{c.a}</Text>
    </Flex>
  );
};

// ── 1. The 40-yard wall ──
const Wall = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const w = DATA.derived.wall;
  const cols = [["u30", "Under 30"], ["30s", "30 to 39"], ["40s", "40 to 49"], ["50", "50+"]];
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="The 40 yard | wall">
      <Panel pal={pal}>
        <Label pal={pal} mb="1.5rem">League field goal make rate by distance</Label>
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="1.5rem" alignItems="end" h="36rem" borderBottom={`0.125rem solid ${fg(0.25)}`}>
          {cols.map(([k, l], i) => (
            <Flex key={k} direction="column" justify="flex-end" h="100%">
              <Flex h={`${Math.max(w[k].pct * 100, 12)}%`} bg={i < 2 ? pal.up : i === 2 ? pal.orange : pal.down} borderRadius="0.5rem 0.5rem 0 0" direction="column" align="center" pt="1.25rem" color="#FFFFFF">
                <Text fontSize="6rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} {...tab}>{p0(w[k].pct)}</Text>
                <Text fontSize="1.375rem" fontWeight="900" mt="0.5rem" {...tab}>{w[k].made} of {w[k].att}</Text>
              </Flex>
            </Flex>
          ))}
        </Grid>
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="1.5rem" mt="1rem">
          {cols.map(([k, l]) => <Text key={k} textAlign="center" fontSize="1.625rem" fontWeight="950" {...caps}>{l}</Text>)}
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── 2. Kicker board ──
const KickerBoard = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline="Kicker | board">
    <Panel pal={pal}>
      <Board pal={pal} rows={KICKERS} lead={PersonLead(pal)} leadW="minmax(0, 1fr)" fs="1.375rem" gap="0.625rem" rowH="3.5rem" headFs="0.75rem" cols={[
        { h: "FG", w: "4rem", v: (r) => `${r.made}/${r.attempts}` },
        { h: "Long", w: "3.5rem", v: (r) => r.long, hl: "max" },
        ...RANGES.map(([k, h]) => ({ h, w: "4.25rem", align: "center", node: (r) => <RangeCell pal={pal} v={r[k]} /> })),
        { h: "Expected", w: "4.5rem", v: (r) => r.expected_makes, f: f1 },
        { h: "Above expected", w: "7rem", v: (r) => r.makes_above_expected, f: sg1, bar: "div" },
        { h: "Clutch", w: "4.25rem", v: (r) => (r.clutch && r.clutch !== "0-0" ? r.clutch : null) },
        { h: "PAT", w: "4.5rem", v: (r) => r.pat },
      ]} />
    </Panel>
  </Frame>
);

// ── 3. Most reliable ──
const Reliable = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const k = KICKERS[0];
  const ink = inkOf(k.team_id);
  const stat = (v, l, hot) => (
    <Box>
      <Text fontSize="4.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} color={hot ? ink : pal.ink} {...tab}>{v}</Text>
      <Text fontSize="1.125rem" mt="0.5rem" color={fg(0.65)} lineHeight={1.2} {...caps}>{l}</Text>
    </Box>
  );
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="The most reliable | kicker" headInk={ink}>
      <Panel pal={pal} direction="row" align="center" gap="3rem" borderTop={`0.375rem solid ${ink}`}>
        <Logo id={k.team_id} size={9} />
        <Box flex="1">
          <Text fontSize="3.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{k.name}</Text>
          <Text fontSize="1.375rem" fontWeight="800" color={fg(0.7)} mt="0.5rem" {...caps}>{nameOf(k.team_id)} · {k.rank}</Text>
        </Box>
        <Box textAlign="right">
          <Text fontSize="9rem" fontWeight="950" fontStyle="italic" lineHeight={0.85} color={ink} {...tab}>{sg1(k.makes_above_expected)}</Text>
          <Text fontSize="1.25rem" fontWeight="900" color={fg(0.7)} {...caps}>More makes than an average kicker</Text>
        </Box>
      </Panel>
      <Panel pal={pal}>
        <Grid templateColumns="repeat(3, minmax(0, 1fr))" columnGap="2rem">
          {stat(`${k.made} of ${k.attempts}`, "Field goals", true)}
          {stat(k.clutch.replace("-", " of "), "Clutch kicks", true)}
          {stat(k.pat.replace("-", " of "), "PATs")}
        </Grid>
      </Panel>
      <Panel pal={pal}>
        <Label pal={pal} mb="1rem">By distance</Label>
        <Grid templateColumns="repeat(5, minmax(0, 1fr))" columnGap="1rem">
          {RANGES.map(([key, l]) => (
            <Box key={key}>
              <Text textAlign="center" fontSize="1.125rem" fontWeight="950" color={fg(0.6)} mb="0.5rem" {...caps}>{l}</Text>
              <RangeCell pal={pal} v={k[key]} />
            </Box>
          ))}
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── 4. Blocked kicks ──
const Blocked = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = [...rowsOf("blocks")].filter((r) => r.blocked_on_us || r.blocks_made).sort((a, b) => (b.blocked_on_us + b.blocks_made) - (a.blocked_on_us + a.blocks_made));
  const max = Math.max(...rows.map((r) => Math.max(r.blocked_on_us, r.blocks_made)), 1);
  const kinds = [["fg", "Field goal", pal.down], ["pat", "PAT", pal.orange], ["punt", "Punt", fg(0.45)]];
  const most = (k) => Math.max(...rows.map((r) => r[k]));
  const top = (k) => rows.filter((r) => r[k] === most(k));
  // One mark per blocked kick taken back for a score: a solid dot for a touchdown, a ring for 2 points.
  const Dot = ({ td }) => <Box w="1.375rem" h="1.375rem" borderRadius="full" flexShrink={0} bg={td ? pal.ink : "transparent"} border={`0.25rem solid ${pal.ink}`} />;
  const Dots = ({ list }) => (list.length ? <Flex gap="0.375rem">{list.map((x, i) => <Dot key={i} td={x.score === "td"} />)}</Flex> : null);
  const Seg = ({ r, side }) => (
    <Flex h="2.25rem" w={`${((side === "on" ? r.blocked_on_us : r.blocks_made) / max) * 100}%`} direction={side === "on" ? "row-reverse" : "row"} borderRadius="0.25rem" overflow="hidden">
      {kinds.map(([k, , c]) => {
        const n = r[side === "on" ? `${k}_blocked_on_us` : `${k}_blocks_made`];
        return n ? <Flex key={k} flex={n} bg={c} align="center" justify="center"><Text fontSize="1.125rem" fontWeight="950" color="#FFFFFF" {...tab}>{n}</Text></Flex> : null;
      })}
    </Flex>
  );
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Blocked | kicks">
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.5rem">
        {[
          [top("blocked_on_us").map((r) => nameOf(r.team_id)).join(" and "), `${most("blocked_on_us")} kicks blocked each, the most`],
          [top("blocks_made").map((r) => nameOf(r.team_id)).join(" and "), `${most("blocks_made")} kicks blocked, the most`],
          [`${rows.reduce((a, r) => a + r.points_off_blocks_made, 0)} pts`, "Scored off blocked kicks, all teams"],
        ].map(([v, l]) => (
          <Panel key={l} pal={pal} borderTop={`0.375rem solid ${pal.brand}`} gap="0.5rem">
            <Text fontSize="2.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05}>{v}</Text>
            <Text fontSize="1.125rem" fontWeight="800" color={fg(0.7)} {...caps}>{l}</Text>
          </Panel>
        ))}
      </Grid>
      <Panel pal={pal}>
        <Grid templateColumns="minmax(0, 1fr) 12rem minmax(0, 1fr)" columnGap="1.25rem" pb="0.75rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Text textAlign="right" fontSize="1.125rem" color={fg(0.6)} {...caps}>Blocked against</Text>
          <Box />
          <Text fontSize="1.125rem" color={fg(0.6)} {...caps}>Blocks made</Text>
        </Grid>
        {rows.map((r) => (
          <Grid key={r.team_id} templateColumns="minmax(0, 1fr) 12rem minmax(0, 1fr)" columnGap="1.25rem" alignItems="center" minH="3.75rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
            <Flex justify="flex-end" align="center" gap="0.75rem">
              <Dots list={RETURNS.filter((x) => x.kicking_id === r.team_id)} />
              <Seg r={r} side="on" />
            </Flex>
            <Flex align="center" justify="center" gap="0.625rem"><Logo id={r.team_id} size={2} /><Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap">{nameOf(r.team_id)}</Text></Flex>
            <Flex align="center" gap="0.75rem">
              <Seg r={r} side="made" />
              <Dots list={RETURNS.filter((x) => x.blocking_id === r.team_id)} />
            </Flex>
          </Grid>
        ))}
        <Flex gap="1.5rem" mt="1rem" justify="center">
          {kinds.map(([k, l, c]) => <Flex key={k} align="center" gap="0.5rem"><Box w="1rem" h="1rem" borderRadius="0.1875rem" bg={c} /><Text fontSize="1rem" color={fg(0.7)} {...caps}>{l}</Text></Flex>)}
          <Flex align="center" gap="0.5rem"><Dot td /><Text fontSize="1rem" color={fg(0.7)} {...caps}>Block returned for a TD</Text></Flex>
          <Flex align="center" gap="0.5rem"><Dot /><Text fontSize="1rem" color={fg(0.7)} {...caps}>Block returned for 2 points</Text></Flex>
        </Flex>
      </Panel>
    </Frame>
  );
};

// ── 5. With the game on the line ──
const Clutch = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = rowsOf("deciding_kicks");
  const hero = rows[0];
  const good = (r) => r.result === "Good";
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="Game on the line | kicks">
      <Panel pal={pal} direction="row" align="center" gap="2.5rem" borderTop={`0.375rem solid ${pal.down}`}>
        <Flex align="center" gap="0.75rem"><Logo id={hero.team_id} size={5} /><Text fontSize="1.25rem" fontWeight="900" color={fg(0.5)} {...caps}>vs</Text><Logo id={hero.opponent_id} size={3.5} /></Flex>
        <Box flex="1">
          <Text fontSize="1.125rem" color={pal.orange} {...caps}>The costliest kick of the year · Week {hero.week}</Text>
          <Text fontSize="2.75rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} mt="0.25rem">{hero.distance} yards, {hero.result.toLowerCase()}</Text>
          <Text fontSize="1.375rem" fontWeight="800" color={fg(0.75)} mt="0.375rem">{hero.kicker}, {nameOf(hero.team_id)}, {hero.quarter} {hero.clock}, {scoreBefore(hero.score_before)}</Text>
        </Box>
        <Box textAlign="right"><Text fontSize="5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} color={pal.down} {...tab}>{Math.round(hero.wpa * 100)}%</Text><Text fontSize="1.125rem" fontWeight="900" color={fg(0.65)} {...caps}>Win chance lost</Text></Box>
      </Panel>
      <Panel pal={pal} gap="0">
        <Label pal={pal} mb="0.75rem">Every 4th quarter kick that could tie the game or take the lead</Label>
        <Grid templateColumns="3.25rem 4.5rem 7.5rem minmax(0, 1fr) 7rem 7rem" columnGap="1.25rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          {["", "Week", "Kick vs", "Kicker, distance, time, score", "Result", "Win chance"].map((h, i) => (
            <Text key={i} fontSize="0.875rem" color={fg(0.55)} textAlign={i === 5 ? "right" : "left"} lineHeight={1.15} {...caps}>{h}</Text>
          ))}
        </Grid>
        {rows.map((r, i) => (
          <Grid key={i} templateColumns="3.25rem 4.5rem 7.5rem minmax(0, 1fr) 7rem 7rem" columnGap="1.25rem" alignItems="center" py="0.75rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
            <Flex w="2.75rem" h="2.75rem" borderRadius="full" bg={good(r) ? pal.up : pal.down} align="center" justify="center"><Text fontSize="1.5rem" fontWeight="950" color="#FFFFFF">{good(r) ? "✓" : "✕"}</Text></Flex>
            <Text fontSize="1.25rem" fontWeight="950" color={pal.orange} {...caps}>Wk {r.week}</Text>
            <Flex align="center" gap="0.5rem"><Logo id={r.team_id} size={2.25} /><Text fontSize="0.875rem" fontWeight="900" color={fg(0.5)} {...caps}>vs</Text><Logo id={r.opponent_id} size={1.75} /></Flex>
            <Box minW={0}>
              <Text fontSize="1.5rem" fontWeight="950" lineHeight={1.1}>{r.kicker} · {r.distance} yards</Text>
              <Text fontSize="1.125rem" fontWeight="700" color={fg(0.65)}>{r.quarter} {r.clock}, {scoreBefore(r.score_before)}</Text>
            </Box>
            <Text fontSize="1.25rem" fontWeight="950" color={good(r) ? pal.up : pal.down} {...caps}>{r.result}</Text>
            <Text textAlign="right" fontSize="1.375rem" fontWeight="950" color={r.wpa >= 0 ? pal.up : pal.down} {...tab}>{r.wpa >= 0 ? "+" : "−"}{Math.abs(r.wpa * 100).toFixed(1)}%</Text>
          </Grid>
        ))}
      </Panel>
    </Frame>
  );
};

// ── 6. How far can you trust your kicker ──
const Range = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = rowsOf("kick_range");
  const marks = [32, 37, 42];
  const none = rows.filter((r) => r.trust_range == null);
  const X = (yd) => `${((yd - 25) / 22) * 100}%`;
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="How far can you | trust your kicker">
      <Panel pal={pal}>
        <Label pal={pal} mb="1rem">The farthest distance each team's kickers make 75% or more</Label>
        <Box position="relative" h="31rem" mt="1rem">
          {marks.map((m) => {
            const teams = rows.filter((r) => r.trust_range === m);
            return (
              <Grid key={m} position="absolute" left={X(m)} bottom="6.5rem" transform="translateX(-50%)" templateColumns="repeat(2, 4rem)" gap="0.75rem" justifyItems="center" alignContent="end">
                {teams.map((r) => <Logo key={r.team_id} id={r.team_id} size={4} />)}
              </Grid>
            );
          })}
          <Box position="absolute" left={0} right={0} bottom="2.5rem" h="3rem" bg="#2E6B3F" borderRadius="0.375rem">
            {[30, 35, 40, 45].map((y) => <Box key={y} position="absolute" top={0} bottom={0} left={X(y)} w="0.125rem" bg="rgba(255,255,255,0.4)" />)}
            {marks.map((m) => <Box key={m} position="absolute" top="-0.5rem" bottom="-0.5rem" left={X(m)} w="0.375rem" transform="translateX(-50%)" bg={pal.brand} borderRadius="full" />)}
          </Box>
          {marks.map((m) => (
            <Box key={m} position="absolute" left={X(m)} bottom={0} transform="translateX(-50%)" textAlign="center">
              <Text fontSize="2rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{m} yards</Text>
            </Box>
          ))}
        </Box>
      </Panel>
      {none.length > 0 && (
        <Panel pal={pal} direction="row" align="center" gap="1.5rem">
          {none.map((r) => <Logo key={r.team_id} id={r.team_id} size={4} />)}
          <Box>
            <Text fontSize="2rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{none.map((r) => nameOf(r.team_id)).join(", ")}</Text>
            <Text fontSize="1.25rem" fontWeight="800" color={fg(0.7)} mt="0.375rem" {...caps}>No trusted range: {none.map((r) => `${r.fg_made} of ${r.fg_attempts}`).join(", ")} on field goals</Text>
          </Box>
        </Panel>
      )}
    </Frame>
  );
};

export const FG_POSTERS = [
  { id: "fg-wall", chip: "The 40 yard wall", Poster: Wall },
  { id: "fg-board", chip: "Kicker board", Poster: KickerBoard },
  { id: "fg-reliable", chip: "Most reliable", Poster: Reliable },
  { id: "fg-blocked", chip: "Blocked kicks", Poster: Blocked },
  { id: "fg-clutch", chip: "Game on the line", Poster: Clutch },
  { id: "fg-range", chip: "Kick range", Poster: Range },
];

