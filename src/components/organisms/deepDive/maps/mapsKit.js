import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { ComposableMap, Geographies, Geography, Marker, Line } from "react-simple-maps";
import { geoCentroid } from "d3-geo";
import { Frame as StFrame, Panel, Label, Logo, fgOf, caps, tab, nameOf, inkOf, dash } from "../specialTeams/stKit";
import { teamLogo, teamMeta } from "../../../game/export/exportData";
import { US_STATES_GEO_URL, STATE_FIPS } from "../../../molecules/maps";
import DATA from "../../../../data/mapsDive2026.json";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Maps: the shared parts. Maps are drawn with react-simple-maps (the same engine as the receivers
// dive's state map and the venue map), the us-atlas state shapes, and the poster palette, so Light and Night follow.
// Data: src/data/mapsDive2026.json, counted from the published team schedules, game files (attendance) and player
// profiles; venue spots from venues.json, and city centers for the few venues without one.
// ─────────────────────────────────────────────────────────────────────────────

export { DATA, Panel, Label, Logo, fgOf, caps, tab, nameOf, inkOf, dash, Marker, Line, geoCentroid };
export const POSTER_W_REM = 87.5;
export const TEAMS = DATA.teams;
export const TEAM = Object.fromEntries(TEAMS.map((t) => [t.id, t]));
export const abbr = (id) => teamMeta(id)?.shortName ?? id;
export const STATE_NAME = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "Washington DC",
  FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana",
  ME: "Maine", MD: "Maryland", MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana", NE: "Nebraska",
  NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio",
  OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas",
  UT: "Utah", VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};
export const FIPS_STATE = Object.fromEntries(Object.entries(STATE_FIPS).map(([s, f]) => [f, s]));

// `hero`: [{ value, label, team?, accent?, up?, down? }] drawn under the headline as three big numbers.
export const Frame = ({ group, hero = null, children, ...props }) => (
  <StFrame {...props} tag={`${DATA.season} · Maps · ${group}`}>
    {hero && <HeroStats pal={props.pal} items={hero} />}
    {children}
  </StFrame>
);

const HeroStats = ({ pal, items }) => {
  const fg = fgOf(pal);
  return (
    <Grid templateColumns={`repeat(${items.length}, minmax(0, 1fr))`} gap="1rem">
      {items.map((it) => {
        const ink = it.team ? inkOf(it.team) : it.up ? pal.up : it.down ? pal.down : it.accent ? pal.brand : pal.ink;
        return (
          <Flex key={it.label} align="center" gap="1rem" bg={pal.panel} px="1.5rem" py="1.125rem" borderTop={`0.375rem solid ${it.team ? inkOf(it.team) : pal.brand}`} minW={0}>
            {it.team && <Logo id={it.team} size={3.25} />}
            <Text flexShrink={0} fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} letterSpacing="-0.03em" color={ink} whiteSpace="nowrap" {...tab}>{it.value}</Text>
            <Text flex="1" minW={0} fontSize="1rem" fontWeight="900" color={fg(0.7)} lineHeight={1.2} {...caps}>{it.label}</Text>
          </Flex>
        );
      })}
    </Grid>
  );
};

// The data column beside a map. The map sets the row's height; this column is laid over that height (it never
// pushes the row taller), so its lists are cut to what fits and their rows spread to fill it.
export const MapSide = ({ children, gap = "1rem" }) => (
  <Box position="relative" minW={0}>
    <Flex position="absolute" inset={0} direction="column" gap={gap}>{children}</Flex>
  </Box>
);

// Conference colors, from the conference logos (public/assets/swaclogo.png, meaclogo.png): SWAC red with gray, MEAC
// navy with gold.
export const CONF = {
  SWAC: { ink: "#E31E24", second: "#9EA2A8", logo: "/assets/swaclogo.png", ratio: 893 / 186 },
  MEAC: { ink: "#2B2F8A", second: "#F4C430", logo: "/assets/meaclogo.png", ratio: 250 / 112 },
};
export const confInk = (pal, conf) => (CONF[conf] ?? CONF.SWAC).ink;
export const mix = (ink, share) => `color-mix(in srgb, ${ink} ${Math.round(Math.max(0, Math.min(1, share)) * 100)}%, transparent)`;

// A Mercator view fitted to a box of the map: [[west, south], [east, north]] in lon/lat.
const mercY = (lat) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
export const fitMercator = ([[w, s], [e, n]], W, H) => {
  const scale = Math.min(W / (((e - w) * Math.PI) / 180), H / (mercY(n) - mercY(s)));
  const lat = (Math.atan(Math.exp((mercY(n) + mercY(s)) / 2)) * 360) / Math.PI - 90;
  return { projection: "geoMercator", projectionConfig: { center: [(w + e) / 2, lat], scale } };
};
// The whole country (Alaska and Hawaii inset), for where players come from and how far teams travel.
export const fitUsa = (W, H) => ({ projection: "geoAlbersUsa", projectionConfig: { scale: Math.min((1070 * W) / 975, (1070 * H) / 610) } });
// The lower 48 alone (no Alaska and Hawaii insets), filling the frame: an Albers conic fitted edge to edge
// (Washington to Maine across, the Canada line to the Florida Keys down), about 2% margin.
export const fitLower48 = (W, H) => ({ projection: "geoAlbers", projectionConfig: { rotate: [96, 0], center: [0.8, 38.7], parallels: [29.5, 45.5], scale: Math.min(W * 1.4, H * 2.14) } });

export const VIEWS = {
  footprint: [[-101, 25], [-72.5, 41.5]],
  // East edge past Delaware Bay, so Del State's logo (right of its dot) stays on the map.
  schools: [[-98.4, 24.7], [-72.6, 40.2]],
  swac: [[-100.5, 25.3], [-79.5, 37.2]],
  meac: [[-84.5, 32], [-73, 41]],
  south: [[-101, 24.5], [-72, 42.5]],
  // Every 2026 road trip: Tempe in the west, Albany in the north, Miami Gardens in the south.
  trips: [[-113.5, 24.8], [-72, 43.6]],
  // Louisiana alone (the Bayou Classic dive).
  louisiana: [[-94.1, 28.85], [-88.75, 33.1]],
  gulf: [[-94.3, 28.85], [-84.7, 35.2]],
};

// The map: states filled by `fill(stateAbbr)` (null for the plain background), `label(stateAbbr, [lon, lat])` drawn at
// each state's centroid (null for none), then whatever is drawn on top.
export const UsMap = ({ pal, W, H, view = "usa", fill = () => null, stroke = null, label = null, children }) => {
  const fg = fgOf(pal);
  const fit = view === "usa" ? fitUsa(W, H) : view === "lower48" ? fitLower48(W, H) : fitMercator(VIEWS[view], W, H);
  return (
    <Box w="100%" style={{ aspectRatio: `${W} / ${H}` }}>
      <ComposableMap width={W} height={H} {...fit} style={{ width: "100%", height: "100%" }}>
        <Geographies geography={US_STATES_GEO_URL}>
          {({ geographies }) => [
            ...geographies.map((geo) => {
              const st = FIPS_STATE[String(geo.id).padStart(2, "0")];
              const f = fill(st);
              return (
                <Geography key={geo.rsmKey} geography={geo} fill={f ?? fg(0.05)} stroke={(f && stroke?.(st)) || fg(f ? 0.35 : 0.16)} strokeWidth={f ? 1.6 : 0.6}
                  style={{ default: { outline: "none" }, hover: { outline: "none" }, pressed: { outline: "none" } }} />
              );
            }),
            ...(label ? geographies.map((geo) => {
              const st = FIPS_STATE[String(geo.id).padStart(2, "0")];
              const node = label(st, geoCentroid(geo));
              return node ? <Marker key={`${geo.rsmKey}-l`} coordinates={LABEL_AT[st] ?? geoCentroid(geo)}>{node}</Marker> : null;
            }) : []),
          ]}
        </Geographies>
        {children}
      </ComposableMap>
    </Box>
  );
};

// Where a label sits when the centroid is a poor spot (Florida's centroid is in the Gulf side of the panhandle bend,
// Louisiana's in the boot, Michigan's in the lake gap).
const LABEL_AT = { FL: [-81.6, 28.2], LA: [-92.4, 31.0], MI: [-84.6, 43.6], VA: [-78.6, 37.5], NC: [-79.3, 35.5], MD: [-76.9, 39.4], KY: [-85.3, 37.5], TN: [-86.4, 35.8] };

// Text drawn on the map with a halo in the panel color, so it reads over any fill.
// Size goes in the style too, so the app's text styles can't shrink it.
export const MapText = ({ pal, children, size = 16, weight = 900, ink, style, ...props }) => (
  <text fontSize={size} fontWeight={weight} fill={ink ?? pal.ink} stroke={pal.panel} strokeWidth={size / 4} paintOrder="stroke"
    strokeLinejoin="round" style={{ fontFamily: "inherit", textTransform: "uppercase", fontSize: `${size}px`, fontWeight: weight, ...style }} {...props}>{children}</text>
);

// A conference's own logo standing on the map.
export const ConfLogo = ({ conf, at, h = 70 }) => {
  const c = CONF[conf];
  return <Marker coordinates={at}><image href={c.logo} x={(-h * c.ratio) / 2} y={-h / 2} width={h * c.ratio} height={h} /></Marker>;
};

// A campus: a dot exactly where the school is (its primary color inside, its secondary as the ring), the logo beside
// it on `side` (right, left, above, below), and `label({ x, y, anchor })` drawn past the logo in the same direction.
const SIDE_OFF = {
  right: (d, s, g) => ({ x: d + g, y: -s / 2, tx: d + g + s + 6, ty: 6, anchor: "start" }),
  left: (d, s, g) => ({ x: -(d + g + s), y: -s / 2, tx: -(d + g + s + 6), ty: 6, anchor: "end" }),
  above: (d, s, g) => ({ x: -s / 2, y: -(d + g + s), tx: 0, ty: -(d + g + s + 8), anchor: "middle" }),
  below: (d, s, g) => ({ x: -s / 2, y: d + g, tx: 0, ty: d + g + s + 20, anchor: "middle" }),
};
export const CampusDot = ({ id, side = "right", size = 46, dot = 9, label = null }) => {
  const c = teamMeta(id)?.colors ?? {};
  const o = (SIDE_OFF[side] ?? SIDE_OFF.right)(dot, size, 6);
  return (
    <Marker coordinates={TEAM[id]?.campus}>
      <image href={teamLogo(id)} x={o.x} y={o.y} width={size} height={size} style={{ filter: "drop-shadow(0 0.125rem 0.25rem rgba(0,0,0,0.35))" }} />
      <circle r={dot + 3} fill="rgba(0,0,0,0.18)" />
      <circle r={dot} fill={c.primary ?? "#888888"} stroke={c.secondary ?? "#FFFFFF"} strokeWidth={dot * 0.5} />
      {label && label({ x: o.tx, y: o.ty, anchor: o.anchor })}
    </Marker>
  );
};

// A team's logo standing on the map at its campus.
export const CampusLogo = ({ id, size = 44, at }) => (
  <Marker coordinates={at ?? TEAM[id]?.campus}>
    <image href={teamLogo(id)} x={-size / 2} y={-size / 2} width={size} height={size} style={{ filter: "drop-shadow(0 0.125rem 0.25rem rgba(0,0,0,0.35))" }} />
  </Marker>
);
