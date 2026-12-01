import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  Frame, Panel, Label, Logo, RecordBlocks, ColorTile, colorsOf, plain, fgOf, caps, tab, inkOf, nameOf, teamLogo, textOn, tidy,
} from "./pmKit";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: The Season and Game by Game. SP+ and Game on Paper only color the season's shape, named where they
// appear; every other number is ours.
// ─────────────────────────────────────────────────────────────────────────────

const ordinal = (n) => `${n}${["th", "st", "nd", "rd"][(n % 100 >> 3) ^ 1 && n % 10 < 4 ? n % 10 : 0]}`;
const fmtDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// ── Week by week: the team rating (the same one as the headline), season to date after each week, drawn over the
// schedule; every week's opponent and score under it. The line waits for the backend's season to date series
// (rating_to_date); until it lands, the strip shows the games alone. Weeks with no league game yet have no dot.
const WeekStrip = ({ pal, d }) => {
  const fg = fgOf(pal);
  const S = d.season_summary;
  const team = d.team;
  const ink = inkOf(team);
  const weeks = S.rating_weeks.map((w) => w.week);
  const n = weeks.length;
  const W = 1400, H = 210, padT = 22, padB = 22;
  const x = (i) => ((i + 0.5) / n) * W;
  const y = (r) => padT + ((r - 1) / 17) * (H - padT - padB);
  const series = (S.rating_to_date ?? []).filter((w) => w.rank != null && weeks.includes(w.week));
  const pts = series.map((w) => [x(weeks.indexOf(w.week)), y(w.rank)]);
  const line = pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
  const byWeek = Object.fromEntries(d.games.map((g) => [g.week, g]));
  return (
    <Box>
      {series.length > 0 && (
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
          {[1, 9, 18].map((r) => (
            <g key={r}>
              <line x1={0} x2={W} y1={y(r)} y2={y(r)} stroke={fg(r === 9 ? 0.07 : 0.14)} strokeWidth={1} strokeDasharray={r === 9 ? "6 6" : undefined} />
              <text x={6} y={y(r) - 8} fill={fg(0.45)} style={{ fontSize: "16px", fontWeight: 900 }}>{ordinal(r)}</text>
            </g>
          ))}
          {pts.length > 1 && <path d={`${line} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z`} fill={ink} fillOpacity={0.12} />}
          <path d={line} fill="none" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
          {series.map((w, i) => (
            <g key={w.week}>
              <circle cx={pts[i][0]} cy={pts[i][1]} r={17} fill={pal.panel} stroke={ink} strokeWidth={4} />
              <text x={pts[i][0]} y={pts[i][1] + 6} textAnchor="middle" fill={pal.ink} style={{ fontSize: "16px", fontWeight: 950 }}>{w.rank}</text>
            </g>
          ))}
        </svg>
      )}
      <Grid templateColumns={`repeat(${n}, minmax(0, 1fr))`} gap="0.25rem" mt="0.5rem">
        {weeks.map((w) => {
          const g = byWeek[w];
          const won = g?.result === "W";
          return (
            <Flex key={w} direction="column" align="center" gap="0.3125rem" bg={g ? pal.bg : "transparent"} px="0.25rem" py="0.5rem"
              borderTop={g ? `0.3125rem solid ${won ? pal.up : pal.down}` : `0.3125rem solid ${fg(0.08)}`}>
              <Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>W{w}</Text>
              {g ? (
                <>
                  {g.opp_id ? <Logo id={g.opp_id} size={2.25} /> : (
                    <Flex h="2.25rem" align="center"><Text fontSize="0.75rem" fontWeight="950" textAlign="center" lineHeight={1.05} textTransform="uppercase">{plain(g.opponent)}</Text></Flex>
                  )}
                  <Text fontSize="0.75rem" color={fg(0.55)} {...caps}>{g.site === "home" ? "Home" : "Away"}</Text>
                  <Text fontSize="1.125rem" fontWeight="950" color={won ? pal.up : pal.down} lineHeight={1}>{g.result}</Text>
                  <Text fontSize="1.0625rem" fontWeight="950" lineHeight={1} {...tab}>{g.pf}-{g.pa}</Text>
                </>
              ) : (
                <Text fontSize="0.875rem" color={fg(0.4)} mt="1rem" {...caps}>{w === weeks[weeks.length - 1] ? "Final" : "Bye"}</Text>
              )}
            </Flex>
          );
        })}
      </Grid>
    </Box>
  );
};

// The rating, taken apart: offense minus defense, this year and last.
const RatingPanel = ({ pal, d }) => {
  const fg = fgOf(pal);
  const R = d.season_summary.rating;
  const team = d.team;
  const ink = inkOf(team);
  const tone = (r) => (r <= 6 ? pal.up : r >= 13 ? pal.down : pal.ink);
  const Part = ({ label, now, rank, prev, prevRank, sign }) => (
    <Box bg={pal.bg} px="1.125rem" py="0.75rem">
      <Flex align="center" justify="space-between">
        <Text fontSize="1rem" color={fg(0.7)} {...caps}>{label}</Text>
        <Text fontSize="1.25rem" fontWeight="950" color={tone(rank)} {...tab}>#{rank}</Text>
      </Flex>
      <Flex align="baseline" gap="0.75rem" mt="0.375rem">
        {sign && <Text fontSize="2rem" fontWeight="950" color={fg(0.4)}>{sign}</Text>}
        <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{tidy(now.toFixed(3))}</Text>
      </Flex>
      <Text fontSize="0.9375rem" color={fg(0.55)} fontWeight="800" mt="0.375rem" {...tab}>2025: {tidy(prev.toFixed(3))}, #{prevRank}</Text>
    </Box>
  );
  return (
    <Panel pal={pal} gap="0.75rem" py="1.25rem" borderTop={`0.375rem solid ${ink}`}>
      <Label pal={pal}>Team rating</Label>
      <Box>
        <Text fontSize="4.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.85} color={tone(R.rank)} {...tab}>#{R.rank}</Text>
        <Text fontSize="1.125rem" color={fg(0.7)} mt="0.5rem" {...caps}>Of our 18 teams</Text>
      </Box>
      <Text fontSize="1.0625rem" fontWeight="800" lineHeight={1.3} color={fg(0.85)}>
        Adjusted net EPA per play: what the offense gains per play, minus what the defense allows, adjusted for opponents. Games against our 18 only.
      </Text>
      <Part label="Offense, EPA per play gained" now={R.offense.now} rank={R.offense.now_rank} prev={R.offense.prev} prevRank={R.offense.prev_rank} />
      <Part label="Defense, EPA per play allowed" now={R.defense.now} rank={R.defense.now_rank} prev={R.defense.prev} prevRank={R.defense.prev_rank} sign="−" />
      <Box borderTop={`0.1875rem solid ${fg(0.25)}`} pt="0.75rem" mt="auto">
        <Flex align="baseline" justify="space-between">
          <Text fontSize="1rem" color={fg(0.7)} {...caps}>Net</Text>
          <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={tone(R.rank)} {...tab}>{tidy(R.value.toFixed(3))}</Text>
        </Flex>
        <Text fontSize="0.9375rem" color={fg(0.55)} fontWeight="800" textAlign="right" {...tab}>2025: {tidy(R.prev.toFixed(3))}, #{R.prev_rank}</Text>
      </Box>
    </Panel>
  );
};

// Per game, for and against, in conference games, with the conference rank.
const ConfBox = ({ pal, d }) => {
  const fg = fgOf(pal);
  const B = d.conf_box;
  const team = d.team;
  const ink = inkOf(team);
  // The backend's conference only block (B.conference_only); older data counted league games, which is the conference
  // only when every league opponent was in the conference.
  const allConf = B.conference_only || d.games.filter((g) => g.league).every((g) => String(g.opp_id).startsWith(team.slice(0, 4)));
  const ranked = B.rows.some((r) => r.for_rank != null);
  const fmt = (stat, v) => (stat.startsWith("3rd") ? `${(v * 100).toFixed(1)}%` : v.toFixed(1));
  const chip = (r) => {
    if (r == null) return <Box w="3.25rem" />;
    const s = ((B.teams + 1) / 2 - r) / ((B.teams - 1) / 2);
    return (
      <Flex position="relative" w="3.25rem" h="2rem" align="center" justify="center" borderRadius="0.25rem" overflow="hidden" flexShrink={0}>
        <Box position="absolute" inset={0} bg={s >= 0 ? pal.up : pal.down} opacity={Math.abs(s) * 0.55 + 0.1} />
        <Text position="relative" fontSize="1rem" fontWeight="950" {...tab}>{ordinal(r)}</Text>
      </Flex>
    );
  };
  const cols = "minmax(0, 1fr) 6rem 3.25rem 6rem 3.25rem";
  return (
    <Panel pal={pal} flex="1" py="1.25rem">
      <Flex align="baseline" justify="space-between" mb="0.5rem">
        <Label pal={pal}>{allConf ? `${B.conference} games, per game` : "Against our 18, per game"}</Label>
        <Text fontSize="0.9375rem" color={fg(0.55)} {...caps}>{B.games} games{ranked ? ` · rank in the ${B.conference}` : ""}</Text>
      </Flex>
      <Grid templateColumns={cols} columnGap="0.75rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
        <Box />
        <Text gridColumn="span 2" fontSize="0.875rem" color={ink} textAlign="right" {...caps}>For</Text>
        <Text gridColumn="span 2" fontSize="0.875rem" color={fg(0.6)} textAlign="right" {...caps}>Against</Text>
      </Grid>
      {B.rows.map((r) => (
        <Grid key={r.stat} flex="1" templateColumns={cols} columnGap="0.75rem" alignItems="center" py="0.375rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
          <Text fontSize="1.125rem" fontWeight="850">{r.stat}</Text>
          <Text fontSize="1.5rem" fontWeight="950" textAlign="right" {...tab}>{fmt(r.stat, r.for)}</Text>{chip(r.for_rank)}
          <Text fontSize="1.5rem" fontWeight="950" textAlign="right" {...tab}>{fmt(r.stat, r.against)}</Text>{chip(r.against_rank)}
        </Grid>
      ))}
    </Panel>
  );
};

// SP+ across the year, nationally: the FCS rank week by week, best at the top.
const SpPanel = ({ pal, d }) => {
  const fg = fgOf(pal);
  const sp = d.season_summary.sp;
  const team = d.team;
  const ink = inkOf(team);
  const best = sp.reduce((a, b) => (b.fcs_rank < a.fcs_rank ? b : a));
  const of = sp[0].fcs_of;
  const W = 640, H = 150, pad = 14;
  const lo = Math.min(...sp.map((w) => w.fcs_rank)) - 8, hi = Math.max(...sp.map((w) => w.fcs_rank)) + 8;
  const x = (i) => pad + (i / (sp.length - 1)) * (W - 2 * pad);
  const y = (r) => pad + ((r - lo) / (hi - lo)) * (H - 2 * pad);
  const line = sp.map((w, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(w.fcs_rank).toFixed(1)}`).join(" ");
  const bi = sp.indexOf(best);
  return (
    <Panel pal={pal} gap="1rem">
      <Label pal={pal}>SP+ in the FCS</Label>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem">
        {[[sp[0], "Preseason"], [best, `Best, week ${best.week}`], [sp[sp.length - 1], "Final"]].map(([w, l], i) => (
          <Box key={l}>
            <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={i === 1 ? ink : pal.ink} {...tab}>{w.fcs_rank}</Text>
            <Text fontSize="0.9375rem" color={fg(0.65)} mt="0.375rem" {...caps}>{l}</Text>
            <Text fontSize="0.9375rem" color={fg(0.5)} fontWeight="800" {...tab}>Of {of} · {w.record}</Text>
          </Box>
        ))}
      </Grid>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit", marginTop: "auto" }}>
        <path d={line} fill="none" stroke={ink} strokeWidth={4} strokeLinejoin="round" />
        {sp.map((w, i) => <circle key={w.week} cx={x(i)} cy={y(w.fcs_rank)} r={i === bi ? 9 : 4.5} fill={i === bi ? ink : pal.ink} />)}
        <text x={x(0)} y={H - 2} fill={fg(0.5)} style={{ fontSize: "15px", fontWeight: 900 }}>PRESEASON</text>
        <text x={x(sp.length - 1)} y={H - 2} textAnchor="end" fill={fg(0.5)} style={{ fontSize: "15px", fontWeight: 900 }}>FINAL</text>
      </svg>
    </Panel>
  );
};

export const SeasonPoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const S = d.season_summary;
  const team = d.team;
  const ink = inkOf(team);
  const c = colorsOf(team);
  const R = S.rating;
  const finalSp = S.sp[S.sp.length - 1];
  const split = Object.fromEntries(S.splits.map((s) => [s.split, s.record]));
  const SPLITS = [["Home", "Home"], ["Away", "Away"], ["Neutral", "Neutral"], ["vs our 18", "Against our 18"], ["vs outside", "Outside games"], ["One score (8 or less)", "One score games"], ["Two scores or more", "Two scores or more"]]
    .filter(([k]) => split[k]).slice(0, 6);
  const big = S.crowds[0];
  const bigGame = big && d.games.find((g) => g.date === big.date);
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Season" cover>
      <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.75rem">
        <ColorTile bg={c.primary ?? "#333338"} value={S.record} label="Record" />
        <ColorTile bg={c.secondary ?? "#555558"} value={S.conf_record} label={`${S.conf} record`} sub={`${ordinal(S.conf_place)} of ${S.conf_teams} in the ${S.conf}`} />
        <ColorTile bg={pal.ink} value={`#${R.rank}`} label="Team rating" sub={`Of our 18 · 2025: #${R.prev_rank}`} />
        <ColorTile bg={pal.panel} value={finalSp.fcs_rank} label="SP+ national rank" sub={`Of ${finalSp.fcs_of} FCS teams`} />
      </Grid>

      <Grid templateColumns="minmax(0, 1fr) minmax(0, 2fr)" gap="1rem" alignItems="stretch">
        <RatingPanel pal={pal} d={d} />
        <Flex direction="column" gap="1rem" minW={0}>
          <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.75rem">
            {SPLITS.map(([k, l]) => (
              <Panel key={k} pal={pal} gap="0.5rem" py="1rem" px="1.25rem">
                <Text fontSize="0.9375rem" color={fg(0.65)} {...caps}>{l}</Text>
                <Flex align="center" justify="space-between" gap="0.75rem">
                  <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} {...tab}>{split[k]}</Text>
                  <RecordBlocks pal={pal} record={split[k]} size="1rem" />
                </Flex>
              </Panel>
            ))}
          </Grid>
          <ConfBox pal={pal} d={d} />
        </Flex>
      </Grid>

      <Panel pal={pal} gap="0.5rem">
        <Text fontSize="1rem" color={fg(0.65)} {...caps}>{d.season_summary.rating_to_date?.length ? "Team rating rank, season to date, and every game" : "Every game"}</Text>
        <WeekStrip pal={pal} d={d} />
      </Panel>

      <Grid templateColumns="minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <SpPanel pal={pal} d={d} />
        {[S.events.find((e) => e.Event === "Homecoming") ?? S.events[0]].filter(Boolean).map((e) => (
          <Flex key={e.Event} direction="column" justify="space-between" position="relative" overflow="hidden" bg={c.primary ?? ink} color={textOn(c.primary ?? ink)} px="1.75rem" py="1.5rem" gap="1.5rem">
            <Box position="absolute" right="-2rem" bottom="-2rem" w="11rem" h="11rem" opacity={0.18} bgImage={`url(${teamLogo(team)})`} bgSize="contain" bgRepeat="no-repeat" />
            <Text position="relative" fontSize="1.0625rem" {...caps}>{e.Event}</Text>
            <Box position="relative">
              <Text fontSize="5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} {...tab}>{e.Result.replace(/^([WL]) /, "")}</Text>
              <Text fontSize="1.5rem" fontWeight="950" mt="0.5rem" textTransform="uppercase">{e.Result.startsWith("W") ? "Won" : "Lost"} · vs {e.Opponent}</Text>
              <Text fontSize="1.0625rem" fontWeight="800" opacity={0.8}>{fmtDate(e.Date)} · {e.City}</Text>
            </Box>
          </Flex>
        ))}
        {big && (
          <Flex direction="column" justify="space-between" position="relative" overflow="hidden" bg={pal.panel} px="1.75rem" py="1.5rem" gap="1.5rem" borderTop={`0.375rem solid ${ink}`}>
            <Text fontSize="1.0625rem" color={fg(0.7)} {...caps}>Biggest crowd</Text>
            <Box>
              <Text fontSize="4.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} {...tab}>{big.crowd.toLocaleString()}</Text>
              {bigGame && (
                <Flex align="center" gap="0.75rem" mt="0.75rem">
                  {bigGame.opp_id && <Logo id={bigGame.opp_id} size={2.5} />}
                  <Box>
                    <Text fontSize="1.375rem" fontWeight="950" textTransform="uppercase">{bigGame.site === "home" ? "vs" : "at"} {bigGame.opp_id ? nameOf(bigGame.opp_id) : bigGame.opponent}</Text>
                    <Text fontSize="1.0625rem" fontWeight="800" color={fg(0.65)} {...tab}>{bigGame.result} {bigGame.pf}-{bigGame.pa} · {fmtDate(big.date)} · {big.city}</Text>
                  </Box>
                </Flex>
              )}
            </Box>
          </Flex>
        )}
      </Grid>
    </Frame>
  );
};

// ── Game by game ──

// One game's win chance as a thin line: ours above the middle, theirs below.
export const Spark = ({ pal, g, team, W = 300, H = 64 }) => {
  const fg = fgOf(pal);
  const end = g.ot ? 3600 + 30 * (g.wp.filter((w) => w[0] > 3600).length + 1) : 3600;
  const pts = [[0, g.wp[0]?.[1] ?? 0.5], ...g.wp.filter((w) => w[0] <= end), [end, g.result === "W" ? 1 : 0]];
  const x = (t) => (t / end) * W;
  const y = (p) => 4 + (1 - p) * (H - 8);
  const d = pts.map(([t, p], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(p).toFixed(1)}`).join(" ");
  const area = `${d} L${W},${y(0.5)} L0,${y(0.5)} Z`;
  const id = `sp-${g.id}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <clipPath id={`${id}-t`}><rect x={0} y={0} width={W} height={y(0.5)} /></clipPath>
        <clipPath id={`${id}-b`}><rect x={0} y={y(0.5)} width={W} height={H} /></clipPath>
      </defs>
      {[900, 1800, 2700].map((t) => <line key={t} x1={x(t)} x2={x(t)} y1={0} y2={H} stroke={fg(0.1)} strokeWidth={1} />)}
      <path d={area} fill={inkOf(team)} fillOpacity={0.45} clipPath={`url(#${id}-t)`} />
      <path d={area} fill={inkOf(g.opp_id)} fillOpacity={0.45} clipPath={`url(#${id}-b)`} />
      <line x1={0} x2={W} y1={y(0.5)} y2={y(0.5)} stroke={fg(0.35)} strokeWidth={1} />
      <path d={d} fill="none" stroke={pal.ink} strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

const WL = ({ pal, won, size = "2.125rem", fs = "1.125rem" }) => (
  <Flex w={size} h={size} flexShrink={0} borderRadius="0.25rem" align="center" justify="center" bg={won ? pal.up : fgOf(pal)(0.16)}>
    <Text fontSize={fs} fontWeight="950" color={won ? "#111114" : pal.ink}>{won ? "W" : "L"}</Text>
  </Flex>
);

// An outside game: a row of its own, smaller than the conference cards. Game on Paper is the only per play look we have
// at these, so its numbers (deserved win, EPA per play and success rate, for and against) carry the row, named as theirs.
const OutsideRow = ({ pal, g, events, ink }) => {
  const fg = fgOf(pal);
  const won = g.result === "W";
  const G = g.gop;
  const sg2 = (v) => tidy(`${v > 0 ? "+" : ""}${v.toFixed(2)}`);
  const pair = (l, a, b, fmt, good) => (
    <Box bg={pal.bg} px="0.625rem" py="0.375rem" minW={0}>
      <Text fontSize="0.6875rem" color={fg(0.55)} {...caps}>{l}</Text>
      <Flex align="baseline" gap="0.375rem" {...tab}>
        <Text fontSize="1.0625rem" fontWeight="950" color={good(a) ? pal.up : pal.down}>{fmt(a)}</Text>
        <Text fontSize="0.8125rem" fontWeight="800" color={fg(0.5)}>vs {fmt(b)}</Text>
      </Flex>
    </Box>
  );
  return (
    <Flex flex="1" direction="column" justify="center" gap="0.5rem" py="0.75rem" borderTop={`0.0625rem solid ${fg(0.08)}`}>
      <Flex align="center" gap="0.75rem">
        <Box flex="1" minW={0}>
          <Text fontSize="0.75rem" color={fg(0.55)} {...caps} {...tab}>W{g.week} · {fmtDate(g.date)} · {g.site === "home" ? "Home" : "Away"}</Text>
          <Text fontSize="1.375rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{plain(g.opponent)}</Text>
          {events.map((e) => <Text key={e.Event} fontSize="0.75rem" color={ink} {...caps}>{e.Event}</Text>)}
        </Box>
        <WL pal={pal} won={won} size="2rem" fs="1rem" />
        <Text fontSize="1.625rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{g.pf}-{g.pa}</Text>
      </Flex>
      <Flex align="center" gap="0.625rem">
        <Text fontSize="0.6875rem" color={fg(0.55)} w="5.5rem" flexShrink={0} lineHeight={1.1} {...caps}>Deserved win</Text>
        <Box flex="1" h="0.75rem" bg={fg(0.08)} borderRadius="full" position="relative">
          <Box position="absolute" left={0} top={0} bottom={0} w={`${G.deserved * 100}%`} bg={G.deserved >= 0.5 ? pal.up : pal.down} opacity={0.75} borderRadius="full" />
        </Box>
        <Text fontSize="1rem" fontWeight="950" w="3rem" textAlign="right" {...tab}>{Math.round(G.deserved * 100)}%</Text>
      </Flex>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.375rem">
        {pair("EPA per play", G.epa_off, G.epa_def, sg2, (v) => v > G.epa_def)}
        {pair("Success rate", G.sr_off, G.sr_def, (v) => `${Math.round(v * 100)}%`, (v) => v > G.sr_def)}
      </Grid>
    </Flex>
  );
};

// The game's box, both sides: our number over theirs, a bar each, the better one in full ink.
const BOX = [
  ["Yards", (b) => b.yds, (v) => v, 1], ["Rushing", (b) => b.rush, (v) => v, 1], ["Passing", (b) => b.pass, (v) => v, 1],
  ["Per play", (b) => b.ypp, (v) => v.toFixed(1), 1], ["3rd down", (b) => b.third[0] / Math.max(1, b.third[1]), null, 1],
  ["Turnovers", (b) => b.to, (v) => v, -1], ["Sacks", (b) => b.sacks, (v) => v, 1],
];
export const BoxStrip = ({ pal, g, team }) => {
  const fg = fgOf(pal);
  const { us, them } = g.box;
  return (
    <Grid templateColumns={`repeat(${BOX.length}, minmax(0, 1fr))`} gap="0.5rem" px="1.5rem" pb="0.875rem">
      {BOX.map(([l, get, fmt, dir]) => {
        const a = get(us), b = get(them);
        const max = Math.max(a, b, 0.0001);
        const show = (box, v) => (fmt ? fmt(v) : `${box.third[0]} of ${box.third[1]}`);
        const better = a === b ? 0 : (a > b ? 1 : -1) * dir;
        return (
          <Box key={l} bg={pal.bg} px="0.625rem" py="0.5rem" minW={0}>
            <Text fontSize="0.75rem" color={fg(0.55)} {...caps}>{l}</Text>
            {[[us, a, team, better > 0], [them, b, g.opp_id, better < 0]].map(([box, v, id, win], i) => (
              <Flex key={i} align="center" gap="0.375rem" mt="0.25rem">
                <Text fontSize="1rem" fontWeight="950" w="3.75rem" flexShrink={0} opacity={win || better === 0 ? 1 : 0.55} {...tab}>{show(box, v)}</Text>
                <Box flex="1" h="0.5rem" bg={fg(0.06)}><Box h="100%" w={`${(v / max) * 100}%`} bg={inkOf(id)} opacity={win || better === 0 ? 1 : 0.45} /></Box>
              </Flex>
            ))}
          </Box>
        );
      })}
    </Grid>
  );
};

// A conference game: a full card, the logo big, the score, the win chance line, who led and the best play.
const ConfCard = ({ pal, d, g, turn }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const won = g.result === "W";
  // The game's leaders, for the bottom line: passing, rushing, receiving.
  const leaders = [["Passing", g.leaders.passing], ["Rushing", g.leaders.rushing], ["Receiving", g.leaders.receiving]]
    .map(([l, s]) => { const m = String(s ?? "").match(/^(.+?),(.+?) (\d+) \w+$/); return m ? { l, who: m[1].replace(/ (Jr|Sr)$/, ""), n: m[3] } : null; }).filter(Boolean);
  const ev = d.season_summary.events.find((e) => e.Date === g.date);
  return (
    <Flex direction="column" flex="1" justify="space-between" bg={pal.panel} borderLeft={`0.5rem solid ${won ? pal.up : pal.down}`} minW={0}>
      <Grid templateColumns="4.5rem minmax(0, 1.25fr) 9.5rem minmax(0, 1.35fr)" columnGap="1.25rem" alignItems="center" px="1.5rem" py="1.125rem">
        <Logo id={g.opp_id} size={4.5} />
        <Box minW={0}>
          <Text fontSize="0.9375rem" color={fg(0.6)} {...caps} {...tab}>W{g.week} · {fmtDate(g.date)} · {g.site === "home" ? "Home" : "Away"}{ev ? ` · ${ev.Event}` : ""}</Text>
          <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1} mt="0.25rem" color={inkOf(g.opp_id)}>
            <Box as="span" fontSize="1.25rem" color={fg(0.55)}>{g.site === "home" ? "vs " : "at "}</Box>{nameOf(g.opp_id)}
          </Text>
        </Box>
        <Flex align="center" gap="0.75rem">
          <WL pal={pal} won={won} size="2.5rem" fs="1.375rem" />
          <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{g.pf}-{g.pa}</Text>
        </Flex>
        <Box minW={0}>
          <Box h="4.5rem" bg={pal.bg}><Spark pal={pal} g={g} team={team} W={400} H={72} /></Box>
          <Flex justify="space-between" mt="0.25rem">
            <Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Win chance</Text>
            <Text fontSize="0.875rem" fontWeight="900" color={fg(0.75)} {...tab}>{Math.round(g.wp_low * 100)}% to {Math.round(g.wp_high * 100)}%</Text>
          </Flex>
        </Box>
      </Grid>
      {g.box && <BoxStrip pal={pal} g={g} team={team} />}
      {leaders.length > 0 && (
        <Flex align="baseline" gap="2rem" px="1.5rem" pb="1rem" mt="-0.25rem">
          {leaders.map((x) => (
            <Flex key={x.l} align="baseline" gap="0.5rem" minW={0}>
              <Text fontSize="0.8125rem" color={fg(0.55)} flexShrink={0} {...caps}>{x.l}</Text>
              <Text fontSize="1.0625rem" fontWeight="900" textTransform="uppercase" whiteSpace="nowrap">{x.who}</Text>
              <Text fontSize="1.0625rem" fontWeight="950" color={inkOf(team)} {...tab}>{x.n}</Text>
            </Flex>
          ))}
        </Flex>
      )}
      {turn && (
        <Flex align="center" gap="1.5rem" bg={colorsOf(team).primary ?? inkOf(team)} color={textOn(colorsOf(team).primary ?? inkOf(team))} px="1.5rem" py="0.875rem">
          <Text fontSize="1.125rem" flexShrink={0} {...caps}>{turn.label}</Text>
          <Text flex="1" fontSize="1.0625rem" fontWeight="800" lineHeight={1.3}>{turn.text}</Text>
          {[["Before", turn.before], ["After", turn.after]].map(([l, r]) => (
            <Box key={l} textAlign="center" flexShrink={0}>
              <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{r}</Text>
              <Text fontSize="0.75rem" {...caps} opacity={0.8}>{l}</Text>
            </Box>
          ))}
        </Flex>
      )}
    </Flex>
  );
};

// A league game as a grid card, for a schedule with more league games than a stacked list holds: the opponent, the
// score, the win chance line, four box numbers (ours over theirs) and the leaders.
const GridCard = ({ pal, d, g }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const won = g.result === "W";
  const ev = d.season_summary.events.find((e) => e.Date === g.date);
  const leaders = [["Pass", g.leaders.passing], ["Rush", g.leaders.rushing], ["Rec", g.leaders.receiving]]
    .map(([l, s]) => { const m = String(s ?? "").match(/^(.+?),(.+?) (\d+) \w+$/); return m ? { l, who: m[1].replace(/ (Jr|Sr)$/, ""), n: m[3] } : null; }).filter(Boolean);
  const B = g.box;
  return (
    <Flex direction="column" gap="0.625rem" bg={pal.panel} px="1.125rem" py="1rem" borderTop={`0.375rem solid ${won ? pal.up : pal.down}`} minW={0}>
      <Flex align="center" gap="0.75rem">
        <Logo id={g.opp_id} size={3} />
        <Box flex="1" minW={0}>
          <Text fontSize="0.8125rem" color={fg(0.6)} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis" {...caps} {...tab}>W{g.week} · {fmtDate(g.date)} · {g.site === "home" ? "Home" : "Away"}</Text>
          <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1} color={inkOf(g.opp_id)} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
            <Box as="span" fontSize="1rem" color={fg(0.55)}>{g.site === "home" ? "vs " : "at "}</Box>{nameOf(g.opp_id)}
          </Text>
        </Box>
        <Box textAlign="right" flexShrink={0}>
          <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={won ? pal.up : pal.down} {...tab}>{g.result}</Text>
          <Text fontSize="1.375rem" fontWeight="950" lineHeight={1} {...tab}>{g.pf}-{g.pa}</Text>
        </Box>
      </Flex>
      {ev && <Text fontSize="0.8125rem" color={inkOf(team)} mt="-0.375rem" {...caps}>{ev.Event}</Text>}
      <Box h="4rem" bg={pal.bg}><Spark pal={pal} g={g} team={team} W={360} H={64} /></Box>
      <Text fontSize="0.75rem" color={fg(0.6)} mt="-0.375rem" textAlign="right" {...caps} {...tab}>Win chance {Math.round(g.wp_low * 100)}% to {Math.round(g.wp_high * 100)}%</Text>
      {B && (
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.375rem">
          {[["Yards", (b) => b.yds, 1], ["Rush", (b) => b.rush, 1], ["Pass", (b) => b.pass, 1], ["TO", (b) => b.to, -1]].map(([l, get, dir]) => {
            const a = get(B.us), b = get(B.them);
            const better = a === b ? 0 : (a > b ? 1 : -1) * dir;
            return (
              <Box key={l} bg={pal.bg} px="0.5rem" py="0.375rem" minW={0}>
                <Text fontSize="0.6875rem" color={fg(0.55)} {...caps}>{l}</Text>
                <Text fontSize="1.125rem" fontWeight="950" lineHeight={1.05} color={better > 0 ? inkOf(team) : pal.ink} {...tab}>{a}</Text>
                <Text fontSize="0.875rem" fontWeight="800" color={fg(0.5)} {...tab}>{b}</Text>
              </Box>
            );
          })}
        </Grid>
      )}
      <Flex gap="0.875rem" wrap="wrap">
        {leaders.map((x) => (
          <Text key={x.l} fontSize="0.875rem" fontWeight="800" color={fg(0.75)} whiteSpace="nowrap" {...tab}>
            <Box as="span" color={fg(0.5)} {...caps}>{x.l} </Box>{x.who.toUpperCase()} <Box as="span" fontWeight="950" color={inkOf(team)}>{x.n}</Box>
          </Text>
        ))}
      </Flex>
    </Flex>
  );
};

export const GamesPoster = ({ pal, innerRef, d, cfg }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const S = d.season_summary;
  const G = d.games;
  const rec = (gs) => `${gs.filter((g) => g.result === "W").length}-${gs.filter((g) => g.result === "L").length}`;
  const half = Math.ceil(G.length / 2);
  const league = G.filter((g) => g.league);
  const outside = G.filter((g) => !g.league);
  const prefix = team.slice(0, 4);
  const allConf = league.every((g) => String(g.opp_id).startsWith(prefix));
  const leagueLabel = allConf ? `${S.conf} games` : "Against our 18";
  const T = cfg?.turn;
  const turnAt = T ? G.findIndex((g) => g.id === T.game) : -1;
  const turn = T && turnAt >= 0 ? { ...T, before: rec(G.slice(0, turnAt)), after: rec(G.slice(turnAt + 1)) } : null;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Game by Game">
      <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.75rem">
        <ColorTile bg={colorsOf(team).primary ?? ink} value={rec(G.slice(0, half))} label={`First ${half} games`} h="8rem" />
        <ColorTile bg={colorsOf(team).secondary ?? pal.panel} value={rec(G.slice(half))} label={`Last ${G.length - half} games`} h="8rem" />
        <ColorTile bg={pal.ink} value={rec(league)} label={leagueLabel} h="8rem" />
        <ColorTile bg={pal.panel} value={rec(outside)} label="Outside games" h="8rem" />
      </Grid>

      {league.length > 6 ? (
        <>
          {/* Many league games: the outside games as a slim strip, the league games as a grid that fills the page. */}
          <Flex align="center" gap="1rem" bg={pal.panel} px="1.25rem" py="0.75rem">
            <Box flexShrink={0}>
              <Text fontSize="1.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>Outside games <Box as="span" color={fg(0.55)} {...tab}>{rec(outside)}</Box></Text>
              <Text fontSize="0.75rem" color={fg(0.55)} {...caps}>Numbers from Game on Paper</Text>
            </Box>
            <Grid flex="1" templateColumns={`repeat(${outside.length}, minmax(0, 1fr))`} gap="0.75rem">
              {outside.map((g) => (
                <Flex key={g.week} align="center" gap="0.75rem" bg={pal.bg} px="0.875rem" py="0.5rem" minW={0}>
                  <Box flex="1" minW={0}>
                    <Text fontSize="1rem" fontWeight="950" textTransform="uppercase" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{g.site === "home" ? "vs " : "at "}{plain(g.opponent)}</Text>
                    <Text fontSize="0.75rem" color={fg(0.6)} {...caps} {...tab}>Deserved win {Math.round(g.gop.deserved * 100)}%</Text>
                  </Box>
                  <Text fontSize="1.25rem" fontWeight="950" color={g.result === "W" ? pal.up : pal.down} {...tab}>{g.result} {g.pf}-{g.pa}</Text>
                </Flex>
              ))}
            </Grid>
          </Flex>
          <Flex align="baseline" justify="space-between" px="0.25rem">
            <Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" color={ink}>{leagueLabel}</Text>
            <Text fontSize="2rem" fontWeight="950" fontStyle="italic" {...tab}>{rec(league)}</Text>
          </Flex>
          <Grid flex="1" templateColumns="repeat(3, minmax(0, 1fr))" gap="0.75rem" alignItems="stretch">
            {league.map((g) => <GridCard key={g.week} pal={pal} d={d} g={g} />)}
          </Grid>
        </>
      ) : (
      <Grid flex="1" templateColumns="minmax(0, 1fr) minmax(0, 2.1fr)" gap="1rem" alignItems="stretch">
        <Flex direction="column" bg={pal.panel} px="1.25rem" py="1.125rem" minW={0}>
          <Flex align="baseline" justify="space-between" mb="0.25rem">
            <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" textTransform="uppercase">Outside games</Text>
            <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" color={fg(0.6)} {...tab}>{rec(outside)}</Text>
          </Flex>
          <Text fontSize="0.8125rem" color={fg(0.55)} mb="0.25rem" {...caps}>Numbers from Game on Paper</Text>
          {outside.map((g) => <OutsideRow key={g.week} pal={pal} g={g} ink={ink} events={S.events.filter((e) => e.Date === g.date)} />)}
        </Flex>
        <Flex direction="column" gap="0.75rem" minW={0}>
          <Flex align="baseline" justify="space-between" px="0.25rem">
            <Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" color={ink}>{leagueLabel}</Text>
            <Text fontSize="2rem" fontWeight="950" fontStyle="italic" {...tab}>{rec(league)}</Text>
          </Flex>
          {league.map((g) => <ConfCard key={g.week} pal={pal} d={d} g={g} turn={turn && g.id === turn.game ? turn : null} />)}
        </Flex>
      </Grid>
      )}
    </Frame>
  );
};
