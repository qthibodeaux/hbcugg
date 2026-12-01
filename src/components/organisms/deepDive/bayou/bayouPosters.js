import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  DATA, GAME, SOU, GRAM, Frame, Hero, Panel, Label, Logo, fgOf, caps, tab, nameOf, inkOf,
  ScoreLine, WinChart, Moment, markAt,
} from "./bayouKit";
import { UsMap, MapText, Marker } from "../maps/mapsKit";
import { teamLogo } from "../../../game/export/exportData";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Bayou Classic: the nine preview posters. The series, how close each one got,
// the three finishes worth retelling, the best single games, Louisiana on both rosters, and this year's matchup.
// The 2026 recap is its own dive (recapPosters.js).
// ─────────────────────────────────────────────────────────────────────────────

const both = [SOU, GRAM];

// ── 1. The series ──
const Linescore = ({ pal, game }) => {
  const fg = fgOf(pal);
  return (
    <Grid templateColumns="minmax(0, 1fr) repeat(4, 2.5rem) 3rem" rowGap="0.25rem" alignItems="center">
      {["", "Q1", "Q2", "Q3", "Q4", "T"].map((h, i) => <Text key={i} fontSize="0.8125rem" color={fg(0.5)} textAlign={i ? "right" : "left"} {...caps}>{h}</Text>)}
      {both.map((id) => [
        <Text key={`${id}-n`} fontSize="0.9375rem" fontWeight="950" color={inkOf(id)} {...caps}>{nameOf(id)}</Text>,
        ...game.quarters[id].map((v, i) => <Text key={`${id}-${i}`} fontSize="1.125rem" fontWeight="800" textAlign="right" {...tab}>{v}</Text>),
        <Text key={`${id}-t`} fontSize="1.125rem" fontWeight="950" textAlign="right" color={game.winner === id ? inkOf(id) : pal.ink} {...tab}>{game.score[id]}</Text>,
      ])}
    </Grid>
  );
};

const Series = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const wins = (id) => DATA.games.filter((g) => g.winner === id).length;
  const big = [...DATA.games].sort((a, b) => b.crowd - a.crowd)[0];
  return (
    <Frame pal={pal} innerRef={innerRef} group="The Series" headline={`${nameOf(SOU)} ${wins(SOU)}, | ${nameOf(GRAM)} ${wins(GRAM)}`}>
      <Hero pal={pal} items={[
        { value: String(wins(SOU)), label: `${nameOf(SOU)} wins since 2019`, team: SOU },
        { value: String(wins(GRAM)), label: `${nameOf(GRAM)} win, 2021`, team: GRAM },
        { value: big.crowd.toLocaleString(), label: `Biggest crowd, ${big.year}` },
      ]} />
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem">
        {DATA.games.map((g) => (
          <Panel key={g.year} pal={pal} gap="1rem" borderTop={`0.375rem solid ${inkOf(g.winner)}`}>
            <Flex align="baseline" justify="space-between">
              <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} letterSpacing="-0.03em" {...tab}>{g.year}</Text>
              <Text fontSize="1rem" color={fg(0.6)} {...caps} {...tab}>{g.crowd.toLocaleString()} fans</Text>
            </Flex>
            <ScoreLine pal={pal} game={g} />
            <Box pt="0.75rem" borderTop={`0.0625rem solid ${fg(0.1)}`}><Linescore pal={pal} game={g} /></Box>
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── 2. How close it got ──
const Close = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} group="How Close It Got" headline="Close | Matchups">
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem">
        {DATA.games.map((g) => (
          <Panel key={g.year} pal={pal} gap="0.875rem" px="1.25rem" py="1.25rem">
            <Flex align="center" justify="space-between" gap="0.75rem">
              <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} {...tab}>{g.year}</Text>
              <Flex align="center" gap="0.5rem">
                <Logo id={g.winner} size={1.75} />
                <Text fontSize="1.25rem" fontWeight="950" {...tab}>{g.score[g.winner]} to {g.score[g.winner === SOU ? GRAM : SOU]}</Text>
              </Flex>
            </Flex>
            <Box bg={pal.bg} px="0.25rem" py="0.25rem"><WinChart pal={pal} game={g} W={380} H={230} compact low /></Box>
            <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.625rem">
              {[
                { v: `${Math.round(g.winner_low * 100)}%`, l: "Winner's low", ink: inkOf(g.winner) },
                { v: g.big_lead[SOU], l: `${nameOf(SOU)} biggest lead`, ink: inkOf(SOU) },
                { v: g.big_lead[GRAM], l: `${nameOf(GRAM)} biggest lead`, ink: inkOf(GRAM) },
                { v: g.lead_changes, l: "Lead changes", ink: pal.ink },
              ].map((s) => (
                <Box key={s.l} minW={0}>
                  <Text fontSize="2rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={s.ink} {...tab}>{s.v}</Text>
                  <Text fontSize="0.8125rem" color={fg(0.6)} mt="0.25rem" lineHeight={1.15} {...caps}>{s.l}</Text>
                </Box>
              ))}
            </Grid>
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── 3 to 5. The finishes ──
const FINISHES = {
  2025: {
    hero: (g) => [
      { value: "14", label: `${nameOf(GRAM)}'s biggest lead`, team: GRAM },
      { value: `${Math.round(g.winner_low * 100)}%`, label: `${nameOf(SOU)}'s lowest win chance`, team: SOU },
      { value: "52%", label: "Win chance swing on one snap, the most in six games" },
    ],
    moments: [
      { q: 4, clock: "07:16", team: SOU, when: "Q4 7:16 · 2nd and 16", text: "Cam'Ron McCoy hits Khalil Harris for a 34 yard touchdown. Kenny Pham's kick makes it 28 to 27." },
      { q: 4, clock: "00:55", pick: "min", team: GRAM, when: "Q4 0:55 · 3rd and 20", text: "Hayden Benoit finds B. Miles Jr. for 25 yards. Grambling's win chance climbs to 78%." },
      { q: 4, clock: "00:55", pick: "end", team: SOU, when: "Q4 0:55 · Next snap", text: "D. Walker II forces an Andre Crews fumble and Ckelby Givens recovers it." },
    ],
  },
  2021: {
    hero: () => [
      { value: "0:02", label: "Left on the clock at the winning kick", team: GRAM },
      { value: "170", label: "Rushing yards, Elijah Walker", team: GRAM },
      { value: "5", label: "Lead changes" },
    ],
    moments: [
      { q: 4, clock: "06:27", pick: "min", team: GRAM, when: "Q4 6:27 · 3rd and 13", text: "Elijah Walker throws a 23 yard touchdown to Greg White." },
      { q: 4, clock: "03:55", team: SOU, when: "Q4 3:55", text: "Southern ties it at 26, but the extra point is missed." },
      { q: 4, clock: "00:02", pick: "end", team: GRAM, when: "Q4 0:02", text: "CJ Russell carries six times for 42 yards on the last drive, and Garrett Urban kicks a 25 yard field goal." },
    ],
  },
  2019: {
    hero: (g) => [
      { value: "18", label: `${nameOf(GRAM)}'s biggest lead`, team: GRAM },
      { value: `${Math.round(g.winner_low * 100)}%`, label: "The lowest any winner faced in six games", team: SOU },
      { value: "0:05", label: "Left when the field goal was blocked", team: SOU },
    ],
    moments: [
      { q: 4, clock: "14:11", team: SOU, when: "Q4 14:11", text: "J. Sims runs 36 yards for a touchdown to put Southern ahead." },
      { q: 4, clock: "00:05", pick: "end", team: SOU, when: "Q4 0:05 · 4th and 1", text: "Southern blocks Miguel Mendez's 40 yard field goal." },
    ],
  },
};

// The year on one line, then the final with each team in its own color, winner first.
export const Headline = ({ g }) => {
  const w = g.winner, l = w === SOU ? GRAM : SOU;
  return (
    <>
      {g.year}{"\n"}
      <Box as="span" color={inkOf(w)}>{nameOf(w)} {g.score[w]}</Box>, <Box as="span" color={inkOf(l)}>{nameOf(l)} {g.score[l]}</Box>
    </>
  );
};

const finish = (year) => {
  const Finish = ({ pal, innerRef }) => {
    const g = GAME[year];
    const f = FINISHES[year];
    const marks = f.moments.map((m, i) => ({ ...markAt(g, i + 1, m.q, m.clock, m.pick), team: m.team }));
    return (
      <Frame pal={pal} innerRef={innerRef} group={`The ${year} Finish`} headline={<Headline g={g} />}>
        <Hero pal={pal} items={f.hero(g).map((h) => ({ ...h, ink: typeof h.ink === "function" ? h.ink(pal) : h.ink }))} />
        <Panel pal={pal} px="1.75rem" py="1.5rem">
          <Flex align="center" justify="space-between" mb="0.75rem">
            <Label pal={pal}>Win chance, every snap</Label>
            <Text fontSize="1rem" color={fgOf(pal)(0.6)} {...caps} {...tab}>{g.crowd.toLocaleString()} fans · Superdome</Text>
          </Flex>
          <WinChart pal={pal} game={g} marks={marks} low />
        </Panel>
        <Grid templateColumns={`repeat(${f.moments.length}, minmax(0, 1fr))`} gap="1rem">
          {f.moments.map((m, i) => <Moment key={i} pal={pal} n={i + 1} when={m.when} team={m.team} text={m.text} />)}
        </Grid>
      </Frame>
    );
  };
  return Finish;
};

// ── 6. The best single games ──
const BESTS = [
  { key: "passing", label: "Passing", value: (r) => r.line.yds, line: (r) => `${r.line.cmp} of ${r.line.att} · ${r.line.td} TD · ${r.line.int} INT`, unit: "yds" },
  { key: "rushing", label: "Rushing", value: (r) => r.line.yds, line: (r) => `${r.line.car} carries · ${r.line.td} TD`, unit: "yds" },
  { key: "receiving", label: "Receiving", value: (r) => r.line.yds, line: (r) => `${r.line.rec} catches · ${r.line.td} TD`, unit: "yds" },
  { key: "defense", label: "Defense", value: (r) => r.line.sk, line: (r) => `${r.line.tkl} tackles · ${r.line.TFL} TFL${r.line.INT ? ` · ${r.line.INT} INT` : ""}${r.line.PD ? ` · ${r.line.PD} PBU` : ""}`, unit: "sacks" },
];

const Bests = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} group="The Best Games" headline="Bayou Classic | Bests">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
        {BESTS.map((b) => (
          <Panel key={b.key} pal={pal}>
            <Label pal={pal} mb="0.5rem">{b.label}</Label>
            {DATA[b.key].slice(0, 5).map((r, i) => (
              <Grid key={i} templateColumns="2.75rem minmax(0, 1fr) 6.5rem" columnGap="0.875rem" alignItems="center" py="0.75rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                <Logo id={r.team} size={2.5} />
                <Box minW={0}>
                  <Text fontSize={i ? "1.25rem" : "1.5rem"} fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{r.player}</Text>
                  <Text fontSize="1rem" fontWeight="800" color={fg(0.65)} mt="0.25rem" {...tab}>{r.year} · {b.line(r)}</Text>
                </Box>
                <Box textAlign="right">
                  <Text fontSize={i ? "2rem" : "2.75rem"} fontWeight="950" fontStyle="italic" lineHeight={1} color={i ? pal.ink : inkOf(r.team)} {...tab}>{b.value(r)}</Text>
                  <Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>{b.unit}</Text>
                </Box>
              </Grid>
            ))}
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── 7. Louisiana on both sidelines ──
const LA_MAX = Math.max(...both.flatMap((t) => DATA.louisiana[t].cities.map((c) => c.players)));
const LaMap = ({ pal, team }) => {
  const L = DATA.louisiana[team];
  const ink = inkOf(team);
  const r = (n) => 5 + Math.sqrt(n / LA_MAX) * 30;
  return (
    <UsMap pal={pal} W={620} H={540} view="louisiana" fill={(st) => (st === "LA" ? pal.bg : null)} stroke={() => ink}>
      {[...L.cities].sort((a, b) => b.players - a.players).map((c) => (
        <Marker key={c.city} coordinates={c.at}>
          <circle r={r(c.players)} fill={ink} fillOpacity={0.6} stroke={ink} strokeWidth={2} />
        </Marker>
      ))}
      {L.cities.filter((c) => c.players >= 3).map((c) => (
        <Marker key={`${c.city}-l`} coordinates={c.at}>
          <MapText pal={pal} size={17} x={r(c.players) + 5} y={6}>{c.city} {c.players}</MapText>
        </Marker>
      ))}
      <Marker coordinates={DATA.campus[team]}>
        <image href={teamLogo(team)} x={-24} y={-24} width={48} height={48} style={{ filter: "drop-shadow(0 0.125rem 0.25rem rgba(0,0,0,0.35))" }} />
      </Marker>
    </UsMap>
  );
};

const Louisiana = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} group="Louisiana" headline="Home Grown | Rivals">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
        {both.map((t) => {
          const L = DATA.louisiana[t];
          return (
            <Panel key={t} pal={pal} gap="1rem" borderTop={`0.375rem solid ${inkOf(t)}`}>
              <Flex align="center" gap="1rem">
                <Logo id={t} size={3.5} />
                <Text flexShrink={0} fontSize="3.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} color={inkOf(t)} {...tab}>{L.from_la}</Text>
                <Text flex="1" minW={0} fontSize="1rem" color={fg(0.65)} lineHeight={1.2} {...caps}>Of {L.roster} {nameOf(t)} players from Louisiana</Text>
              </Flex>
              <LaMap pal={pal} team={t} />
              <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
                {[["New Orleans", L.new_orleans], ["Baton Rouge", L.baton_rouge]].map(([c, n]) => (
                  <Box key={c}>
                    <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{n}</Text>
                    <Text fontSize="0.9375rem" color={fg(0.6)} {...caps}>From {c}</Text>
                  </Box>
                ))}
              </Grid>
            </Panel>
          );
        })}
      </Grid>
    </Frame>
  );
};

// ── 8. The matchup ──
const STAT_LABEL = {
  "Adj EPA/play": "EPA per play", "Success rate": "Success rate", "Explosive plays": "Explosive plays", "3rd-down conversion": "3rd down conversion",
  "3rd & 7+ conversion": "3rd and long conversion", "Sack rate": "Sack rate", "Havoc rate": "Havoc rate", "Points per drive": "Points per drive",
  "Red-zone TD rate": "Red zone TD rate", "Three-and-outs": "Three and outs", "Runs stuffed": "Runs stuffed",
};
const fmtCell = (c, stat) => (stat.endsWith("per game") || stat === "Yards per play" ? c.value.toFixed(1) : c.pct ? `${c.value.toFixed(1)}%` : stat.includes("EPA") ? `${c.value > 0 ? "+" : c.value < 0 ? "−" : ""}${Math.abs(c.value).toFixed(3)}` : c.value.toFixed(2));

const Rank = ({ pal, rank }) => {
  const s = (9.5 - rank) / 8.5;
  return (
    <Flex position="relative" w="3.25rem" h="2.125rem" align="center" justify="center" borderRadius="0.25rem" overflow="hidden" flexShrink={0}>
      <Box position="absolute" inset={0} bg={s >= 0 ? pal.up : pal.down} opacity={Math.abs(s) * 0.55 + 0.08} />
      <Text position="relative" fontSize="1.0625rem" fontWeight="950" {...tab}>#{rank}</Text>
    </Flex>
  );
};

const Side = ({ pal, off }) => {
  const fg = fgOf(pal);
  const def = off === SOU ? GRAM : SOU;
  return (
    <Panel pal={pal} borderTop={`0.375rem solid ${inkOf(off)}`}>
      <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1} mb="1rem">When {nameOf(off)} has the ball</Text>
      <Grid templateColumns="minmax(0, 1fr) 6rem 3.25rem 6rem 3.25rem" columnGap="0.625rem" alignItems="center" pb="0.625rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
        <Box />
        <Flex gridColumn="span 2" align="center" justify="flex-end" gap="0.5rem"><Logo id={off} size={1.75} /><Text fontSize="0.875rem" color={fg(0.6)} {...caps}>Offense</Text></Flex>
        <Flex gridColumn="span 2" align="center" justify="flex-end" gap="0.5rem"><Logo id={def} size={1.75} /><Text fontSize="0.875rem" color={fg(0.6)} {...caps}>Defense</Text></Flex>
      </Grid>
      {[...DATA.basics[off].map((r) => ({ ...r, basic: true })), ...DATA.matchup[off]].map((r, i, all) => (
        <Grid key={r.stat} templateColumns="minmax(0, 1fr) 6rem 3.25rem 6rem 3.25rem" columnGap="0.625rem" alignItems="center" py="0.5rem"
          borderBottom={r.basic && !all[i + 1]?.basic ? `0.1875rem solid ${fg(0.18)}` : `0.0625rem solid ${fg(0.07)}`}>
          <Text fontSize="1.125rem" fontWeight="900" textTransform="uppercase" lineHeight={1.1}>{STAT_LABEL[r.stat] ?? r.stat}</Text>
          <Text fontSize="1.375rem" fontWeight="950" textAlign="right" {...tab}>{fmtCell(r.off, r.stat)}</Text>
          <Rank pal={pal} rank={r.off.rank} />
          <Text fontSize="1.375rem" fontWeight="950" textAlign="right" {...tab}>{fmtCell(r.def, r.stat)}</Text>
          <Rank pal={pal} rank={r.def.rank} />
        </Grid>
      ))}
    </Panel>
  );
};

const Last5 = ({ pal, s }) => (
  <Flex gap="0.3125rem">
    {s.split("").map((c, i) => (
      <Flex key={i} w="1.75rem" h="1.75rem" borderRadius="0.25rem" align="center" justify="center" bg={c === "W" ? pal.up : fgOf(pal)(0.14)}>
        <Text fontSize="0.875rem" fontWeight="950" color={c === "W" ? "#FFFFFF" : pal.ink}>{c}</Text>
      </Flex>
    ))}
  </Flex>
);

const Matchup = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} group="The Matchup" headline="The 2026 | Matchup">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
        {both.map((t) => {
          const r = DATA.records[t];
          return (
            <Flex key={t} align="center" gap="1.25rem" bg={pal.panel} px="1.5rem" py="1.125rem" borderTop={`0.375rem solid ${inkOf(t)}`}>
              <Logo id={t} size={3.5} />
              <Box flex="1">
                <Text fontSize="3rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} color={inkOf(t)} {...tab}>{r.record}</Text>
                <Text fontSize="1rem" color={fg(0.65)} mt="0.25rem" {...caps} {...tab}>{r.swac} SWAC · {r.streak.startsWith("W") ? `Won ${r.streak.slice(1)} straight` : r.streak}</Text>
              </Box>
              <Box>
                <Text fontSize="0.8125rem" color={fg(0.55)} mb="0.375rem" {...caps}>Last 5</Text>
                <Last5 pal={pal} s={r.last5} />
              </Box>
            </Flex>
          );
        })}
      </Grid>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
        <Side pal={pal} off={SOU} />
        <Side pal={pal} off={GRAM} />
      </Grid>
    </Frame>
  );
};

// ── 9. The quarterbacks ──
const QBs = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rate = (off, stat, side) => DATA.matchup[off].find((r) => r.stat === stat)[side];
  return (
    <Frame pal={pal} innerRef={innerRef} group="The Quarterbacks" headline="The | Quarterbacks">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
        {both.map((t) => DATA.qbs.find((x) => x.team === t)).map((q) => {
          const opp = q.team === SOU ? GRAM : SOU;
          const allowed = rate(q.team, "Sack rate", "off");
          const rush = rate(q.team, "Sack rate", "def");
          return (
            <Panel key={q.player} pal={pal} gap="1.25rem" borderTop={`0.375rem solid ${inkOf(q.team)}`}>
              <Flex align="center" gap="1rem">
                <Logo id={q.team} size={3.5} />
                <Box>
                  <Text fontSize="2.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.95}>{q.player}</Text>
                  <Text fontSize="1rem" color={inkOf(q.team)} mt="0.25rem" {...caps}>{nameOf(q.team)}</Text>
                </Box>
              </Flex>
              <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem">
                {[
                  { v: `${q.cmp} of ${q.att}`, l: "Completions" },
                  { v: q.yds.toLocaleString(), l: "Passing yards" },
                  { v: `${Math.round(q.success * 1000) / 10}%`, l: "Pass success" },
                  { v: q.td, l: "Touchdowns", ink: pal.up },
                  { v: q.int, l: "Interceptions" },
                  { v: q.sacked, l: "Times sacked", ink: q.sacked >= 9 ? pal.down : pal.ink },
                ].map((s) => (
                  <Box key={s.l} bg={pal.bg} px="1rem" py="0.875rem">
                    <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={s.ink ?? pal.ink} whiteSpace="nowrap" {...tab}>{s.v}</Text>
                    <Text fontSize="0.875rem" color={fg(0.6)} mt="0.375rem" {...caps}>{s.l}</Text>
                  </Box>
                ))}
              </Grid>
              <Box pt="1rem" borderTop={`0.0625rem solid ${fg(0.1)}`}>
                <Label pal={pal} mb="0.75rem">Against the {nameOf(opp)} pass rush</Label>
                <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
                  <Flex align="center" gap="0.75rem">
                    <Logo id={q.team} size={2} />
                    <Box>
                      <Text fontSize="2rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{allowed.value.toFixed(1)}%</Text>
                      <Text fontSize="0.8125rem" color={fg(0.6)} {...caps}>Sack rate allowed · #{allowed.rank}</Text>
                    </Box>
                  </Flex>
                  <Flex align="center" gap="0.75rem">
                    <Logo id={opp} size={2} />
                    <Box>
                      <Text fontSize="2rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={rush.rank <= 3 ? pal.down : pal.ink} {...tab}>{rush.value.toFixed(1)}%</Text>
                      <Text fontSize="0.8125rem" color={fg(0.6)} {...caps}>Sack rate · #{rush.rank}</Text>
                    </Box>
                  </Flex>
                </Grid>
              </Box>
            </Panel>
          );
        })}
      </Grid>
    </Frame>
  );
};

export const BAYOU_GROUPS = [
  { id: "series", label: "The Series", posters: [
    { id: "series", chip: "Six Bayou Classics", Poster: Series },
    { id: "close", chip: "Close Matchups", Poster: Close },
  ] },
  { id: "finishes", label: "The Finishes", posters: [2025, 2021, 2019].map((y) => ({ id: `finish-${y}`, chip: String(y), Poster: finish(y) })) },
  { id: "players", label: "The Players", posters: [
    { id: "bests", chip: "Bayou Classic Bests", Poster: Bests },
    { id: "louisiana", chip: "Home Grown Rivals", Poster: Louisiana },
  ] },
  { id: "matchup", label: "This Year", posters: [
    { id: "matchup", chip: "The Matchup", Poster: Matchup },
    { id: "qbs", chip: "The Quarterbacks", Poster: QBs },
  ] },
];
