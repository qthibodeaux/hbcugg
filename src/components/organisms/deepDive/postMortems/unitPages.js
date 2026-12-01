import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Panel, Label, RankChip, Logo, FieldGrid, PlayerTable, fgOf, caps, tab, inkOf, nameOf, teamLogo, colorsOf, plain, tidy, fitRem } from "./pmKit";
import { Scatter18, CarryBars, RankWall } from "./featureKit";
import { Spark } from "./seasonPosters";
import { Lanes } from "./offensePosters";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: the unit pages, drawn against the 18 (the How Saturday Was Won and D line poster language: team logos
// as the data points, dumbbells, big colored numbers over a faint logo, before → after rank tables). Nothing here is
// written for one team; what a page shows comes from the team's data (its best and worst measures, its games).
// The 18's values are the published team profiles (d.the18, "unit.key"); best is right or up.
// ─────────────────────────────────────────────────────────────────────────────

const pct = (v) => `${(v * 100).toFixed(1)}%`;
const sg = (v, n = 3) => tidy(`${v > 0 ? "+" : ""}${v.toFixed(n)}`);

// A story tile: the big number in the team's color over a faint logo, a bold title, one plain line.
export const StoryTile = ({ pal, team, value, title, line, ink }) => {
  const fg = fgOf(pal);
  const c = ink ?? inkOf(team);
  return (
    <Flex position="relative" overflow="hidden" align="center" gap="1.25rem" bg={pal.panel} px="1.5rem" py="1.25rem" borderLeft={`0.375rem solid ${c}`} minW={0}>
      <Box position="absolute" left="-1rem" top="50%" transform="translateY(-50%)" w="9rem" h="9rem" opacity={0.1}
        bgImage={`url(${teamLogo(team)})`} bgSize="contain" bgRepeat="no-repeat" bgPosition="center" />
      <Text position="relative" flexShrink={0} w="9.5rem" fontSize={fitRem(4, value, 5)} fontWeight="950" fontStyle="italic" lineHeight={0.9} letterSpacing="-0.03em" color={c} whiteSpace="nowrap" {...tab}>{value}</Text>
      <Box position="relative" minW={0}>
        <Text fontSize="1.3125rem" fontWeight="950" lineHeight={1.15}>{title}</Text>
        {line && <Text fontSize="1rem" fontWeight="700" color={fg(0.7)} mt="0.25rem" lineHeight={1.3} {...tab}>{line}</Text>}
      </Box>
    </Flex>
  );
};

// "Compared to the 18": one measure per row, the 18 logos on a line from worst to best, the team's logo big.
const Strip = ({ pal, d, k, W = 640, H = 64 }) => {
  const fg = fgOf(pal);
  const e = d.the18?.[k];
  const vals = (e?.values ?? []).filter((v) => v[1] != null);
  if (!vals.length) return null;
  const lower = e.better === "lower";
  const nums = vals.map((v) => v[1]);
  const lo = Math.min(...nums), hi = Math.max(...nums);
  const pad = 22;
  const x = (v) => pad + (hi === lo ? 0.5 : lower ? (hi - v) / (hi - lo) : (v - lo) / (hi - lo)) * (W - 2 * pad);
  const me = vals.find((v) => v[0] === d.team);
  const y = H / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      <line x1={pad} x2={W - pad} y1={y} y2={y} stroke={fg(0.18)} strokeWidth={2} />
      {vals.filter((v) => v[0] !== d.team).map((v) => <image key={v[0]} href={teamLogo(v[0])} x={x(v[1]) - 11} y={y - 11} width={22} height={22} opacity={0.5} />)}
      {me && <g><circle cx={x(me[1])} cy={y} r={24} fill={pal.panel} stroke={inkOf(d.team)} strokeWidth={3} /><image href={teamLogo(d.team)} x={x(me[1]) - 20} y={y - 20} width={40} height={40} /></g>}
    </svg>
  );
};

export const StripBoard = ({ pal, d, rows }) => {
  const fg = fgOf(pal);
  return (
    <Box>
      <Grid templateColumns="minmax(0, 1fr) 6rem 4rem minmax(0, 1.7fr)" columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`} alignItems="end">
        <Box /><Box /><Box />
        <Flex justify="space-between"><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Worst</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Best</Text></Flex>
      </Grid>
      {rows.map(({ k, label, fmt }) => {
        const e = d.the18?.[k];
        const me = e?.values.find((v) => v[0] === d.team);
        if (!me || me[1] == null) return null;
        return (
          <Grid key={k} templateColumns="minmax(0, 1fr) 6rem 4rem minmax(0, 1.7fr)" columnGap="1rem" alignItems="center" py="0.25rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
            <Text fontSize="1.1875rem" fontWeight="850" lineHeight={1.15}>{label ?? plain(e.label)}</Text>
            <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" textAlign="right" {...tab}>{fmt(me[1])}</Text>
            {me[2] ? <RankChip pal={pal} r={{ rank: me[2], of: 18 }} w="3.5rem" fs="1rem" /> : <Box />}
            <Strip pal={pal} d={d} k={k} />
          </Grid>
        );
      })}
    </Box>
  );
};

// A dumbbell per game: the team's number and the opponent's on one line, the bar green when the team had more.
export const GameDumbbells = ({ pal, d, get, title }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const G = d.games.filter((g) => g.league && g.box);
  const max = Math.max(...G.flatMap((g) => [get(g.box.us), get(g.box.them)]), 1);
  const cols = "3rem minmax(0, 1.1fr) minmax(0, 2.4fr) 5.5rem";
  return (
    <Box>
      <Flex align="center" justify="space-between" mb="0.5rem">
        <Label pal={pal}>{title}</Label>
        <Flex align="center" gap="1rem">
          <Flex align="center" gap="0.375rem"><Box w="0.875rem" h="0.875rem" borderRadius="full" bg={inkOf(team)} /><Text fontSize="0.875rem" {...caps}>{nameOf(team)}</Text></Flex>
          <Flex align="center" gap="0.375rem"><Box w="0.875rem" h="0.875rem" borderRadius="full" border={`0.1875rem solid ${fg(0.5)}`} /><Text fontSize="0.875rem" {...caps}>Opponent</Text></Flex>
        </Flex>
      </Flex>
      {G.map((g) => {
        const a = get(g.box.us), b = get(g.box.them);
        const L = Math.min(a, b) / max * 100, R = Math.max(a, b) / max * 100;
        const more = a >= b;
        return (
          <Grid key={g.week} templateColumns={cols} columnGap="0.875rem" alignItems="center" py="0.4375rem" borderBottom={`0.0625rem solid ${fg(0.06)}`}>
            <Text fontSize="1rem" fontWeight="950" {...tab}>W{g.week}</Text>
            <Flex align="center" gap="0.5rem" minW={0}>
              <Logo id={g.opp_id} size={1.75} />
              <Text fontSize="1.0625rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{nameOf(g.opp_id)}</Text>
              <Text fontSize="0.875rem" fontWeight="900" color={g.result === "W" ? pal.up : pal.down}>{g.result}</Text>
            </Flex>
            <Box position="relative" h="2rem">
              <Box position="absolute" top="50%" left={0} right={0} h="0.125rem" bg={fg(0.08)} />
              <Box position="absolute" top="calc(50% - 0.25rem)" h="0.5rem" left={`${L}%`} w={`${R - L}%`} bg={more ? pal.up : pal.down} opacity={0.7} />
              <Box position="absolute" top="calc(50% - 0.625rem)" left={`calc(${(b / max) * 100}% - 0.625rem)`} w="1.25rem" h="1.25rem" borderRadius="full" bg={pal.panel} border={`0.1875rem solid ${inkOf(g.opp_id)}`} />
              <Box position="absolute" top="calc(50% - 0.75rem)" left={`calc(${(a / max) * 100}% - 0.75rem)`} w="1.5rem" h="1.5rem" borderRadius="full" bg={inkOf(team)} />
            </Box>
            <Text fontSize="1rem" fontWeight="950" whiteSpace="nowrap" textAlign="right" {...tab}>
              <Box as="span" color={inkOf(team)}>{a}</Box><Box as="span" color={fg(0.5)}> · {b}</Box>
            </Text>
          </Grid>
        );
      })}
    </Box>
  );
};

// Before → after: the 2025 rank, the 2026 rank, the move in green or red (like the D line poster).
const MEASURE = { adj_epa_per_play: "Adjusted EPA per play", success_rate: "Success rate", explosive_rate: "Explosive rate", points_per_drive: "Points per drive", third_down_conversion: "3rd down conversion", sack_rate: "Sack rate", havoc_rate: "Havoc rate" };
export const RankChanges = ({ pal, rows }) => {
  const fg = fgOf(pal);
  return (
    <Box>
      {rows.map((r, i) => {
        const up = r.now_rank < r.prev_rank, same = r.now_rank === r.prev_rank;
        const c = same ? fg(0.6) : up ? pal.up : pal.down;
        return (
          <Grid key={r.measure} templateColumns="minmax(0, 1fr) 4.5rem 1.5rem 4.5rem 4.5rem" columnGap="0.625rem" alignItems="center" py="0.625rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"}>
            <Box minW={0}>
              <Text fontSize="1.1875rem" fontWeight="850" lineHeight={1.1}>{MEASURE[r.measure] ?? plain(r.measure.replace(/_/g, " "))}</Text>
              <Text fontSize="0.875rem" fontWeight="800" color={fg(0.55)} {...tab}>{tidy(r.prev)} → {tidy(r.now)}</Text>
            </Box>
            <Text fontSize="1.375rem" fontWeight="900" color={fg(0.55)} textAlign="right" {...tab}>#{r.prev_rank}</Text>
            <Text fontSize="1.125rem" color={fg(0.4)} textAlign="center">→</Text>
            <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" color={c} {...tab}>#{r.now_rank}</Text>
            <Text fontSize="1.0625rem" fontWeight="950" color={c} textAlign="right" {...tab}>{same ? "same" : up ? `up ${r.prev_rank - r.now_rank}` : `down ${r.now_rank - r.prev_rank}`}</Text>
          </Grid>
        );
      })}
    </Box>
  );
};

// ── Passing, the team page ──
const PASS_ROWS = [
  { k: "passing.epa_per_pass", fmt: (v) => sg(v) },
  { k: "passing.success_rate_pass", fmt: pct },
  { k: "passing.explosive_rate_pass", fmt: pct },
  { k: "passing.yac_per_completion", label: "Yards after catch per completion", fmt: (v) => v.toFixed(2) },
  { k: "passing.passing_down_success", label: "Passing down success", fmt: pct },
  { k: "passing.third_long_conversion", label: "3rd and long conversion", fmt: pct },
  { k: "passing.sack_rate", fmt: pct },
  { k: "passing.pressure_rate", label: "Pressure rate allowed", fmt: pct },
];

export const PassingTeamPage = ({ pal, innerRef, d }) => {
  const team = d.team;
  const lead = [...d.players.qbs].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0))[0];
  // The tiles: the lead passer's yards, then the team's two best ranked passing measures and its worst, from its data.
  const ranked = PASS_ROWS.map((r) => ({ ...r, me: d.the18?.[r.k]?.values.find((v) => v[0] === team) })).filter((r) => r.me?.[2]);
  const byRank = [...ranked].sort((a, b) => a.me[2] - b.me[2]);
  const tiles = [byRank[0], byRank[1], byRank[byRank.length - 1]].filter(Boolean);
  const off = d.yoy.filter((r) => r.side === "offense");
  const primary = colorsOf(team).primary;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Passing vs the 18">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem">
        {lead && <StoryTile pal={pal} team={team} value={(lead.yds ?? 0).toLocaleString()} title={`Passing yards, ${lead.player}`} line={`${lead.cmp} of ${lead.att} · ${lead.td} TD · ${lead.int} INT`} />}
        {tiles.map((r, i) => (
          <StoryTile key={r.k} pal={pal} team={team} value={`#${r.me[2]}`} ink={i === tiles.length - 1 && r.me[2] >= 13 ? pal.down : i < 2 && r.me[2] <= 6 ? pal.up : undefined}
            title={r.label ?? plain(d.the18[r.k].label)} line={`${r.fmt(r.me[1])} · of the 18`} />
        ))}
      </Grid>

      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.15fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem">
          <Label pal={pal}>Efficiency and success, the 18</Label>
          <Scatter18 pal={pal} d={d} xk="passing.success_rate_pass" yk="passing.epa_per_pass" xLabel="Pass success rate" yLabel="EPA per dropback" />
        </Panel>
        <Panel pal={pal} gap="0.5rem">
          <Label pal={pal}>Compared to the 18</Label>
          <StripBoard pal={pal} d={d} rows={PASS_ROWS} />
        </Panel>
      </Grid>

      <Grid templateColumns="minmax(0, 1.35fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <GameDumbbells pal={pal} d={d} get={(b) => b.pass} title="Passing yards, game by game" />
        </Panel>
        <Panel pal={pal} borderTop={`0.375rem solid ${primary ?? inkOf(team)}`}>
          <Label pal={pal} mb="0.25rem">Offense, 2025 to 2026</Label>
          <RankChanges pal={pal} rows={off} />
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── The other unit team pages: one factory, each unit's measures, scatter and extras ──
// tiles: the unit's two best ranked measures and its worst, from the team's own ranks.
const unitTiles = (d, rows) => {
  const ranked = rows.map((r) => ({ ...r, me: d.the18?.[r.k]?.values.find((v) => v[0] === d.team) })).filter((r) => r.me?.[2]);
  const by = [...ranked].sort((a, b) => a.me[2] - b.me[2]);
  return [by[0], by[1], by[by.length - 1]].filter(Boolean);
};

const unitPage = ({ title, rows, scatter, extras, yoySide }) => {
  const UnitPage = ({ pal, innerRef, d }) => {
    const team = d.team;
    const tiles = unitTiles(d, rows);
    const lead = extras?.lead?.(d);
    return (
      <Frame pal={pal} innerRef={innerRef} team={team} title={title}>
        <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem">
          {lead && <StoryTile pal={pal} team={team} value={lead.value} title={lead.title} line={lead.line} />}
          {tiles.slice(0, lead ? 3 : 4).map((r, i, all) => (
            <StoryTile key={r.k} pal={pal} team={team} value={`#${r.me[2]}`} ink={i === all.length - 1 && r.me[2] >= 13 ? pal.down : r.me[2] <= 6 ? pal.up : undefined}
              title={r.label ?? plain(d.the18[r.k].label)} line={`${r.fmt(r.me[1])} · of the 18`} />
          ))}
        </Grid>
        <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.15fr)" gap="1rem" alignItems="stretch">
          <Panel pal={pal} gap="0.5rem">
            <Label pal={pal}>{scatter.title}</Label>
            <Scatter18 pal={pal} d={d} xk={scatter.x} yk={scatter.y} xLabel={scatter.xLabel} yLabel={scatter.yLabel} />
          </Panel>
          <Panel pal={pal} gap="0.5rem">
            <Label pal={pal}>Compared to the 18</Label>
            <StripBoard pal={pal} d={d} rows={rows} />
          </Panel>
        </Grid>
        {extras?.body?.({ pal, d })}
        {yoySide && (
          <Panel pal={pal} borderTop={`0.375rem solid ${colorsOf(team).primary ?? inkOf(team)}`}>
            <Label pal={pal} mb="0.25rem">{yoySide === "offense" ? "Offense" : "Defense"}, 2025 to 2026</Label>
            <Grid templateColumns="repeat(2, minmax(0, 1fr))" columnGap="2rem">
              {[0, 1].map((h) => {
                const all = d.yoy.filter((r) => r.side === yoySide);
                const half = Math.ceil(all.length / 2);
                return <RankChanges key={h} pal={pal} rows={h ? all.slice(half) : all.slice(0, half)} />;
              })}
            </Grid>
          </Panel>
        )}
      </Frame>
    );
  };
  return UnitPage;
};

// Target share by position, the team against the 18.
const TargetShare = ({ pal, d }) => {
  const fg = fgOf(pal);
  const R = d.units.receiving;
  const pos = [["wide receivers", "WR"], ["tight ends", "TE"], ["running backs", "RB"]].map(([k, s]) => {
    const r = R.find((x) => x.metric === `Target share, ${k}`);
    return { s, ours: r?.num ?? 0, the18: parseFloat(r?.league) || 0 };
  });
  return (
    <Box>
      {["ours", "the18"].map((k, j) => (
        <Box key={k} mb="0.75rem">
          <Text fontSize="0.9375rem" color={fg(0.65)} mb="0.375rem" {...caps}>{j ? "The 18" : nameOf(d.team)}</Text>
          <Flex h="2.75rem" gap="0.1875rem">
            {pos.map((p, i) => (
              <Flex key={p.s} flex={p[k] || 0.001} align="center" justify="center" bg={j ? fg(0.12 + i * 0.08) : inkOf(d.team)} opacity={j ? 1 : 1 - i * 0.25} minW={0}>
                <Text fontSize="1rem" fontWeight="950" color={j ? pal.ink : "#FFFFFF"} whiteSpace="nowrap" {...tab}>{p.s} {Math.round(p[k])}%</Text>
              </Flex>
            ))}
          </Flex>
        </Box>
      ))}
    </Box>
  );
};

// Where opponents started their drives, on a field: the team's spot against the 18's.
const StartField = ({ pal, d }) => {
  const fg = fgOf(pal);
  const opp = d.drives.drive_profile.find((r) => r.metric === "Opponent average start");
  const own = d.drives.drive_profile.find((r) => r.metric === "Average start (own)");
  const W = 1200, H = 170, pad = 30;
  const x = (yd) => pad + (yd / 100) * (W - 2 * pad);
  const mark = (r, y, label, c) => r && Number.isFinite(r.num) && (
    <g>
      <line x1={x(r.num)} x2={x(r.num)} y1={y - 22} y2={y + 22} stroke={c} strokeWidth={6} />
      <text x={x(r.num) + 12} y={y + 7} fill={c} style={{ fontSize: "19px", fontWeight: 950 }}>{label} {r.num.toFixed(1)} · #{r.rank}</text>
      <line x1={x(parseFloat(r.league))} x2={x(parseFloat(r.league))} y1={y - 16} y2={y + 16} stroke={fg(0.55)} strokeWidth={3} strokeDasharray="4 3" />
    </g>
  );
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
      <rect x={pad} y={20} width={W - 2 * pad} height={120} fill={fg(0.05)} />
      {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((yd) => <line key={yd} x1={x(yd)} x2={x(yd)} y1={20} y2={140} stroke={fg(0.14)} />)}
      {[10, 20, 30, 40, 50].map((yd) => <text key={yd} x={x(yd)} y={162} textAnchor="middle" fill={fg(0.45)} style={{ fontSize: "15px", fontWeight: 900 }}>{yd}</text>)}
      {mark(own, 55, "OWN DRIVES START AT THE", inkOf(d.team))}
      {mark(opp, 105, "OPPONENTS START AT THEIR", pal.down)}
      <text x={W - pad} y={14} textAnchor="end" fill={fg(0.5)} style={{ fontSize: "14px", fontWeight: 900, letterSpacing: "0.06em" }}>DASHED: THE 18</text>
    </svg>
  );
};

export const ReceivingTeamPage = unitPage({
  title: "Receiving vs the 18",
  rows: [
    { k: "receiving.pass_yards_per_game", label: "Receiving yards per game", fmt: (v) => v.toFixed(1) },
    { k: "receiving.wr_epa_per_target", label: "EPA per target, wide receivers", fmt: (v) => sg(v) },
    { k: "receiving.wr_catch_rate", label: "Catch rate, wide receivers", fmt: pct },
    { k: "receiving.wr_yards_per_target", label: "Yards per target, wide receivers", fmt: (v) => v.toFixed(2) },
    { k: "receiving.yac_per_completion", label: "Yards after catch per completion", fmt: (v) => v.toFixed(2) },
    { k: "receiving.te_yards_per_game", label: "Receiving yards per game, tight ends", fmt: (v) => v.toFixed(1) },
    { k: "receiving.rb_catch_rate", label: "Catch rate, running backs", fmt: pct },
  ],
  scatter: { title: "Wide receivers, the 18", x: "receiving.wr_catch_rate", y: "receiving.wr_yards_per_target", xLabel: "Catch rate", yLabel: "Yards per target" },
  extras: {
    lead: (d) => { const r = [...d.players.lines.receiving].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0))[0]; return r && { value: r.yds, title: `Receiving yards, ${r.player}`, line: `${r.rec} catches · ${r.td} TD · long ${r.long}` }; },
    body: ({ pal, d }) => (
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.35fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem"><Label pal={pal}>Target share</Label><TargetShare pal={pal} d={d} /></Panel>
        <Panel pal={pal}><GameDumbbells pal={pal} d={d} get={(b) => b.pass} title="Passing yards, game by game" /></Panel>
      </Grid>
    ),
  },
});

export const RushingTeamPage = unitPage({
  title: "Rushing vs the 18",
  rows: [
    { k: "rushing.epa_per_rush", label: "EPA per carry", fmt: (v) => sg(v) },
    { k: "rushing.success_rate_rush", label: "Rush success rate", fmt: pct },
    { k: "rushing.explosive_rate_rush", label: "Explosive run rate", fmt: pct },
    { k: "offensive_line.line_yards", label: "Line yards per carry", fmt: (v) => v.toFixed(2) },
    { k: "offensive_line.stuff_rate", label: "Runs stuffed at zero or a loss", fmt: pct },
    { k: "offensive_line.power_success", label: "Short yardage success", fmt: pct },
    { k: "rushing.qb_epa_per_carry", label: "QB EPA per carry", fmt: (v) => sg(v) },
  ],
  scatter: { title: "Success and big runs, the 18", x: "rushing.success_rate_rush", y: "rushing.explosive_rate_rush", xLabel: "Rush success rate", yLabel: "Explosive run rate" },
  extras: {
    lead: (d) => { const r = [...d.players.lines.rushing].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0))[0]; return r && { value: r.yds, title: `Rushing yards, ${r.player}`, line: `${r.att} carries · ${r.avg?.toFixed(1)} per carry · ${r.td} TD` }; },
    body: ({ pal, d }) => {
      const rushes = d.games.filter((g) => g.league).flatMap((g) => g.rushes ?? []);
      const wall = [...d.units.rushing, ...d.units.offensive_line].filter((r) => r.rank === 18);
      return (
        <>
          <Grid templateColumns="minmax(0, 1.3fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
            <Panel pal={pal} gap="0.5rem">
              <Flex align="baseline" justify="space-between"><Label pal={pal}>Every carry, by yards gained</Label><Text fontSize="0.9375rem" color={fgOf(pal)(0.6)} {...caps} {...tab}>{rushes.length} carries</Text></Flex>
              <CarryBars pal={pal} rushes={rushes} ink={inkOf(d.team)} h="11rem" />
            </Panel>
            <Panel pal={pal} gap="0.5rem"><Label pal={pal}>Runs by direction</Label><Lanes pal={pal} lanes={d.grids.run_offense} ink={inkOf(d.team)} /></Panel>
          </Grid>
          <Grid templateColumns={wall.length >= 4 ? "minmax(0, 1.3fr) minmax(0, 1fr)" : "minmax(0, 1fr)"} gap="1rem" alignItems="stretch">
            <Panel pal={pal}><GameDumbbells pal={pal} d={d} get={(b) => b.rush} title="Rushing yards, game by game" /></Panel>
            {wall.length >= 4 && <Panel pal={pal} borderTop={`0.375rem solid ${pal.down}`}><Label pal={pal} mb="0.5rem">Last in the 18</Label><RankWall pal={pal} rows={wall.slice(0, 7)} /></Panel>}
          </Grid>
        </>
      );
    },
  },
  yoySide: null,
});

export const RushDefenseTeamPage = unitPage({
  title: "Rush Defense vs the 18",
  rows: [
    { k: "rush_defense.epa_per_rush", label: "EPA per carry allowed", fmt: (v) => sg(v) },
    { k: "rush_defense.success_rate_rush", label: "Rush success allowed", fmt: pct },
    { k: "rush_defense.explosive_rate_rush", label: "Explosive runs allowed", fmt: pct },
    { k: "rush_defense.stuff_rate", label: "Runs stuffed at zero or a loss", fmt: pct },
    { k: "rush_defense.line_yards", label: "Line yards per carry allowed", fmt: (v) => v.toFixed(2) },
    { k: "rush_defense.power_success", label: "Short yardage success allowed", fmt: pct },
    { k: "rush_defense.late_close_rush_success", label: "Rush success allowed, late and close", fmt: pct },
  ],
  scatter: { title: "Stops and efficiency, the 18", x: "rush_defense.stuff_rate", y: "rush_defense.epa_per_rush", xLabel: "Runs stuffed", yLabel: "EPA per carry allowed" },
  extras: {
    body: ({ pal, d }) => (
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.3fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem"><Label pal={pal}>Runs allowed by direction</Label><Lanes pal={pal} lanes={d.grids.run_defense} ink={inkOf(d.team)} /></Panel>
        <Panel pal={pal}><GameDumbbells pal={pal} d={d} get={(b) => b.rush} title="Rushing yards, both teams, game by game" /></Panel>
      </Grid>
    ),
  },
  yoySide: "defense",
});

export const PassDefenseTeamPage = unitPage({
  title: "Pass Defense vs the 18",
  rows: [
    { k: "pass_defense.epa_per_pass", label: "EPA per dropback allowed", fmt: (v) => sg(v) },
    { k: "pass_defense.success_rate_pass", label: "Pass success allowed", fmt: pct },
    { k: "pass_defense.explosive_rate_pass", label: "Explosive passes allowed", fmt: pct },
    { k: "pass_defense.sack_rate", label: "Sack rate", fmt: pct },
    { k: "pass_defense.pressure_rate", label: "Pressure rate", fmt: pct },
    { k: "pass_defense.yac_per_completion", label: "Yards after catch allowed", fmt: (v) => v.toFixed(2) },
    { k: "pass_defense.pass_yards_per_game", label: "Receiving yards allowed per game", fmt: (v) => v.toFixed(1) },
  ],
  scatter: { title: "Pass rush and pass defense, the 18", x: "pass_defense.pressure_rate", y: "pass_defense.epa_per_pass", xLabel: "Pressure rate", yLabel: "EPA per dropback allowed" },
  extras: {
    body: ({ pal, d }) => {
      const fg = fgOf(pal);
      return (
        <Grid templateColumns="minmax(0, 1.3fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
          <Panel pal={pal} gap="0.5rem">
            <Label pal={pal}>Passes allowed by zone</Label>
            <FieldGrid pal={pal} cells={d.grids.defense} h="5.75rem" fill={(c) => (c.success ?? 0) / 70} tone={(c) => ((c.epa ?? 0) > 0 ? pal.down : pal.up)}
              face={(c) => (
                <>
                  <Text fontSize="1.5rem" fontWeight="950" lineHeight={1} {...tab}>{c.success != null ? `${Math.round(c.success)}%` : "—"}</Text>
                  <Text fontSize="0.875rem" fontWeight="800" color={fg(0.8)} {...tab}>{c.cmp} of {c.att} · {c.yds} yds</Text>
                </>
              )} />
          </Panel>
          <Panel pal={pal}><GameDumbbells pal={pal} d={d} get={(b) => b.pass} title="Passing yards, both teams, game by game" /></Panel>
        </Grid>
      );
    },
  },
  yoySide: "defense",
});

export const SpecialTeamsTeamPage = unitPage({
  title: "Special Teams vs the 18",
  rows: [
    { k: "special_teams_overall.field_position_margin", label: "Field position margin", fmt: (v) => sg(v, 1) },
    { k: "punt.net_punt_avg", label: "Net punting", fmt: (v) => v.toFixed(1) },
    { k: "kickoff.avg_start_allowed", label: "Opponent start after kickoffs", fmt: (v) => v.toFixed(1) },
    { k: "kickoff.touchback_rate", label: "Touchback rate", fmt: pct },
    { k: "kick_return.avg_return_yards", label: "Yards per kick return", fmt: (v) => v.toFixed(1) },
    { k: "punt_return.avg_return_yards", label: "Yards per punt return", fmt: (v) => v.toFixed(1) },
    { k: "field_goal.pct", label: "Field goal %", fmt: pct },
    { k: "pat_two_point.pct", label: "Extra point %", fmt: pct },
  ],
  scatter: { title: "Punting and kickoffs, the 18", x: "punt.net_punt_avg", y: "kickoff.avg_start_allowed", xLabel: "Net punting", yLabel: "Opponent start after kickoffs" },
  extras: {
    body: ({ pal, d }) => {
      const fg = fgOf(pal);
      const K = d.kicking ?? { blocked: [], deciding: [] };
      const by = K.blocked.filter((k) => k.team_id !== d.team);
      const on = K.blocked.filter((k) => k.team_id === d.team);
      const kindOf = (k) => (k.kind === "pat" ? "Extra point" : k.kind === "field_goal" ? `${k.distance} yard field goal` : "Punt");
      const List = ({ rows, us }) => (
        rows.length ? rows.map((k) => (
          <Flex key={k.play_id} align="center" gap="0.75rem" py="0.25rem">
            <Logo id={us ? k.team_id : k.opponent_id} size={1.75} />
            <Text flex="1" fontSize="1.0625rem" fontWeight="800">{kindOf(k)} · W{k.week}</Text>
            <Text fontSize="0.9375rem" fontWeight="900" color={fg(0.6)}>{String(k.blocked_by?.name ?? "").replace(/^(\w+),(.*)$/, "$2 $1").trim()}</Text>
          </Flex>
        )) : <Text fontSize="1.0625rem" color={fg(0.5)}>None</Text>
      );
      return (
        <>
          <Panel pal={pal} gap="0.5rem"><Label pal={pal}>Where drives started</Label><StartField pal={pal} d={d} /></Panel>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
            <Panel pal={pal} borderTop={`0.375rem solid ${pal.up}`}><Label pal={pal} mb="0.5rem">Kicks blocked by {nameOf(d.team)}</Label><List rows={by} us /></Panel>
            <Panel pal={pal} borderTop={`0.375rem solid ${pal.down}`}><Label pal={pal} mb="0.5rem">Kicks blocked against {nameOf(d.team)}</Label><List rows={on} /></Panel>
          </Grid>
        </>
      );
    },
  },
  yoySide: null,
});

// ── Special teams, the players ──
export const SpecialTeamsPlayersPage = ({ pal, innerRef, d }) => {
  const team = d.team;
  const L = d.players.lines;
  const K = d.kicking?.kickers ?? [];
  const n = (v) => (v ? String(v) : "—");
  const kickers = (L.fgs ?? []).map((r) => ({ ...r, trust: K.find((k) => k.name && r.player.split(" ").slice(-1)[0] === k.name.split(",")[0])?.trust_range }));
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Special Teams Players">
      <Panel pal={pal}>
        <Label pal={pal} mb="0.5rem">Field goals</Label>
        <PlayerTable pal={pal} team={team} rows={[...kickers].sort((a, b) => (b.fga ?? 0) - (a.fga ?? 0))} bar={{ get: (r) => r.fgm }}
          cols={[
            { label: "Made", get: (r) => (r.fga ? `${r.fgm} of ${r.fga}` : "—"), w: "5.5rem" },
            { label: "20 to 29", get: (r) => r.r20_29, fmt: n }, { label: "30 to 39", get: (r) => r.r30_39, fmt: n },
            { label: "40 to 49", get: (r) => r.r40_49, fmt: n }, { label: "50+", get: (r) => r.r50, fmt: n, w: "3.5rem" },
            { label: "Long", get: (r) => r.long, fmt: n, w: "3.5rem" }, { label: "Extra points", get: (r) => r.pat, fmt: n, w: "5rem" },
            { label: "Trusted to", get: (r) => r.trust, fmt: n, w: "5rem" },
          ]} />
      </Panel>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">Punting</Label>
          <PlayerTable pal={pal} team={team} n={4} rows={[...(L.punting ?? [])].sort((a, b) => (b.no ?? 0) - (a.no ?? 0))} bar={{ get: (r) => r.net_avg }} fs="1.0625rem"
            cols={[{ label: "Punts", get: (r) => r.no, w: "3.5rem" }, { label: "Avg", get: (r) => r.avg, fmt: (v) => v.toFixed(1), w: "3.5rem" },
              { label: "Net", get: (r) => r.net_avg, fmt: (v) => v.toFixed(1), w: "3.5rem" }, { label: "Inside 20", get: (r) => r.i20, fmt: n, w: "4.5rem" }]} />
        </Panel>
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">Kickoffs</Label>
          <PlayerTable pal={pal} team={team} n={4} rows={[...(L.kickoffs ?? [])].sort((a, b) => (b.no ?? 0) - (a.no ?? 0))} bar={{ get: (r) => r.no }} fs="1.0625rem"
            cols={[{ label: "Kicks", get: (r) => r.no, w: "3.5rem" }, { label: "Avg", get: (r) => r.avg, fmt: (v) => v.toFixed(1), w: "3.5rem" },
              { label: "Touchbacks", get: (r) => r.tb, fmt: n, w: "5.5rem" }]} />
        </Panel>
      </Grid>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        {[["Kick returns", L.returns_kr], ["Punt returns", L.returns_pr]].map(([l, rows]) => (
          <Panel key={l} pal={pal}>
            <Label pal={pal} mb="0.5rem">{l}</Label>
            <PlayerTable pal={pal} team={team} n={5} rows={[...(rows ?? [])].filter((r) => r.no).sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0))} bar={{ get: (r) => r.yds }} fs="1.0625rem"
              cols={[{ label: "Returns", get: (r) => r.no, w: "4rem" }, { label: "Yards", get: (r) => r.yds, w: "4rem" },
                { label: "Avg", get: (r) => r.avg, fmt: (v) => v.toFixed(1), w: "3.5rem" }, { label: "Long", get: (r) => r.long, fmt: n, w: "3.5rem" }, { label: "TD", get: (r) => r.td, fmt: n, w: "3rem" }]} />
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── Big games: the classics, homecoming, rivalries, the comebacks and the biggest crowds ──
const evName = (s) => String(s ?? "").split(" - ").join(", ").replace(/\b([A-Z])([A-Z]+)\b/g, (m, a, b) => a + b.toLowerCase());
export const BigGamesPage = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const S = d.season_summary;
  const crowdTop = new Set(S.crowds.slice(0, 2).map((c) => c.date));
  const picks = d.games.map((g) => {
    const ev = S.events.find((e) => e.Date === g.date);
    const comeback = g.league && g.result === "W" && g.wp_low != null && g.wp_low < 0.1;
    const crowd = S.crowds.find((c) => c.date === g.date)?.crowd ?? g.crowd;
    return { g, ev, comeback, crowd, why: ev ? evName(ev.Event) : comeback ? `Comeback from ${Math.round(g.wp_low * 100)}%` : crowdTop.has(g.date) ? "Biggest crowds" : null };
  }).filter((x) => x.why).slice(0, 6);
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Big Games">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" flex="1" alignItems="stretch">
        {picks.map(({ g, why, crowd, comeback }) => {
          const won = g.result === "W";
          return (
            <Flex key={g.week} direction="column" gap="0.75rem" position="relative" overflow="hidden" bg={pal.panel} px="1.5rem" py="1.25rem" borderTop={`0.5rem solid ${won ? pal.up : pal.down}`}>
              {g.opp_id && <Box position="absolute" right="-2rem" top="-1rem" w="11rem" h="11rem" opacity={0.08} bgImage={`url(${teamLogo(g.opp_id)})`} bgSize="contain" bgRepeat="no-repeat" />}
              <Text position="relative" fontSize="1.0625rem" color={inkOf(team)} {...caps}>{why}</Text>
              <Flex position="relative" align="center" gap="0.875rem">
                {g.opp_id && <Logo id={g.opp_id} size={3} />}
                <Box flex="1" minW={0}>
                  <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{g.site === "home" ? "vs " : "at "}{g.opp_id ? nameOf(g.opp_id) : plain(g.opponent)}</Text>
                  <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.6)} {...tab}>W{g.week}{crowd ? ` · ${crowd.toLocaleString()} fans` : ""}</Text>
                </Box>
                <Box textAlign="right">
                  <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} color={won ? pal.up : pal.down} {...tab}>{g.result}</Text>
                  <Text fontSize="1.5rem" fontWeight="950" lineHeight={1} {...tab}>{g.pf}-{g.pa}</Text>
                </Box>
              </Flex>
              {g.league ? (
                <>
                  <Box position="relative" h="5rem" bg={pal.bg}><Spark pal={pal} g={g} team={team} W={520} H={80} /></Box>
                  <Text position="relative" fontSize="0.8125rem" color={fg(0.6)} mt="-0.375rem" textAlign="right" {...caps} {...tab}>Win chance {Math.round(g.wp_low * 100)}% to {Math.round(g.wp_high * 100)}%{comeback ? " · comeback" : ""}</Text>
                  {g.box && (
                    <Grid position="relative" templateColumns="repeat(4, minmax(0, 1fr))" gap="0.375rem">
                      {[["Yards", "yds"], ["Rush", "rush"], ["Pass", "pass"], ["TO", "to"]].map(([l, k]) => (
                        <Box key={l} bg={pal.bg} px="0.5rem" py="0.375rem">
                          <Text fontSize="0.6875rem" color={fg(0.55)} {...caps}>{l}</Text>
                          <Text fontSize="1.125rem" fontWeight="950" {...tab}>{g.box.us[k]} <Box as="span" fontSize="0.875rem" color={fg(0.5)}>· {g.box.them[k]}</Box></Text>
                        </Box>
                      ))}
                    </Grid>
                  )}
                </>
              ) : g.gop && (
                <Flex position="relative" align="center" gap="0.75rem">
                  <Text fontSize="0.8125rem" color={fg(0.6)} w="6rem" {...caps}>Deserved win</Text>
                  <Box flex="1" h="0.875rem" bg={fg(0.08)} borderRadius="full" position="relative"><Box position="absolute" left={0} top={0} bottom={0} w={`${g.gop.deserved * 100}%`} bg={g.gop.deserved >= 0.5 ? pal.up : pal.down} borderRadius="full" /></Box>
                  <Text fontSize="1.125rem" fontWeight="950" {...tab}>{Math.round(g.gop.deserved * 100)}%</Text>
                  <Text fontSize="0.75rem" color={fg(0.5)} {...caps}>Game on Paper</Text>
                </Flex>
              )}
            </Flex>
          );
        })}
      </Grid>
    </Frame>
  );
};

// ── Penalties: the season profile against the 18 ──
const PEN_LABEL = {
  "accepted per game": "Penalties per game", "yards per game": "Penalty yards per game", "penalties per 100 plays": "Penalties per 100 plays",
  "yards per penalty": "Yards per penalty", "drawn per game": "Penalties drawn per game", "net penalty yards per game": "Net penalty yards per game",
  "drive kill rate": "Drives a penalty killed", "on third down": "On 3rd down, per game", "on fourth down": "On 4th down, per game",
  "in red zone": "In the red zone, per game", "in clutch time": "In clutch time, per game", "false start 3rd down": "False starts on 3rd down, per game",
  "holding on passing down": "Holding on passing downs, per game", "auto first downs given": "First downs given by penalty, per game",
  "auto first downs gained": "First downs gained by penalty, per game", "pre snap on critical down": "Pre snap on a critical down, per game",
  "high leverage count": "High leverage penalties, per game", "drives with penalty": "Drives with a penalty, per game",
};
export const PenaltiesPage = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const P = d.penalties;
  if (!P) return null;
  const rows = P.ranks.map((r) => ({ metric: r.measure, value: r.measure === "drive kill rate" ? `${Math.round(r.num * 100)}%` : r.value, rank: r.rank, tie: r.tie, of: 18, league: r.measure === "drive kill rate" ? `${Math.round(parseFloat(r.the18) * 100)}%` : r.the18 }));
  const head = ["accepted per game", "yards per game", "drawn per game", "net penalty yards per game"].map((m) => rows.find((r) => r.metric === m)).filter(Boolean);
  const situ = rows.filter((r) => !head.includes(r) && !["penalties per 100 plays", "yards per penalty"].includes(r.metric));
  const types = (P.types ?? []).slice(0, 10);
  const max = Math.max(...types.map((t) => t.count), 1);
  const imp = Object.fromEntries((P.drive_impact ?? []).map((r) => [r.field, r.value]));
  const crews = (() => { try { return JSON.parse((P.officiating_environment ?? []).find((r) => r.field === "games_by_crew_tightness")?.value ?? "{}"); } catch { return {}; } })();
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Penalties">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem">
        {head.map((r) => (
          <StoryTile key={r.metric} pal={pal} team={team} value={tidy(r.value)} ink={r.rank >= 13 ? pal.down : r.rank <= 6 ? pal.up : undefined}
            title={PEN_LABEL[r.metric] ?? r.metric} line={`#${r.rank} of the 18 · The 18: ${tidy(r.league)}`} />
        ))}
      </Grid>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.25fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">By type</Label>
          {types.map((t, i) => (
            <Grid key={t.type} templateColumns="minmax(0, 1.2fr) minmax(0, 1.4fr) 3rem" columnGap="0.75rem" alignItems="center" py="0.4375rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"}>
              <Text fontSize="1.0625rem" fontWeight="900" textTransform="uppercase" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{evName(t.type)}</Text>
              <Box h="1.125rem" bg={fg(0.06)}><Box h="100%" w={`${(t.count / max) * 100}%`} bg={inkOf(team)} opacity={i ? 0.7 : 1} /></Box>
              <Text fontSize="1.375rem" fontWeight="950" fontStyle="italic" textAlign="right" {...tab}>{t.count}</Text>
            </Grid>
          ))}
        </Panel>
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">When they happened</Label>
          <RankWall pal={pal} rows={situ} label={PEN_LABEL} />
        </Panel>
      </Grid>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.75rem">
          <Label pal={pal}>Drives with a penalty</Label>
          <Flex h="3rem" gap="0.1875rem">
            <Flex flex={Number(imp.drive_kill_count) || 0.001} bg={pal.down} align="center" px="0.75rem"><Text fontSize="1.125rem" fontWeight="950" color="#FFFFFF" whiteSpace="nowrap" {...tab}>{imp.drive_kill_count} killed</Text></Flex>
            <Flex flex={Number(imp.drive_extend_count) || 0.001} bg={pal.up} align="center" px="0.75rem"><Text fontSize="1.125rem" fontWeight="950" color="#111114" whiteSpace="nowrap" {...tab}>{imp.drive_extend_count} extended</Text></Flex>
          </Flex>
          <Text fontSize="1rem" fontWeight="800" color={fg(0.65)} {...tab}>{imp.drives_with_penalty} drives · The 18 killed {Math.round((parseFloat((P.drive_impact ?? []).find((r) => r.field === "drive_kill_rate")?.the18) || 0) * 100)}%</Text>
        </Panel>
        <Panel pal={pal} gap="0.75rem">
          <Label pal={pal}>The crews</Label>
          <Flex gap="1rem">
            {Object.entries(crews).map(([k, v]) => (
              <Box key={k} bg={pal.bg} px="1rem" py="0.75rem">
                <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{v}</Text>
                <Text fontSize="0.8125rem" color={fg(0.6)} {...caps}>{k} crews</Text>
              </Box>
            ))}
          </Flex>
        </Panel>
      </Grid>
    </Frame>
  );
};
