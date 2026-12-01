import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  DATA, TEAMS, Frame, Panel, Label, Logo, fgOf, caps, tab, nameOf, inkOf, abbr, confInk, mix,
  STATE_NAME, UsMap, MapText, CampusLogo, CampusDot, ConfLogo, MapSide, Marker, Line,
} from "./mapsKit";
import { BACKEND_MAP_POSTERS as BK } from "./backendMapPosters";
import { HERO } from "./mapHeroes";

// ─────────────────────────────────────────────────────────────────────────────
// Maps posters, in the order of the dive:
//   1. Where the schools are   SWAC and MEAC together, every campus
//   2. SWAC                    the 12 campuses, East and West
//   3. MEAC                    the 6 campuses
//   4. Where the players are from   states shaded by how many players they send
//   5. Classics and big crowds the named classics where they were played, sized by the crowd
//   6. Road trips              every trip from campus, and the miles
//   7. Transfers               how many each roster brought in, and from what level
//   8. Home grown              the share of each roster from the school's own state
// ─────────────────────────────────────────────────────────────────────────────

const W = 1288;
const H = 820;
const SIDE_W = 900; // the map's width when a list sits beside it
const SIDE_H = 700;

const SWAC = TEAMS.filter((t) => t.conference === "SWAC");
const MEAC = TEAMS.filter((t) => t.conference === "MEAC");
const stateConf = Object.fromEntries(TEAMS.map((t) => [t.state, t.conference]));
const stateTeams = (st) => TEAMS.filter((t) => t.state === st);

// A short list beside a map: a rank, a logo or a label, a name, a bar and a number.
// The rows share the panel's height, so the list runs the full height of the map beside it.
const SideList = ({ pal, title, rows, max, f = (v) => v.toLocaleString() }) => {
  const fg = fgOf(pal);
  return (
    <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
      <Label pal={pal} mb="0.75rem">{title}</Label>
      {rows.map((r, i) => (
        <Grid key={r.key} flex="1" minH={0} templateColumns="1.75rem 2.75rem minmax(0, 1fr) 4.5rem" columnGap="0.625rem" alignItems="center" py="0.25rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
          <Text fontSize="1rem" fontWeight="900" color={fg(0.45)} textAlign="right" {...tab}>{i + 1}</Text>
          {r.team ? <Logo id={r.team} size={2} /> : <Text fontSize="1.25rem" fontWeight="950" color={pal.brand}>{r.badge}</Text>}
          <Box minW={0}>
            <Text fontSize="1.0625rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{r.name}</Text>
            <Box h="0.375rem" mt="0.25rem" bg={fg(0.07)} borderRadius="full"><Box h="100%" w={`${(r.value / max) * 100}%`} bg={r.ink ?? pal.brand} borderRadius="full" /></Box>
          </Box>
          <Text fontSize="1.375rem" fontWeight="950" textAlign="right" {...tab}>{f(r.value)}</Text>
        </Grid>
      ))}
    </Panel>
  );
};

// ── 1. Where the schools are ──
// Zoomed to the 18 campuses, so Texas runs off the left edge; the map is taller to give the footprint room.
const Schools = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="Where the Schools Are" hero={HERO.schools} headline="Where the | Schools Are">
    <Panel pal={pal} p="0.75rem">
      <UsMap pal={pal} W={W} H={1000} view="schools" fill={(st) => (stateConf[st] ? mix(confInk(pal, stateConf[st]), 0.34) : null)} stroke={(st) => confInk(pal, stateConf[st])}>
        <ConfLogo conf="SWAC" at={[-95.2, 35.6]} h={62} />
        <ConfLogo conf="MEAC" at={[-80.6, 39.4]} h={86} />
        {/* The Celebration Bowl, SWAC vs MEAC in Atlanta. */}
        <Marker coordinates={[-84.39, 33.75]}><image href="/assets/celebrationbowl.png" x={-54} y={-36} width={108} height={72} style={{ filter: "drop-shadow(0 0.125rem 0.25rem rgba(0,0,0,0.35))" }} /></Marker>
        {TEAMS.map((t) => <CampusDot key={t.id} id={t.id} side={SIDE[t.id]} size={50} dot={9} />)}
      </UsMap>
    </Panel>
  </Frame>
);

// ── 2 and 3. One conference, each campus with its name ──
// Which side of its dot each logo (and name) sits, chosen so neighbors don't collide (Prairie View and Texas Southern, the three Mississippi schools).
const SIDE = { swacpvamu: "left", swactsu: "below", swacalc: "left", swacjsu: "right", swacmvsu: "above", swacsu: "below", swacgsu: "above", swacuapb: "above", swacaamu: "above", swacasu: "right", swacfamu: "below", swacbcu: "right", meacdsu: "right", meacmsu: "left", meachu: "below", meacnsu: "right", meacnccu: "left", meacscsu: "below" };

const Conference = (conf, view, headline) => ({ pal, innerRef }) => {
  const list = conf === "SWAC" ? SWAC : MEAC;
  const ink = confInk(pal, conf);
  const states = new Set(list.map((t) => t.state));
  return (
    <Frame pal={pal} innerRef={innerRef} group={conf} headline={headline} headInk={ink} hero={conf === "SWAC" ? HERO.swac : HERO.meac}>
      <Panel pal={pal} p="0.75rem">
        <UsMap pal={pal} W={W} H={H} view={view} fill={(st) => (states.has(st) ? mix(ink, 0.22) : null)} stroke={() => ink}
          label={(st) => (states.has(st) ? <MapText pal={pal} size={22} ink={mix(ink, 0.9)} textAnchor="middle">{st}</MapText> : null)}>
          {list.map((t) => (
            <CampusDot key={t.id} id={t.id} side={SIDE[t.id]} size={56} dot={10} label={({ x, y, anchor }) => (
              <>
                <MapText pal={pal} size={20} x={x} y={y} textAnchor={anchor}>{nameOf(t.id)}</MapText>
                {t.division && <MapText pal={pal} size={13} weight={800} ink={ink} x={x} y={y + 17} textAnchor={anchor}>{t.division}</MapText>}
              </>
            )} />
          ))}
        </UsMap>
      </Panel>
    </Frame>
  );
};

// ── 4. Where the players are from ──
const byState = DATA.players.reduce((m, p) => (p.state ? { ...m, [p.state]: (m[p.state] ?? 0) + 1 } : m), {});
const STATE_MAX = Math.max(...Object.values(byState));

const PlayersFrom = ({ pal, innerRef }) => {
  const top = Object.entries(byState).sort((a, b) => b[1] - a[1]);
  const shade = (n) => mix(pal.brand, 0.12 + Math.sqrt(n / STATE_MAX) * 0.88);
  return (
    <Frame pal={pal} innerRef={innerRef} group="Where the Players Are From" hero={HERO.players} headline="Where the | Players Are From">
      <Grid templateColumns={`minmax(0, ${SIDE_W}fr) minmax(0, 340fr)`} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem" justify="center">
          {/* Dark numbers on a light halo read on every shade of purple. */}
          <UsMap pal={pal} W={SIDE_W} H={590} view="lower48" fill={(st) => (byState[st] ? shade(byState[st]) : null)} stroke={() => pal.brand}
            label={(st) => (byState[st] >= 25 ? (
              <MapText pal={pal} size={19} weight={950} textAnchor="middle">
                <tspan x="0" dy="-0.15em">{st}</tspan><tspan x="0" dy="1.1em">{byState[st]}</tspan>
              </MapText>
            ) : null)} />
        </Panel>
        <MapSide>
          <SideList pal={pal} title="Players from each state" max={top[0][1]} rows={top.slice(0, 12).map(([st, n]) => ({ key: st, badge: st, name: STATE_NAME[st] ?? st, value: n }))} />
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── 5. Classics and big crowds ──
const BIG = DATA.games.filter((g) => g.at && (g.classic || (g.attendance ?? 0) >= 25000));
const CROWD_MAX = Math.max(...BIG.map((g) => g.attendance ?? 0));

const Classics = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const ranked = [...BIG].filter((g) => g.attendance).sort((a, b) => b.attendance - a.attendance);
  const r = (g) => (g.attendance ? 8 + Math.sqrt(g.attendance / CROWD_MAX) * 34 : 9);
  return (
    <Frame pal={pal} innerRef={innerRef} group="Classics and Big Crowds" headline="Classics and | Big Crowds">
      <Grid templateColumns={`minmax(0, ${SIDE_W}fr) minmax(0, 340fr)`} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          <UsMap pal={pal} W={SIDE_W} H={SIDE_H} view="south" fill={(st) => (stateConf[st] ? mix(confInk(pal, stateConf[st]), 0.12) : null)}>
            {[...BIG].sort((a, b) => (b.attendance ?? 0) - (a.attendance ?? 0)).map((g) => (
              <Marker key={g.id} coordinates={g.at}>
                <circle r={r(g)} fill={g.attendance ? mix(pal.brand, 0.55) : "none"} stroke={pal.brand} strokeWidth={2} />
              </Marker>
            ))}
            {ranked.slice(0, 6).map((g, i) => (
              <Marker key={`${g.id}-l`} coordinates={g.at}>
                <MapText pal={pal} size={14} x={r(g) + 6} y={4 + (i % 2 ? 14 : 0)}>{g.classic ?? g.stadium}</MapText>
              </Marker>
            ))}
          </UsMap>
        </Panel>
        <MapSide>
          <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
            <Label pal={pal} mb="0.75rem">Biggest crowds</Label>
            {ranked.slice(0, 7).map((g, i) => (
              <Box key={g.id} flex="1" minH={0} display="flex" flexDirection="column" justifyContent="center" py="0.25rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                <Flex align="center" justify="space-between" gap="0.5rem">
                  <Flex align="center" gap="0.25rem">{g.teams.map((t) => <Logo key={t.id} id={t.id} size={1.625} />)}</Flex>
                  <Text fontSize="1.375rem" fontWeight="950" {...tab}>{g.attendance.toLocaleString()}</Text>
                </Flex>
                <Text fontSize="0.9375rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1} mt="0.25rem">{g.classic ?? `${abbr(g.teams[0].id)} vs ${abbr(g.teams[1]?.id)}`}</Text>
                <Text fontSize="0.8125rem" fontWeight="800" color={fg(0.6)}>{g.stadium}, {g.city}</Text>
              </Box>
            ))}
          </Panel>
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── 6. Road trips ──
const MILES = Object.fromEntries(TEAMS.map((t) => [t.id, (DATA.trips[t.id] ?? []).reduce((s, x) => s + x.miles, 0)]));

const RoadTrips = ({ pal, innerRef }) => {
  const order = [...TEAMS].sort((a, b) => MILES[b.id] - MILES[a.id]);
  return (
    <Frame pal={pal} innerRef={innerRef} group="Road Trips" hero={HERO.trips} headline="Road | Trips">
      <Grid templateColumns={`minmax(0, ${SIDE_W}fr) minmax(0, 340fr)`} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          <UsMap pal={pal} W={SIDE_W} H={500} view="trips">
            {TEAMS.flatMap((t) => (DATA.trips[t.id] ?? []).map((x) => (
              <Line key={`${t.id}-${x.game}`} from={t.campus} to={x.to} stroke={inkOf(t.id)} strokeWidth={3} strokeOpacity={0.7} strokeLinecap="round" />
            )))}
            {TEAMS.flatMap((t) => (DATA.trips[t.id] ?? []).map((x) => (
              <Marker key={`${t.id}-${x.game}-end`} coordinates={x.to}><circle r={3.5} fill={inkOf(t.id)} stroke={pal.panel} strokeWidth={1.5} /></Marker>
            )))}
            {TEAMS.map((t) => <CampusLogo key={t.id} id={t.id} size={26} />)}
          </UsMap>
        </Panel>
        <MapSide>
          <SideList pal={pal} title="Road miles this season" max={MILES[order[0].id]}
            rows={order.slice(0, 10).map((t) => ({ key: t.id, team: t.id, name: t.id === "swactsu" ? "TSU" : nameOf(t.id), value: MILES[t.id], ink: inkOf(t.id) }))} />
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── 7. Transfers ──
const LEVELS = [["P4", "Power 4"], ["G5", "Group of 5"], ["FCS", "FCS"], ["D2", "Division II"], ["JUCO", "Junior college"], [null, "Level not listed"]];
const TRANSFERS = Object.fromEntries(TEAMS.map((t) => [t.id, DATA.players.filter((p) => p.team === t.id && p.transfer)]));

const Transfers = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const order = [...TEAMS].sort((a, b) => TRANSFERS[b.id].length - TRANSFERS[a.id].length);
  const max = TRANSFERS[order[0].id].length;
  const levelInk = [pal.brand, mix(pal.brand, 0.7), pal.up, mix(pal.up, 0.6), pal.orange, fg(0.2)];
  return (
    <Frame pal={pal} innerRef={innerRef} group="Transfers" hero={HERO.transfers} headline="Built on | Transfers">
      <Grid templateColumns={`minmax(0, ${SIDE_W}fr) minmax(0, 340fr)`} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          <UsMap pal={pal} W={SIDE_W} H={SIDE_H} view="footprint" fill={(st) => (stateConf[st] ? mix(confInk(pal, stateConf[st]), 0.12) : null)}>
            {TEAMS.map((t) => {
              const n = TRANSFERS[t.id].length;
              const rad = 10 + Math.sqrt(n / max) * 32;
              return (
                <Marker key={t.id} coordinates={t.campus}>
                  <circle r={rad} fill={mix(inkOf(t.id), 0.45)} stroke={inkOf(t.id)} strokeWidth={2} />
                  <MapText pal={pal} size={17} textAnchor="middle" y={6}>{n}</MapText>
                </Marker>
              );
            })}
          </UsMap>
          <Flex gap="1rem" wrap="wrap" px="0.75rem" pb="0.5rem">
            {LEVELS.map(([k, l], i) => <Flex key={l} align="center" gap="0.375rem"><Box w="0.875rem" h="0.875rem" borderRadius="0.1875rem" bg={levelInk[i]} /><Text fontSize="0.875rem" fontWeight="800" {...caps}>{l}</Text></Flex>)}
          </Flex>
        </Panel>
        <MapSide>
          <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
            <Label pal={pal} mb="0.75rem">Transfers on the roster</Label>
            {order.map((t, i) => {
              const list = TRANSFERS[t.id];
              return (
                <Grid key={t.id} flex="1" minH={0} templateColumns="2rem minmax(0, 1fr) 2.75rem" columnGap="0.625rem" alignItems="center" py="0.125rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                  <Logo id={t.id} size={1.75} />
                  <Flex h="0.875rem" borderRadius="0.1875rem" overflow="hidden" w={`${(list.length / max) * 100}%`}>
                    {LEVELS.map(([k], j) => <Box key={j} flex={list.filter((p) => (p.tier ?? null) === k).length} bg={levelInk[j]} />)}
                  </Flex>
                  <Text fontSize="1.125rem" fontWeight="950" textAlign="right" {...tab}>{list.length}</Text>
                </Grid>
              );
            })}
          </Panel>
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── 8. Home grown ──
const HOME = Object.fromEntries(TEAMS.map((t) => {
  const mine = DATA.players.filter((p) => p.team === t.id && p.state);
  return [t.id, mine.length ? mine.filter((p) => p.state === t.state).length / mine.length : 0];
}));

const HomeGrown = ({ pal, innerRef }) => {
  const order = [...TEAMS].sort((a, b) => HOME[b.id] - HOME[a.id]);
  return (
    <Frame pal={pal} innerRef={innerRef} group="Home Grown" hero={HERO.home} headline="Home | Grown">
      <Grid templateColumns={`minmax(0, ${SIDE_W}fr) minmax(0, 340fr)`} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          <UsMap pal={pal} W={SIDE_W} H={SIDE_H} view="footprint" fill={(st) => (stateTeams(st).length ? mix(pal.up, 0.1 + Math.max(...stateTeams(st).map((t) => HOME[t.id])) * 0.6) : null)} stroke={() => pal.up}>
            {TEAMS.map((t) => (
              <Marker key={t.id} coordinates={t.campus}>
                <circle r={12 + HOME[t.id] * 30} fill={mix(inkOf(t.id), 0.5)} stroke={inkOf(t.id)} strokeWidth={2} />
                <MapText pal={pal} size={16} textAnchor="middle" y={6}>{Math.round(HOME[t.id] * 100)}%</MapText>
              </Marker>
            ))}
          </UsMap>
        </Panel>
        <MapSide>
          <SideList pal={pal} title="Roster from the school's own state" max={1} f={(v) => `${Math.round(v * 100)}%`}
            rows={order.slice(0, 15).map((t) => ({ key: t.id, team: t.id, name: `${nameOf(t.id)} · ${t.state}`, value: HOME[t.id], ink: inkOf(t.id) }))} />
        </MapSide>
      </Grid>
    </Frame>
  );
};

export const MAP_POSTERS = [
  { id: "schools", chip: "Where the Schools Are", Poster: Schools },
  { id: "swac", chip: "SWAC", Poster: Conference("SWAC", "swac", "The | SWAC") },
  { id: "meac", chip: "MEAC", Poster: Conference("MEAC", "meac", "The | MEAC") },
  { id: "players", chip: "Where the Players Are From", Poster: PlayersFrom },
  BK.owns,
  BK.moved,
  BK.makes,
  BK.cities,
  { id: "home", chip: "Home Grown", Poster: HomeGrown },
  { id: "transfers", chip: "Transfers", Poster: Transfers },
  BK.crowds,
  { id: "classics", chip: "Classics and Big Crowds", Poster: Classics },
  { id: "trips", chip: "Road Trips", Poster: RoadTrips },
  BK.homecoming,
];
