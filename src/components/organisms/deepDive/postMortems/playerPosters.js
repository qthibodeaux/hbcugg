import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Section, Panel, Label, PlayerTable, Who, fitRem, tidy, fgOf, caps, tab, inkOf } from "./pmKit";
import { feedName } from "./offensePosters";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: the player pages, one beside each unit's team page. The Quarterbacks, the Receivers, the Ball Carriers
// and the Defensive Players: who did it, as top 10 tables (the bar last) and a few spotlight cards. League games only.
// ─────────────────────────────────────────────────────────────────────────────

const sg = (v, n = 2) => (v == null ? "—" : tidy(`${v > 0 ? "+" : ""}${v.toFixed(n)}`));
const pct = (v) => (v == null ? "—" : `${Math.round(v)}%`);
const fmtN = (v) => (v ? String(v) : "—");

// A spotlight card: the player, his headline number, and a few more.
const Spot = ({ pal, team, p, big, bigLabel, stats, sub }) => {
  const fg = fgOf(pal);
  const ink = inkOf(team);
  return (
    <Panel pal={pal} gap="1rem" borderTop={`0.375rem solid ${ink}`}>
      <Who pal={pal} name={p.player} size="1.75rem" sub={sub} />
      <Box>
        <Text fontSize={fitRem(4, big, 5)} fontWeight="950" fontStyle="italic" lineHeight={0.9} color={ink} whiteSpace="nowrap" {...tab}>{big}</Text>
        <Text fontSize="1rem" color={fg(0.65)} mt="0.375rem" {...caps}>{bigLabel}</Text>
      </Box>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.5rem" mt="auto">
        {stats.map(([v, l]) => (
          <Box key={l} bg={pal.bg} px="0.875rem" py="0.625rem" minW={0} overflow="hidden">
            <Text fontSize={fitRem(1.625, v, 7)} fontWeight="950" fontStyle="italic" lineHeight={1} whiteSpace="nowrap" {...tab}>{v}</Text>
            <Text fontSize="0.75rem" color={fg(0.6)} mt="0.25rem" {...caps}>{l}</Text>
          </Box>
        ))}
      </Grid>
    </Panel>
  );
};

// ── The quarterbacks among the qualified QBs of our 18 ──
// Each row is one of the backend's ranked QB tables (its rows in published order, best first). `style` rows describe
// how a QB throws rather than how well (depth of target, yards after catch): ranked most to least, drawn in a neutral tone.
export const QB_ROWS = [
  { t: "1. The real leaderboard / EPA per dropback", l: "EPA per dropback", c: "EPA/DB" },
  { t: "5. Legs: what the QB adds to the run game / Total EPA", l: "Total EPA, passing and running", c: "Total EPA" },
  { t: "5. Legs: what the QB adds to the run game / QB runners", l: "Rushing EPA among QB runners", c: "EPA" },
  { t: "1. The real leaderboard / TD-to-INT", l: "TD to INT", f: (v) => `${v.TD} TD, ${v.INT} INT` },
  { t: "3. Situations / 3rd down by distance", l: "3rd down conversion", c: "Conv" },
  { t: "3. Situations / Red zone", l: "Red zone EPA", c: "RZ EPA" },
  { t: "3. Situations / The opening drive", l: "Opening drive, EPA per dropback", c: "EPA/DB" },
  { t: "3. Situations / The drive after his team", l: "After a giveaway, EPA per dropback", c: "EPA/DB" },
  { t: "3. Situations / First half", l: "First half, EPA per dropback", c: "EPA/DB" },
  { t: "3. Situations / Second half", l: "Second half, EPA per dropback", c: "EPA/DB" },
  { t: "4. Clutch / Win chance added", l: "Win chance added per 10 dropbacks", f: (v) => `${tidy(v["per 10 DB"])} pts` },
  { t: "4. Clutch / 4th quarter", l: "4th quarter, one score game", c: "EPA/DB" },
  { t: "8. Against good and bad", l: "Against the top 6 pass defenses", c: "top 6 EPA" },
  { t: "9. People: rotations, transfers, classes, last year / Transfers", l: "Among first year transfers", c: "EPA/DB" },
  { t: "2. How they throw / Who pushes it downfield", l: "Depth of target", style: true, f: (v) => `${v.aDOT} yds` },
  { t: "2. How they throw / Who gives his receivers room", l: "Yards after catch per completion", c: "YAC/Cmp", style: true },
];

export const QbStrip = ({ pal, of, marks }) => {
  const fg = fgOf(pal);
  return (
    <Flex gap="0.125rem" align="center" h="2rem">
      {Array.from({ length: of }, (_, i) => {
        const m = marks.find((x) => of - i === x.rank);
        return (
          <Flex key={i} flex="1" h={m ? "2rem" : "0.375rem"} borderRadius="0.1875rem" bg={m ? m.ink : fg(0.12)} align="center" justify="center">
            {m && <Text fontSize="0.875rem" fontWeight="950" color={m.on}>{m.tag}</Text>}
          </Flex>
        );
      })}
    </Flex>
  );
};

export const QuarterbacksPoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const Q = [...d.players.qbs].sort((a, b) => b.att - a.att);
  const tone = [ink, fg(0.55)];
  const ctx = d.players.qb_context ?? [];
  const rows = QB_ROWS.map((r) => ({ ...r, table: ctx.find((t) => t.title.startsWith(r.t)) })).filter((r) => r.table);
  const tagOf = (q) => q.player.split(" ").slice(-1)[0].slice(0, 1);
  const cols = `minmax(0, 1.35fr) ${Q.map(() => "8rem").join(" ")} minmax(0, 1.6fr)`;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Quarterback Rankings">
      <Grid templateColumns={`repeat(${Q.length}, minmax(0, 1fr))`} gap="1rem">
        {Q.map((q, i) => {
          const starts = d.games.filter((g) => g.league && feedName(g.leaders.passing) === q.player).map((g) => `W${g.week}`);
          return (
            <Flex key={q.player} align="center" gap="1.25rem" bg={pal.panel} px="1.5rem" py="1.25rem" borderTop={`0.375rem solid ${tone[i] ?? fg(0.4)}`}>
              <Flex w="3.5rem" h="3.5rem" flexShrink={0} borderRadius="full" bg={tone[i] ?? fg(0.4)} align="center" justify="center">
                <Text fontSize="1.75rem" fontWeight="950" color={i ? pal.bg : "#FFFFFF"}>{tagOf(q)}</Text>
              </Flex>
              <Box flex="1" minW={0}>
                <Who pal={pal} name={q.player} size="1.875rem" sub={[q.class, starts.length ? `Led ${starts.join(", ")}` : null].filter(Boolean).join(" · ")} />
              </Box>
              <Box textAlign="right">
                <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{q.map?.dropbacks ?? "—"}</Text>
                <Text fontSize="0.75rem" color={fg(0.6)} {...caps}>Dropbacks</Text>
              </Box>
            </Flex>
          );
        })}
      </Grid>

      <Panel pal={pal} flex="1">
        <Grid templateColumns={cols} columnGap="1.25rem" pb="0.625rem" borderBottom={`0.0625rem solid ${fg(0.14)}`} alignItems="end">
          <Box />
          {Q.map((q, i) => <Text key={q.player} fontSize="1rem" fontWeight="950" textTransform="uppercase" textAlign="right" color={tone[i]}>{q.player.split(" ").slice(-1)[0]}</Text>)}
          <Flex justify="space-between"><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Worst</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Best</Text></Flex>
        </Grid>
        {rows.map((r, k) => {
          const first = r.style && !rows[k - 1]?.style;
          return (
            <Box key={r.l}>
              {first && (
                <Grid templateColumns={cols} columnGap="1.25rem" pt="1rem" pb="0.5rem" borderBottom={`0.1875rem solid ${fg(0.2)}`} alignItems="end">
                  <Text fontSize="1rem" color={fg(0.6)} {...caps}>Throwing style</Text>
                  {Q.map((q) => <Box key={q.player} />)}
                  <Flex justify="space-between"><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Least</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Most</Text></Flex>
                </Grid>
              )}
              <Grid templateColumns={cols} columnGap="1.25rem" alignItems="center" py="0.625rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
                <Text fontSize="1.1875rem" fontWeight="850" lineHeight={1.15}>{r.l}</Text>
                {Q.map((q) => {
                  const x = r.table.rows[q.player];
                  const v = x ? (r.f ? r.f(x.values) : x.values[r.c]) : null;
                  return (
                    <Box key={q.player} textAlign="right">
                      <Text fontSize="1.375rem" fontWeight="950" lineHeight={1} {...tab}>{v == null ? "—" : tidy(v)}</Text>
                      {x && <Text fontSize="0.8125rem" color={fg(0.55)} fontWeight="800" {...tab}>{x.rank} of {x.of}</Text>}
                    </Box>
                  );
                })}
                <QbStrip pal={pal} of={Math.max(...Object.values(r.table.rows).map((x) => x.of))}
                  marks={Q.map((q, i) => r.table.rows[q.player] && { rank: r.table.rows[q.player].rank, ink: r.style ? fg(i ? 0.35 : 0.7) : tone[i], on: i ? pal.bg : "#FFFFFF", tag: tagOf(q) }).filter(Boolean)} />
              </Grid>
            </Box>
          );
        })}
      </Panel>
    </Frame>
  );
};

// ── The receivers ──
export const ReceiversPoster = ({ pal, innerRef, d }) => {
  const team = d.team;
  const R = [...d.players.lines.receiving].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0));
  const sub = (r) => [r.pos, r.class].filter(Boolean).join(" · ");
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Receivers">
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        {R.slice(0, 3).map((r) => (
          <Spot key={r.player} pal={pal} team={team} p={r} sub={sub(r)} big={r.yds} bigLabel="Receiving yards"
            stats={[[`${r.rec} of ${r.targets ?? "—"}`, "Catches of targets"], [sg(r.epa_per_target), "EPA per target"], [pct(r.third_share), "Of 3rd down targets"], [pct(r.red_zone_share), "Of red zone targets"]]} />
        ))}
      </Grid>

      <Section pal={pal} team={team}>Receiving</Section>
      <Panel pal={pal} px="1.75rem" py="1.25rem">
        <PlayerTable pal={pal} team={team} rows={R} sub={sub} bar={{ get: (r) => r.yds }}
          cols={[
            { label: "Targets", get: (r) => r.targets },
            { label: "Catches", get: (r) => r.rec },
            { label: "Yards", get: (r) => r.yds },
            { label: "Per catch", get: (r) => r.avg_c, fmt: (v) => v.toFixed(1) },
            { label: "TD", get: (r) => r.td, w: "3.5rem" },
            { label: "Long", get: (r) => r.long, w: "4rem" },
            { label: "EPA per target", get: (r) => r.epa_per_target, fmt: (v) => sg(v), w: "6rem" },
            { label: "Air yards share", get: (r) => r.air_share, fmt: (v) => `${v.toFixed(1)}%`, w: "6rem" },
          ]} />
      </Panel>
    </Frame>
  );
};

// ── The ball carriers ──
export const BallCarriersPoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const RU = [...d.players.lines.rushing].sort((a, b) => (b.yds ?? 0) - (a.yds ?? 0));
  const lead = RU.find((r) => r.pos !== "QB") ?? RU[0];
  const lanes = d.grids.runners.find((r) => r.player === lead.player);
  const share = d.units.rushing.find((r) => r.metric === "Lead back's share of non-QB carries");
  const best = d.games.filter((g) => g.league && feedName(g.leaders.rushing) === lead.player)
    .map((g) => ({ g, y: Number(String(g.leaders.rushing).match(/ (\d+) rush$/)?.[1] ?? 0) })).sort((a, b) => b.y - a.y)[0];
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Rushers">
      <Grid templateColumns="minmax(0, 1.4fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="1.25rem" borderTop={`0.375rem solid ${ink}`}>
          <Label pal={pal}>Lead back</Label>
          <Who pal={pal} name={lead.player} size="2.5rem" sub={[lead.pos, lead.class].filter(Boolean).join(" · ")} />
          <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.75rem">
            {[[lead.yds, "Rushing yards"], [lead.att, "Carries"], [lead.avg?.toFixed(1), "Per carry"], [share?.value, "Of the backs' carries"]].map(([v, l], i) => (
              <Box key={l} bg={pal.bg} px="0.875rem" py="0.75rem" minW={0} overflow="hidden">
                <Text fontSize={fitRem(2.25, v ?? "—", 4)} fontWeight="950" fontStyle="italic" lineHeight={1} color={i ? pal.ink : ink} whiteSpace="nowrap" {...tab}>{v ?? "—"}</Text>
                <Text fontSize="0.8125rem" color={fg(0.6)} mt="0.375rem" {...caps}>{l}</Text>
              </Box>
            ))}
          </Grid>
          {best && (
            <Flex align="baseline" gap="0.75rem">
              <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={ink} {...tab}>{best.y}</Text>
              <Text fontSize="1.125rem" color={fg(0.7)} {...caps}>Yards, his best day · {best.g.site === "home" ? "vs" : "at"} {best.g.opponent} · W{best.g.week}</Text>
            </Flex>
          )}
        </Panel>
        <Panel pal={pal} gap="0.75rem">
          <Label pal={pal}>Runs by direction</Label>
          {lanes && (
            <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.5rem" flex="1">
              {["L", "M", "R"].map((k) => {
                // The bar is yards per carry, like the team's lanes; carries and yards are the small line.
                const ypc = (x) => (x.car ? x.yds / x.car : 0);
                const max = Math.max(...["L", "M", "R"].map((j) => ypc(lanes[j])), 0.1);
                const x = lanes[k];
                return (
                  <Flex key={k} direction="column" justify="flex-start" gap="0.375rem" bg={pal.bg} px="0.75rem" py="0.875rem" align="center">
                    <Text fontSize="0.875rem" color={fg(0.6)} {...caps}>{{ L: "Left", M: "Middle", R: "Right" }[k]}</Text>
                    <Flex h="7rem" w="100%" flexShrink={0} align="flex-end" justify="center"><Box w="60%" h={`${(ypc(x) / max) * 100}%`} bg={ink} /></Flex>
                    <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{x.car ? ypc(x).toFixed(1) : "—"}</Text>
                    <Text fontSize="0.75rem" color={fg(0.6)} whiteSpace="nowrap" {...caps}>Yards per carry</Text>
                    <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.75)} lineHeight={1.25} textAlign="center" {...tab}>{x.car} carries<br />{x.yds} yds</Text>
                  </Flex>
                );
              })}
            </Grid>
          )}
        </Panel>
      </Grid>

      <Section pal={pal} team={team}>Rushing</Section>
      <Panel pal={pal}>
        <PlayerTable pal={pal} team={team} rows={RU} bar={{ get: (r) => r.yds }}
          cols={[
            { label: "Carries", get: (r) => r.att },
            { label: "Yards", get: (r) => r.yds },
            { label: "Per carry", get: (r) => r.avg, fmt: (v) => v.toFixed(1) },
            { label: "TD", get: (r) => r.td, w: "3.5rem" },
            { label: "Long", get: (r) => r.long, w: "4rem" },
            { label: "Success", get: (r) => r.success, fmt: (v) => `${Math.round(v)}%` },
            { label: "EPA per carry", get: (r) => r.epa_per_carry, fmt: (v) => sg(v, 3), w: "6rem" },
          ]} />
      </Panel>

      <Section pal={pal} team={team}>Carries by direction</Section>
      <Panel pal={pal}>
        <PlayerTable pal={pal} team={team} rows={[...d.grids.runners].sort((a, b) => b.carries - a.carries).map((r) => ({ ...r, class: null }))}
          sub={(r) => r.pos} bar={{ get: (r) => r.carries }}
          cols={[
            { label: "Left", get: (r) => r.L, fmt: (v) => `${v.car} for ${v.yds}`, w: "7rem" },
            { label: "Middle", get: (r) => r.M, fmt: (v) => `${v.car} for ${v.yds}`, w: "7rem" },
            { label: "Right", get: (r) => r.R, fmt: (v) => `${v.car} for ${v.yds}`, w: "7rem" },
            { label: "Carries", get: (r) => r.carries },
          ]} />
      </Panel>
    </Frame>
  );
};

// ── The defensive players ──
export const DefensivePlayersPoster = ({ pal, innerRef, d }) => {
  const team = d.team;
  const DF = d.players.lines.defense.map((r) => ({
    ...r, plays: (r.sacks ?? 0) + (r.qbh ?? 0) + (r.int ?? 0) + (r.brup ?? 0) + (r.ff ?? 0),
    // The backend's havoc count for a player: TFL, sacks, INT, breakups and forced fumbles.
    havoc: (r.tfl ?? 0) + (r.sacks ?? 0) + (r.int ?? 0) + (r.brup ?? 0) + (r.ff ?? 0),
  }));
  const spot = [...DF].sort((a, b) => b.havoc - a.havoc || (b.tot ?? 0) - (a.tot ?? 0)).slice(0, 3);
  const sub = (r) => [r.pos, r.class].filter(Boolean).join(" · ");
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Defensive Players">
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        {spot.map((r) => (
          <Spot key={r.player} pal={pal} team={team} p={r} sub={sub(r)} big={r.havoc} bigLabel="Havoc plays"
            stats={[[fmtN(r.tot), "Tackles"], [fmtN(r.tfl), "TFL"], [fmtN(r.sacks), "Sacks"], [fmtN((r.int ?? 0) + (r.fr ?? 0)), "Takeaways"]]} />
        ))}
      </Grid>

      <Section pal={pal} team={team}>Tackles</Section>
      <Panel pal={pal}>
        <PlayerTable pal={pal} team={team} rows={[...DF].sort((a, b) => (b.tot ?? 0) - (a.tot ?? 0) || (b.tfl ?? 0) - (a.tfl ?? 0))} sub={sub}
          bar={{ get: (r) => r.tot }}
          cols={[
            { label: "Tackles", get: (r) => r.tot, fmt: fmtN },
            { label: "Solo", get: (r) => r.ua, fmt: fmtN },
            { label: "Per game", get: (r) => r.tot_g, fmt: (v) => v.toFixed(1) },
            { label: "TFL", get: (r) => r.tfl, fmt: fmtN },
            { label: "Sacks", get: (r) => r.sacks, fmt: fmtN },
            { label: "Forced fumbles", get: (r) => r.ff, fmt: fmtN, w: "5.5rem" },
          ]} />
      </Panel>

      <Section pal={pal} team={team}>Sacks and passes defended</Section>
      <Panel pal={pal}>
        <PlayerTable pal={pal} team={team} rows={DF.filter((r) => r.plays > 0).sort((a, b) => b.plays - a.plays || (b.sacks ?? 0) - (a.sacks ?? 0))} sub={sub}
          bar={{ get: (r) => r.plays }}
          cols={[
            { label: "Sacks", get: (r) => r.sacks, fmt: fmtN },
            { label: "Hurries", get: (r) => r.qbh, fmt: fmtN },
            { label: "INT", get: (r) => r.int, fmt: fmtN, w: "3.5rem" },
            { label: "Breakups", get: (r) => r.brup, fmt: fmtN },
            { label: "Forced fumbles", get: (r) => r.ff, fmt: fmtN, w: "5.5rem" },
            { label: "Plays", get: (r) => r.plays, fmt: fmtN },
          ]} />
      </Panel>
    </Frame>
  );
};
