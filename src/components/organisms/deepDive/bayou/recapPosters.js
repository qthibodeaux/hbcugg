import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  DATA, SOU, GRAM, Frame, Hero, Panel, Label, Logo, fgOf, caps, tab, nameOf, inkOf, WinChart, Moment, markAt, textOn,
} from "./bayouKit";
import { Headline } from "./bayouPosters";
import { UsMap, MapText, Marker, MapSide } from "../maps/mapsKit";
import { teamLogo } from "../../../game/export/exportData";
import R from "../../../../data/bayouRecap2026.json";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Bayou Classic Recap: the 2026 game, Southern 31, Grambling 29, on its own
// (the Bayou Classic dive stays the preview). Data: src/data/bayouRecap2026.json, the published game page
// (game-center/games/2026/gsusu26.json) and the backend's RECAP.md; the preview's keys come from the dossier tables.
// ─────────────────────────────────────────────────────────────────────────────

export { R as RECAP };

// ── The finish ──
const MOMENTS = [
  { q: 1, clock: "12:01", team: GRAM, when: "Q1 12:01 · 3rd and 3", text: "Jacobe Robinson runs 48 yards for a touchdown." },
  { q: 3, clock: "04:04", team: SOU, when: "Q3 4:04 · 3rd and 9", text: "Christian Johnson runs 64 yards for a touchdown. Southern leads 28 to 10." },
  { q: 3, clock: "03:53", team: GRAM, when: "Q3 3:53 · Kickoff", text: "Tony Phillips Jr. returns the kickoff 91 yards for a touchdown." },
  { q: 4, clock: "03:56", team: GRAM, when: "Q4 3:56", text: "Ashton Frye hits Lantavious Murphy for a 45 yard touchdown. The extra point misses: 31 to 23." },
  { q: 4, clock: "02:34", team: GRAM, when: "Q4 2:34 · 3rd and 6", text: "Isaiah Pina catches a 56 yard pass. Micheal Freeman Jr. forces the fumble and Lonell Cunningham recovers." },
  { q: 4, clock: "00:45", pick: "end", team: SOU, when: "Q4 0:45 · 4th and 2", text: "Frye runs 15 yards for a touchdown. The two point pass fails, and Southern holds on." },
];

const Finish = ({ pal, innerRef }) => {
  const g = R.game;
  const marks = MOMENTS.map((m, i) => ({ ...markAt(g, i + 1, m.q, m.clock, m.pick), team: m.team }));
  return (
    <Frame pal={pal} innerRef={innerRef} group="The Finish" headline={<Headline g={g} />}>
      <Hero pal={pal} items={[
        { value: "14", label: `${nameOf(SOU)}'s lead with 4:30 left`, team: SOU },
        { value: "12", label: `${nameOf(GRAM)} points after that`, team: GRAM },
        { value: "0:45", label: "Left when the two point pass failed", team: SOU },
      ]} />
      <Panel pal={pal} px="1.75rem" py="1.5rem">
        <Flex align="center" justify="space-between" mb="0.75rem">
          <Label pal={pal}>Win chance, every snap</Label>
          <Text fontSize="1rem" color={fgOf(pal)(0.6)} {...caps} {...tab}>{g.crowd.toLocaleString()} fans · Superdome</Text>
        </Flex>
        <WinChart pal={pal} game={g} marks={marks} low />
      </Panel>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem">
        {MOMENTS.map((m, i) => <Moment key={i} pal={pal} n={i + 1} when={m.when} team={m.team} text={m.text} />)}
      </Grid>
    </Frame>
  );
};

// ── The recap: the preview's keys, graded ──
const pctRank = (off, stat, side) => {
  const c = DATA.matchup[off].find((r) => r.stat === stat)[side];
  return `${c.value.toFixed(1)}% · #${c.rank}`;
};
const KEYS = [
  { team: SOU, key: "Southern 3rd downs", was: () => pctRank(SOU, "3rd-down conversion", "off"), wasSub: "3rd down conversion", got: "9 of 15", sub: "Plus 2 of 2 on 4th down", verdict: "Held", fav: SOU },
  { team: GRAM, key: "Grambling pass rush", was: () => pctRank(SOU, "Sack rate", "def"), wasSub: "Sack rate", got: "0 sacks", sub: "On 25 dropbacks", verdict: "Southern won it", fav: SOU },
  { team: SOU, key: "Southern run game", was: () => `${DATA.basics[SOU].find((r) => r.stat === "Rushing yards per game").off.value.toFixed(1)} · #1`, wasSub: "Rushing yards per game", got: "280 yards", sub: "6.8 per carry", verdict: "Held", fav: SOU },
  { team: GRAM, key: "Grambling red zone defense", was: () => pctRank(SOU, "Red-zone TD rate", "def"), wasSub: "Red zone TD rate allowed", got: "80%", sub: "Southern red zone TD rate", verdict: "About right", fav: SOU },
  { team: GRAM, key: "Grambling 3rd downs", was: () => pctRank(GRAM, "3rd-down conversion", "off"), wasSub: "3rd down conversion", got: "4 of 12", sub: "33%", verdict: "Didn't happen", fav: SOU },
  { team: GRAM, key: "Grambling run game", was: () => `#${DATA.matchup[GRAM].find((r) => r.stat === "Runs stuffed").def.rank}`, wasSub: "Southern in runs stuffed", got: "166 yards", sub: "6.6 per carry", verdict: "Held", fav: GRAM },
];

const Keys = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const cols = "3rem minmax(0, 1.25fr) minmax(0, 1fr) minmax(0, 1fr) 13rem";
  const went = KEYS.filter((k) => k.fav === SOU).length;
  return (
    <Frame pal={pal} innerRef={innerRef} group="The Keys" headline="The Keys, | Graded">
      <Hero pal={pal} items={[
        { value: `${went} of ${KEYS.length}`, label: `Keys that went ${nameOf(SOU)}'s way`, team: SOU },
        { value: "0", label: "Sacks of Christian Johnson", team: SOU },
        { value: "166", label: `${nameOf(GRAM)} rushing yards`, team: GRAM },
      ]} />
      <Panel pal={pal} px="1.75rem" py="1.25rem">
        <Grid templateColumns={cols} columnGap="1.25rem" alignItems="center" pb="0.75rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Box /><Box />
          {["Preview", "Bayou Classic", "Verdict"].map((h) => <Text key={h} fontSize="0.9375rem" color={fg(0.55)} {...caps}>{h}</Text>)}
        </Grid>
        {KEYS.map((k, i) => {
          const ink = inkOf(k.fav);
          return (
            <Grid key={k.key} templateColumns={cols} columnGap="1.25rem" alignItems="center" py="1.125rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
              <Logo id={k.team} size={2.75} />
              <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05}>{k.key}</Text>
              <Box minW={0}>
                <Text fontSize="1.625rem" fontWeight="900" lineHeight={1} color={fg(0.75)} whiteSpace="nowrap" {...tab}>{k.was()}</Text>
                {k.wasSub && <Text fontSize="0.875rem" color={fg(0.55)} mt="0.375rem" {...caps}>{k.wasSub}</Text>}
              </Box>
              <Box minW={0}>
                <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} whiteSpace="nowrap" {...tab}>{k.got}</Text>
                <Text fontSize="0.875rem" color={fg(0.6)} mt="0.375rem" {...caps}>{k.sub}</Text>
              </Box>
              <Flex h="3rem" align="center" justify="center" bg={ink} borderRadius="0.25rem" px="0.75rem">
                <Text fontSize="1.125rem" fontWeight="950" color={textOn(ink)} whiteSpace="nowrap" {...caps}>{k.verdict}</Text>
              </Flex>
            </Grid>
          );
        })}
      </Panel>
    </Frame>
  );
};

// ── The recap: Christian Johnson's day ──
const Johnson = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const J = R.johnson;
  const ink = inkOf(SOU);
  const board = R.passing.slice(0, 8);
  const max = board[0].line.yds;
  const rest = J.team_yards - J.pass.yds - J.rush.yds;
  const parts = [
    { l: "Johnson passing", v: J.pass.yds, o: 1 },
    { l: "Johnson rushing", v: J.rush.yds, o: 0.6 },
    { l: "Everyone else", v: rest, o: 0 },
  ];
  return (
    <Frame pal={pal} innerRef={innerRef} group="Christian Johnson" headline={<Box as="span" color={ink}>Christian Johnson</Box>}>
      <Hero pal={pal} items={[
        { value: String(J.pass.yds), label: "Passing yards, a Bayou Classic best", team: SOU },
        { value: String(J.rush.yds), label: `Rushing yards on ${J.rush.car} carries`, team: SOU },
        { value: String(J.pass.yds + J.rush.yds), label: `Of ${nameOf(SOU)}'s ${J.team_yards} yards`, team: SOU },
      ]} />
      <Grid templateColumns="minmax(0, 1.4fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.75rem">Passing yards, every Bayou Classic since 2019</Label>
          {board.map((r, i) => {
            const me = r.year === 2026 && r.player === J.player;
            return (
              <Grid key={i} templateColumns="2.25rem 13rem minmax(0, 1fr) 4rem" columnGap="0.875rem" alignItems="center" py="0.5rem">
                <Logo id={r.team} size={2} />
                <Box minW={0}>
                  <Text fontSize="1.125rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis" color={me ? ink : pal.ink}>{r.player}</Text>
                  <Text fontSize="0.875rem" color={fg(0.55)} {...tab}>{r.year}</Text>
                </Box>
                <Box h="1.75rem" bg={fg(0.06)}>
                  <Box h="100%" w={`${(r.line.yds / max) * 100}%`} bg={inkOf(r.team)} opacity={me ? 1 : 0.4} />
                </Box>
                <Text fontSize="1.625rem" fontWeight="950" fontStyle="italic" textAlign="right" color={me ? ink : pal.ink} {...tab}>{r.line.yds}</Text>
              </Grid>
            );
          })}
        </Panel>
        <Panel pal={pal} gap="1.25rem">
          <Label pal={pal}>{nameOf(SOU)}'s {J.team_yards} yards</Label>
          <Flex h="3.5rem" gap="0.25rem">
            {parts.map((p) => <Box key={p.l} flex={p.v} bg={p.o ? ink : fg(0.14)} opacity={p.o || 1} />)}
          </Flex>
          <Box>
            {parts.map((p, i) => (
              <Flex key={p.l} align="center" gap="0.875rem" py="0.625rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                <Box w="1.25rem" h="1.25rem" flexShrink={0} bg={p.o ? ink : fg(0.14)} opacity={p.o || 1} />
                <Text flex="1" fontSize="1.125rem" fontWeight="900" textTransform="uppercase">{p.l}</Text>
                <Text fontSize="2rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={p.o ? ink : pal.ink} {...tab}>{p.v}</Text>
              </Flex>
            ))}
          </Box>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem" mt="auto">
            {[
              { v: `${J.pass.cmp} of ${J.pass.att}`, l: "Completions" },
              { v: J.pass.td + J.rush.td, l: "Touchdowns" },
              { v: J.pass.int, l: "Interceptions" },
              { v: 0, l: "Times sacked" },
            ].map((s) => (
              <Box key={s.l} bg={pal.bg} px="1rem" py="0.875rem">
                <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} whiteSpace="nowrap" {...tab}>{s.v}</Text>
                <Text fontSize="0.875rem" color={fg(0.6)} mt="0.375rem" {...caps}>{s.l}</Text>
              </Box>
            ))}
          </Grid>
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── The recap: the Alabama natives, and Louisiana's ──
const LABEL_LEFT = { "Baton Rouge": true, Daphne: false };
const Alabama = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const P = R.home_grown;
  return (
    <Frame pal={pal} innerRef={innerRef} group="The Alabama Game" headline="The Alabama | Game">
      <Grid templateColumns="minmax(0, 1.35fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} px="1rem" py="1rem">
          <UsMap pal={pal} W={760} H={620} view="gulf" fill={(st) => (st === "AL" || st === "LA" ? fg(0.1) : null)}>
            {P.map((p) => {
              const left = LABEL_LEFT[p.city];
              return (
                <Marker key={p.player} coordinates={p.at}>
                  <image href={teamLogo(p.team)} x={-21} y={-21} width={42} height={42} style={{ filter: "drop-shadow(0 0.125rem 0.25rem rgba(0,0,0,0.35))" }} />
                  <MapText pal={pal} size={19} x={left ? -28 : 28} y={-2} textAnchor={left ? "end" : "start"} ink={inkOf(p.team)}>{p.player.split(" ").slice(1).join(" ")}</MapText>
                  <MapText pal={pal} size={14} weight={800} x={left ? -28 : 28} y={16} textAnchor={left ? "end" : "start"} ink={fg(0.65)}>{p.city}</MapText>
                </Marker>
              );
            })}
          </UsMap>
        </Panel>
        <MapSide>
          {[["AL", "From Alabama"], ["LA", "From Louisiana"]].map(([st, label]) => (
            <Panel key={st} pal={pal} flex={P.filter((p) => p.state === st).length} minH={0} overflow="hidden" display="flex" flexDirection="column">
              <Label pal={pal} mb="0.5rem">{label}</Label>
              {P.filter((p) => p.state === st).map((p, i) => (
                <Flex key={p.player} flex="1" minH={0} align="center" gap="0.875rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                  <Logo id={p.team} size={2.25} />
                  <Box flex="1" minW={0}>
                    <Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} color={inkOf(p.team)}>{p.player}</Text>
                    <Text fontSize="0.9375rem" color={fg(0.6)} {...caps}>{p.city}</Text>
                  </Box>
                  <Text fontSize="1.0625rem" fontWeight="900" textAlign="right" {...tab}>{p.line}</Text>
                </Flex>
              ))}
            </Panel>
          ))}
        </MapSide>
      </Grid>
    </Frame>
  );
};

export const RECAP_GROUPS = [
  { id: "game", label: "The Game", posters: [
    { id: "finish", chip: "Southern 31, Grambling 29", Poster: Finish },
    { id: "keys", chip: "The Keys, Graded", Poster: Keys },
  ] },
  { id: "players", label: "The Players", posters: [
    { id: "johnson", chip: "Christian Johnson", Poster: Johnson },
    { id: "alabama", chip: "The Alabama Game", Poster: Alabama },
  ] },
];
