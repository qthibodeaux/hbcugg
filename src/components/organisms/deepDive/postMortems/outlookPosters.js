import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  Frame, Section, Panel, Label, Board, Tiles, RankChip, Who, find, plain, tidy, fgOf, caps, tab, inkOf,
} from "./pmKit";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: Drives, Downs and Discipline (with the coaches), and Year to Year with What Comes Back (2025 to 2026
// ranks, production by listed class, the freshmen and transfers, the strengths and weaknesses). League games only.
// ─────────────────────────────────────────────────────────────────────────────

// ── Drives, downs and discipline ──
const SITUATIONS = [["standard down", "Standard downs"], ["passing down", "Passing downs"], ["third down", "3rd down"], ["fourth down", "4th down"], ["red zone", "Red zone"], ["goal to go", "Goal to go"], ["two minute", "Two minute"], ["middle 8", "Middle 8"]];
const DRIVE_ROWS = [["Points per drive", "Points per drive allowed"], ["Yards per drive", "Yards per drive allowed"], ["Three-and-out rate", "Three-and-outs forced"], ["Drives with an explosive play", "Opponent drives with an explosive play"], ["Average start (own)", "Opponent average start"]];

const Cell = ({ pal, r }) => (
  <Flex align="center" gap="0.5rem" justify="flex-end">
    <Text fontSize="1.25rem" fontWeight="950" {...tab}>{tidy(r?.value)}</Text>
    <RankChip pal={pal} r={r} w="3.25rem" fs="1rem" />
  </Flex>
);

// Points per drive by a split: one bar per row, its sample under it.
const PpdBars = ({ pal, rows, label, ink }) => {
  const fg = fgOf(pal);
  const max = Math.max(...rows.map((r) => r.num ?? 0), 1);
  return (
    <Panel pal={pal} gap="0.25rem">
      <Label pal={pal} mb="0.5rem">{label}</Label>
      {rows.map((r) => (
        <Grid key={r.metric} templateColumns="9.5rem minmax(0, 1fr) 4rem 3.75rem" columnGap="0.75rem" alignItems="center" py="0.375rem">
          <Box>
            <Text fontSize="1.0625rem" fontWeight="850" lineHeight={1.1}>{plain(r.metric.replace("Points per drive: ", "")).replace(/^\w/, (c) => c.toUpperCase())}</Text>
            {r.n != null && <Text fontSize="0.8125rem" color={fg(0.5)} {...caps} {...tab}>{r.n} drives</Text>}
          </Box>
          <Box h="1.25rem" bg={fg(0.06)}><Box h="100%" w={`${((r.num ?? 0) / max) * 100}%`} bg={ink} /></Box>
          <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" textAlign="right" {...tab}>{tidy(r.value)}</Text>
          <RankChip pal={pal} r={r} />
        </Grid>
      ))}
    </Panel>
  );
};

export const DrivesPoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const DP = d.drives.drive_profile;
  const resp = d.drives.drives_response.filter((r) => r.value != null);
  const worst = resp.reduce((a, b) => ((b.n ?? 0) > (a.n ?? 0) && b.num === 0 ? b : a), resp[0]);
  const C = d.coaching;
  const disc = d.units.discipline;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title={"Drives, Downs\nand Discipline"}>
      <Tiles pal={pal} cols={4} items={[
        find(DP, "Points per drive"), find(d.downs.offense, "Success: third down"), find(disc, "Accepted penalties per game (offense snaps)"), worst,
      ].filter(Boolean).map((r) => ({
        value: tidy(r.value), r, bar: ink,
        label: r === worst ? `Points per drive ${plain(r.metric.replace("Points per drive: ", ""))}, ${r.n} drives` : plain(r.metric).replace("Success: third down", "3rd down conversion").replace(" (offense snaps)", ", offense"),
      }))} />

      <Section pal={pal} team={team}>Drives</Section>
      <Panel pal={pal}>
        <Grid templateColumns="minmax(0, 1fr) 11rem 6rem minmax(0, 1fr) 11rem" columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Text fontSize="0.9375rem" color={fg(0.6)} {...caps}>Offense</Text><Box /><Box />
          <Text fontSize="0.9375rem" color={fg(0.6)} {...caps}>Defense</Text><Box />
        </Grid>
        {DRIVE_ROWS.map(([o, df]) => {
          const a = find(DP, o), b = find(DP, df);
          return (
            <Grid key={o} templateColumns="minmax(0, 1fr) 11rem 6rem minmax(0, 1fr) 11rem" columnGap="1rem" alignItems="center" py="0.625rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
              <Text fontSize="1.125rem" fontWeight="850">{plain(o)}</Text><Cell pal={pal} r={a} /><Box />
              <Text fontSize="1.125rem" fontWeight="850">{plain(df)}</Text><Cell pal={pal} r={b} />
            </Grid>
          );
        })}
      </Panel>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        <PpdBars pal={pal} rows={d.drives.drives_field_position} label="Points per drive by field position" ink={ink} />
        <PpdBars pal={pal} rows={d.drives.drives_score_state} label="Points per drive by score" ink={ink} />
        <PpdBars pal={pal} rows={resp} label="Points per drive after" ink={ink} />
      </Grid>

      <Section pal={pal} team={team}>Downs</Section>
      <Panel pal={pal}>
        <Grid templateColumns="minmax(0, 1fr) repeat(4, 10rem)" columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Box />
          {["Offense success", "Offense EPA", "Defense success", "Defense EPA"].map((h) => <Text key={h} fontSize="0.875rem" color={fg(0.6)} textAlign="right" {...caps}>{h}</Text>)}
        </Grid>
        {SITUATIONS.map(([k, l]) => (
          <Grid key={k} templateColumns="minmax(0, 1fr) repeat(4, 10rem)" columnGap="1rem" alignItems="center" py="0.625rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
            <Text fontSize="1.25rem" fontWeight="850">{l}</Text>
            {[["offense", "Success"], ["offense", "EPA/play"], ["defense", "Success"], ["defense", "EPA/play"]].map(([side, m]) => (
              <Cell key={side + m} pal={pal} r={find(d.downs[side], `${m}: ${k}`)} />
            ))}
          </Grid>
        ))}
      </Panel>

      <Grid templateColumns="minmax(0, 1.2fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">Discipline</Label>
          <Board pal={pal} rows={disc} label={{ "Accepted penalties per game (offense snaps)": "Penalties per game, offense", "Penalty yards per game (offense snaps)": "Penalty yards per game, offense", "Accepted penalties per game (defense snaps)": "Penalties per game, defense", "Penalty yards per game (defense snaps)": "Penalty yards per game, defense" }} fs="1.125rem" valueW="5rem" />
        </Panel>
        <Panel pal={pal} gap="1rem">
          <Label pal={pal}>Coaching staff</Label>
          {d.staff.map((s) => (
            <Box key={s.coach}>
              <Text fontSize="1.375rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05}>{s.coach}</Text>
              <Text fontSize="0.9375rem" color={fg(0.6)} {...caps}>{s.title}</Text>
            </Box>
          ))}
          {C && (
            <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.75rem" mt="auto">
              {[[`${Math.round(C.fourth_go * 100)}%`, "4th down go rate"], [`${Math.round(C.fourth_conv * 100)}%`, `Converted, ${C.fourth_tries} tries`], [`${Math.round(C.run_rate * 100)}%`, "Run rate"]].map(([v, l]) => (
                <Box key={l} bg={pal.bg} px="0.875rem" py="0.75rem" minW={0} overflow="hidden">
                  <Text fontSize="2rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{v}</Text>
                  <Text fontSize="0.8125rem" color={fg(0.6)} mt="0.375rem" {...caps}>{l}</Text>
                </Box>
              ))}
            </Grid>
          )}
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── Year to year and what comes back ──
const MEASURE = { adj_epa_per_play: "Adjusted EPA per play", success_rate: "Success rate", explosive_rate: "Explosive rate", points_per_drive: "Points per drive", third_down_conversion: "3rd down conversion", sack_rate: "Sack rate", havoc_rate: "Havoc rate" };

// 2025 rank on the left, 2026 on the right: up is better.
// Labels that sit on the same rank are pushed apart so none overlap: sorted by height, each at least `gap` below
// the one above, then pulled back up if the last one runs off the bottom.
const spread = (items, gap, lo, hi) => {
  const out = [...items].sort((a, b) => a.y - b.y).map((it) => ({ ...it, ly: it.y }));
  out.forEach((it, i) => { if (i && it.ly < out[i - 1].ly + gap) it.ly = out[i - 1].ly + gap; });
  for (let i = out.length - 1; i >= 0; i -= 1) {
    const max = i === out.length - 1 ? hi : out[i + 1].ly - gap;
    if (out[i].ly > max) out[i].ly = max;
  }
  out.forEach((it) => { it.ly = Math.max(lo, it.ly); });
  return Object.fromEntries(out.map((it) => [it.key, it.ly]));
};

export const Slopes = ({ pal, rows, title, W = 680, H = 640 }) => {
  const fg = fgOf(pal);
  const padT = 44, padB = 24, x0 = 280, x1 = W - 170;
  const y = (r) => padT + ((r - 1) / 17) * (H - padT - padB);
  const left = spread(rows.map((r) => ({ key: r.measure, y: y(r.prev_rank) })), 26, padT, H - padB);
  const right = spread(rows.map((r) => ({ key: r.measure, y: y(r.now_rank) })), 26, padT, H - padB);
  return (
    <Panel pal={pal} gap="0.5rem">
      <Label pal={pal}>{title}</Label>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
        <text x={x0} y={22} textAnchor="middle" fill={fg(0.6)} style={{ fontSize: "20px", fontWeight: 950 }}>2025</text>
        <text x={x1} y={22} textAnchor="middle" fill={fg(0.6)} style={{ fontSize: "20px", fontWeight: 950 }}>2026</text>
        <text x={W - 6} y={y(1) + 6} textAnchor="end" fill={fg(0.4)} style={{ fontSize: "14px", fontWeight: 900 }}>1st</text>
        <text x={W - 6} y={y(18) + 6} textAnchor="end" fill={fg(0.4)} style={{ fontSize: "14px", fontWeight: 900 }}>18th</text>
        <line x1={x0} x2={x0} y1={padT} y2={H - padB} stroke={fg(0.14)} />
        <line x1={x1} x2={x1} y1={padT} y2={H - padB} stroke={fg(0.14)} />
        {rows.map((r) => {
          const better = r.now_rank < r.prev_rank, same = r.now_rank === r.prev_rank;
          const c = same ? fg(0.5) : better ? pal.up : pal.down;
          const name = MEASURE[r.measure] ?? plain(r.measure.replace(/_/g, " "));
          const ly0 = left[r.measure], ly1 = right[r.measure];
          return (
            <g key={r.measure}>
              <line x1={x0} x2={x1} y1={y(r.prev_rank)} y2={y(r.now_rank)} stroke={c} strokeWidth={4.5} />
              <circle cx={x0} cy={y(r.prev_rank)} r={7} fill={c} />
              <circle cx={x1} cy={y(r.now_rank)} r={7} fill={c} />
              {Math.abs(ly0 - y(r.prev_rank)) > 2 && <line x1={x0 - 10} x2={x0 - 22} y1={y(r.prev_rank)} y2={ly0} stroke={fg(0.3)} strokeWidth={1.5} />}
              {Math.abs(ly1 - y(r.now_rank)) > 2 && <line x1={x1 + 10} x2={x1 + 22} y1={y(r.now_rank)} y2={ly1} stroke={fg(0.3)} strokeWidth={1.5} />}
              <text x={x0 - 26} y={ly0 + 7} textAnchor="end" fill={fg(0.85)} style={{ fontSize: "19px", fontWeight: 850 }}>{name} <tspan fontWeight={950}>#{r.prev_rank}</tspan></text>
              <text x={x1 + 26} y={ly1 + 7} fill={c} style={{ fontSize: "19px", fontWeight: 950 }}>#{r.now_rank} <tspan fill={fg(0.7)} fontWeight={800}>{tidy(r.now)}</tspan></text>
            </g>
          );
        })}
      </svg>
    </Panel>
  );
};

const KEYS = [["scrimmage", "Scrimmage yards"], ["td", "Touchdowns"], ["passing", "Passing yards"], ["tackles", "Tackles"], ["havoc", "Havoc plays"]];

export const OutlookPoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const O = d.outlook;
  const senior = O.find((o) => o.group.startsWith("Listed senior"));
  const under = O.find((o) => o.group.startsWith("Underclass"));
  const unknown = O.find((o) => o.group.startsWith("Class unknown"));
  const fresh = O.find((o) => o.group.startsWith("New this year"));
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title={"Year Over Year\nand Returning Production"}>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
        <Slopes pal={pal} rows={d.yoy.filter((r) => r.side === "offense")} title="Offense, 2025 to 2026" ink={ink} />
        <Slopes pal={pal} rows={d.yoy.filter((r) => r.side === "defense")} title="Defense, 2025 to 2026" ink={ink} />
      </Grid>

      <Section pal={pal} team={team}>Production by class</Section>
      <Panel pal={pal} gap="0.25rem">
        <Flex gap="1.5rem" mb="0.75rem" wrap="wrap">
          {[[ink, "Underclass"], [fg(0.35), "Listed senior or grad"], [fg(0.12), "Class unknown"]].map(([c, l]) => (
            <Flex key={l} align="center" gap="0.5rem"><Box w="1.25rem" h="1.25rem" bg={c} /><Text fontSize="1rem" {...caps}>{l}</Text></Flex>
          ))}
        </Flex>
        {KEYS.map(([k, l]) => (
          <Grid key={k} templateColumns="12rem minmax(0, 1fr)" columnGap="1.25rem" alignItems="center" py="0.5rem">
            <Text fontSize="1.25rem" fontWeight="850">{l}</Text>
            <Flex h="3rem" gap="0.1875rem">
              {[[under, ink, "#FFFFFF"], [senior, fg(0.35), pal.ink], [unknown, fg(0.12), pal.ink]].map(([g, c, t], i) => g && g[k].share > 0 && (
                <Flex key={i} flex={g[k].share} bg={c} align="center" px="0.75rem" minW={0}>
                  <Text fontSize="1.25rem" fontWeight="950" color={t} whiteSpace="nowrap" {...tab}>{Math.round(g[k].share * 100)}%</Text>
                </Flex>
              ))}
            </Flex>
          </Grid>
        ))}
      </Panel>

      {fresh && (
        <Panel pal={pal} gap="0.75rem">
          <Label pal={pal}>Production from newcomers</Label>
          <Grid templateColumns="repeat(5, minmax(0, 1fr))" gap="1rem">
            {KEYS.map(([k, l]) => (
              <Box key={k}>
                <Text fontSize="3rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={fresh[k].share >= 0.5 ? ink : pal.ink} {...tab}>{Math.round(fresh[k].share * 100)}%</Text>
                <Text fontSize="0.9375rem" color={fg(0.65)} mt="0.375rem" {...caps}>{l}</Text>
              </Box>
            ))}
          </Grid>
        </Panel>
      )}

      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.25rem">
          <Label pal={pal} mb="0.5rem">Transfers</Label>
          {d.players.transfers.map((p, i) => (
            <Flex key={p.player} align="center" gap="1rem" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"}>
              <Box flex="1" minW={0}><Who pal={pal} name={p.player} size="1.1875rem" sub={[p.pos, p.class].filter(Boolean).join(" · ")} /></Box>
              <Text fontSize="1.125rem" fontWeight="900" textAlign="right" {...tab}>
                {p.passing ? `${p.passing} pass yds` : p.tackles ? `${p.tackles} tackles` : `${p.scrimmage} yds`}
              </Text>
            </Flex>
          ))}
        </Panel>
        <Panel pal={pal} gap="0.25rem">
          <Label pal={pal} mb="0.5rem">Freshmen</Label>
          {d.players.freshmen.map((p, i) => (
            <Flex key={p.player} align="center" gap="1rem" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"}>
              <Box flex="1" minW={0}><Who pal={pal} name={p.player} size="1.1875rem" sub={p.pos} /></Box>
              <Text fontSize="1.125rem" fontWeight="900" textAlign="right" {...tab}>
                {[p.tackles ? `${p.tackles} tackles` : null, p.havoc ? `${p.havoc} havoc` : null, p.scrimmage ? `${p.scrimmage} yds` : null, p.td ? `${p.td} TD` : null].filter(Boolean).join(" · ")}
              </Text>
            </Flex>
          ))}
        </Panel>
      </Grid>

    </Frame>
  );
};

