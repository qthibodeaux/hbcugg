import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Panel, Label, Board, Logo, fgOf, caps, tab, nameOf, inkOf, p0, int, ourTeam } from "../specialTeams/stKit";
import { TAG, FRESH, num, Face, Pill } from "./spotlightParts";
import DATA from "../../../../data/impactFreshmen2026W10.json";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Player Spotlight. First series: Impact Freshmen, the backend's
// impact_freshmen_2026_w10.json (copied into src/data/impactFreshmen2026W10.json). One poster per
// slide of the series. Nothing here computes a stat.
// ─────────────────────────────────────────────────────────────────────────────

const slide = (id) => DATA.slides.find((s) => s.id === id);

// ── 1. Player cards ──
const Cards = ({ pal, innerRef }) => {
  const s = slide("bama_state_freshmen");
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Bama State | Impact Freshmen" headInk={inkOf("swacasu")}>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.5rem">
        {s.points.map((p) => (
          <Panel key={p.person_id} pal={pal} borderTop={`0.375rem solid ${inkOf(p.team_id)}`} gap="1.25rem">
            <Flex align="center" gap="1.25rem">
              <Face p={p} size={7.5} />
              <Box minW={0}>
                <Pill pal={pal} f={p.freshman} team={p.team_id} />
                <Text fontSize="1.875rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} mt="0.625rem" whiteSpace="nowrap">{p.name}</Text>
                <Flex align="center" gap="0.5rem" mt="0.5rem"><Logo id={p.team_id} size={1.75} /><Text fontSize="1.125rem" fontWeight="800" color={fg(0.75)} {...caps}>{p.position} · #{p.jersey} · {p.games} games</Text></Flex>
              </Box>
            </Flex>
            <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
              {p.stats.map((st) => (
                <Box key={st.label} pt="0.75rem" borderTop={`0.0625rem solid ${fg(0.12)}`}>
                  <Flex align="baseline" gap="0.625rem">
                    <Text fontSize="3.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={st.rank ? inkOf(p.team_id) : pal.ink} {...tab}>{num(st.value)}</Text>
                    <Text fontSize="1.25rem" fontWeight="900" color={fg(0.65)} {...caps}>{st.label}</Text>
                  </Flex>
                  {st.rank && <Text fontSize="1.125rem" fontWeight="800" color={pal.up} mt="0.25rem" {...caps}>{st.rank}</Text>}
                </Box>
              ))}
            </Grid>
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── Leader bars ──
const STACK = [["rush", "Rushing"], ["rcv", "Receiving"], ["kr", "Kick returns"], ["pr", "Punt returns"]];
const LeaderBar = ({ pal, s, extra, headline, innerRef }) => {
  const fg = fgOf(pal);
  const c = s.chart;
  const key = c.value.key;
  const max = Math.max(...s.points.map((p) => p[key] ?? 0));
  const stackInk = { rush: pal.brand, rcv: "#2F9E5B", kr: pal.orange, pr: fg(0.45) };
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline={headline}>
      <Panel pal={pal}>
        <Flex align="center" justify="space-between" mb="1rem" wrap="wrap" gap="1rem">
          <Label pal={pal}>{s.subtitle}</Label>
          {c.stack && (
            <Flex gap="1.5rem">
              {STACK.map(([k, l]) => <Flex key={k} align="center" gap="0.5rem"><Box w="1rem" h="1rem" borderRadius="0.1875rem" bg={stackInk[k]} /><Text fontSize="1rem" color={fg(0.7)} {...caps}>{l}</Text></Flex>)}
            </Flex>
          )}
        </Flex>
        {s.points.map((p, i) => {
          const hot = p.highlight;
          const cols = "7.5rem 5.5rem 3rem minmax(0, 1fr) minmax(0, 2fr)";
          const barNode = (h) => (
            <Flex align="center" gap="1rem">
              <Box position="relative" flex="1" h={h} bg={fg(0.06)} borderRadius="0.25rem" overflow="hidden">
                {c.stack ? (
                  <Flex h="100%" w={`${((p[key] ?? 0) / max) * 100}%`}>
                    {STACK.map(([k]) => p[k] > 0 && (
                      <Flex key={k} w={`${(p[k] / p[key]) * 100}%`} h="100%" bg={stackInk[k]} align="center" justify="center" opacity={hot ? 1 : 0.7}>
                        {hot && p[k] / p[key] > 0.13 && <Text fontSize="1rem" fontWeight="950" color="#FFFFFF" {...tab}>{p[k]}</Text>}
                      </Flex>
                    ))}
                  </Flex>
                ) : (
                  <Box h="100%" w={`${((p[key] ?? 0) / max) * 100}%`} bg={inkOf(p.team_id)} opacity={hot ? 1 : 0.55} />
                )}
              </Box>
              <Text w={hot ? "5.5rem" : "4.5rem"} fontSize={hot ? "2.5rem" : "1.5rem"} fontWeight="950" fontStyle="italic" textAlign="right" color={hot ? inkOf(p.team_id) : fg(0.75)} {...tab}>{int(p[key])}</Text>
            </Flex>
          );
          if (!hot) {
            return (
              <Grid key={p.person_id} templateColumns={cols} columnGap="1.25rem" alignItems="center" minH="3.25rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"} opacity={0.85}>
                <Text fontSize="1.0625rem" fontWeight="950" color={fg(0.5)} {...caps}>{p.rank ?? `All: ${p.rank_all_players}`}</Text>
                <Box />
                <Logo id={p.team_id} size={1.875} />
                <Text fontSize="1.25rem" fontWeight="900" textTransform="uppercase" lineHeight={1.1} color={fg(0.8)} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                  {p.name} <Box as="span" color={fg(0.5)} fontWeight="800" fontSize="1rem">{nameOf(p.team_id)}</Box>
                </Text>
                {barNode("1.5rem")}
              </Grid>
            );
          }
          return (
            <Grid key={p.person_id} templateColumns={cols} columnGap="1.25rem" alignItems="center" minH="8.5rem" py="0.75rem" borderTop={i ? `0.0625rem solid ${fg(0.12)}` : "none"} bg={fg(0.05)} px="0.75rem" mx="-0.75rem" borderRadius="0.5rem" my="0.25rem">
              <Text fontSize="1.375rem" fontWeight="950" color={pal.up} lineHeight={1.1} {...caps}>{p.rank ?? `All: ${p.rank_all_players}`}</Text>
              <Face p={p} size={5.5} />
              <Box />
              <Box minW={0}>
                <Text fontSize="1.875rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05}>{p.name}</Text>
                <Text fontSize="1.125rem" fontWeight="800" color={fg(0.7)} mt="0.25rem" lineHeight={1.25} {...caps}>
                  {p.position ?? ""} {nameOf(p.team_id)}{extra ? ` · ${extra(p)}` : ""}
                </Text>
                {p.freshman && <Text fontSize="1rem" fontWeight="950" color={inkOf(p.team_id)} mt="0.25rem" {...caps}>{FRESH[p.freshman]}</Text>}
              </Box>
              {barNode("3rem")}
            </Grid>
          );
        })}
      </Panel>
    </Frame>
  );
};

const bar = (id, headline, extra) => ({ pal, innerRef }) => <LeaderBar pal={pal} innerRef={innerRef} s={slide(id)} headline={headline} extra={extra} />;
const AllPurpose = bar("damien_henderson", "All purpose yards | from a freshman", (p) => `${p.games} G`);

// ── 7. One player, week by week ──
const PlayerGames = ({ pal, innerRef }) => {
  const s = slide("brendan_thompson");
  const p = s.points[0];
  const fg = fgOf(pal);
  const se = p.season;
  const last = p.games_lines.length - 1;
  const tiles = [[num(se.sacks), "Sacks", true], [num(se.tfl), "TFL"], [num(se.tot), "Tackles"], [num(se.sacks_g), "Sacks a game"], [num(se.ff), "Forced fumbles"], [num(se.pd), "Pass breakups"]];
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="2.5 sacks | in three games" headInk={inkOf(p.team_id)}>
      <Panel pal={pal} direction="row" align="center" gap="2.5rem" borderTop={`0.375rem solid ${inkOf(p.team_id)}`}>
        <Face p={p} size={11} />
        <Box flex="1" minW={0}>
          <Pill pal={pal} f={p.freshman} team={p.team_id} />
          <Text fontSize="3.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1} mt="0.75rem">{p.name}</Text>
          <Flex align="center" gap="0.75rem" mt="0.75rem"><Logo id={p.team_id} size={2.25} /><Text fontSize="1.375rem" fontWeight="800" color={fg(0.75)} {...caps}>{nameOf(p.team_id)} · {p.position} · #{p.jersey} · {p.games} games</Text></Flex>
          <Text fontSize="1.25rem" fontWeight="900" color={pal.up} mt="0.75rem" {...caps}>Sacks: {p.sacks_rank}</Text>
        </Box>
      </Panel>
      <Panel pal={pal}>
        <Grid templateColumns="repeat(6, minmax(0, 1fr))" columnGap="1.5rem">
          {tiles.map(([v, l, hot]) => (
            <Box key={l}>
              <Text fontSize="4rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} color={hot ? inkOf(p.team_id) : pal.ink} {...tab}>{v}</Text>
              <Text fontSize="1.0625rem" mt="0.5rem" color={fg(0.65)} lineHeight={1.2} {...caps}>{l}</Text>
            </Box>
          ))}
        </Grid>
      </Panel>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.5rem">
        {p.games_lines.map((g, i) => (
          <Panel key={g.week} pal={pal} borderTop={`0.375rem solid ${i === last ? inkOf(p.team_id) : fg(0.2)}`} opacity={i === last ? 1 : 0.8}>
            <Flex align="baseline" justify="space-between">
              <Text fontSize="1.375rem" fontWeight="950" color={i === last ? inkOf(p.team_id) : pal.orange} {...caps}>Week {g.week}</Text>
              <Text fontSize="1.25rem" fontWeight="900" color={fg(0.7)} {...tab}>{g.result}</Text>
            </Flex>
            <Text fontSize="1.75rem" fontWeight="950" textTransform="uppercase" mt="0.25rem" mb="1rem">vs {ourTeam(g.opponent)}</Text>
            <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.75rem">
              {g.stat_line.map((st) => (
                <Box key={st.label}>
                  <Text fontSize={i === last ? "3.25rem" : "2.5rem"} fontWeight="950" fontStyle="italic" lineHeight={1} color={st.value > 0 ? (i === last ? pal.ink : fg(0.85)) : fg(0.35)} {...tab}>{num(st.value)}</Text>
                  <Text fontSize="0.9375rem" mt="0.25rem" color={fg(0.6)} {...caps}>{st.label}</Text>
                </Box>
              ))}
            </Grid>
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── 11. Who leans on freshmen ──
const Scatter = ({ pal, innerRef }) => {
  const s = slide("who_leans_on_freshmen");
  const fg = fgOf(pal);
  const c = s.chart;
  const H = 38;
  const xMax = 0.6;
  const yMax = 0.3;
  const X = (v) => `${(v / xMax) * 100}%`;
  const Y = (v) => `${100 - (v / yMax) * 100}%`;
  // The backend highlights four teams; Prairie View sits on the axis, so it stays a plain logo.
  const isHot = (p) => p.highlight && p.team_id !== "swacpvamu";
  const rows = [...s.points].sort((a, b) => b.scrimmage_yds_share - a.scrimmage_yds_share);
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Who leans | on freshmen">
      <Panel pal={pal}>
        <Label pal={pal} mb="1rem">{s.subtitle}</Label>
        <Flex>
          <Flex w="3rem" align="center" justify="center"><Text fontSize="1rem" color={fg(0.6)} whiteSpace="nowrap" transform="rotate(-90deg)" {...caps}>{c.y.label}</Text></Flex>
          <Box flex="1">
            <Box position="relative" h={`${H}rem`} ml="3.5rem" mr="2rem" mt="1rem" mb="1rem">
              {[0, 0.1, 0.2, 0.3].map((v) => (
                <Box key={v} position="absolute" left={0} right={0} top={Y(v)} h="0.0625rem" bg={fg(0.12)}>
                  <Text position="absolute" left="-3.25rem" top="-0.75rem" fontSize="1.125rem" fontWeight="800" color={fg(0.55)} {...tab}>{p0(v)}</Text>
                </Box>
              ))}
              {[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6].map((v) => (
                <Box key={v} position="absolute" top={0} bottom={0} left={X(v)} w="0.0625rem" bg={fg(0.12)}>
                  <Text position="absolute" top={`${H + 0.25}rem`} left="-1.5rem" w="3rem" textAlign="center" fontSize="1.125rem" fontWeight="800" color={fg(0.55)} {...tab}>{p0(v)}</Text>
                </Box>
              ))}
              {s.points.filter((p) => !isHot(p)).map((p) => (
                <Box key={p.team_id} position="absolute" left={X(p.scrimmage_yds_share)} top={Y(p.tackles_share)} transform="translate(-50%, -50%)" opacity={0.85}><Logo id={p.team_id} size={3.25} /></Box>
              ))}
              {s.points.filter(isHot).map((p) => (
                <Flex key={p.team_id} position="absolute" left={X(p.scrimmage_yds_share)} top={Y(p.tackles_share)} transform="translate(-50%, -50%)" align="center" gap="0.75rem" zIndex={2}
                  bg={pal.bg} border={`0.1875rem solid ${pal.brand}`} borderRadius="full" pr="1.25rem" pl="0.375rem" py="0.375rem">
                  <Logo id={p.team_id} size={3.75} />
                  <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap">{ourTeam(p.name)}</Text>
                </Flex>
              ))}
            </Box>
            <Text textAlign="center" mt="1.75rem" fontSize="1rem" color={fg(0.6)} {...caps}>{c.x.label}</Text>
          </Box>
        </Flex>
      </Panel>
      <Panel pal={pal}>
        <Board pal={pal} rows={rows} leadW="minmax(0, 1fr)" lead={(r, i) => (
          <Flex align="center" gap="0.875rem"><Text w="1.75rem" fontSize="1.125rem" fontWeight="900" color={fg(0.45)} textAlign="right" {...tab}>{i + 1}</Text><Logo id={r.team_id} size={2.25} /><Text fontSize="1.625rem" fontWeight="950" textTransform="uppercase">{ourTeam(r.name)}</Text></Flex>
        )} cols={[
          { h: "Freshmen with a stat", w: "9rem", v: (r) => r.freshmen_with_a_stat },
          { h: "Yards from scrimmage", w: "20rem", v: (r) => r.scrimmage_yds_share, f: p0, bar: "pos", max: 0.6, ink: (r) => inkOf(r.team_id) },
          { h: "Tackles", w: "20rem", v: (r) => r.tackles_share, f: p0, bar: "pos", max: 0.3, ink: (r) => inkOf(r.team_id) },
        ]} />
      </Panel>
    </Frame>
  );
};

export const SPOTLIGHT_POSTERS = [
  { id: "bama-state", chip: "Bama State", Poster: Cards },
  { id: "all-purpose", chip: "All purpose", Poster: AllPurpose },
  { id: "sacks", chip: "Brendan Thompson", Poster: PlayerGames },
  { id: "teams", chip: "Who leans on them", Poster: Scatter },
];
