import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Panel, Label, Board, Logo, fgOf, caps, tab, nameOf, inkOf, int, ourTeam } from "../specialTeams/stKit";
import { Face, Pill, TAG, num, teamColors, onColor, secondInk } from "./spotlightParts";
import DATA from "../../../../data/impactFreshmen2026W10.json";
import PROF from "../../../../data/impactFreshmenProfiles2026W10.json";

// ─────────────────────────────────────────────────────────────────────────────
// Player Spotlight > Impact Freshmen, the profile driven posters: passing heat map, run lanes, week
// by week columns, game logs, tale of the tape, volume against efficiency and distance from home.
// Data: impactFreshmenProfiles2026W10.json (the backend's player profiles for these players and the
// counting file's backs). Only ratios of two published numbers are worked out here.
// ─────────────────────────────────────────────────────────────────────────────

const byName = (n) => Object.values(PROF.players).find((p) => p.name === n);
const slideOf = (id) => DATA.slides.find((s) => s.id === id);
const pointOf = (name) => DATA.slides.flatMap((s) => s.points ?? []).find((p) => p.name === name);
const sv = (g, l) => g.stat_line.find((s) => s.label === l)?.value;
const rushOf = (g) => {
  const m = String(sv(g, "RUSH") ?? "").match(/^(\d+)-(-?\d+)$/);
  return m ? { att: +m[1], yds: +m[2] } : { att: 0, yds: 0 };
};
const ratio = (a, b) => (b ? (a / b).toFixed(1) : "—");
const ft = (h) => (h ? `${Math.floor(h / 12)} ft ${h % 12}` : "");
const bio = (p) => `${p.home_city}, ${p.home_state} · ${ft(p.height)} · ${p.weight} lb`;

const Ident = ({ pal, p, size = 7 }) => {
  const fg = fgOf(pal);
  return (
    <Flex align="center" gap="1.25rem">
      <Face p={p} size={size} />
      <Box minW={0}>
        <Pill pal={pal} f={p.freshman} team={p.team_id} />
        <Text fontSize="2.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1} mt="0.5rem">{p.name}</Text>
        <Flex align="center" gap="0.5rem" mt="0.5rem"><Logo id={p.team_id} size={1.75} /><Text fontSize="1.0625rem" fontWeight="800" color={fg(0.7)} {...caps}>{nameOf(p.team_id)} · {p.position} · #{p.jersey}</Text></Flex>
        <Text fontSize="1rem" fontWeight="800" color={fg(0.55)} mt="0.25rem" {...caps}>{bio(p)}</Text>
      </Box>
    </Flex>
  );
};

const Stat = ({ pal, v, l, hot, team, small }) => (
  <Box>
    <Text fontSize={small ? "2.75rem" : "4rem"} fontWeight="950" fontStyle="italic" lineHeight={0.95} color={hot ? (team ? inkOf(team) : pal.brand) : pal.ink} {...tab}>{v}</Text>
    <Text fontSize={small ? "0.8125rem" : "1.0625rem"} mt="0.375rem" color={fgOf(pal)(0.65)} lineHeight={1.2} {...caps}>{l}</Text>
  </Box>
);

// ── Passing heat map ──
const DEPTHS = [["deep", "Deep", "over 12"], ["medium", "Medium", "4 to 12"], ["short", "Short", "under 4"]];
const DIRS = [["L", "Left"], ["M", "Middle"], ["R", "Right"]];
const PassGrid = ({ pal, cells, unch, ink }) => {
  const fg = fgOf(pal);
  const maxY = Math.max(...cells.map((c) => c.yards));
  const get = (d, r) => cells.find((c) => c.depth === d && c.direction === r);
  return (
    <Box>
      <Grid templateColumns="7rem repeat(3, minmax(0, 1fr))" columnGap="0.5rem" rowGap="0.5rem">
        <Box />
        {DIRS.map(([, l]) => <Text key={l} textAlign="center" fontSize="1.125rem" color={fg(0.6)} {...caps}>{l}</Text>)}
        {DEPTHS.map(([d, l, sub]) => (
          <Box key={d} display="contents">
            <Flex direction="column" justify="center"><Text fontSize="1.25rem" fontWeight="950" {...caps}>{l}</Text><Text fontSize="0.9375rem" color={fg(0.55)} {...caps}>{sub}</Text></Flex>
            {DIRS.map(([r]) => {
              const c = get(d, r);
              const a = c ? 0.1 + 0.8 * (c.yards / maxY) : 0;
              const light = a > 0.5;
              return (
                <Box key={r} position="relative" h="9.5rem" borderRadius="0.5rem" overflow="hidden" bg={fg(0.05)}>
                  <Box position="absolute" inset={0} bg={ink ?? pal.brand} opacity={a} />
                  {c && (
                    <Flex position="relative" direction="column" align="center" justify="center" h="100%" color={light ? "#FFFFFF" : pal.ink}>
                      <Text fontSize="3rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{c.yards}</Text>
                      <Text fontSize="1rem" fontWeight="900" opacity={0.85} {...caps}>yards</Text>
                      <Text fontSize="1.25rem" fontWeight="900" mt="0.25rem" {...tab}>{c.completions}/{c.attempts} · {c.attempts ? Math.round((c.completions / c.attempts) * 100) : 0}%</Text>
                    </Flex>
                  )}
                </Box>
              );
            })}
          </Box>
        ))}
      </Grid>
      {unch && <Text mt="0.75rem" fontSize="1rem" color={fg(0.55)} {...caps}>{unch.attempts} more attempts without a charted spot</Text>}
    </Box>
  );
};

// ── Week by week columns ──
const WeekBars = ({ pal, games, series, hot, below, h = "17rem", accent }) => {
  const fg = fgOf(pal);
  const max = Math.max(...games.flatMap((g) => series.map((s) => s.get(g) ?? 0)), 1);
  return (
    <Flex gap="1rem" align="flex-end">
      {games.map((g) => {
        const isHot = g.week === hot;
        return (
          <Box key={g.week} flex="1" minW={0} opacity={hot == null || isHot ? 1 : 0.7}>
            <Flex h={h} align="flex-end" justify="center" gap="0.375rem" borderBottom={`0.125rem solid ${fg(0.2)}`}>
              {series.map((s) => {
                const v = s.get(g) ?? 0;
                return (
                  <Flex key={s.label} direction="column" align="center" justify="flex-end" h="100%" w="100%" maxW="6rem">
                    <Text fontSize={isHot ? "1.75rem" : "1.375rem"} fontWeight="950" fontStyle="italic" {...tab}>{v}</Text>
                    <Box w="100%" h={`${Math.max((v / max) * 82, v ? 2 : 0.5)}%`} bg={s.ink} borderRadius="0.25rem 0.25rem 0 0" opacity={isHot ? 1 : 0.8} />
                  </Flex>
                );
              })}
            </Flex>
            <Text mt="0.625rem" fontSize="1.125rem" fontWeight="950" color={isHot ? (accent ?? pal.brand) : pal.orange} {...caps}>Week {g.week}</Text>
            <Text fontSize="1rem" fontWeight="800" color={fg(0.7)} lineHeight={1.2} {...caps}>vs {ourTeam(g.opponent)}</Text>
            <Text fontSize="1rem" fontWeight="800" color={fg(0.5)} {...tab}>{g.score}</Text>
            {below && <Box mt="0.5rem">{below(g)}</Box>}
          </Box>
        );
      })}
    </Flex>
  );
};

const Legend = ({ pal, items }) => (
  <Flex gap="1.5rem" wrap="wrap">
    {items.map((s) => <Flex key={s.label} align="center" gap="0.5rem"><Box w="1rem" h="1rem" borderRadius="0.1875rem" bg={s.ink} /><Text fontSize="1rem" color={fgOf(pal)(0.7)} {...caps}>{s.label}</Text></Flex>)}
  </Flex>
);

const Parker = ({ pal, innerRef }) => {
  const p = byName("Armond Parker");
  const pt = pointOf("Armond Parker");
  const fm = p.field_map.passing;
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Armond Parker | where the yards go" headInk={inkOf(p.team_id)}>
      <Panel pal={pal} direction="row" align="center" justify="space-between" gap="2rem">
        <Ident pal={pal} p={p} />
        <Flex gap="3rem">
          <Stat pal={pal} v={int(pt.pass_yds)} l={`Passing yards, #${pt.rank.split(" ")[0]}`} hot team={p.team_id} />
          <Stat pal={pal} v={pt.passing_td} l="TD" />
          <Stat pal={pal} v={pt.passing_int} l="INT" />
        </Flex>
      </Panel>
      <Panel pal={pal}>
        <Label pal={pal} mb="1rem">Every charted pass: yards, completions and attempts</Label>
        <PassGrid pal={pal} cells={fm.cells} unch={fm.uncharted} ink={inkOf(p.team_id)} />
      </Panel>
      <Panel pal={pal}>
        <Flex justify="space-between" align="center" mb="1rem"><Label pal={pal}>Passing yards by game</Label><Legend pal={pal} items={[{ label: "Passing yards", ink: inkOf(p.team_id) }]} /></Flex>
        <WeekBars pal={pal} games={p.games} h="12rem" hot={8} accent={inkOf(p.team_id)}
          series={[{ label: "Yards", ink: inkOf(p.team_id), get: (g) => sv(g, "YDS") }]}
          below={(g) => <Text fontSize="1.0625rem" fontWeight="900" color={fgOf(pal)(0.8)} {...tab}>{sv(g, "CMP/ATT")} · {sv(g, "TD")} TD · {sv(g, "INT")} INT</Text>} />
      </Panel>
    </Frame>
  );
};

// ── Run lanes ──
const Lanes = ({ pal, cells, h = "14rem", big = true, ink }) => {
  const fg = fgOf(pal);
  const color = ink ?? pal.brand;
  const on = onColor(color);
  const ypc = (c) => (c.attempts ? c.yards / c.attempts : 0);
  const max = Math.max(...cells.map(ypc), 0.0001);
  return (
    <Grid templateColumns="repeat(3, minmax(0, 1fr))" columnGap={big ? "1rem" : "0.5rem"} h={h} borderBottom={`0.125rem solid ${fg(0.25)}`}>
      {cells.map((c) => (
        <Flex key={c.direction} direction="column" minW={0}>
          <Text textAlign="center" pb={big ? "0.75rem" : "0.5rem"} fontSize={big ? "1.25rem" : "0.9375rem"} fontWeight="950" color={fg(0.65)} {...caps}>{DIRS.find((d) => d[0] === c.direction)[1]}</Text>
          <Flex flex="1" align="flex-end" minH={0}>
            <Flex w="100%" h={`${(ypc(c) / max) * 100}%`} minH={big ? "11rem" : "7rem"} bg={color} color={on} borderRadius="0.375rem 0.375rem 0 0" direction="column" align="center" justify="flex-start" pt={big ? "1.25rem" : "0.75rem"}>
              <Text fontSize={big ? "5.5rem" : "2.75rem"} fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{ratio(c.yards, c.attempts)}</Text>
              <Text fontSize={big ? "1.0625rem" : "0.8125rem"} fontWeight="900" opacity={0.85} {...caps}>a carry</Text>
              <Text fontSize={big ? "1.5rem" : "1.0625rem"} fontWeight="900" mt={big ? "0.5rem" : "0.25rem"} {...tab}>{c.attempts} for {c.yards}</Text>
            </Flex>
          </Flex>
        </Flex>
      ))}
    </Grid>
  );
};

const RunLanes = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const klass = slideOf("freshman_rushing_class").points.filter((x) => x.freshman);
  const rows = klass.map((x) => ({ pt: x, p: byName(x.name) })).sort((a, b) => b.pt.rush_yds - a.pt.rush_yds);
  const [lead, ...rest] = rows;
  const Stats = ({ pt, p, small }) => (
    <>
      <Stat pal={pal} v={int(pt.rush_yds)} l="Rushing yards" hot team={p.team_id} small={small} />
      <Stat pal={pal} v={pt.rushing_avg.toFixed(1)} l="Yards per carry" hot team={p.team_id} small={small} />
    </>
  );
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Rushing | Freshman Impact">
      <Panel pal={pal} direction="row" align="center" justify="space-between" gap="2rem">
        <Ident pal={pal} p={lead.p} />
        <Flex gap="3rem"><Stats pt={lead.pt} p={lead.p} /></Flex>
      </Panel>
      <Panel pal={pal}>
        <Label pal={pal} mb="1rem">Yards a carry by lane, with carries and yards. Bar height is yards a carry.</Label>
        <Lanes pal={pal} cells={lead.p.field_map.rushing.cells} h="27rem" ink={inkOf(lead.p.team_id)} />
      </Panel>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.5rem">
        {rest.map(({ pt, p }) => (
          <Panel key={p.name} pal={pal} gap="1rem">
            <Flex align="center" justify="space-between" gap="1.5rem">
             <Flex align="center" gap="0.75rem" minW={0} flex="1">
              <Face p={p} size={3} />
              <Box minW={0}>
                <Pill pal={pal} f={p.freshman} team={p.team_id} />
                <Text fontSize="1.375rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} mt="0.25rem" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{p.name}</Text>
                <Text fontSize="0.875rem" fontWeight="800" color={fg(0.6)} whiteSpace="nowrap" {...caps}>{nameOf(p.team_id)} · {p.position}</Text>
              </Box>
             </Flex>
             <Flex gap="1.25rem" flexShrink={0}><Stats pt={pt} p={p} small /></Flex>
            </Flex>
            <Lanes pal={pal} cells={p.field_map.rushing.cells} h="18rem" big={false} ink={inkOf(p.team_id)} />
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── Frye: the breakout ──
const Frye = ({ pal, innerRef }) => {
  const p = byName("Aaron Frye");
  const g10 = p.games.find((g) => g.week === 10);
  const ink = { pass: inkOf(p.team_id), rush: secondInk(pal, p.team_id) };
  const pr = DATA.slides.flatMap((x) => x.points ?? []).find((x) => x.name === "Aaron Frye" && x.rush_yds);
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Aaron Frye | the Week 10 breakout" headInk={inkOf(p.team_id)}>
      <Panel pal={pal} direction="row" align="center" justify="space-between" gap="2rem">
        <Ident pal={pal} p={p} />
        <Flex gap="3rem">
          <Stat pal={pal} v={sv(g10, "YDS")} l="Passing yards, Week 10" hot team={p.team_id} />
          <Stat pal={pal} v={rushOf(g10).yds} l="Rushing yards, Week 10" hot team={p.team_id} />
          <Stat pal={pal} v={Number(sv(g10, "TD"))} l="Passing TD" />
        </Flex>
      </Panel>
      <Panel pal={pal}>
        <Flex justify="space-between" align="center" mb="1rem"><Label pal={pal}>Game by game</Label><Legend pal={pal} items={[{ label: "Passing yards", ink: ink.pass }, { label: "Rushing yards", ink: ink.rush }]} /></Flex>
        <WeekBars pal={pal} games={p.games} hot={10} accent={inkOf(p.team_id)}
          series={[{ label: "Passing", ink: ink.pass, get: (g) => sv(g, "YDS") }, { label: "Rushing", ink: ink.rush, get: (g) => rushOf(g).yds }]}
          below={(g) => <Text fontSize="1.0625rem" fontWeight="900" color={fgOf(pal)(0.8)} {...tab}>{sv(g, "CMP/ATT")} · {rushOf(g).att} carries</Text>} />
      </Panel>
      <Grid templateColumns="1.4fr 1fr" gap="1.5rem">
        <Panel pal={pal}><Label pal={pal} mb="1rem">Passing by depth and side</Label><PassGrid pal={pal} cells={p.field_map.passing.cells} ink={inkOf(p.team_id)} /></Panel>
        <Panel pal={pal} gap="1rem"><Label pal={pal}>Running lanes</Label><Lanes pal={pal} cells={p.field_map.rushing.cells} h="26rem" big={false} ink={inkOf(p.team_id)} />
          <Text fontSize="1.125rem" fontWeight="800" color={fgOf(pal)(0.7)} {...caps}>{int(pr.rush_yds)} rushing yards, {pr.rank}</Text></Panel>
      </Grid>
    </Frame>
  );
};

// ── Pryor: week by week ──
const Pryor = ({ pal, innerRef }) => {
  const p = byName("Li'Darius Pryor");
  const pt = pointOf("Li'Darius Pryor");
  const tds = (g) => Number(sv(g, "RUSH TD") ?? 0) + Number(sv(g, "REC TD") ?? 0);
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Li'Darius Pryor | week by week" headInk={inkOf(p.team_id)}>
      <Panel pal={pal} direction="row" align="center" justify="space-between" gap="2rem">
        <Ident pal={pal} p={p} />
        <Flex gap="3rem">
          <Stat pal={pal} v={pt.td} l="Touchdowns, T-4 in the league" hot team={p.team_id} />
          <Stat pal={pal} v={int(pt.rush_yds)} l="Rushing yards" />
          <Stat pal={pal} v={pt.rushing_att} l="Carries" />
        </Flex>
      </Panel>
      <Panel pal={pal}>
        <Flex justify="space-between" align="center" mb="1rem"><Label pal={pal}>Rushing yards by game, touchdowns underneath</Label></Flex>
        <WeekBars pal={pal} games={p.games} hot={6} h="20rem" accent={inkOf(p.team_id)}
          series={[{ label: "Rushing", ink: inkOf(p.team_id), get: (g) => rushOf(g).yds }]}
          below={(g) => (
            <Box>
              <Text fontSize="1.125rem" fontWeight="900" {...tab}>{rushOf(g).att} carries · {ratio(rushOf(g).yds, rushOf(g).att)} a carry</Text>
              <Flex gap="0.375rem" mt="0.5rem" minH="1.5rem">
                {Array.from({ length: tds(g) }).map((_, i) => <Flex key={i} w="1.75rem" h="1.75rem" borderRadius="full" bg={inkOf(p.team_id)} align="center" justify="center"><Text fontSize="0.8125rem" fontWeight="950" color="#FFFFFF">TD</Text></Flex>)}
              </Flex>
            </Box>
          )} />
      </Panel>
    </Frame>
  );
};

// ── Volume and efficiency ──
// Other backs are small grey dots. Each freshman is a bubble in his team's main color with the second
// color as the border, and his label hangs off a thin line so the crowded corner stays readable.
const OFFSET = { "Byron Perrilliat": [6.5, -8.5], "Gino Addison": [6.5, -4], "Aaron Frye": [6.5, 0.5], "Armond Parker": [4, 0], "Li'Darius Pryor": [5, 3.5], "Rashon Brown": [4, -3.5] };
const Volume = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const backs = PROF.backs;
  const XMAX = 180;
  const YMIN = 3;
  const YMAX = 10.5;
  const X = (v) => `${(v / XMAX) * 100}%`;
  const Y = (v) => `${100 - ((v - YMIN) / (YMAX - YMIN)) * 100}%`;
  const dGrey = (td) => 0.7 + Math.sqrt(td) * 0.4;
  const dFresh = (td) => 1.5 + Math.sqrt(td) * 0.55;
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Volume | and efficiency">
      <Panel pal={pal}>
        <Label pal={pal} mb="0.5rem">Backs with 25 or more carries: carries across, yards a carry up, bubble size is touchdowns</Label>
        <Box position="relative" h="44rem" ml="4rem" mr="2rem" mt="2rem" mb="3rem">
          {[4, 5, 6, 7, 8, 9, 10].map((v) => (
            <Box key={v} position="absolute" left={0} right={0} top={Y(v)} h="0.0625rem" bg={fg(0.1)}><Text position="absolute" left="-3.25rem" top="-0.75rem" fontSize="1.125rem" fontWeight="800" color={fg(0.55)} {...tab}>{v}.0</Text></Box>
          ))}
          {[25, 50, 75, 100, 125, 150, 175].map((v) => (
            <Box key={v} position="absolute" top={0} bottom={0} left={X(v)} w="0.0625rem" bg={fg(0.1)}><Text position="absolute" bottom="-2rem" left="-1.5rem" w="3rem" textAlign="center" fontSize="1.125rem" fontWeight="800" color={fg(0.55)} {...tab}>{v}</Text></Box>
          ))}
          {backs.filter((b) => !b.fresh).map((b) => (
            <Box key={b.person_id} position="absolute" left={X(b.att)} top={Y(b.avg)} w={`${dGrey(b.td)}rem`} h={`${dGrey(b.td)}rem`} borderRadius="full" bg={fg(0.28)} transform="translate(-50%, -50%)" />
          ))}
          {backs.filter((b) => b.fresh).map((b) => {
            const c = teamColors(b.team_id);
            const [dx, dy] = OFFSET[b.name] ?? [4, 0];
            const len = Math.hypot(dx, dy);
            return (
              <Box key={b.person_id} position="absolute" left={X(b.att)} top={Y(b.avg)} zIndex={2}>
                <Box position="absolute" left={0} top={0} w={`${len}rem`} h="0.0625rem" bg={fg(0.45)} style={{ transformOrigin: "0 0", transform: `rotate(${Math.atan2(dy, dx)}rad)` }} />
                <Box position="absolute" w={`${dFresh(b.td)}rem`} h={`${dFresh(b.td)}rem`} borderRadius="full" bg={c.main} border={`0.25rem solid ${c.edge}`} transform="translate(-50%, -50%)" boxShadow="0 0 0 0.0625rem rgba(0,0,0,0.25)" />
                <Flex position="absolute" left={`${dx}rem`} top={`${dy}rem`} transform="translateY(-50%)" align="center" gap="0.5rem" whiteSpace="nowrap">
                  <Logo id={b.team_id} size={2} />
                  <Box><Text fontSize="1.375rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{b.name}</Text><Text fontSize="1.0625rem" fontWeight="900" color={fg(0.75)} {...tab}>{b.att} carries · {b.avg} · {b.td} TD</Text></Box>
                </Flex>
              </Box>
            );
          })}
        </Box>
      </Panel>
    </Frame>
  );
};

// ── Game logs ──
const LogRow = ({ pal, g, cols, ink }) => {
  const fg = fgOf(pal);
  return (
    <Grid templateColumns={`5.5rem minmax(0, 1.6fr) 6.5rem ${cols.map(() => "minmax(0, 1fr)").join(" ")}`} columnGap="0.75rem" alignItems="center" py="0.5rem" borderTop={`0.0625rem solid ${fg(0.08)}`}>
      <Text fontSize="1.125rem" fontWeight="950" color={pal.orange} {...caps}>Week {g.week}</Text>
      <Text fontSize="1.375rem" fontWeight="950" textTransform="uppercase">vs {ourTeam(g.opponent)}</Text>
      <Text fontSize="1.0625rem" fontWeight="800" color={fg(0.65)} {...tab}>{g.score}</Text>
      {cols.map((c) => {
        const v = Number(sv(g, c.label) ?? 0);
        const lit = v > 0 && c.lit !== false;
        return (
          <Flex key={c.label} h="3.5rem" borderRadius="0.375rem" align="center" justify="center" bg={lit ? (c.hot ? (ink ?? pal.brand) : fg(0.14)) : fg(0.04)}>
            <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" color={lit && c.hot ? onColor(ink ?? pal.brand) : lit ? pal.ink : fg(0.3)} {...tab}>{num(v)}</Text>
          </Flex>
        );
      })}
    </Grid>
  );
};
const LogHead = ({ pal, cols }) => (
  <Grid templateColumns={`5.5rem minmax(0, 1.6fr) 6.5rem ${cols.map(() => "minmax(0, 1fr)").join(" ")}`} columnGap="0.75rem" pb="0.375rem">
    <Box /><Box /><Box />
    {cols.map((c) => <Text key={c.label} textAlign="center" fontSize="0.9375rem" color={fgOf(pal)(0.55)} {...caps}>{c.name ?? c.label}</Text>)}
  </Grid>
);
const DB_COLS = [{ label: "TKL", name: "Tackles" }, { label: "TFL", name: "TFL" }, { label: "SACK", name: "Sacks" }, { label: "INT", name: "INT", hot: true }];

const Sifford = ({ pal, innerRef }) => {
  const p = byName("Amari Sifford");
  const pt = pointOf("Amari Sifford");
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Amari Sifford | Freshman Impact" headInk={inkOf(p.team_id)}>
      <Panel pal={pal} direction="row" align="center" gap="3rem">
        <Box>
          <Text fontSize="16rem" fontWeight="950" fontStyle="italic" lineHeight={0.82} color={inkOf(p.team_id)} {...tab}>{pt.int}</Text>
          <Text fontSize="2rem" fontWeight="950" {...caps}>Interceptions in {pt.games} games</Text>
          <Text fontSize="1.25rem" fontWeight="900" color={pal.up} mt="0.25rem" {...caps}>{pt.rank}, among all players</Text>
        </Box>
        <Box flex="1"><Ident pal={pal} p={p} size={9} /></Box>
      </Panel>
      <Panel pal={pal}>
        <Label pal={pal} mb="0.75rem">Game log, the games he played</Label>
        <LogHead pal={pal} cols={DB_COLS} />
        {p.games.map((g) => <LogRow key={g.week} pal={pal} g={g} cols={DB_COLS} ink={inkOf(p.team_id)} />)}
      </Panel>
    </Frame>
  );
};

const TwoDbs = ({ pal, innerRef }) => {
  const names = ["Lonell Cunningham", "Camare Jackson"];
  const cols = [{ label: "TKL", name: "Tackles", hot: true }, { label: "TFL", name: "TFL" }, { label: "SACK", name: "Sacks" }, { label: "INT", name: "INT" }];
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Two true freshman DBs | carrying the load">
      {names.map((n) => {
        const p = byName(n);
        const pt = pointOf(n);
        return (
          <Panel key={n} pal={pal} borderTop={`0.375rem solid ${inkOf(p.team_id)}`} gap="1.25rem">
            <Flex align="center" justify="space-between" gap="2rem">
              <Ident pal={pal} p={p} size={7} />
              <Flex gap="2.5rem">
                <Stat pal={pal} v={pt.tackles} l="Tackles" hot team={p.team_id} />
                <Stat pal={pal} v={pt.int} l="INT" />
                <Stat pal={pal} v={pt.ff} l="Forced fumbles" />
              </Flex>
            </Flex>
            <Box>
              <LogHead pal={pal} cols={cols} />
              {p.games.map((g) => <LogRow key={g.week} pal={pal} g={g} cols={cols} ink={inkOf(p.team_id)} />)}
            </Box>
          </Panel>
        );
      })}
    </Frame>
  );
};

// ── Tale of the tape ──
const Tape = ({ pal, a, b, rows, headline, innerRef, sub }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline={headline}>
      <Grid templateColumns="1fr 1fr" gap="1.5rem">
        {[a, b].map((s, i) => (
          <Panel key={s.name} pal={pal} borderTop={`0.375rem solid ${i ? fg(0.3) : pal.brand}`} direction={i ? "row-reverse" : "row"} align="center" gap="1.25rem">
            <Face p={s} size={8} />
            <Box textAlign={i ? "right" : "left"} minW={0}>
              {s.freshman && <Pill pal={pal} f={s.freshman} team={s.team_id} />}
              <Text fontSize="2.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1} mt={s.freshman ? "0.5rem" : 0}>{s.name}</Text>
              <Flex align="center" gap="0.5rem" mt="0.5rem" justify={i ? "flex-end" : "flex-start"}><Logo id={s.team_id} size={1.75} /><Text fontSize="1.0625rem" fontWeight="800" color={fg(0.7)} {...caps}>{nameOf(s.team_id)} · {s.position}</Text></Flex>
              {s.tag && <Text fontSize="1rem" fontWeight="900" color={fg(0.55)} mt="0.25rem" {...caps}>{s.tag}</Text>}
            </Box>
          </Panel>
        ))}
      </Grid>
      <Panel pal={pal}>
        {sub && <Label pal={pal} mb="0.75rem">{sub}</Label>}
        {rows.map((r, i) => {
          const max = Math.max(r.a, r.b, 0.0001);
          const aw = r.a > r.b || (r.low && r.a < r.b);
          const bw = r.b > r.a || (r.low && r.b < r.a);
          const fmt = r.f ?? ((v) => num(v));
          return (
            <Grid key={r.l} templateColumns="minmax(0, 1fr) 13rem minmax(0, 1fr)" columnGap="1.25rem" alignItems="center" py="0.875rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
              <Flex align="center" gap="1rem" justify="flex-end">
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" color={aw ? pal.brand : fg(0.7)} {...tab}>{fmt(r.a)}</Text>
                <Box w="14rem" h="1.5rem" bg={fg(0.06)} borderRadius="0.25rem" display="flex" justifyContent="flex-end"><Box h="100%" w={`${(r.a / max) * 100}%`} bg={aw ? pal.brand : fg(0.3)} borderRadius="0.25rem" /></Box>
              </Flex>
              <Text textAlign="center" fontSize="1.125rem" fontWeight="950" color={fg(0.7)} lineHeight={1.15} {...caps}>{r.l}</Text>
              <Flex align="center" gap="1rem">
                <Box w="14rem" h="1.5rem" bg={fg(0.06)} borderRadius="0.25rem"><Box h="100%" w={`${(r.b / max) * 100}%`} bg={bw ? pal.brand : fg(0.3)} borderRadius="0.25rem" /></Box>
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" color={bw ? pal.brand : fg(0.7)} {...tab}>{fmt(r.b)}</Text>
              </Flex>
            </Grid>
          );
        })}
      </Panel>
    </Frame>
  );
};

const lanesOf = (p) => Object.fromEntries(p.field_map.rushing.cells.map((c) => [c.direction, c]));
const BrownHolly = ({ pal, innerRef }) => {
  const a = { ...byName("Rashon Brown"), tag: "716 yards, #3" };
  const b = { ...byName("Trey Holly"), tag: "936 yards, #1" };
  const pa = pointOf("Rashon Brown");
  const pb = pointOf("Trey Holly");
  const la = lanesOf(a);
  const lb = lanesOf(b);
  const yc = (c) => Number((c.yards / c.attempts).toFixed(1));
  return (
    <Tape pal={pal} innerRef={innerRef} a={a} b={b} headline="Rashon Brown | against the league leader" sub="Season and lanes, 2026 through Week 10"
      rows={[
        { l: "Carries", a: pa.rushing_att, b: pb.rushing_att },
        { l: "Rushing yards", a: pa.rush_yds, b: pb.rush_yds, f: (v) => int(v) },
        { l: "Yards a carry", a: Number((pa.rush_yds / pa.rushing_att).toFixed(1)), b: Number((pb.rush_yds / pb.rushing_att).toFixed(1)), f: (v) => v.toFixed(1) },
        { l: "Touchdowns", a: pa.rushing_td, b: pb.rushing_td },
        { l: "Yards a carry, left", a: yc(la.L), b: yc(lb.L), f: (v) => v.toFixed(1) },
        { l: "Yards a carry, middle", a: yc(la.M), b: yc(lb.M), f: (v) => v.toFixed(1) },
        { l: "Yards a carry, right", a: yc(la.R), b: yc(lb.R), f: (v) => v.toFixed(1) },
      ]} />
  );
};
const RobinsonBean = ({ pal, innerRef }) => {
  const a = { ...byName("D’Avery Robinson"), tag: "374 yards, #7" };
  const b = { ...byName("Jaylan Bean"), tag: "535 yards, #1" };
  const pa = pointOf("D’Avery Robinson");
  const pb = pointOf("Jaylan Bean");
  return (
    <Tape pal={pal} innerRef={innerRef} a={a} b={b} headline="D'Avery Robinson | against the top receiver" sub="Receiving, 2026 through Week 10"
      rows={[
        { l: "Catches", a: pa.receiving_rec, b: pb.receiving_rec },
        { l: "Receiving yards", a: pa.rec_yds, b: pb.rec_yds },
        { l: "Yards a catch", a: Number((pa.rec_yds / pa.receiving_rec).toFixed(1)), b: Number((pb.rec_yds / pb.receiving_rec).toFixed(1)), f: (v) => v.toFixed(1) },
        { l: "Touchdowns", a: pa.receiving_td, b: pb.receiving_td },
        { l: "Games", a: pa.games, b: pb.games },
      ]} />
  );
};
const ParkerTolbert = ({ pal, innerRef }) => {
  const a = { ...byName("Armond Parker"), tag: "1,486 yards, #3" };
  const b = { ...byName("Jaylon Tolbert"), tag: "2,218 yards, #1" };
  const pa = pointOf("Armond Parker");
  const pb = pointOf("Jaylon Tolbert");
  return (
    <Tape pal={pal} innerRef={innerRef} a={a} b={b} headline="Armond Parker | against the top passer" sub="Passing, 2026 through Week 10"
      rows={[
        { l: "Passing yards", a: pa.pass_yds, b: pb.pass_yds, f: (v) => int(v) },
        { l: "Passing TD", a: pa.passing_td, b: pb.passing_td },
        { l: "Interceptions", a: pa.passing_int, b: pb.passing_int, low: true },
        { l: "Games", a: pa.games, b: pb.games },
      ]} />
  );
};

// ── Distance from home ──
const FarFromHome = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const rows = Object.values(PROF.players).filter((p) => p.freshman && p.distance_miles != null).sort((a, b) => a.distance_miles - b.distance_miles);
  const max = Math.max(...rows.map((r) => r.distance_miles));
  const states = {};
  rows.forEach((r) => { states[r.home_state] = (states[r.home_state] ?? 0) + 1; });
  const top = Object.entries(states).sort((a, b) => b[1] - a[1]).slice(0, 4);
  return (
    <Frame pal={pal} innerRef={innerRef} tag={TAG} headline="Hometown Heroes | to Out of State Stars">
      <Panel pal={pal}>
        <Flex gap="3rem" wrap="wrap">
          {top.map(([st, n]) => <Stat key={st} pal={pal} v={n} l={`From ${st}`} hot={st === top[0][0]} />)}
          <Stat pal={pal} v={rows.filter((r) => r.in_state).length} l="Playing in state" />
        </Flex>
      </Panel>
      <Panel pal={pal}>
        <Board pal={pal} rows={rows} leadW="minmax(0, 1fr)" rowH="4.75rem" lead={(r, i) => (
          <Flex align="center" gap="0.875rem" minW={0}>
            <Logo id={r.team_id} size={2.5} />
            <Box minW={0}><Text fontSize="1.375rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap">{r.name}</Text><Text fontSize="0.9375rem" fontWeight="800" color={fg(0.6)} {...caps}>{nameOf(r.team_id)} · {r.position}</Text></Box>
          </Flex>
        )} cols={[
          { h: "Hometown", w: "13rem", align: "left", node: (r) => <Text fontSize="1.1875rem" fontWeight="800" whiteSpace="nowrap">{r.home_city}, {r.home_state}</Text> },
          { h: "2026 season", w: "25rem", align: "left", node: (r) => (
            <Flex gap="1.125rem">
              {(r.line ?? []).map(([v, l]) => (
                <Box key={l}>
                  <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={inkOf(r.team_id)} {...tab}>{num(v)}</Text>
                  <Text fontSize="0.8125rem" fontWeight="900" color={fg(0.6)} mt="0.125rem" whiteSpace="nowrap" {...caps}>{l}</Text>
                </Box>
              ))}
            </Flex>
          ) },
          { h: "Miles from campus", w: "13rem", v: (r) => r.distance_miles, f: (v) => int(v), bar: "pos", max, ink: (r) => (r.in_state ? "#2F9E5B" : inkOf(r.team_id)) },
        ]} />
      </Panel>
    </Frame>
  );
};

export const PROFILE_POSTERS = [
  { id: "parker-map", chip: "Parker's passing map", Poster: Parker },
  { id: "frye", chip: "Frye's breakout", Poster: Frye },
  { id: "brown-lanes", chip: "Rushing impact", Poster: RunLanes },
  { id: "pryor", chip: "Pryor week by week", Poster: Pryor },
  { id: "volume", chip: "Volume and efficiency", Poster: Volume },
  { id: "sifford", chip: "Sifford", Poster: Sifford },
  { id: "two-dbs", chip: "Cunningham and Jackson", Poster: TwoDbs },
  { id: "brown-holly", chip: "Brown vs Holly", Poster: BrownHolly },
  { id: "robinson-bean", chip: "Robinson vs Bean", Poster: RobinsonBean },
  { id: "parker-tolbert", chip: "Parker vs Tolbert", Poster: ParkerTolbert },
  { id: "far-from-home", chip: "Far from home", Poster: FarFromHome },
];
