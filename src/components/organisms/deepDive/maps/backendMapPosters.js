import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { DATA, Frame, Panel, Label, Logo, fgOf, caps, tab, nameOf, inkOf, abbr, mix, UsMap, MapText, Marker, MapSide } from "./mapsKit";
import { teamLogo, teamMeta } from "../../../game/export/exportData";
import { HERO } from "./mapHeroes";

// ─────────────────────────────────────────────────────────────────────────────
// Maps posters on the backend's map tables (zThinking/explorations/2026-11-26_maps, copied into
// mapsDive2026.json under `backend`): who owns each state, how the map moved, what each state makes, city
// pipelines, where the crowds are, and playing in your home state. Rosters 2019 and 2021 to 2026.
// ─────────────────────────────────────────────────────────────────────────────

const B = DATA.backend;
const SIDE_W = 900;
const SIDE_H = 700;
const signed = (v, d = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}`;
const two = () => `minmax(0, ${SIDE_W}fr) minmax(0, 340fr)`;

// ── Who owns each state ──
const colorsOf = (id) => teamMeta(id)?.colors ?? {};
const OWN = Object.fromEntries(B.state_owners.map((r) => [r.state, r]));

const OwnsState = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const big = [...B.state_owners].sort((a, b) => b.players - a.players).slice(0, 10);
  return (
    <Frame pal={pal} innerRef={innerRef} group="Who Owns Each State" hero={HERO.owns} headline="Who Owns | Each State">
      <Grid templateColumns={two()} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          {/* Flat team colors: the owner's primary fills the state, its secondary draws the border. */}
          <UsMap pal={pal} W={SIDE_W} H={590} view="lower48" fill={(st) => (OWN[st] ? colorsOf(OWN[st].owner).primary ?? inkOf(OWN[st].owner) : null)}
            stroke={(st) => colorsOf(OWN[st].owner).secondary ?? "#FFFFFF"}
            label={(st) => (OWN[st] && OWN[st].players >= 14 ? <image href={teamLogo(OWN[st].owner)} x={-19} y={-19} width={38} height={38} style={{ filter: "drop-shadow(0 0.0625rem 0.1875rem rgba(0,0,0,0.45))" }} /> : null)} />
        </Panel>
        <MapSide>
          <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
            <Label pal={pal} mb="0.75rem">Biggest states</Label>
            {big.map((r, i) => (
              <Grid key={r.state} flex="1" minH={0} templateColumns="2.5rem 2rem minmax(0, 1fr) 3.5rem" columnGap="0.5rem" alignItems="center" py="0.375rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                <Text fontSize="1.25rem" fontWeight="950" color={pal.brand}>{r.state}</Text>
                <Logo id={r.owner} size={1.875} />
                <Box minW={0}>
                  <Text fontSize="1rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1}>{nameOf(r.owner)} {r.owner_players}</Text>
                  <Text fontSize="0.8125rem" fontWeight="800" color={fg(0.6)} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{r.next.map((n) => `${abbr(n.team)} ${n.players}`).join(" · ")}</Text>
                </Box>
                <Text fontSize="1.125rem" fontWeight="950" textAlign="right" color={r.margin <= 5 ? pal.down : pal.ink} {...tab}>+{r.margin}</Text>
              </Grid>
            ))}
          </Panel>
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── How the map moved, 2019 to 2026 ──
const TREND = Object.fromEntries(B.state_trend.map((r) => [r.state, r]));
const TREND_MAX = Math.max(...B.state_trend.map((r) => Math.abs(r["2019_26"])));

const MapMoved = ({ pal, innerRef }) => {
  const ranked = [...B.state_trend].sort((a, b) => b["2019_26"] - a["2019_26"]);
  const ink = (v) => (v >= 0 ? pal.up : pal.down);
  return (
    <Frame pal={pal} innerRef={innerRef} group="How the Map Moved" hero={HERO.moved} headline="How the | Map Moved">
      <Grid templateColumns={two()} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          <UsMap pal={pal} W={SIDE_W} H={590} view="lower48" fill={(st) => (TREND[st] ? mix(ink(TREND[st]["2019_26"]), 0.12 + (Math.abs(TREND[st]["2019_26"]) / TREND_MAX) * 0.75) : null)}
            label={(st) => (TREND[st] ? <MapText pal={pal} size={15} textAnchor="middle" y={5}>{signed(TREND[st]["2019_26"])}</MapText> : null)} />
        </Panel>
        <MapSide>
          <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
            <Label pal={pal} mb="0.75rem">Share of all players, 2019 to 2026</Label>
            {[...ranked.slice(0, 7), ...ranked.slice(-7)].map((r) => (
              <Grid key={r.state} flex="1" minH={0} templateColumns="2.5rem minmax(0, 1fr) 3.5rem" columnGap="0.5rem" alignItems="center" py="0.125rem">
                <Text fontSize="1.125rem" fontWeight="950" color={pal.brand}>{r.state}</Text>
                <Text fontSize="0.9375rem" fontWeight="800" {...tab}>{(r["2019"] * 100).toFixed(1)}% to {(r["2026"] * 100).toFixed(1)}%</Text>
                <Text fontSize="1.125rem" fontWeight="950" textAlign="right" color={ink(r["2019_26"])} {...tab}>{signed(r["2019_26"])}</Text>
              </Grid>
            ))}
          </Panel>
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── What each state makes ──
const MAKES = Object.fromEntries(B.state_positions.map((r) => [r.state, r]));
const POS = { "K/P/LS": "K/P" };

const StateMakes = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} group="What Each State Makes" hero={HERO.makes} headline="What Each | State Makes">
      <Grid templateColumns={two()} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          <UsMap pal={pal} W={SIDE_W} H={SIDE_H} view="south" fill={(st) => (MAKES[st] ? mix(pal.brand, 0.14 + Math.min(1, (MAKES[st].makes_more[0].index - 1) / 1) * 0.6) : null)} stroke={() => pal.brand}
            label={(st) => {
              const m = MAKES[st]?.makes_more[0];
              return m ? (
                <MapText pal={pal} size={22} textAnchor="middle">
                  <tspan x="0" dy="-0.1em">{POS[m.pos] ?? m.pos}</tspan><tspan x="0" dy="1.05em" fontSize="14">{m.index.toFixed(2)}x</tspan>
                </MapText>
              ) : null;
            }} />
        </Panel>
        <MapSide>
          <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
            <Label pal={pal} mb="0.75rem">Makes more than its share</Label>
            {B.state_positions.slice(0, 14).map((r, i) => (
              <Flex key={r.state} flex="1" minH={0} align="center" gap="0.625rem" py="0.125rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                <Text fontSize="1.125rem" fontWeight="950" color={pal.brand} w="2.25rem" flexShrink={0}>{r.state}</Text>
                <Text fontSize="0.9375rem" fontWeight="900" {...tab}>{r.makes_more.slice(0, 2).map((m) => `${POS[m.pos] ?? m.pos} ${m.index.toFixed(2)}x`).join(" · ")}</Text>
              </Flex>
            ))}
          </Panel>
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── City pipelines ──
const CITY_MAX = Math.max(...B.cities.map((c) => c.players));

const Cities = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const r = (c) => 6 + Math.sqrt(c.players / CITY_MAX) * 30;
  return (
    <Frame pal={pal} innerRef={innerRef} group="City Pipelines" hero={HERO.cities} headline="City | Pipelines">
      <Grid templateColumns={two()} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          <UsMap pal={pal} W={SIDE_W} H={590} view="lower48">
            {B.cities.map((c) => (
              <Marker key={c.city} coordinates={c.at}>
                <circle r={r(c)} fill={mix(inkOf(c.top_schools[0].team), 0.55)} stroke={inkOf(c.top_schools[0].team)} strokeWidth={2} />
              </Marker>
            ))}
            {B.cities.slice(0, 8).map((c) => (
              <Marker key={`${c.city}-l`} coordinates={c.at}>
                <MapText pal={pal} size={13} x={r(c) + 4} y={4}>{c.city}</MapText>
              </Marker>
            ))}
          </UsMap>
        </Panel>
        <MapSide>
          <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
            <Label pal={pal} mb="0.75rem">Top hometowns</Label>
            {B.cities.slice(0, 9).map((c, i) => (
              <Box key={c.city} flex="1" minH={0} display="flex" flexDirection="column" justifyContent="center" py="0.25rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                <Flex align="center" justify="space-between" gap="0.5rem">
                  <Text fontSize="1.0625rem" fontWeight="950" textTransform="uppercase">{c.city}, {c.state}</Text>
                  <Text fontSize="1.25rem" fontWeight="950" {...tab}>{c.players}</Text>
                </Flex>
                <Flex align="center" gap="0.375rem" mt="0.25rem">
                  {c.top_schools.map((s) => <Flex key={s.team} align="center" gap="0.1875rem"><Logo id={s.team} size={1.25} /><Text fontSize="0.8125rem" fontWeight="900" {...tab}>{s.players}</Text></Flex>)}
                  <Text fontSize="0.8125rem" fontWeight="800" color={fg(0.55)} ml="auto">{c.schools} schools</Text>
                </Flex>
              </Box>
            ))}
          </Panel>
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── Where the crowds are ──
// The backend prints the event as the program names it; the poster keeps the classic's own name.
const eventName = (e, stadium) => {
  const s = String(e ?? "");
  if (!/classic|championship/i.test(s)) return stadium;
  return s.replace(/^(Amazon|Florida Blue|Cricket)\s+/i, "").replace(/\s+Presented by.*$/i, "").replace(/^\d+(st|nd|rd|th) Annual\s+/i, "");
};
const VENUE_MAX = Math.max(...B.crowds_venues.map((v) => v.average));

const Crowds = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const r = (v) => 6 + Math.sqrt(v.average / VENUE_MAX) * 36;
  return (
    <Frame pal={pal} innerRef={innerRef} group="Where the Crowds Are" hero={HERO.crowds} headline="Where the | Crowds Are">
      <Grid templateColumns={two()} gap="1rem" alignItems="stretch">
        <Panel pal={pal} p="0.75rem">
          <UsMap pal={pal} W={SIDE_W} H={SIDE_H} view="south">
            {[...B.crowds_venues].sort((a, b) => b.average - a.average).filter((v) => v.at).map((v) => (
              <Marker key={v.stadium} coordinates={v.at}>
                <circle r={r(v)} fill={mix(pal.brand, 0.45)} stroke={pal.brand} strokeWidth={2} />
              </Marker>
            ))}
            {B.crowds_venues.filter((v) => v.at).slice(0, 6).map((v, i) => (
              <Marker key={`${v.stadium}-l`} coordinates={v.at}>
                <MapText pal={pal} size={14} x={r(v) + 4} y={i % 2 ? 18 : 2}>{v.city} {Math.round(v.average / 1000)}K</MapText>
              </Marker>
            ))}
          </UsMap>
        </Panel>
        <MapSide>
          <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
            <Label pal={pal} mb="0.75rem">Biggest crowds since 2019</Label>
            {B.crowds_games.slice(0, 10).map((g, i) => (
              <Box key={i} flex="1" minH={0} display="flex" flexDirection="column" justifyContent="center" py="0.25rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                <Flex align="center" justify="space-between" gap="0.5rem">
                  <Flex align="center" gap="0.25rem"><Logo id={g.away} size={1.5} /><Logo id={g.home} size={1.5} /><Text fontSize="0.875rem" fontWeight="900" color={fg(0.6)} ml="0.25rem" {...tab}>{g.season}</Text></Flex>
                  <Text fontSize="1.25rem" fontWeight="950" {...tab}>{g.attendance.toLocaleString()}</Text>
                </Flex>
                <Text fontSize="0.875rem" fontWeight="950" textTransform="uppercase" lineHeight={1.15} mt="0.1875rem">{eventName(g.event, g.stadium)}</Text>
              </Box>
            ))}
          </Panel>
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── Playing in your home state ──
const Homecoming = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const roles = { rushing: "Running", receiving: "Catching", passing: "Passing" };
  return (
    <Frame pal={pal} innerRef={innerRef} group="Playing at Home" hero={HERO.homecoming} headline="Playing in Your | Home State">
      <Grid templateColumns={two()} gap="1rem" alignItems="stretch">
        <Flex direction="column" gap="1rem">
          <Panel pal={pal} p="0.75rem">
            <UsMap pal={pal} W={SIDE_W} H={600} view="south">
              {B.homecomings.filter((h) => h.at).map((h, i) => (
                <Marker key={i} coordinates={h.at}>
                  <circle r={5 + (h.yards / 263) * 16} fill={mix(inkOf(h.team), 0.5)} stroke={inkOf(h.team)} strokeWidth={2} />
                </Marker>
              ))}
            </UsMap>
          </Panel>
          <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem">
            {B.road_home.map((r) => (
              <Panel key={r.role} pal={pal} gap="0.25rem">
                <Text fontSize="1rem" color={fg(0.6)} {...caps}>{roles[r.role]}</Text>
                <Text fontSize="2.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={Math.abs(r.gap) < 0.05 ? pal.ink : r.gap > 0 ? pal.up : pal.down} {...tab}>{signed(r.gap, 3)}</Text>
                <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.65)}>EPA per play, home state against other road games · {r.players} players</Text>
              </Panel>
            ))}
          </Grid>
        </Flex>
        <MapSide>
          <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flex="1" minH={0} overflow="hidden" display="flex" flexDirection="column">
            <Label pal={pal} mb="0.75rem">Best homecoming games</Label>
            {B.homecomings.slice(0, 12).map((h, i) => (
              <Grid key={i} flex="1" minH={0} templateColumns="2rem minmax(0, 1fr) 3.5rem" columnGap="0.5rem" alignItems="center" py="0.25rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
                <Logo id={h.team} size={1.75} />
                <Box minW={0}>
                  <Text fontSize="0.9375rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{h.player}</Text>
                  <Text fontSize="0.75rem" fontWeight="800" color={fg(0.6)} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{h.season} · {h.where} · from {h.hometown}</Text>
                </Box>
                <Text fontSize="1.125rem" fontWeight="950" textAlign="right" {...tab}>{h.yards}</Text>
              </Grid>
            ))}
          </Panel>
        </MapSide>
      </Grid>
    </Frame>
  );
};

// ── Road record by trip length (sits under the road trips list) ──
export const TripRecord = ({ pal }) => {
  const fg = fgOf(pal);
  return (
    <Panel pal={pal} px="1.25rem" py="1.25rem" minW={0} flexShrink={0}>
      <Label pal={pal} mb="0.75rem">Road record by trip length, 2019 to 2026</Label>
      {B.travel_bands.map((b) => (
        <Grid key={b.trip} templateColumns="6rem minmax(0, 1fr) 3.5rem" columnGap="0.5rem" alignItems="center" py="0.3125rem">
          <Text fontSize="0.9375rem" fontWeight="900" {...caps}>{b.trip.replace("-", " to ")}</Text>
          <Box h="0.75rem" bg={fg(0.07)} borderRadius="full"><Box h="100%" w={`${b.win_pct * 100}%`} bg={pal.brand} borderRadius="full" /></Box>
          <Text fontSize="1.125rem" fontWeight="950" textAlign="right" {...tab}>{Math.round(b.win_pct * 100)}%</Text>
        </Grid>
      ))}
    </Panel>
  );
};

export const BACKEND_MAP_POSTERS = {
  owns: { id: "owns", chip: "Who Owns Each State", Poster: OwnsState },
  moved: { id: "moved", chip: "How the Map Moved", Poster: MapMoved },
  makes: { id: "makes", chip: "What Each State Makes", Poster: StateMakes },
  cities: { id: "cities", chip: "City Pipelines", Poster: Cities },
  crowds: { id: "crowds", chip: "Where the Crowds Are", Poster: Crowds },
  homecoming: { id: "homecoming", chip: "Playing in Your Home State", Poster: Homecoming },
};
