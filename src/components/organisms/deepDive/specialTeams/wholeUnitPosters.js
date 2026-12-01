import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Panel, Label, PlayList, Logo, fgOf, caps, tab, nameOf, inkOf, f1, sg1, rowsOf, SECTION } from "./stKit";

// ─────────────────────────────────────────────────────────────────────────────
// Special Teams > All units: who has the best special teams, the specialists of the year, the ten
// biggest plays, and one team's season game by game (the poster takes a `team`).
// ─────────────────────────────────────────────────────────────────────────────

const UNITS = [
  ["field_goal_unit", "field_goal_epa", "FG"], ["fg_defense", "field_goal_defense_epa", "FG def"],
  ["pat_offense", "pat_epa", "PAT"], ["pat_defense", "pat_defense_epa", "PAT def"],
  ["kickoff_team", "kickoff_coverage_epa", "KO cov"], ["kickoff_return", "kick_return_epa", "KO ret"],
  ["punt_team", "punt_epa", "Punt"], ["punt_return", "punt_return_epa", "Punt ret"],
];
const VALUE = rowsOf("unit_value");
const LEDGER = rowsOf("game_ledger");
export const LEDGER_TEAMS = [...new Set(LEDGER.map((r) => r.team_id))].sort((a, b) => nameOf(a).localeCompare(nameOf(b)));

// A value cell: green for points gained, red for points lost, stronger the bigger it is.
const Heat = ({ pal, v, max, big }) => {
  const a = Math.min(1, Math.abs(v ?? 0) / max);
  const strong = a > 0.45;
  return (
    <Flex h={big ? "3.25rem" : "2.75rem"} borderRadius="0.25rem" align="center" justify="center" position="relative" overflow="hidden" bg={`rgba(${pal.fg}, 0.04)`}>
      <Box position="absolute" inset={0} bg={v >= 0 ? pal.up : pal.down} opacity={0.12 + 0.8 * a} />
      <Text position="relative" fontSize={big ? "1.375rem" : "1.125rem"} fontWeight="950" color={strong ? "#FFFFFF" : pal.ink} {...tab}>{sg1(v)}</Text>
    </Flex>
  );
};

// ── 1. Who has the best special teams ──
const Value = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const max = Math.max(...VALUE.flatMap((r) => UNITS.map(([k]) => Math.abs(r[k]))));
  const cols = `minmax(0, 1fr) repeat(8, 6.5rem)`;
  return (
    <Frame pal={pal} innerRef={innerRef} group="all" headline="Who has the best | special teams">
      <Panel pal={pal}>
        <Label pal={pal} mb="1rem">Expected points added by each unit</Label>
        <Grid templateColumns={cols} columnGap="0.5rem" pb="0.625rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Box />
          {UNITS.map(([, , l]) => <Text key={l} textAlign="center" fontSize="0.9375rem" color={fg(0.6)} {...caps}>{l}</Text>)}
        </Grid>
        {VALUE.map((r, i) => (
          <Grid key={r.team_id} templateColumns={cols} columnGap="0.5rem" alignItems="center" py="0.375rem" borderBottom={`0.0625rem solid ${fg(0.06)}`}>
            <Flex align="center" gap="0.75rem" minW={0}>
              <Text w="1.75rem" fontSize="1.125rem" fontWeight="900" color={fg(0.45)} textAlign="right" {...tab}>{i + 1}</Text>
              <Logo id={r.team_id} size={2.25} />
              <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap">{nameOf(r.team_id)}</Text>
            </Flex>
            {UNITS.map(([k]) => <Heat key={k} pal={pal} v={r[k]} max={max} />)}
          </Grid>
        ))}
      </Panel>
    </Frame>
  );
};

// ── 2. Specialists of the year ──
const Awards = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const a = SECTION.whole_unit.awards;
  const cards = [
    ["Kicker", a.kicker, sg1(a.kicker.value)],
    ["Punter", a.punter, f1(a.punter.value)],
    ["Kick returner", a.kick_returner, sg1(a.kick_returner.value)],
    ["Punt returner", a.punt_returner, f1(a.punt_returner.value)],
  ];
  return (
    <Frame pal={pal} innerRef={innerRef} group="all" headline="Specialists | of the year so far">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.5rem">
        {cards.map(([role, w, v]) => {
          const ink = inkOf(w.team_id);
          return (
            <Panel key={role} pal={pal} borderTop={`0.5rem solid ${ink}`} gap="1.25rem">
              <Text fontSize="1.375rem" color={pal.orange} {...caps}>{role}</Text>
              <Flex align="center" gap="1.25rem">
                <Logo id={w.team_id} size={6} />
                <Box minW={0}>
                  <Text fontSize="2.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{w.name}</Text>
                  <Text fontSize="1.25rem" fontWeight="800" color={fg(0.65)} mt="0.375rem" {...caps}>{nameOf(w.team_id)}</Text>
                </Box>
              </Flex>
              <Box pt="1rem" borderTop={`0.0625rem solid ${fg(0.1)}`}>
                <Text fontSize="5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} color={ink} {...tab}>{v}</Text>
                <Text fontSize="1.125rem" fontWeight="900" color={fg(0.65)} mt="0.375rem" {...caps}>{w.by}</Text>
              </Box>
            </Panel>
          );
        })}
      </Grid>
    </Frame>
  );
};

// ── 3. Top 10 plays ──
const TopPlays = ({ pal, innerRef }) => {
  const rows = rowsOf("top_plays").map((r) => ({
    week: r.week, a: r.for_team_id, b: r.against_id, val: r.wpa,
    title: r.what, sub: `${r.unit} · Q${r.quarter} ${r.clock} · for ${nameOf(r.for_team_id)}`,
  }));
  return (
    <Frame pal={pal} innerRef={innerRef} group="all" headline="The 10 biggest | special teams plays">
      <Panel pal={pal}>
        <Label pal={pal} mb="0.5rem">Win probability swing, for the team that gained it (first logo)</Label>
        <PlayList pal={pal} rows={rows} />
      </Panel>
    </Frame>
  );
};

// ── 4. One team's season, game by game ──
const EVENT = {
  fg_missed: ["Missed FG", "down"], fg_blocked: ["FG blocked", "down"], pat_missed: ["Missed PAT", "down"], pat_blocked: ["PAT blocked", "down"],
  punt_blocked: ["Punt blocked", "down"], kick_return_td: ["Kick return TD", "up"], punt_return_td: ["Punt return TD", "up"],
  kick_return_fumble_lost: ["Return fumble lost", "down"], punt_muff_lost: ["Muff lost", "down"], punted_in_fg_range: ["Punted in FG range", "down"],
};
export const Ledger = ({ pal, innerRef, team }) => {
  const fg = fgOf(pal);
  const id = team ?? LEDGER_TEAMS[0];
  const games = LEDGER.filter((r) => r.team_id === id).sort((a, b) => a.week - b.week);
  const max = Math.max(...LEDGER.flatMap((r) => UNITS.map(([, k]) => Math.abs(r[k] ?? 0))), 1);
  const ink = inkOf(id);
  const cols = `5.5rem minmax(0, 1fr) repeat(8, 5rem) 6.5rem`;
  return (
    <Frame pal={pal} innerRef={innerRef} group="all" headline={`${nameOf(id)} | game by game`} headInk={ink}>
      <Panel pal={pal}>
        <Grid templateColumns={cols} columnGap="0.5rem" pb="0.625rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Box /><Box />
          {UNITS.map(([, , l]) => <Text key={l} textAlign="center" fontSize="0.875rem" color={fg(0.6)} {...caps}>{l}</Text>)}
          <Text textAlign="center" fontSize="0.875rem" color={fg(0.6)} {...caps}>Total</Text>
        </Grid>
        {games.map((g) => (
          <Box key={g.week} py="0.875rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
            <Grid templateColumns={cols} columnGap="0.5rem" alignItems="center">
              <Text fontSize="1.25rem" fontWeight="950" color={pal.orange} {...caps}>Wk {g.week}</Text>
              <Flex align="center" gap="0.625rem" minW={0}><Text fontSize="0.875rem" fontWeight="900" color={fg(0.5)} {...caps}>vs</Text><Logo id={g.opponent_id} size={2} /><Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap">{nameOf(g.opponent_id)}</Text></Flex>
              {UNITS.map(([, k]) => <Heat key={k} pal={pal} v={g[k]} max={max} />)}
              <Heat pal={pal} v={g.total_epa} max={max} big />
            </Grid>
            {g.events?.length > 0 && (
              <Flex gap="0.5rem" mt="0.625rem" ml="5.5rem" wrap="wrap">
                {g.events.map((e, i) => {
                  const [l, tone] = EVENT[e] ?? [e.replace(/_/g, " "), "down"];
                  return <Text key={i} px="0.75rem" py="0.25rem" borderRadius="full" fontSize="0.9375rem" color="#FFFFFF" bg={tone === "up" ? pal.up : pal.down} {...caps}>{l}</Text>;
                })}
              </Flex>
            )}
          </Box>
        ))}
      </Panel>
    </Frame>
  );
};

export const ALL_POSTERS = [
  { id: "all-value", chip: "Best special teams", Poster: Value },
  { id: "all-awards", chip: "Specialists of the year", Poster: Awards },
  { id: "all-top", chip: "Top 10 plays", Poster: TopPlays },
  { id: "all-ledger", chip: "Team ledger", Poster: Ledger, teamPicker: true },
];
