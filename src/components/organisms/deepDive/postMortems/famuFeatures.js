import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  Frame, Section, Panel, Label, Board, Tiles, PlayerTable, Logo, fgOf, caps, tab, inkOf, nameOf, tidy, fitRem,
} from "./pmKit";
import { Dots18, Scatter18, RankWall, CarryBars, GameStory } from "./featureKit";
import { BoxStrip } from "./seasonPosters";
import { Slopes } from "./outlookPosters";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems, FAMU 2026: the feature pages, one per thread of the backend's story ("A Freshman, a Wall, and No Pass
// Rush"). Each is drawn for its own data: a freshman's game log and his comeback, a wall of #18s and every carry, a
// scatter of the 18 for a defense that covered but never got home, a kicking game split in two, and the rival game
// (shared with Valley's issue, told from its side).
// ─────────────────────────────────────────────────────────────────────────────

const fmtDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const short = (name) => String(name ?? "").replace(/^(\w+),(.*)$/, "$2 $1").trim();
const gameOf = (d, id) => d.games.find((g) => g.id === id);
const ranked = (rows) => rows.filter((r) => r.rank);

// ── 1. Armond Parker, freshman ──
const QB = "Armond Parker";
export const FamuParker = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const q = d.players.qbs.find((x) => x.player === QB) ?? d.players.qbs[0];
  const back = d.outlook.find((o) => o.group.startsWith("Underclass"));
  const log = d.games.filter((g) => g.league).map((g) => ({ g, p: g.lines?.passing?.find((x) => x.player === QB), r: g.lines?.rushing?.find((x) => x.player === QB) })).filter((x) => x.p);
  const maxY = Math.max(...log.map((x) => x.p.yds ?? 0), 1);
  const asu = gameOf(d, "famuasu26");
  const fc = gameOf(d, "famubcu26");
  const fcP = fc?.lines?.passing?.find((x) => x.player === QB);
  const fcR = fc?.lines?.rushing?.find((x) => x.player === QB);
  const cols = "4.5rem minmax(0, 1.2fr) 6.5rem 6.5rem minmax(0, 1.4fr) 3.5rem 3.5rem 5.5rem";
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Quarterback">
      <Tiles pal={pal} cols={4} items={[
        { value: (q.yds ?? 0).toLocaleString(), label: "Passing yards, league games", bar: ink, ink },
        { value: q.td, label: "Touchdown passes", bar: ink },
        { value: q.effic?.toFixed(1), label: "Passing efficiency", bar: ink },
        { value: `${Math.round((back?.passing.share ?? 0) * 100)}%`, label: "Of the passing yards come back next year", bar: ink },
      ]} />

      <Section pal={pal} team={team}>Game log</Section>
      <Panel pal={pal}>
        <Grid templateColumns={cols} columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`} alignItems="end">
          {["Week", "Opponent", "Result", "Comp", "Passing yards", "TD", "INT", "Rushing"].map((h, i) => (
            <Text key={h} fontSize="0.8125rem" color={fg(0.55)} textAlign={i >= 2 && i !== 4 ? "right" : "left"} {...caps}>{h}</Text>
          ))}
        </Grid>
        {log.map(({ g, p, r }) => {
          const won = g.result === "W";
          const star = g.id === "famuasu26" || g.id === "famubcu26";
          return (
            <Grid key={g.week} templateColumns={cols} columnGap="1rem" alignItems="center" py="0.625rem" borderBottom={`0.0625rem solid ${fg(0.07)}`} bg={star ? `${inkOf(team)}14` : undefined}>
              <Text fontSize="1.125rem" fontWeight="950" {...tab}>W{g.week}</Text>
              <Flex align="center" gap="0.625rem" minW={0}>
                <Logo id={g.opp_id} size={2} />
                <Text fontSize="1.1875rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{g.site === "home" ? "vs " : "at "}{nameOf(g.opp_id)}</Text>
              </Flex>
              <Text fontSize="1.125rem" fontWeight="950" textAlign="right" color={won ? pal.up : pal.down} {...tab}>{g.result} {g.pf}-{g.pa}</Text>
              <Text fontSize="1.125rem" fontWeight="800" textAlign="right" {...tab}>{p.cmp} of {p.att}</Text>
              <Flex align="center" gap="0.625rem">
                <Box flex="1" h="1.25rem" bg={fg(0.06)}><Box h="100%" w={`${((p.yds ?? 0) / maxY) * 100}%`} bg={ink} /></Box>
                <Text fontSize="1.375rem" fontWeight="950" fontStyle="italic" w="3.5rem" textAlign="right" {...tab}>{p.yds}</Text>
              </Flex>
              <Text fontSize="1.125rem" fontWeight="900" textAlign="right" {...tab}>{p.td}</Text>
              <Text fontSize="1.125rem" fontWeight="900" textAlign="right" color={p.int ? pal.down : pal.ink} {...tab}>{p.int}</Text>
              <Text fontSize="1.125rem" fontWeight="800" textAlign="right" {...tab}>{r ? r.yds : "—"}</Text>
            </Grid>
          );
        })}
      </Panel>

      <Grid templateColumns="minmax(0, 2.2fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Box>
          <Section pal={pal} team={team} mt={0} mb="0.75rem">At Bama State: back from 4%</Section>
          {asu && (
            <GameStory pal={pal} d={d} g={asu} H={360} cols={2} moments={[
              { t: 2291, team: "swacasu", when: "Q3 6:49", text: "Omari Russell returns a Parker interception for a touchdown: 24 to 14." },
              { t: 2927, team, when: "Q4 11:13 · 2nd and 23", text: "Parker hits Armand Burris for 88 yards. The extra point is blocked." },
              { t: 3237, team, when: "Q4 6:03 · 3rd and 7", text: "Burris again for the go ahead touchdown, and the two point pass: 28 to 27." },
              { end: true, team, when: "Q4 0:00", text: "Isiah Davis blocks a 47 yard field goal as time runs out." },
            ]} />
          )}
        </Box>
        {fc && (
          <Flex direction="column" justify="space-between" bg={ink} color="#FFFFFF" px="1.75rem" py="1.5rem" gap="1rem">
            <Text fontSize="1.0625rem" {...caps}>The Florida Classic</Text>
            <Box>
              <Text fontSize={fitRem(4.5, (fc.crowd ?? 0).toLocaleString(), 6)} fontWeight="950" fontStyle="italic" lineHeight={0.9} {...tab}>{(fc.crowd ?? 0).toLocaleString()}</Text>
              <Text fontSize="1rem" {...caps} opacity={0.85}>Fans in Orlando</Text>
            </Box>
            <Box>
              <Text fontSize="3rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} {...tab}>{fc.result} {fc.pf}-{fc.pa}</Text>
              <Text fontSize="1.125rem" fontWeight="800" opacity={0.85}>vs {nameOf(fc.opp_id)} · {fmtDate(fc.date)}</Text>
            </Box>
            <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem">
              {[[fcP?.yds, "Passing yards"], [fcR?.yds, "Rushing yards"]].map(([v, l]) => (
                <Box key={l} bg="rgba(255,255,255,0.12)" px="0.875rem" py="0.75rem">
                  <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{v ?? "—"}</Text>
                  <Text fontSize="0.8125rem" {...caps} opacity={0.85}>{l}</Text>
                </Box>
              ))}
            </Grid>
          </Flex>
        )}
      </Grid>
    </Frame>
  );
};

// ── 2. No ground floor ──
export const FamuGround = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const seen = new Set();
  const wall = [...d.units.rushing, ...d.units.offensive_line].filter((r) => r.rank === 18 && !seen.has(r.metric) && seen.add(r.metric));
  const rushes = d.games.filter((g) => g.league).flatMap((g) => g.rushes ?? []);
  const stuffed = d.units.offensive_line.find((r) => r.metric === "Runs stuffed (0 or loss)");
  const off = d.yoy.filter((r) => r.side === "offense");
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Rushing">
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.25fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} borderTop={`0.375rem solid ${pal.down}`}>
          <Label pal={pal} mb="0.5rem">Last in the 18</Label>
          <RankWall pal={pal} rows={wall} label={{ "Opportunity rate (4+ yard carries)": "Carries of 4 yards or more", "Lead back success, 1st half": "Lead back success, first half" }} />
        </Panel>
        <Flex direction="column" gap="1rem">
          <Panel pal={pal} gap="0.75rem" flex="1">
            <Flex align="baseline" justify="space-between">
              <Label pal={pal}>Every carry, league games</Label>
              <Text fontSize="1rem" color={fg(0.6)} {...caps} {...tab}>{rushes.length} carries</Text>
            </Flex>
            <CarryBars pal={pal} rushes={rushes} ink={ink} />
            {stuffed && (
              <Flex align="baseline" gap="0.75rem" mt="0.5rem">
                <Text fontSize="3rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={pal.down} {...tab}>{stuffed.value}</Text>
                <Text fontSize="1rem" color={fg(0.7)} {...caps}>Stopped at zero or a loss · The 18: {stuffed.league}</Text>
              </Flex>
            )}
          </Panel>
          <Panel pal={pal} gap="0.25rem">
            <Label pal={pal}>EPA per carry</Label>
            <Dots18 pal={pal} d={d} k="rushing.epa_per_rush" fmt={(v) => tidy(`${v > 0 ? "+" : ""}${v.toFixed(3)}`)} />
          </Panel>
        </Flex>
      </Grid>

      <Grid templateColumns="minmax(0, 1.3fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">The backfield</Label>
          <PlayerTable pal={pal} team={team} n={6} rows={[...d.players.lines.rushing].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0))} bar={{ get: (r) => r.yds }}
            cols={[
              { label: "Carries", get: (r) => r.att, w: "4.5rem" },
              { label: "Yards", get: (r) => r.yds, w: "4.5rem" },
              { label: "Per carry", get: (r) => r.avg, fmt: (v) => v.toFixed(1), w: "4.5rem" },
              { label: "Long", get: (r) => r.long, w: "4rem" },
            ]} />
        </Panel>
        <Slopes pal={pal} rows={off} title="Offense, 2025 to 2026" />
      </Grid>
    </Frame>
  );
};

// ── 3. Better, and silent ──
export const FamuDefense = ({ pal, innerRef, d }) => {
  const team = d.team;
  const ink = inkOf(team);
  const PD = d.units.pass_defense, RD = d.units.rush_defense;
  const good = ranked([...PD, ...RD]).filter((r) => r.rank <= 6 && !/, (tight ends|running backs)$/.test(r.metric)).slice(0, 6);
  const quiet = ranked([...PD, ...RD]).filter((r) => r.rank >= 18).slice(0, 7);
  const def = d.yoy.filter((r) => r.side === "defense");
  const DF = d.players.lines.defense.map((r) => ({ ...r, ball: (r.int ?? 0) + (r.brup ?? 0) })).filter((r) => r.ball > 0);
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Defense">
      <Tiles pal={pal} cols={4} items={[
        { value: `#${d.season_summary.rating.defense.now_rank}`, label: "Defense, adjusted EPA per play", sub: `2025: #${d.season_summary.rating.defense.prev_rank}`, bar: ink, ink: pal.up },
        ...[PD.find((r) => r.metric === "Receiving yards allowed per game"), PD.find((r) => r.metric === "Sack rate"), PD.find((r) => r.metric === "Pressure rate (sack or hurry)")]
          .filter(Boolean).map((r) => ({ value: tidy(r.value), label: r.metric === "Pressure rate (sack or hurry)" ? "Pressure rate" : r.metric, r, bar: ink })),
      ]} />

      <Grid templateColumns="minmax(0, 1.25fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem">
          <Label pal={pal}>Pressure and pass defense, the 18</Label>
          <Scatter18 pal={pal} d={d} xk="pass_defense.pressure_rate" yk="pass_defense.epa_per_pass" xLabel="Pressure rate" yLabel="EPA per dropback allowed" />
        </Panel>
        <Slopes pal={pal} rows={def} title="Defense, 2025 to 2026" />
      </Grid>

      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        <Panel pal={pal} borderTop={`0.375rem solid ${pal.up}`}>
          <Label pal={pal} mb="0.5rem">Coverage</Label>
          <RankWall pal={pal} rows={good} />
        </Panel>
        <Panel pal={pal} borderTop={`0.375rem solid ${pal.down}`}>
          <Label pal={pal} mb="0.5rem">Pass rush and run stops</Label>
          <RankWall pal={pal} rows={quiet} label={{ "Pressure rate (sack or hurry)": "Pressure rate", "Opportunity rate (4+ yard carries)": "Carries of 4 yards or more allowed" }} />
        </Panel>
      </Grid>

      <Panel pal={pal}>
        <Label pal={pal} mb="0.5rem">Interceptions and breakups</Label>
        <PlayerTable pal={pal} team={team} n={6} rows={[...DF].sort((a, b) => b.ball - a.ball || (b.int ?? 0) - (a.int ?? 0))} bar={{ get: (r) => r.ball }}
          cols={[
            { label: "INT", get: (r) => r.int, fmt: (v) => (v ? String(v) : "—"), w: "4rem" },
            { label: "INT yards", get: (r) => r.int_yds, fmt: (v) => (v ? String(v) : "—") },
            { label: "Breakups", get: (r) => r.brup, fmt: (v) => (v ? String(v) : "—") },
            { label: "Tackles", get: (r) => r.tot },
            { label: "Plays on the ball", get: (r) => r.ball, w: "6rem" },
          ]} />
      </Panel>
    </Frame>
  );
};

// ── 4. The kicking game, split in two ──
export const FamuKicking = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const U = d.units;
  const K = d.kicking ?? { kickers: [], deciding: [], blocked: [] };
  const fgRows = ranked(U.field_goal).filter((r) => r.rank <= 5);
  const puntRows = ranked(U.punt).filter((r) => r.rank <= 2);
  const patRows = U.pat_two_point.filter((r) => r.value != null && r.rank);
  const ourBlocks = K.blocked.filter((k) => k.team_id !== team);
  const theirBlocks = K.blocked.filter((k) => k.team_id === team);
  const fgs = d.players.lines.fgs ?? [];
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Special Teams">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        <Flex direction="column" gap="1rem">
          <Panel pal={pal} borderTop={`0.375rem solid ${pal.up}`}>
            <Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" mb="0.5rem">Field goals and punts</Text>
            <RankWall pal={pal} rows={[...fgRows, ...puntRows]} />
          </Panel>
          <Panel pal={pal}>
            <Label pal={pal} mb="0.5rem">The kickers</Label>
            {K.kickers.map((k, i) => (
              <Grid key={k.person_id} templateColumns="minmax(0, 1fr) 6rem 5rem 6rem" columnGap="0.875rem" alignItems="center" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"}>
                <Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase">{short(k.name)}</Text>
                <Text fontSize="1.375rem" fontWeight="950" textAlign="right" {...tab}>{k.made} of {k.attempts}</Text>
                <Text fontSize="1.125rem" fontWeight="800" textAlign="right" {...tab}>Long {k.longest_attempt}</Text>
                <Text fontSize="1rem" fontWeight="800" color={fg(0.6)} textAlign="right" {...tab}>Trusted to {k.trust_range}</Text>
              </Grid>
            ))}
            {fgs[0] && (
              <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.5rem" mt="0.75rem">
                {[["20 to 29", "r20_29"], ["30 to 39", "r30_39"], ["40 to 49", "r40_49"], ["50+", "r50"]].map(([l, k]) => (
                  <Box key={k} bg={pal.bg} px="0.75rem" py="0.625rem" textAlign="center">
                    <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{fgs.reduce((a, r) => a + (r[k] ?? 0), 0)}</Text>
                    <Text fontSize="0.75rem" color={fg(0.6)} {...caps}>Made, {l}</Text>
                  </Box>
                ))}
              </Grid>
            )}
          </Panel>
          <Panel pal={pal} gap="0.625rem">
            <Label pal={pal}>Blocked kicks, by FAMU</Label>
            {ourBlocks.map((k) => (
              <Flex key={k.play_id} align="center" gap="0.875rem">
                <Logo id={k.team_id} size={2} />
                <Text flex="1" fontSize="1.125rem" fontWeight="800">{short(k.blocked_by?.name)} blocks {k.kind === "pat" ? "an extra point" : k.kind === "field_goal" ? `a ${k.distance} yard field goal` : "a punt"} · Q{k.quarter} {k.clock}</Text>
                <Text fontSize="1rem" fontWeight="950" color={pal.up} {...tab}>W{k.week}</Text>
              </Flex>
            ))}
          </Panel>
        </Flex>
        <Flex direction="column" gap="1rem">
          <Panel pal={pal} borderTop={`0.375rem solid ${pal.down}`}>
            <Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" mb="0.5rem">Extra points</Text>
            <Board pal={pal} rows={patRows} fs="1.125rem" valueW="5rem" />
          </Panel>
          <Panel pal={pal} gap="0.625rem">
            <Label pal={pal}>Blocked against FAMU</Label>
            {theirBlocks.map((k) => (
              <Flex key={k.play_id} align="center" gap="0.875rem">
                <Logo id={k.opponent_id} size={2} />
                <Text flex="1" fontSize="1.125rem" fontWeight="800">{k.kind === "pat" ? "Extra point" : k.kind === "field_goal" ? `${k.distance} yard field goal` : "Punt"} · blocked by {short(k.blocked_by?.name)}</Text>
                <Text fontSize="1rem" fontWeight="950" color={pal.down} {...tab}>W{k.week}</Text>
              </Flex>
            ))}
          </Panel>
          <Panel pal={pal} gap="0.25rem" flex="1">
            <Label pal={pal}>Net punting, the 18</Label>
            <Dots18 pal={pal} d={d} k="punt.net_punt_avg" fmt={(v) => v.toFixed(1)} />
          </Panel>
        </Flex>
      </Grid>
    </Frame>
  );
};

// ── 5. The rival game, FAMU 16, Valley 13 (both issues tell it; the moments are the same game) ──
export const RIVAL_MOMENTS = [
  { t: 284, team: "swacmvsu", when: "Q1 10:16", text: "Dezmond Ray runs 21 yards for a touchdown." },
  { t: 1251, team: "swacfamu", when: "Q2 9:09", text: "Gabriel Perez makes his second field goal, from 46 yards." },
  { t: 2286, team: "swacfamu", when: "Q3 6:54", text: "Will Hawkins knocks the ball loose at the 2. Jamar Taylor recovers it in the end zone for FAMU." },
  { t: 2606, team: "swacmvsu", when: "Q3 1:34", text: "Josh Brown scores from the 1. The extra point misses: 13 to 13." },
  { t: 2936, team: "swacfamu", when: "Q4 11:04", text: "Perez kicks a 30 yard field goal: 16 to 13." },
  { end: true, team: "swacfamu", when: "Q4 0:26", text: "Luka Sari's 42 yard tying try misses." },
];
export const rivalPoster = () => {
  const RivalPoster = ({ pal, innerRef, d }) => {
    const g = gameOf(d, "mvsufamu26");
    if (!g) return null;
    return (
      <Frame pal={pal} innerRef={innerRef} team={d.team} title={`vs ${nameOf(g.opp_id)}`}>
        <Tiles pal={pal} cols={3} items={[
          { value: `${g.pf}-${g.pa}`, label: `${g.result === "W" ? "Won" : "Lost"} ${g.site === "home" ? "vs" : "at"} ${nameOf(g.opp_id)}`, ink: g.result === "W" ? pal.up : pal.down, bar: inkOf(d.team) },
          { value: (g.crowd ?? 0).toLocaleString(), label: `Fans · ${fmtDate(g.date)}`, bar: inkOf(d.team) },
          { value: `${Math.round(g.wp_low * 100)}%`, label: "Lowest win chance", bar: inkOf(d.team) },
        ]} />
        <GameStory pal={pal} d={d} g={g} moments={RIVAL_MOMENTS} BoxStrip={BoxStrip} H={480} />
      </Frame>
    );
  };
  return RivalPoster;
};
