import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { DATA, TEAMS, off, def, p0, Frame, Panel, Board, TeamLead, Logo, fgOf, caps, tab, nameOf, inkOf } from "./fsKit";

// ─────────────────────────────────────────────────────────────────────────────
// Final Stretch > How They Finished: one card per team (its finish, the line on it, the one number that tells it and
// the player), six to a poster, and all 18 on one board, best finish first. Phrases, numbers and players are the backend's
// (ENDINGS.md / endings_2026.json, 2026-11-24) except where EDITS says otherwise. Ranks are adjusted EPA of 18 in the stretch, 1 is best; records are
// all games.
// ─────────────────────────────────────────────────────────────────────────────

// Our captions where the backend's dwelt on the losing (host's call, 2026-11-24: keep it positive). `stat` swaps a last
// place number for what the team did best: [side, field, label], its rank read off the same 18 teams (higher is better).
const EDITS = {
  swacalc: { phrase: "Best offense in the league" },
  swacbcu: { phrase: "Beat J State, lived in the backfield", stat: [def, "havoc_rate", "Havoc rate"] },
  swactsu: { phrase: "Beat Southern and Grambling", stat: [off, "explosive_rate_rush", "Explosive run rate"] },
  swacmvsu: { phrase: "Moved the pile in short yardage", stat: [off, "power_success", "Power runs converted"] },
  meacmsu: { phrase: "Got the ball right back", stat: [def, "three_and_out_rate", "Three and outs forced"] },
  meachu: { phrase: "Kept teams in 3rd and long", stat: [def, "third_long_share", "Of third downs faced were 3rd and long"] },
  meacnsu: { phrase: "Big plays and a 35-7 finish" },
  meacdsu: { phrase: "Big plays, back to back wins" },
};
const edited = (r) => {
  const { stat, ...rest } = EDITS[r.team_id] ?? {};
  if (!stat) return { ...r, ...rest };
  const [read, key, label] = stat;
  const v = read(TEAMS.find((t) => t.id === r.team_id), key);
  return { ...r, ...rest, value: p0(v), stat: label, rank: 1 + TEAMS.filter((t) => read(t, key) > v).length };
};
const ROWS = DATA.endings.map(edited);
const G = "How They Finished";

// A rank of 18, green near the top and red near the bottom.
const rankBg = (pal, rank) => {
  const t = (9.5 - rank) / 8.5;
  return `color-mix(in srgb, ${t >= 0 ? pal.up : pal.down} ${Math.round(Math.abs(t) * 38)}%, transparent)`;
};

const Rank = ({ pal, label, rank }) => (
  <Flex flex="1" align="baseline" justify="space-between" px="0.75rem" py="0.4375rem" borderRadius="0.375rem" bg={rankBg(pal, rank)}>
    <Text fontSize="0.875rem" color={fgOf(pal)(0.7)} {...caps}>{label}</Text>
    <Text fontSize="1.375rem" fontWeight="950" lineHeight={1} {...tab}>#{rank}</Text>
  </Flex>
);

const Card = ({ pal, r }) => {
  const fg = fgOf(pal);
  const ink = inkOf(r.team_id);
  return (
    <Flex direction="column" bg={pal.panel} px="1.5rem" pt="1.25rem" pb="1.375rem" gap="1rem" minW={0} borderTop={`0.5rem solid ${ink}`}>
      <Flex align="center" justify="space-between" gap="0.75rem">
        <Flex align="center" gap="0.875rem" minW={0}>
          <Logo id={r.team_id} size={3.5} />
          <Box minW={0}>
            <Text fontSize={nameOf(r.team_id).length > 12 ? "1.25rem" : "1.5rem"} fontWeight="950" textTransform="uppercase" lineHeight={1} whiteSpace="nowrap">{nameOf(r.team_id)}</Text>
            <Text fontSize="1.0625rem" fontWeight="800" color={fg(0.6)} mt="0.25rem" {...tab}>{r.record} season</Text>
          </Box>
        </Flex>
        <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={0.85} letterSpacing="-0.04em" color={ink} whiteSpace="nowrap" {...tab}>{r.finish}</Text>
      </Flex>
      <Text fontSize="1.75rem" fontWeight="950" lineHeight={1.08} minH="3.8rem">{r.phrase}</Text>
      <Flex align="center" gap="1.125rem" py="0.875rem" borderTop={`0.0625rem solid ${fg(0.12)}`} borderBottom={`0.0625rem solid ${fg(0.12)}`}>
        <Text fontSize="3.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.85} letterSpacing="-0.04em" whiteSpace="nowrap" {...tab}>{r.value}</Text>
        <Box minW={0}>
          <Text fontSize="1.1875rem" fontWeight="900" lineHeight={1.15}>{r.stat}</Text>
          <Text fontSize="1.0625rem" fontWeight="900" color={pal.orange} mt="0.1875rem" {...tab}>#{r.rank} of 18</Text>
        </Box>
      </Flex>
      <Flex gap="0.5rem">
        <Rank pal={pal} label="Offense" rank={r.offense_rank} />
        <Rank pal={pal} label="Defense" rank={r.defense_rank} />
      </Flex>
      <Box mt="auto">
        <Text fontSize="1.4375rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} color={ink}>{r.player}</Text>
        <Text fontSize="1.125rem" fontWeight="800" color={fg(0.75)} mt="0.1875rem">{r.line}</Text>
      </Box>
    </Flex>
  );
};

// Best finish first: the stretch record, then more wins, then the season record.
const pct = (rec) => { const [w, l] = rec.split("-").map(Number); return w / (w + l); };
const wins = (rec) => Number(rec.split("-")[0]);
const byFinish = (rows) => [...rows].sort((a, b) => pct(b.finish) - pct(a.finish) || wins(b.finish) - wins(a.finish) || pct(b.record) - pct(a.record));

const six = (group) => ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline={`${group}: | How They Finished`}>
    <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.125rem">
      {byFinish(ROWS.filter((r) => r.group === group)).map((r) => <Card key={r.team_id} pal={pal} r={r} />)}
    </Grid>
  </Frame>
);

const All = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rank = (h, k) => ({
    h, w: "5.75rem", align: "center",
    node: (r) => (
      <Flex h="2.75rem" align="center" justify="center" borderRadius="0.375rem" bg={rankBg(pal, r[k])}>
        <Text fontSize="1.375rem" fontWeight="950" {...tab}>{r[k]}</Text>
      </Flex>
    ),
  });
  return (
    <Frame pal={pal} innerRef={innerRef} group={G} headline="How They | Finished">
      <Panel pal={pal}>
        <Board pal={pal} grid rows={byFinish(ROWS).map((r) => ({ ...r, id: r.team_id }))} lead={TeamLead(pal)} leadW="17.5rem" rowH="3.75rem" fs="1.375rem" headFs="0.8125rem" cols={[
          { h: "Finish", w: "5rem", v: (r) => r.finish, align: "center" },
          { h: "Season", w: "5rem", v: (r) => r.record, align: "center" },
          rank("Offense", "offense_rank"), rank("Defense", "defense_rank"),
          { h: "How they finished", w: "minmax(0, 1.25fr)", align: "left", node: (r) => <Text fontSize="1.25rem" fontWeight="900" lineHeight={1.15}>{r.phrase}</Text> },
          {
            h: "The number", w: "minmax(0, 1fr)", align: "left",
            node: (r) => (
              <Flex align="center" gap="0.625rem">
                <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" whiteSpace="nowrap" color={inkOf(r.id)} {...tab}>{r.value}</Text>
                <Text fontSize="1rem" fontWeight="800" color={fg(0.7)} lineHeight={1.1}>{r.stat}</Text>
              </Flex>
            ),
          },
        ]} />
      </Panel>
    </Frame>
  );
};

export const ENDING_POSTERS = [
  { id: "ending-all", chip: "All 18", Poster: All },
  { id: "ending-meac", chip: "MEAC", Poster: six("MEAC") },
  { id: "ending-swac-east", chip: "SWAC East", Poster: six("SWAC East") },
  { id: "ending-swac-west", chip: "SWAC West", Poster: six("SWAC West") },
];
