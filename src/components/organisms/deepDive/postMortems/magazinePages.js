import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Panel, Label, Board, FieldGrid, Logo, fgOf, caps, tab, inkOf, nameOf, teamLogo, colorsOf, plain, tidy } from "./pmKit";
import { Scatter18, CarryBars, WinLine, Moment } from "./featureKit";
import { StoryTile, StripBoard, GameDumbbells } from "./unitPages";
import { QbCard, Lanes } from "./offensePosters";
import { QB_ROWS, QbStrip } from "./playerPosters";
import { Spark } from "./seasonPosters";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems, the magazine pages (FAMU, Valley and every team after): each unit is two pages, the TEAM and its
// PLAYERS. A team page carries everything that worked on the first issues (the boards, the pass chart, passing by
// depth, the run lanes, the line, coverage by position) plus the 18 drawn around it (the logo scatter, "Compared to
// the 18", game by game dumbbells). Game by Game is the issue's centerpiece: the season's arc, the defining game picked
// from the data, and a reason line on every game from its own numbers.
// ─────────────────────────────────────────────────────────────────────────────

const pct = (v) => `${(v * 100).toFixed(1)}%`;
const sg = (v, n = 3) => tidy(`${v > 0 ? "+" : ""}${v.toFixed(n)}`);
const last = (n) => String(n ?? "").replace(/ (Jr\.|Sr\.|II|III|IV|V)$/, "").split(" ").slice(-1)[0];
const ranked = (rows) => rows.filter((r) => r.rank);

// The tiles for a unit: the lead player's number, then the unit's two best ranks and its worst, from the 18.
const tilesFor = (d, rows) => {
  const r = rows.map((x) => ({ ...x, me: d.the18?.[x.k]?.values.find((v) => v[0] === d.team) })).filter((x) => x.me?.[2]);
  const by = [...r].sort((a, b) => a.me[2] - b.me[2]);
  return [by[0], by[1], by[by.length - 1]].filter(Boolean);
};
const Tiles4 = ({ pal, d, lead, rows }) => (
  <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem">
    {lead && <StoryTile pal={pal} team={d.team} value={lead.value} title={lead.title} line={lead.line} />}
    {tilesFor(d, rows).slice(0, lead ? 3 : 4).map((r, i, all) => (
      <StoryTile key={r.k} pal={pal} team={d.team} value={`#${r.me[2]}`} ink={i === all.length - 1 && r.me[2] >= 13 ? pal.down : r.me[2] <= 6 ? pal.up : undefined}
        title={r.label ?? plain(d.the18[r.k].label)} line={`${r.fmt(r.me[1])} · of the 18`} />
    ))}
  </Grid>
);
const ScatterAndBoard = ({ pal, d, sc, rows }) => (
  <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.15fr)" gap="1rem" alignItems="stretch">
    <Panel pal={pal} gap="0.5rem">
      <Label pal={pal}>{sc.title}</Label>
      <Scatter18 pal={pal} d={d} xk={sc.x} yk={sc.y} xLabel={sc.xLabel} yLabel={sc.yLabel} />
    </Panel>
    <Panel pal={pal} gap="0.5rem">
      <Label pal={pal}>Compared to the 18</Label>
      <StripBoard pal={pal} d={d} rows={rows} />
    </Panel>
  </Grid>
);

// ── Passing (team) ──
const PASS_ROWS = [
  { k: "passing.epa_per_pass", label: "EPA per dropback", fmt: (v) => sg(v) },
  { k: "passing.success_rate_pass", label: "Pass success rate", fmt: pct },
  { k: "passing.explosive_rate_pass", label: "Explosive pass rate", fmt: pct },
  { k: "passing.yac_per_completion", label: "Yards after catch per completion", fmt: (v) => v.toFixed(2) },
  { k: "passing.passing_down_success", label: "Passing down success", fmt: pct },
  { k: "passing.third_long_conversion", label: "3rd and long conversion", fmt: pct },
  { k: "passing.sack_rate", label: "Sack rate", fmt: pct },
  { k: "passing.pressure_rate", label: "Pressure rate allowed", fmt: pct },
];
export const MagPassing = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const lead = [...d.players.qbs].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0))[0];
  const situ = d.units.passing.filter((r) => r.rank && /, (3rd down|red zone|two-minute)$/.test(r.metric));
  const depth = [["deep", "Deep, 13+ yards"], ["medium", "Medium, 4 to 12"], ["short", "Short, under 4"]].map(([k, label]) => {
    const c = d.grids.offense.filter((x) => x.depth === k);
    const s = (f) => c.reduce((a, x) => a + (x[f] ?? 0), 0);
    return { label, att: s("att"), cmp: s("cmp"), yds: s("yds"), td: s("td") };
  });
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Passing">
      <Tiles4 pal={pal} d={d} rows={PASS_ROWS} lead={lead && { value: (lead.yds ?? 0).toLocaleString(), title: `Passing yards, ${lead.player}`, line: `${lead.cmp} of ${lead.att} · ${lead.td} TD · ${lead.int} INT` }} />
      <ScatterAndBoard pal={pal} d={d} rows={PASS_ROWS} sc={{ title: "Efficiency and success, the 18", x: "passing.success_rate_pass", y: "passing.epa_per_pass", xLabel: "Pass success rate", yLabel: "EPA per dropback" }} />
      <Grid templateColumns="minmax(0, 1.4fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem">
          <Label pal={pal}>Pass chart</Label>
          <FieldGrid pal={pal} cells={d.grids.offense} h="6rem" fill={(c) => (c.success ?? 0) / 60} tone={(c) => ((c.epa ?? 0) >= 0 ? pal.up : pal.down)}
            face={(c) => (
              <>
                <Text fontSize="1.5rem" fontWeight="950" lineHeight={1} {...tab}>{c.success != null ? `${Math.round(c.success)}%` : "—"}</Text>
                <Text fontSize="0.875rem" fontWeight="800" color={fg(0.8)} {...tab}>{c.cmp} of {c.att} · {c.yds} yds{c.td ? ` · ${c.td} TD` : ""}</Text>
              </>
            )} />
        </Panel>
        <Flex direction="column" gap="1rem">
          <Panel pal={pal} gap="0.625rem">
            <Label pal={pal}>Passing by depth</Label>
            {depth.map((x) => (
              <Box key={x.label}>
                <Flex justify="space-between" align="baseline"><Text fontSize="1rem" fontWeight="950" textTransform="uppercase">{x.label}</Text><Text fontSize="0.9375rem" fontWeight="800" color={fg(0.7)} {...tab}>{x.cmp} of {x.att} · {x.yds} yds</Text></Flex>
                <Flex align="center" gap="0.625rem"><Box flex="1" h="1rem" bg={fg(0.06)}><Box h="100%" w={`${(x.cmp / Math.max(1, x.att)) * 100}%`} bg={ink} /></Box><Text fontSize="1.25rem" fontWeight="950" fontStyle="italic" w="3.5rem" textAlign="right" {...tab}>{Math.round((x.cmp / Math.max(1, x.att)) * 100)}%</Text></Flex>
              </Box>
            ))}
          </Panel>
          {situ.length > 0 && <Panel pal={pal}><Label pal={pal} mb="0.25rem">Pass success by situation</Label><Board pal={pal} rows={situ} fs="1.0625rem" valueW="4.5rem" label={{ "Pass success, two-minute": "Pass success, two minute" }} /></Panel>}
        </Flex>
      </Grid>
      <Panel pal={pal}><GameDumbbells pal={pal} d={d} get={(b) => b.pass} title="Passing yards, game by game" /></Panel>
    </Frame>
  );
};

// ── Quarterbacks (players) ──
// Every QB with real snaps (a quarter of the attempts or 40 throws) gets a card, a game log and his ranks among the 23.
export const MagQuarterbacks = ({ pal, innerRef, d, cfg }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const all = [...d.players.qbs].sort((a, b) => (b.att ?? 0) - (a.att ?? 0));
  const total = all.reduce((a, q) => a + (q.att ?? 0), 0);
  const Q = all.filter((q, i) => i === 0 || (q.att ?? 0) >= 40 || (q.att ?? 0) / Math.max(1, total) >= 0.25);
  const ctx = d.players.qb_context ?? [];
  const rows = QB_ROWS.filter((r) => !r.style).slice(0, 9).map((r) => ({ ...r, table: ctx.find((t) => t.title.startsWith(r.t)) })).filter((r) => r.table);
  const rowFor = (t, q) => t.rows[q.player] ?? Object.entries(t.rows).find(([n]) => last(n) === last(q.player))?.[1];
  const tone = [ink, fg(0.55)];
  const tag = (q) => last(q.player).slice(0, 1);
  const M = cfg?.qbMoment;
  const mg = M && d.games.find((g) => g.id === M.game);
  const log = d.games.filter((g) => g.league).map((g) => ({ g, ps: Q.map((q) => g.lines?.passing?.find((x) => last(x.player) === last(q.player))) })).filter((x) => x.ps.some(Boolean));
  const maxY = Math.max(...log.flatMap((x) => x.ps.map((p) => p?.yds ?? 0)), 1);
  const cols = `3.5rem minmax(0, 1fr) 5.5rem ${Q.map(() => "minmax(0, 1.2fr)").join(" ")}`;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Quarterbacks">
      <Grid templateColumns={`repeat(${Q.length}, minmax(0, 1fr))`} gap="1rem">
        {Q.map((q) => <QbCard key={q.player} pal={pal} d={d} q={q} />)}
      </Grid>
      <Grid templateColumns={M ? "minmax(0, 1.1fr) minmax(0, 1fr)" : "minmax(0, 1fr)"} gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">Game log, passing yards</Label>
          {log.map(({ g, ps }) => (
            <Grid key={g.week} templateColumns={cols} columnGap="0.75rem" alignItems="center" py="0.375rem" borderBottom={`0.0625rem solid ${fg(0.06)}`}>
              <Text fontSize="1rem" fontWeight="950" {...tab}>W{g.week}</Text>
              <Flex align="center" gap="0.5rem" minW={0}><Logo id={g.opp_id} size={1.5} /><Text fontSize="1rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{nameOf(g.opp_id)}</Text></Flex>
              <Text fontSize="1rem" fontWeight="950" color={g.result === "W" ? pal.up : pal.down} {...tab}>{g.result} {g.pf}-{g.pa}</Text>
              {ps.map((p, i) => (
                <Flex key={i} align="center" gap="0.375rem">
                  <Box flex="1" h="0.875rem" bg={fg(0.06)}>{p && <Box h="100%" w={`${(p.yds / maxY) * 100}%`} bg={tone[i] ?? fg(0.4)} />}</Box>
                  <Text fontSize="1rem" fontWeight="950" w="2.5rem" textAlign="right" {...tab}>{p ? p.yds : "—"}</Text>
                </Flex>
              ))}
            </Grid>
          ))}
        </Panel>
        {M && mg && (
          <Panel pal={pal} gap="0.5rem">
            <Label pal={pal}>{M.title}</Label>
            <WinLine pal={pal} g={mg} team={team} H={300} marks={M.moments.map((m, i) => ({ n: i + 1, t: m.t, end: m.end, team: m.team }))} />
            <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.5rem">
              {M.moments.map((m, i) => <Moment key={i} pal={pal} n={i + 1} when={m.when} team={m.team} text={m.text} />)}
            </Grid>
          </Panel>
        )}
      </Grid>
      {rows.length > 0 && (
        <Panel pal={pal}>
          <Grid templateColumns={`minmax(0, 1.3fr) ${Q.map(() => "7rem").join(" ")} minmax(0, 1.5fr)`} columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`} alignItems="end">
            <Label pal={pal}>Ranked among the qualified QBs of the 18</Label>
            {Q.map((q, i) => <Text key={q.player} fontSize="0.9375rem" fontWeight="950" textTransform="uppercase" textAlign="right" color={tone[i]}>{last(q.player)}</Text>)}
            <Flex justify="space-between"><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Worst</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Best</Text></Flex>
          </Grid>
          {rows.map((r) => (
            <Grid key={r.l} templateColumns={`minmax(0, 1.3fr) ${Q.map(() => "7rem").join(" ")} minmax(0, 1.5fr)`} columnGap="1rem" alignItems="center" py="0.4375rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
              <Text fontSize="1.0625rem" fontWeight="850">{r.l}</Text>
              {Q.map((q) => { const x = rowFor(r.table, q); const v = x ? (r.f ? r.f(x.values) : x.values[r.c]) : null; return <Text key={q.player} fontSize="1.125rem" fontWeight="950" textAlign="right" {...tab}>{v == null ? "—" : tidy(v)}</Text>; })}
              <QbStrip pal={pal} of={Math.max(...Object.values(r.table.rows).map((x) => x.of))}
                marks={Q.map((q, i) => { const x = rowFor(r.table, q); return x && { rank: x.rank, ink: tone[i], on: i ? pal.bg : "#FFFFFF", tag: tag(q) }; }).filter(Boolean)} />
            </Grid>
          ))}
        </Panel>
      )}
    </Frame>
  );
};

// ── Receiving (team) ──
const RECV_ROWS = [
  { k: "receiving.pass_yards_per_game", label: "Receiving yards per game", fmt: (v) => v.toFixed(1) },
  { k: "receiving.wr_epa_per_target", label: "EPA per target, wide receivers", fmt: (v) => sg(v) },
  { k: "receiving.wr_catch_rate", label: "Catch rate, wide receivers", fmt: pct },
  { k: "receiving.wr_yards_per_target", label: "Yards per target, wide receivers", fmt: (v) => v.toFixed(2) },
  { k: "receiving.yac_per_completion", label: "Yards after catch per completion", fmt: (v) => v.toFixed(2) },
  { k: "receiving.te_yards_per_game", label: "Yards per game, tight ends", fmt: (v) => v.toFixed(1) },
  { k: "receiving.rb_catch_rate", label: "Catch rate, running backs", fmt: pct },
];
const POS = [["wide receivers", "WR"], ["tight ends", "TE"], ["running backs", "RB"]];
const PosMatrix = ({ pal, d, unit, measures, against }) => {
  const fg = fgOf(pal);
  const R = d.units[unit];
  const find = (m) => R.find((r) => r.metric === m);
  return (
    <Box>
      <Grid templateColumns="minmax(0, 1.2fr) repeat(3, minmax(0, 1fr))" columnGap="0.875rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
        <Box />{POS.map(([, s]) => <Text key={s} fontSize="0.9375rem" color={fg(0.6)} {...caps}>{against ? `vs ${s}` : s}</Text>)}
      </Grid>
      {measures.map(([m, l]) => (
        <Grid key={m} templateColumns="minmax(0, 1.2fr) repeat(3, minmax(0, 1fr))" columnGap="0.875rem" py="0.5rem" alignItems="center" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
          <Text fontSize="1.0625rem" fontWeight="850">{l}</Text>
          {POS.map(([k]) => {
            const r = find(`${m}, ${k}`);
            const tone = r?.rank ? (r.rank <= 6 ? pal.up : r.rank >= 13 ? pal.down : pal.ink) : pal.ink;
            return <Text key={k} fontSize="1.1875rem" fontWeight="950" color={tone} {...tab}>{tidy(r?.value)} <Box as="span" fontSize="0.8125rem" color={fg(0.5)}>{r?.rank ? `#${r.rank}` : ""}</Box></Text>;
          })}
        </Grid>
      ))}
    </Box>
  );
};
export const MagReceiving = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const top = [...d.players.lines.receiving].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0))[0];
  const R = d.units.receiving;
  const share = POS.map(([k, s]) => { const r = R.find((x) => x.metric === `Target share, ${k}`); return { s, ours: r?.num ?? 0, the18: parseFloat(r?.league) || 0 }; });
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Receiving">
      <Tiles4 pal={pal} d={d} rows={RECV_ROWS} lead={top && { value: top.yds, title: `Receiving yards, ${top.player}`, line: `${top.rec} catches · ${top.td} TD · long ${top.long}` }} />
      <ScatterAndBoard pal={pal} d={d} rows={RECV_ROWS} sc={{ title: "Wide receivers, the 18", x: "receiving.wr_catch_rate", y: "receiving.wr_yards_per_target", xLabel: "Catch rate", yLabel: "Yards per target" }} />
      <Grid templateColumns="minmax(0, 1.3fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}><Label pal={pal} mb="0.5rem">By position</Label>
          <PosMatrix pal={pal} d={d} unit="receiving" measures={[["Catch rate", "Catch rate"], ["Success per target", "Success per target"], ["EPA per target", "EPA per target"], ["Yards per target", "Yards per target"], ["Receiving yards per game", "Yards per game"]]} />
        </Panel>
        <Panel pal={pal} gap="0.75rem">
          <Label pal={pal}>Target share</Label>
          {["ours", "the18"].map((k, j) => (
            <Box key={k}>
              <Text fontSize="0.9375rem" color={fg(0.65)} mb="0.375rem" {...caps}>{j ? "The 18" : nameOf(team)}</Text>
              <Flex h="2.75rem" gap="0.1875rem">{share.map((p, i) => <Flex key={p.s} flex={p[k] || 0.001} align="center" justify="center" bg={j ? fg(0.12 + i * 0.08) : ink} opacity={j ? 1 : 1 - i * 0.25} minW={0}><Text fontSize="1rem" fontWeight="950" color={j ? pal.ink : "#FFFFFF"} whiteSpace="nowrap" {...tab}>{p.s} {Math.round(p[k])}%</Text></Flex>)}</Flex>
            </Box>
          ))}
        </Panel>
      </Grid>
      <Panel pal={pal} gap="0.5rem">
        <Label pal={pal}>Targets by zone</Label>
        <FieldGrid pal={pal} cells={d.grids.offense} h="5.5rem" fill={(c) => c.att / 31} tone={() => ink}
          face={(c) => (
            <>
              <Text fontSize="1.375rem" fontWeight="950" lineHeight={1} {...tab}>{c.att} targets</Text>
              <Text fontSize="0.875rem" fontWeight="800" color={fg(0.8)} lineHeight={1.25}>{String(c.targets ?? "").split(",").slice(0, 2).map((t) => { const m = t.trim().match(/^(.*) (\d+\/\d+)$/); return m ? `${last(m[1])} ${m[2].replace("/", " of ")}` : t; }).join(" · ")}</Text>
            </>
          )} />
      </Panel>
    </Frame>
  );
};

// ── Rushing and the line (team) ──
const RUSH_ROWS = [
  { k: "rushing.epa_per_rush", label: "EPA per carry", fmt: (v) => sg(v) },
  { k: "rushing.success_rate_rush", label: "Rush success rate", fmt: pct },
  { k: "rushing.explosive_rate_rush", label: "Explosive run rate", fmt: pct },
  { k: "offensive_line.line_yards", label: "Line yards per carry", fmt: (v) => v.toFixed(2) },
  { k: "offensive_line.second_level_yards", label: "Second level yards per carry", fmt: (v) => v.toFixed(2) },
  { k: "offensive_line.stuff_rate", label: "Runs stuffed at zero or a loss", fmt: pct },
  { k: "offensive_line.power_success", label: "Short yardage success", fmt: pct },
  { k: "offensive_line.pressure_rate", label: "Pressure rate allowed", fmt: pct },
];
export const MagRushing = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const top = [...d.players.lines.rushing].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0))[0];
  const rushes = d.games.filter((g) => g.league).flatMap((g) => g.rushes ?? []);
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Rushing and the Line">
      <Tiles4 pal={pal} d={d} rows={RUSH_ROWS} lead={top && { value: top.yds, title: `Rushing yards, ${top.player}`, line: `${top.att} carries · ${top.avg?.toFixed(1)} per carry · ${top.td} TD` }} />
      <ScatterAndBoard pal={pal} d={d} rows={RUSH_ROWS} sc={{ title: "Success and big runs, the 18", x: "rushing.success_rate_rush", y: "rushing.explosive_rate_rush", xLabel: "Rush success rate", yLabel: "Explosive run rate" }} />
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem"><Label pal={pal}>Runs by direction</Label><Lanes pal={pal} lanes={d.grids.run_offense} ink={ink} /></Panel>
        <Panel pal={pal} gap="0.5rem">
          <Flex align="baseline" justify="space-between"><Label pal={pal}>Every carry, by yards gained</Label><Text fontSize="0.9375rem" color={fg(0.6)} {...caps} {...tab}>{rushes.length} carries</Text></Flex>
          <CarryBars pal={pal} rushes={rushes} ink={ink} h="10rem" />
        </Panel>
      </Grid>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.2fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}><Label pal={pal} mb="0.25rem">Offensive line</Label><Board pal={pal} rows={ranked(d.units.offensive_line).filter((r) => !["Line yards per carry", "Second-level yards per carry", "Runs stuffed (0 or loss)", "Power success (short yardage)", "Pressure rate (sack or hurry)"].includes(r.metric)).slice(0, 8)} fs="1rem" valueW="4.5rem" showLeague={false} /></Panel>
        <Panel pal={pal}><GameDumbbells pal={pal} d={d} get={(b) => b.rush} title="Rushing yards, game by game" /></Panel>
      </Grid>
    </Frame>
  );
};

// ── Rush defense (team) ──
const RD_ROWS = [
  { k: "rush_defense.epa_per_rush", label: "EPA per carry allowed", fmt: (v) => sg(v) },
  { k: "rush_defense.success_rate_rush", label: "Rush success allowed", fmt: pct },
  { k: "rush_defense.explosive_rate_rush", label: "Explosive runs allowed", fmt: pct },
  { k: "rush_defense.stuff_rate", label: "Runs stuffed at zero or a loss", fmt: pct },
  { k: "rush_defense.line_yards", label: "Line yards per carry allowed", fmt: (v) => v.toFixed(2) },
  { k: "rush_defense.power_success", label: "Short yardage success allowed", fmt: pct },
];
export const MagRushDefense = ({ pal, innerRef, d }) => {
  const team = d.team;
  const RD = d.units.rush_defense;
  const late = RD.filter((r) => r.rank && /late and close|Goal-to-go/.test(r.metric));
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Rush Defense">
      <Tiles4 pal={pal} d={d} rows={RD_ROWS} />
      <ScatterAndBoard pal={pal} d={d} rows={RD_ROWS} sc={{ title: "Stops and efficiency, the 18", x: "rush_defense.stuff_rate", y: "rush_defense.epa_per_rush", xLabel: "Runs stuffed", yLabel: "EPA per carry allowed" }} />
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem"><Label pal={pal}>Runs allowed by direction</Label><Lanes pal={pal} lanes={d.grids.run_defense} ink={inkOf(team)} /></Panel>
        <Panel pal={pal}><Label pal={pal} mb="0.25rem">4th quarter or OT, within one score</Label><Board pal={pal} rows={late} fs="1rem" valueW="4.5rem" label={{ "Goal-to-go rush TDs allowed": "Goal to go rush TDs allowed" }} /></Panel>
      </Grid>
      <Panel pal={pal}><GameDumbbells pal={pal} d={d} get={(b) => b.rush} title="Rushing yards, both teams, game by game" /></Panel>
    </Frame>
  );
};

// ── Pass defense (team) ──
const PD_ROWS = [
  { k: "pass_defense.epa_per_pass", label: "EPA per dropback allowed", fmt: (v) => sg(v) },
  { k: "pass_defense.success_rate_pass", label: "Pass success allowed", fmt: pct },
  { k: "pass_defense.explosive_rate_pass", label: "Explosive passes allowed", fmt: pct },
  { k: "pass_defense.sack_rate", label: "Sack rate", fmt: pct },
  { k: "pass_defense.pressure_rate", label: "Pressure rate", fmt: pct },
  { k: "pass_defense.yac_per_completion", label: "Yards after catch allowed", fmt: (v) => v.toFixed(2) },
];
export const MagPassDefense = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Pass Defense">
      <Tiles4 pal={pal} d={d} rows={PD_ROWS} />
      <ScatterAndBoard pal={pal} d={d} rows={PD_ROWS} sc={{ title: "Pass rush and pass defense, the 18", x: "pass_defense.pressure_rate", y: "pass_defense.epa_per_pass", xLabel: "Pressure rate", yLabel: "EPA per dropback allowed" }} />
      <Grid templateColumns="minmax(0, 1.2fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem">
          <Label pal={pal}>Passes allowed by zone</Label>
          <FieldGrid pal={pal} cells={d.grids.defense} h="5.5rem" fill={(c) => (c.success ?? 0) / 70} tone={(c) => ((c.epa ?? 0) > 0 ? pal.down : pal.up)}
            face={(c) => (<><Text fontSize="1.375rem" fontWeight="950" lineHeight={1} {...tab}>{c.success != null ? `${Math.round(c.success)}%` : "—"}</Text><Text fontSize="0.8125rem" fontWeight="800" color={fg(0.8)} {...tab}>{c.cmp} of {c.att} · {c.yds} yds</Text></>)} />
        </Panel>
        <Panel pal={pal} gap="0.5rem">
          <Label pal={pal}>Havoc by zone</Label>
          <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.375rem" flex="1">
            {d.grids.havoc.map((z) => (
              <Flex key={z.zone} direction="column" gap="0.375rem" bg={pal.bg} px="0.75rem" py="0.75rem">
                <Text fontSize="0.875rem" color={fg(0.6)} textAlign="center" {...caps}>{z.zone}</Text>
                {[["tfl", "TFL"], ["sacks", "Sacks"], ["ff", "Forced fumbles"], ["pd", "Passes defended"]].map(([k, l]) => (
                  <Flex key={k} justify="space-between" align="baseline"><Text fontSize="0.75rem" color={fg(0.6)} {...caps}>{l}</Text><Text fontSize="1.25rem" fontWeight="950" color={z[k] ? pal.ink : fg(0.3)} {...tab}>{z[k] ?? 0}</Text></Flex>
                ))}
              </Flex>
            ))}
          </Grid>
        </Panel>
      </Grid>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}><Label pal={pal} mb="0.5rem">Coverage by position</Label>
          <PosMatrix pal={pal} d={d} unit="pass_defense" against measures={[["Catch rate allowed", "Catch rate"], ["EPA per target allowed", "EPA per target"], ["Yards per target allowed", "Yards per target"], ["Receiving yards allowed per game", "Yards per game"]]} />
        </Panel>
        <Panel pal={pal}><GameDumbbells pal={pal} d={d} get={(b) => b.pass} title="Passing yards, both teams" /></Panel>
      </Grid>
    </Frame>
  );
};

// ── Special teams (team) ──
const ST_ROWS = [
  { k: "special_teams_overall.field_position_margin", label: "Field position margin", fmt: (v) => sg(v, 1) },
  { k: "punt.net_punt_avg", label: "Net punting", fmt: (v) => v.toFixed(1) },
  { k: "kickoff.avg_start_allowed", label: "Opponent start after kickoffs", fmt: (v) => v.toFixed(1) },
  { k: "kickoff.touchback_rate", label: "Touchback rate", fmt: pct },
  { k: "kick_return.avg_return_yards", label: "Yards per kick return", fmt: (v) => v.toFixed(1) },
  { k: "punt_return.avg_return_yards", label: "Yards per punt return", fmt: (v) => v.toFixed(1) },
  { k: "field_goal.pct", label: "Field goal %", fmt: pct },
  { k: "pat_two_point.pct", label: "Extra point %", fmt: pct },
];
const UNITS = [["field_goal", "Field goals"], ["pat_two_point", "Extra points"], ["punt", "Punting"], ["kickoff", "Kickoffs"], ["kick_return", "Kick returns"], ["punt_return", "Punt returns"]];
export const MagSpecialTeams = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const K = d.kicking ?? { blocked: [] };
  const by = K.blocked.filter((k) => k.team_id !== team).length, on = K.blocked.filter((k) => k.team_id === team).length;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Special Teams">
      <Tiles4 pal={pal} d={d} rows={ST_ROWS} lead={{ value: `${by} to ${on}`, title: "Blocked kicks, by them and against them", line: "Field goals, extra points and punts" }} />
      <ScatterAndBoard pal={pal} d={d} rows={ST_ROWS} sc={{ title: "Punting and kickoffs, the 18", x: "punt.net_punt_avg", y: "kickoff.avg_start_allowed", xLabel: "Net punting", yLabel: "Opponent start after kickoffs" }} />
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.75rem" alignItems="start">
        {UNITS.map(([k, l]) => (
          <Panel key={k} pal={pal} px="1.125rem" py="1rem" borderTop={`0.3125rem solid ${inkOf(team)}`}>
            <Text fontSize="1.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" mb="0.25rem">{l}</Text>
            {(d.units[k] ?? []).filter((r) => r.rank && r.value != null).slice(0, 4).map((r, i) => (
              <Flex key={r.metric} align="center" gap="0.5rem" py="0.3125rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"}>
                <Text flex="1" fontSize="0.9375rem" fontWeight="800" lineHeight={1.15}>{plain(r.metric).replace("Late and close: ", "Late and close, ")}</Text>
                <Text fontSize="1.0625rem" fontWeight="950" {...tab}>{tidy(/EPA/.test(r.metric) ? Number(r.num).toFixed(1) : r.value)}</Text>
                <Text fontSize="0.875rem" fontWeight="950" w="2.5rem" textAlign="right" color={r.rank <= 6 ? pal.up : r.rank >= 13 ? pal.down : fg(0.6)} {...tab}>#{r.rank}</Text>
              </Flex>
            ))}
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── Game by Game: the centerpiece ──
// Each game's reason line, from its own numbers: a comeback, a lead that got away, a classic and its crowd, a turnover
// battle, a margin. The defining game is the one with the biggest story: a comeback win, else a lead lost, else the
// classic with the biggest crowd.
const reasonOf = (d, g) => {
  const S = d.season_summary;
  const ev = S.events.find((e) => e.Date === g.date);
  const crowd = S.crowds.find((c) => c.date === g.date)?.crowd ?? g.crowd;
  if (g.league && g.result === "W" && g.wp_low < 0.1) return { score: 3, text: `Came back from ${Math.round(g.wp_low * 100)}%` };
  if (g.league && g.result === "L" && g.wp_high > 0.9) return { score: 2.5, text: `Led with a ${Math.round(g.wp_high * 100)}% win chance and lost` };
  if (ev) return { score: 2 + (crowd ?? 0) / 1e6, text: `${String(ev.Event).split(" - ").join(", ")}${crowd ? `, ${crowd.toLocaleString()} fans` : ""}` };
  if (g.box) {
    const to = g.box.them.to - g.box.us.to;
    if (Math.abs(to) >= 3) return { score: 1, text: `${to > 0 ? "Won" : "Lost"} the turnover battle ${Math.max(g.box.us.to, g.box.them.to)} to ${Math.min(g.box.us.to, g.box.them.to)}` };
    if (g.box.them.rush >= 250) return { score: 0.8, text: `Gave up ${g.box.them.rush} rushing yards` };
    if (g.box.us.rush >= 200) return { score: 0.8, text: `Ran for ${g.box.us.rush} yards` };
  }
  const m = g.pf - g.pa;
  return { score: 0.5, text: m > 0 ? `Won by ${m}` : `Lost by ${-m}` };
};

const SeasonArc = ({ pal, d, W = 1300, H = 230 }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const G = d.games;
  const R = Object.fromEntries((d.game_ratings ?? []).map((r) => [r.date, r.net]));
  const vals = Object.values(R);
  const amp = Math.max(0.3, ...vals.map((v) => Math.abs(v)));
  const n = G.length, pad = 20;
  const cw = (W - 2 * pad) / n;
  const mid = 105, sc = 80 / amp;
  const mean = d.game_ratings_mean?.net;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
      <line x1={pad} x2={W - pad} y1={mid} y2={mid} stroke={fg(0.3)} />
      {mean != null && <g><line x1={pad} x2={W - pad} y1={mid - mean * sc} y2={mid - mean * sc} stroke={inkOf(team)} strokeDasharray="8 6" strokeWidth={2} /><text x={W - pad} y={mid - mean * sc - 8} textAnchor="end" fill={inkOf(team)} style={{ fontSize: "15px", fontWeight: 950 }}>SEASON {sg(mean)}</text></g>}
      {G.map((g, i) => {
        const x = pad + i * cw + cw / 2;
        const v = R[g.date];
        const won = g.result === "W";
        return (
          <g key={g.week}>
            {v != null ? (
              <rect x={x - cw * 0.3} width={cw * 0.6} y={v >= 0 ? mid - v * sc : mid} height={Math.abs(v) * sc} fill={won ? pal.up : pal.down} opacity={0.85} rx={3} />
            ) : (
              <rect x={x - cw * 0.3} width={cw * 0.6} y={mid - 4} height={8} fill={fg(0.2)} rx={3} />
            )}
            {g.opp_id ? <image href={teamLogo(g.opp_id)} x={x - 16} y={H - 52} width={32} height={32} /> : <text x={x} y={H - 30} textAnchor="middle" fill={fg(0.6)} style={{ fontSize: "12px", fontWeight: 900 }}>{plain(g.opponent).split(" ")[0].toUpperCase()}</text>}
            <text x={x} y={H - 6} textAnchor="middle" fill={won ? pal.up : pal.down} style={{ fontSize: "15px", fontWeight: 950 }}>{g.result} {g.pf}-{g.pa}</text>
          </g>
        );
      })}
    </svg>
  );
};

export const MagGames = ({ pal, innerRef, d, cfg }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const G = d.games;
  const league = G.filter((g) => g.league);
  const outside = G.filter((g) => !g.league);
  const rec = (gs) => `${gs.filter((g) => g.result === "W").length}-${gs.filter((g) => g.result === "L").length}`;
  const why = Object.fromEntries(G.map((g) => [g.week, reasonOf(d, g)]));
  const feat = cfg?.feature && league.find((g) => g.id === cfg.feature.game) ? league.find((g) => g.id === cfg.feature.game)
    : [...league].sort((a, b) => why[b.week].score - why[a.week].score)[0];
  const F = cfg?.feature?.game === feat?.id ? cfg.feature : null;
  const rest = league.filter((g) => g !== feat);
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Game by Game">
      <Panel pal={pal} gap="0.25rem">
        <Flex align="baseline" justify="space-between">
          <Label pal={pal}>The season, game by game: each league game's rating, adjusted for the opponent</Label>
          <Text fontSize="1.25rem" fontWeight="950" fontStyle="italic" {...tab}>{d.season_summary.record} · {rec(league)} vs our 18 · {rec(outside)} outside</Text>
        </Flex>
        <SeasonArc pal={pal} d={d} />
      </Panel>

      {feat && (
        <Flex direction="column" gap="0.75rem" bg={pal.panel} px="1.5rem" py="1.25rem" borderTop={`0.5rem solid ${colorsOf(team).primary ?? ink}`}>
          <Flex align="center" gap="1rem">
            <Logo id={feat.opp_id} size={3.5} />
            <Box flex="1" minW={0}>
              <Text fontSize="1rem" color={ink} {...caps}>The game of the year · {why[feat.week].text}</Text>
              <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>{feat.site === "home" ? "vs " : "at "}{nameOf(feat.opp_id)} <Box as="span" color={feat.result === "W" ? pal.up : pal.down}>{feat.result} {feat.pf}-{feat.pa}</Box></Text>
            </Box>
          </Flex>
          <WinLine pal={pal} g={feat} team={team} H={300} marks={(F?.moments ?? []).map((m, i) => ({ n: i + 1, t: m.t, end: m.end, team: m.team }))} />
          {F?.moments && <Grid templateColumns={`repeat(${Math.min(4, F.moments.length)}, minmax(0, 1fr))`} gap="0.5rem">{F.moments.map((m, i) => <Moment key={i} pal={pal} n={i + 1} when={m.when} team={m.team} text={m.text} />)}</Grid>}
        </Flex>
      )}

      <Grid flex="1" templateColumns="repeat(4, minmax(0, 1fr))" gap="0.625rem" alignItems="stretch">
        {rest.map((g) => {
          const won = g.result === "W";
          return (
            <Flex key={g.week} direction="column" gap="0.375rem" bg={pal.panel} px="0.875rem" py="0.75rem" borderTop={`0.3125rem solid ${won ? pal.up : pal.down}`} minW={0}>
              <Flex align="center" gap="0.5rem">
                <Logo id={g.opp_id} size={2} />
                <Text flex="1" fontSize="1.125rem" fontWeight="950" textTransform="uppercase" color={inkOf(g.opp_id)} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{nameOf(g.opp_id)}</Text>
                <Text fontSize="1.125rem" fontWeight="950" color={won ? pal.up : pal.down} {...tab}>{g.pf}-{g.pa}</Text>
              </Flex>
              <Text fontSize="0.9375rem" fontWeight="900" lineHeight={1.2}>{why[g.week].text}</Text>
              {g.quarters && (
                <Grid templateColumns={`2.75rem repeat(${g.quarters.us.length}, minmax(0, 1fr)) 2rem`} columnGap="0.25rem" mt="0.25rem" {...tab}>
                  <Box />{g.quarters.us.map((_, i) => <Text key={i} fontSize="0.625rem" color={fg(0.5)} textAlign="right" {...caps}>{g.quarters.labels?.[i] ?? `Q${i + 1}`}</Text>)}<Text fontSize="0.625rem" color={fg(0.5)} textAlign="right" {...caps}>T</Text>
                  {[["us", team, g.pf], ["them", g.opp_id, g.pa]].map(([k, id, tot]) => [
                    <Text key={`${k}n`} fontSize="0.75rem" fontWeight="950" color={inkOf(id)} {...caps}>{k === "us" ? "Us" : "Opp"}</Text>,
                    ...g.quarters[k].map((v, i) => <Text key={`${k}${i}`} fontSize="0.9375rem" fontWeight="800" textAlign="right">{v}</Text>),
                    <Text key={`${k}t`} fontSize="0.9375rem" fontWeight="950" textAlign="right">{tot}</Text>,
                  ])}
                </Grid>
              )}
              {g.box && (
                <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.25rem">
                  {[["Yds", "yds", 1], ["Rush", "rush", 1], ["Pass", "pass", 1], ["TO", "to", -1]].map(([l, k, dir]) => {
                    const a = g.box.us[k], b = g.box.them[k];
                    const better = a === b ? 0 : (a > b ? 1 : -1) * dir;
                    return (
                      <Box key={l} bg={pal.bg} px="0.375rem" py="0.25rem">
                        <Text fontSize="0.625rem" color={fg(0.55)} {...caps}>{l}</Text>
                        <Text fontSize="0.9375rem" fontWeight="950" lineHeight={1.1} color={better > 0 ? inkOf(team) : pal.ink} {...tab}>{a}</Text>
                        <Text fontSize="0.75rem" fontWeight="800" color={fg(0.5)} {...tab}>{b}</Text>
                      </Box>
                    );
                  })}
                </Grid>
              )}
              <Box h="3.5rem" bg={pal.bg} mt="auto"><Spark pal={pal} g={g} team={team} W={300} H={56} /></Box>
              <Text fontSize="0.6875rem" color={fg(0.55)} {...caps} {...tab}>W{g.week} · {g.site === "home" ? "Home" : "Away"}</Text>
            </Flex>
          );
        })}
      </Grid>

      <Flex align="center" gap="0.75rem" bg={pal.panel} px="1.25rem" py="0.625rem">
        <Text fontSize="1rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" flexShrink={0}>Outside games {rec(outside)}</Text>
        <Grid flex="1" templateColumns={`repeat(${Math.max(1, outside.length)}, minmax(0, 1fr))`} gap="0.5rem">
          {outside.map((g) => (
            <Flex key={g.week} align="center" gap="0.5rem" bg={pal.bg} px="0.75rem" py="0.375rem" minW={0}>
              <Text flex="1" fontSize="0.9375rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{plain(g.opponent)}</Text>
              <Text fontSize="0.75rem" color={fg(0.6)} {...caps} {...tab}>Deserved {Math.round(g.gop.deserved * 100)}%</Text>
              <Text fontSize="1rem" fontWeight="950" color={g.result === "W" ? pal.up : pal.down} {...tab}>{g.pf}-{g.pa}</Text>
            </Flex>
          ))}
        </Grid>
        <Text fontSize="0.6875rem" color={fg(0.5)} flexShrink={0} {...caps}>Game on Paper</Text>
      </Flex>
    </Frame>
  );
};
