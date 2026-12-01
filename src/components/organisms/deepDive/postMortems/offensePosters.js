import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  Frame, Section, Panel, Label, Board, Tiles, FieldGrid, RankChip, Who, fitRem, pick, find, plain, tidy,
  fgOf, caps, tab, inkOf,
} from "./pmKit";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: the offense. Passing (the QB room, the board, the throw grid), Receiving (who caught it, where the
// targets went by position) and Rushing (the lead back, the lanes, the line). League games only.
// ─────────────────────────────────────────────────────────────────────────────

const ranked = (rows) => rows.filter((r) => r.rank);
const lastOf = (name) => String(name).replace(/ (Jr\.|Sr\.|II|III|IV|V)$/, "").split(" ").slice(-1)[0];

export const feedName = (s) => { const m = String(s ?? "").match(/^(.+?),(.+?) \d+/); return m ? `${m[2].trim()} ${m[1].replace(/ (Jr|Sr)$/, " $1.")}` : null; };

// ── Passing ──
export const QbCard = ({ pal, d, q }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const starts = d.games.filter((g) => g.league && feedName(g.leaders.passing) === q.player).map((g) => `W${g.week}`);
  const cells = d.grids.passers[q.player] ?? [];
  return (
    <Panel pal={pal} gap="1.25rem" borderTop={`0.375rem solid ${ink}`}>
      <Flex align="flex-end" justify="space-between" gap="1rem">
        <Who pal={pal} name={q.player} size="2.25rem" sub={q.class} />
        {starts.length > 0 && <Text fontSize="1rem" color={ink} {...caps} {...tab}>Led {starts.join(", ")}</Text>}
      </Flex>
      <Grid templateColumns="minmax(0, 1.6fr) repeat(4, minmax(0, 1fr))" gap="0.75rem">
        {[[`${q.cmp} of ${q.att}`, "Completions"], [q.yds, "Yards"], [q.td, "TD"], [q.int, "INT"], [q.effic?.toFixed(1), "Efficiency"]].map(([v, l]) => (
          <Box key={l} bg={pal.bg} px="0.75rem" py="0.75rem" minW={0} overflow="hidden">
            <Text fontSize={fitRem(1.875, v, l === "Completions" ? 8 : 4)} fontWeight="950" fontStyle="italic" lineHeight={1} whiteSpace="nowrap" {...tab}>{v}</Text>
            <Text fontSize="0.75rem" color={fg(0.6)} mt="0.375rem" whiteSpace="nowrap" {...caps} letterSpacing="0.04em">{l}</Text>
          </Box>
        ))}
      </Grid>
      <Box>
        <Label pal={pal} mb="0.625rem">Pass chart</Label>
        <FieldGrid pal={pal} cells={cells} h="5.25rem" fill={(c) => (c.att ? c.cmp / c.att : 0)} tone={() => ink}
          face={(c) => (
            <>
              <Text fontSize="1.5rem" fontWeight="950" lineHeight={1} {...tab}>{c.cmp} of {c.att}</Text>
              <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.75)} {...tab}>{c.yds} yds</Text>
            </>
          )} />
      </Box>
    </Panel>
  );
};

export const PassingPoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const P = d.units.passing;
  const off = d.downs.offense;
  // The throw grid's cells added up by depth: completions of attempts, yards and TDs on short, medium and deep throws.
  const depth = [["deep", "Deep, 13+ yards"], ["medium", "Medium, 4 to 12"], ["short", "Short, under 4"]].map(([k, label]) => {
    const cells = d.grids.offense.filter((c) => c.depth === k);
    return { depth: k, label, att: cells.reduce((a, c) => a + c.att, 0), cmp: cells.reduce((a, c) => a + c.cmp, 0), yds: cells.reduce((a, c) => a + c.yds, 0), td: cells.reduce((a, c) => a + c.td, 0) };
  });
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Passing">
      <Tiles pal={pal} cols={4} items={pick(P, ["EPA per dropback", "Pass success rate", "Explosive pass rate", "3rd & long (7+) conversion"]).map((r) => ({
        value: tidy(r.value), label: plain(r.metric), r, bar: ink,
      }))} />

      <Section pal={pal} team={team}>Quarterbacks</Section>
      <Grid templateColumns={`repeat(${d.players.qbs.length}, minmax(0, 1fr))`} gap="1rem">
        {[...d.players.qbs].sort((a, b) => b.att - a.att).map((q) => <QbCard key={q.player} pal={pal} d={d} q={q} />)}
      </Grid>

      <Grid templateColumns="minmax(0, 1.5fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">Passing</Label>
          <Board pal={pal} rows={ranked(P).filter((r) => !["EPA per dropback", "Pass success rate", "Explosive pass rate", "3rd & long (7+) conversion"].includes(r.metric))} />
        </Panel>
        <Flex direction="column" gap="1rem">
          <Panel pal={pal} gap="0.875rem" borderTop={`0.375rem solid ${ink}`}>
            <Label pal={pal}>Passing by depth</Label>
            {depth.map((x) => (
              <Box key={x.depth}>
                <Flex align="baseline" justify="space-between">
                  <Text fontSize="1.125rem" fontWeight="950" textTransform="uppercase">{x.label}</Text>
                  <Text fontSize="1rem" fontWeight="800" color={fg(0.7)} {...tab}>{x.cmp} of {x.att} · {x.yds} yds{x.td ? ` · ${x.td} TD` : ""}</Text>
                </Flex>
                <Flex align="center" gap="0.75rem" mt="0.25rem">
                  <Box flex="1" h="1.25rem" bg={fg(0.06)}><Box h="100%" w={`${(x.cmp / Math.max(1, x.att)) * 100}%`} bg={ink} /></Box>
                  <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" w="4rem" textAlign="right" {...tab}>{Math.round((x.cmp / Math.max(1, x.att)) * 100)}%</Text>
                </Flex>
              </Box>
            ))}
          </Panel>
          <Panel pal={pal} gap="1rem" flex="1">
            <Label pal={pal}>Two minute and red zone</Label>
            {[find(off, "EPA/play: two minute"), find(P, "Pass success, red zone"), find(off, "EPA/play: red zone")].filter(Boolean).map((r) => (
              <Flex key={r.metric} align="center" gap="1rem">
                <Text flex="1" fontSize="1.25rem" fontWeight="850">{plain(r.metric).replace("EPA/play: ", "EPA per play, ")}</Text>
                <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" {...tab}>{tidy(r.value)}</Text>
                <RankChip pal={pal} r={r} />
              </Flex>
            ))}
          </Panel>
        </Flex>
      </Grid>

      <Section pal={pal} team={team}>Pass chart</Section>
      <Panel pal={pal}>
        <FieldGrid pal={pal} cells={d.grids.offense} h="7rem"
          fill={(c) => (c.success ?? 0) / 60} tone={(c) => ((c.epa ?? 0) >= 0 ? pal.up : pal.down)}
          face={(c) => (
            <>
              <Text fontSize="1.75rem" fontWeight="950" lineHeight={1} {...tab}>{c.success != null ? `${Math.round(c.success)}%` : "—"}</Text>
              <Text fontSize="0.875rem" color={fg(0.7)} {...caps} {...tab}>Success · {c.att} att</Text>
              <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.8)} {...tab}>{c.cmp} of {c.att} · {c.yds} yds{c.td ? ` · ${c.td} TD` : ""}</Text>
            </>
          )} />
      </Panel>
    </Frame>
  );
};

// ── Receiving ──
const POSITIONS = [["wide receivers", "WR"], ["tight ends", "TE"], ["running backs", "RB"]];
const RECV_MEASURES = [["Catch rate", "Catch rate"], ["Success per target", "Success per target"], ["EPA per target", "EPA per target"], ["Yards per target", "Yards per target"], ["Receiving yards per game", "Yards per game"]];

export const ReceivingPoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const R = d.units.receiving;
  const share = POSITIONS.map(([k, s]) => ({ s, ours: find(R, `Target share, ${k}`)?.num ?? 0, league: parseFloat(find(R, `Target share, ${k}`)?.league) || 0 }));
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Receiving">
      <Tiles pal={pal} cols={4} items={[
        find(R, "Receiving yards per game"), find(R, "Catch rate, running backs"), find(R, "Receiving yards per game, tight ends"), find(R, "Yards after catch per completion"),
      ].filter(Boolean).map((r) => ({ value: tidy(r.value), label: plain(r.metric), r, bar: ink }))} />

      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.4fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="1.25rem">
          <Label pal={pal}>Target share</Label>
          {["ours", "league"].map((k, j) => (
            <Box key={k}>
              <Text fontSize="1rem" color={fg(0.65)} mb="0.375rem" {...caps}>{j ? "The 18" : "This offense"}</Text>
              <Flex h="3rem" gap="0.1875rem">
                {share.map((s, i) => (
                  <Flex key={s.s} flex={s[k]} align="center" justify="center" bg={j ? fg(0.12 + i * 0.08) : ink} opacity={j ? 1 : 1 - i * 0.25} minW={0}>
                    <Text fontSize="1rem" fontWeight="950" color={j ? pal.ink : "#FFFFFF"} whiteSpace="nowrap" {...tab}>{s.s} {Math.round(s[k])}%</Text>
                  </Flex>
                ))}
              </Flex>
            </Box>
          ))}
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" mt="auto">
            {[find(R, "Top two targets' share"), find(R, "Share of receiving yards after the catch")].filter(Boolean).map((r) => (
              <Box key={r.metric} bg={pal.bg} px="1rem" py="0.875rem">
                <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{r.value}</Text>
                <Text fontSize="0.875rem" color={fg(0.65)} mt="0.375rem" {...caps}>{plain(r.metric)}</Text>
                <Text fontSize="0.9375rem" color={fg(0.5)} fontWeight="800" {...tab}>The 18: {r.league}</Text>
              </Box>
            ))}
          </Grid>
        </Panel>
        <Panel pal={pal}>
          <Label pal={pal} mb="0.75rem">Receiving by position</Label>
          <Grid templateColumns="minmax(0, 1.3fr) repeat(3, minmax(0, 1fr))" columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
            <Box />
            {POSITIONS.map(([, s]) => <Text key={s} fontSize="1rem" color={fg(0.6)} {...caps}>{s}</Text>)}
          </Grid>
          {RECV_MEASURES.map(([m, l]) => (
            <Grid key={m} templateColumns="minmax(0, 1.3fr) repeat(3, minmax(0, 1fr))" columnGap="1rem" py="0.75rem" alignItems="center" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
              <Text fontSize="1.125rem" fontWeight="850">{l}</Text>
              {POSITIONS.map(([k]) => {
                const r = find(R, `${m}, ${k}`);
                return (
                  <Flex key={k} align="center" gap="0.5rem">
                    <Text fontSize="1.25rem" fontWeight="950" minW="4.25rem" {...tab}>{tidy(r?.value)}</Text>
                    <RankChip pal={pal} r={r} w="3.25rem" fs="1rem" />
                  </Flex>
                );
              })}
            </Grid>
          ))}
        </Panel>
      </Grid>

      <Section pal={pal} team={team}>Targets by zone</Section>
      <Panel pal={pal}>
        <FieldGrid pal={pal} cells={d.grids.offense} h="7rem" fill={(c) => c.att / 31} tone={() => ink}
          face={(c) => (
            <>
              <Text fontSize="1.5rem" fontWeight="950" lineHeight={1} {...tab}>{c.att} targets</Text>
              <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.8)} mt="0.25rem" lineHeight={1.25}>
                {String(c.targets ?? "").split(",").slice(0, 2).map((t) => { const m = t.trim().match(/^(.*) (\d+\/\d+)$/); return m ? `${lastOf(m[1])} ${m[2].replace("/", " of ")}` : t; }).join(" · ")}
              </Text>
            </>
          )} />
      </Panel>
    </Frame>
  );
};

// ── Rushing and the line ──
const Lane = ({ pal, l, max, ink }) => {
  const fg = fgOf(pal);
  return (
    <Flex direction="column" justify="flex-start" gap="0.5rem" bg={pal.bg} px="1rem" py="1rem" align="center">
      <Text fontSize="1rem" color={fg(0.6)} {...caps}>{l.lane}</Text>
      <Flex h="9rem" w="100%" flexShrink={0} align="flex-end" justify="center"><Box w="60%" h={`${((l.ypc ?? 0) / max) * 100}%`} bg={ink} opacity={0.85} /></Flex>
      <Text fontSize="2rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{l.ypc?.toFixed(1)}</Text>
      <Text fontSize="0.8125rem" color={fg(0.6)} {...caps}>Yards per carry</Text>
      <Text fontSize="1rem" fontWeight="800" color={fg(0.75)} textAlign="center" {...tab}>{l.att} carries · {l.stuff != null ? `${Math.round(l.stuff)}% stuffed` : ""}{l.td ? ` · ${l.td} TD` : ""}</Text>
    </Flex>
  );
};
// The bar is the number under it: yards per carry, against the best of the three lanes. Carries are the small line.
export const Lanes = ({ pal, lanes, ink }) => {
  const max = Math.max(...lanes.map((l) => l.ypc ?? 0), 0.1);
  return <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.5rem">{lanes.map((l) => <Lane key={l.lane} pal={pal} l={l} max={max} ink={ink} />)}</Grid>;
};

export const RushingPoster = ({ pal, innerRef, d }) => {
  const team = d.team;
  const ink = inkOf(team);
  const RU = d.units.rushing;
  const OL = d.units.offensive_line;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Rushing">
      <Tiles pal={pal} cols={4} items={pick(RU, ["EPA per carry", "Rush success rate", "Explosive run rate", "Rush success, non-QB carries"]).map((r) => ({ value: tidy(r.value), label: plain(r.metric), r, bar: ink }))} />

      <Section pal={pal} team={team}>Runs by direction</Section>
      <Panel pal={pal}>
        <Lanes pal={pal} lanes={d.grids.run_offense} ink={ink} />
      </Panel>

      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1rem" alignItems="start">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">Rushing</Label>
          <Board pal={pal} rows={ranked(RU).filter((r) => !["EPA per carry", "Rush success rate", "Explosive run rate", "Rush success, non-QB carries"].includes(r.metric))} fs="1.0625rem" valueW="5.5rem" showLeague={false} />
        </Panel>
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">Offensive line</Label>
          <Board pal={pal} rows={ranked(OL)} fs="1.0625rem" valueW="5.5rem" showLeague={false} />
        </Panel>
      </Grid>
    </Frame>
  );
};

