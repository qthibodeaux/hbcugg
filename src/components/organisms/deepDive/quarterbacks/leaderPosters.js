import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Logo, fgOf, caps, tab, inkOf, nameOf, DATA, T, byQb, sortBy, shade, dash, f1, sg3, p0 } from "./qbKit";
import { teamMeta } from "../../../game/export/exportData";

// ─────────────────────────────────────────────────────────────────────────────
// Quarterbacks > Passers: one poster each for the MEAC, the SWAC East and the SWAC West. Each of the six
// teams gets an equal card for its lead passer (most dropbacks), most passing yards first; nobody is spotlighted.
// Three columns, two rows.
// A card: the passer and team, his yards, his line, and his passing grid (3x3: deep / medium / short by
// left / middle / right).
//
// The grid is each passer's own, from his profile (players/profile/2026/{person_id}.json, field_map.passing):
// attempts, completions and yards per cell, copied into `DATA.passer_grids[name].cells`. A cell is shaded by
// its completion rate against the league's (green above, red below); fewer than 5 throws, no shade.
// ─────────────────────────────────────────────────────────────────────────────

const G = "Passers";
const DEPTHS = [["deep", "Deep"], ["medium", "Med"], ["short", "Short"]];
const DIRS = [["left", "Left"], ["middle", "Mid"], ["right", "Right"]];

const groupOf = (id) => {
  const m = teamMeta(id);
  return m?.conference === "MEAC" ? "meac" : m?.division === "East" ? "east" : "west";
};
const BOARD = byQb("board");
const ADOT = byQb("adot");
// Each team's lead passer: the one with the most dropbacks for that team.
const BOX = byQb("box");
const LEADS = Object.values(T.passers.reduce((m, r) => (!m[r.team] || r.db > m[r.team].db ? { ...m, [r.team]: r } : m), {}));
const PASSERS = (g) => sortBy(LEADS.filter((r) => groupOf(r.team) === g).map((r) => ({ ...BOX[r.qb], qb: r.qb, team: r.team })), (r) => r.yds);
const LEAGUE_CMP = T.league_seasons.find((r) => r.season === DATA.season)?.cmp_pct ?? 0.58;
const EPA_RANK = Object.fromEntries(sortBy(T.board, (r) => r.epa_per_db).map((r, i) => [r.qb, i + 1]));

const Cell = ({ pal, c, ink }) => {
  const fg = fgOf(pal);
  const has = c && c.attempts > 0;
  return (
    <Flex direction="column" justify="center" align="center" h="4.75rem" borderRadius="0.375rem" bg={has && c.attempts >= 5 ? shade(pal, c.completions / c.attempts, LEAGUE_CMP, 0.35) : fg(0.05)}>
      {has ? (
        <>
          <Text fontSize="1.375rem" fontWeight="950" lineHeight={1} {...tab}>{c.yards}</Text>
          <Text fontSize="0.8125rem" fontWeight="800" color={fg(0.7)} mt="0.25rem" whiteSpace="nowrap" {...tab}>{c.completions}/{c.attempts}</Text>
        </>
      ) : (
        <Text fontSize="1.25rem" fontWeight="900" color={fg(0.3)}>{dash}</Text>
      )}
    </Flex>
  );
};

const Card = ({ pal, r }) => {
  const fg = fgOf(pal);
  const b = BOARD[r.qb] ?? {};
  const ink = inkOf(r.team);
  const cells = DATA.passer_grids?.[r.qb]?.cells ?? [];
  const cell = (d, l) => cells.find((c) => c.depth === d && c.direction === l);
  const stat = (value, label, hot) => (
    <Box minW={0}>
      <Text fontSize="1.5rem" fontWeight="950" lineHeight={1} color={hot ? ink : pal.ink} whiteSpace="nowrap" {...tab}>{value}</Text>
      <Text fontSize="0.8125rem" color={fg(0.55)} mt="0.25rem" whiteSpace="nowrap" {...caps}>{label}</Text>
    </Box>
  );
  return (
    <Flex direction="column" bg={pal.panel} px="1.5rem" py="1.25rem" gap="1rem" minW={0} borderTop={`0.375rem solid ${ink}`}>
      <Flex align="center" justify="space-between" gap="0.75rem" minW={0}>
        <Flex align="center" gap="0.75rem" minW={0}>
          <Logo id={r.team} size={2.75} />
          <Box minW={0}>
            <Text fontSize={r.qb.length > 15 ? "1.1875rem" : "1.4375rem"} fontWeight="950" textTransform="uppercase" lineHeight={1} whiteSpace="nowrap">{r.qb}</Text>
            <Text fontSize="0.9375rem" fontWeight="900" color={ink} mt="0.25rem" {...caps}>{nameOf(r.team)}</Text>
          </Box>
        </Flex>
        <Box textAlign="right" flexShrink={0}>
          <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} color={ink} {...tab}>{r.yds.toLocaleString()}</Text>
          <Text fontSize="0.8125rem" color={fg(0.6)} mt="0.25rem" {...caps}>Pass yds</Text>
        </Box>
      </Flex>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" columnGap="0.75rem" rowGap="0.75rem" py="0.75rem" borderTop={`0.0625rem solid ${fg(0.1)}`} borderBottom={`0.0625rem solid ${fg(0.1)}`}>
        {stat(`${r.cmp}/${r.att}`, "Cmp/Att")}
        {stat(r.td, "TD", true)}
        {stat(r.int, "INT")}
        {stat(sg3(b.epa_per_db), `EPA/DB #${EPA_RANK[r.qb] ?? dash}`, true)}
        {stat(p0(b.succ), "Success")}
        {stat(f1(ADOT[r.qb]?.adot), "aDOT")}
      </Grid>
      <Grid templateColumns="4.5rem repeat(3, minmax(0, 1fr))" gap="0.375rem" alignItems="center">
        <Box />
        {DIRS.map(([k, l]) => <Text key={k} textAlign="center" fontSize="0.875rem" color={fg(0.6)} {...caps}>{l}</Text>)}
        {DEPTHS.map(([d, label]) => [
          <Text key={d} fontSize="0.9375rem" color={fg(0.75)} {...caps}>{label}</Text>,
          ...DIRS.map(([l]) => <Cell key={`${d}-${l}`} pal={pal} c={cell(d, l)} ink={ink} />),
        ])}
      </Grid>
    </Flex>
  );
};

const Group = (group, title) => ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline={`${title} | Passers`}>
    <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.25rem">
      {PASSERS(group).map((r) => <Card key={r.qb} pal={pal} r={r} />)}
    </Grid>
  </Frame>
);

export const LEADER_POSTERS = [
  { id: "passers-meac", chip: "MEAC", Poster: Group("meac", "MEAC") },
  { id: "passers-swac-east", chip: "SWAC East", Poster: Group("east", "SWAC East") },
  { id: "passers-swac-west", chip: "SWAC West", Poster: Group("west", "SWAC West") },
];
