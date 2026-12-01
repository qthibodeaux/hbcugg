import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame, Section, Panel, Label, Tiles, PlayerTable, Logo, fgOf, caps, tab, inkOf, nameOf, tidy, plain } from "./pmKit";
import { Dots18, RankWall, GameStory } from "./featureKit";
import { Slopes } from "./outlookPosters";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems, Valley (MVSU) 2026: the feature pages, one per thread of the backend's story ("Josh Brown's Comebacks,
// and the Kicks That Cost Them"): two views of one season, two comebacks, a defense that moved up, and a kicking game
// that handed the defense a short field. The FAMU game is the rival page, shared with FAMU's issue.
// ─────────────────────────────────────────────────────────────────────────────

const gameOf = (d, id) => d.games.find((g) => g.id === id);
const sg = (v, n = 3) => tidy(`${v > 0 ? "+" : ""}${v.toFixed(n)}`);

// A rank line, week by week: 1st on top, 18th at the bottom.
const RankLine = ({ pal, pts, ink, W = 600, H = 300 }) => {
  const fg = fgOf(pal);
  if (!pts.length) return null;
  const lo = Math.min(...pts.map((p) => p.week)), hi = Math.max(...pts.map((p) => p.week));
  const padL = 56, padR = 20, padT = 18, padB = 36;
  const x = (w) => padL + (hi === lo ? 0.5 : (w - lo) / (hi - lo)) * (W - padL - padR);
  const y = (r) => padT + ((r - 1) / 17) * (H - padT - padB);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${x(p.week).toFixed(1)},${y(p.rank).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
      {[1, 9, 18].map((r) => (
        <g key={r}>
          <line x1={padL} x2={W - padR} y1={y(r)} y2={y(r)} stroke={fg(r === 9 ? 0.07 : 0.14)} strokeDasharray={r === 9 ? "6 6" : undefined} />
          <text x={padL - 10} y={y(r) + 6} textAnchor="end" fill={fg(0.5)} style={{ fontSize: "16px", fontWeight: 900 }}>{r === 1 ? "1st" : r === 9 ? "9th" : "18th"}</text>
        </g>
      ))}
      <path d={d} fill="none" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      {pts.map((p) => <circle key={p.week} cx={x(p.week)} cy={y(p.rank)} r={6} fill={ink} />)}
      {[pts[0], pts[pts.length - 1]].map((p, i) => <text key={i} x={x(p.week)} y={H - 10} textAnchor="middle" fill={fg(0.55)} style={{ fontSize: "15px", fontWeight: 900 }}>W{p.week}</text>)}
    </svg>
  );
};

// Each league game's rating as a dot (wins green, losses red), the season's average marked.
const GameDots = ({ pal, d, W = 1200, H = 200 }) => {
  const fg = fgOf(pal);
  const G = d.game_ratings ?? [];
  if (!G.length) return null;
  const vals = G.map((g) => g.net);
  const lo = Math.min(...vals, -0.4), hi = Math.max(...vals, 0.4);
  const pad = 60;
  const x = (v) => pad + ((v - lo) / (hi - lo)) * (W - 2 * pad);
  const y = H / 2 - 10;
  const won = (g) => { const [a, b] = String(g.score).split("-").map(Number); return a > b; };
  const mean = d.game_ratings_mean?.net;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
      <line x1={pad} x2={W - pad} y1={y} y2={y} stroke={fg(0.2)} strokeWidth={2} />
      <line x1={x(0)} x2={x(0)} y1={y - 50} y2={y + 50} stroke={fg(0.3)} strokeDasharray="5 5" />
      {mean != null && (
        <g>
          <path d={`M${x(mean)},${y - 34} l10,14 l-10,14 l-10,-14 Z`} fill={inkOf(d.team)} />
          <text x={x(mean)} y={y - 44} textAnchor="middle" fill={inkOf(d.team)} style={{ fontSize: "16px", fontWeight: 950 }}>SEASON {sg(mean)}</text>
        </g>
      )}
      {G.map((g, i) => (
        <g key={i}>
          <circle cx={x(g.net)} cy={y + 30} r={13} fill={won(g) ? pal.up : pal.down} opacity={0.85} />
          <text x={x(g.net)} y={y + 66 + (i % 2) * 20} textAnchor="middle" fill={fg(0.75)} style={{ fontSize: "15px", fontWeight: 900 }}>{g.opp}</text>
        </g>
      ))}
      <text x={pad} y={H - 4} fill={fg(0.5)} style={{ fontSize: "15px", fontWeight: 900 }}>WORSE</text>
      <text x={W - pad} y={H - 4} textAnchor="end" fill={fg(0.5)} style={{ fontSize: "15px", fontWeight: 900 }}>BETTER</text>
    </svg>
  );
};

// ── 1. Two Valleys ──
export const MvsuTwo = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const S = d.season_summary;
  const sp = S.sp.map((w) => ({ week: w.week, rank: w.among }));
  const ours = (S.rating_to_date ?? []).filter((w) => w.rank).map((w) => ({ week: w.week, rank: w.rank }));
  const outside = d.games.filter((g) => !g.league);
  const one = S.splits.find((s) => s.split.startsWith("One score"));
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Ratings">
      <Tiles pal={pal} cols={4} items={[
        { value: S.sp[S.sp.length - 1].fcs_rank, label: `SP+ national rank, of ${S.sp[0].fcs_of}`, bar: fg(0.3) },
        { value: `#${S.rating.rank}`, label: "Team rating, league games", bar: ink },
        { value: `#${S.rating.defense.now_rank}`, label: "Defense, adjusted EPA per play", bar: ink, ink: pal.up },
        { value: one?.record ?? "—", label: "One score games", bar: ink },
      ]} />

      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.5rem">
          <Label pal={pal}>SP+ rank among our 18, every week</Label>
          <RankLine pal={pal} pts={sp} ink={fg(0.55)} />
        </Panel>
        <Panel pal={pal} gap="0.5rem">
          <Label pal={pal}>Team rating rank, season to date</Label>
          <RankLine pal={pal} pts={ours} ink={ink} />
        </Panel>
      </Grid>

      <Section pal={pal} team={team}>The league games, one by one</Section>
      <Panel pal={pal} gap="0.25rem">
        <Text fontSize="1rem" color={fg(0.65)} {...caps}>Each game's rating, adjusted for the opponent</Text>
        <GameDots pal={pal} d={d} />
      </Panel>

      <Section pal={pal} team={team}>The outside games</Section>
      <Panel pal={pal}>
        <Text fontSize="0.8125rem" color={fg(0.55)} mb="0.5rem" {...caps}>Numbers from Game on Paper</Text>
        <Grid templateColumns="4rem minmax(0, 1.4fr) 7rem minmax(0, 1fr) 7rem 7rem" columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          {["Week", "Opponent", "Result", "Deserved win", "EPA per play", "Allowed"].map((h) => <Text key={h} fontSize="0.8125rem" color={fg(0.55)} {...caps}>{h}</Text>)}
        </Grid>
        {outside.map((g) => (
          <Grid key={g.week} templateColumns="4rem minmax(0, 1.4fr) 7rem minmax(0, 1fr) 7rem 7rem" columnGap="1rem" alignItems="center" py="0.625rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
            <Text fontSize="1.125rem" fontWeight="950" {...tab}>W{g.week}</Text>
            <Text fontSize="1.1875rem" fontWeight="950" textTransform="uppercase">{g.site === "home" ? "vs " : "at "}{plain(g.opponent)}</Text>
            <Text fontSize="1.125rem" fontWeight="950" color={g.result === "W" ? pal.up : pal.down} {...tab}>{g.result} {g.pf}-{g.pa}</Text>
            <Flex align="center" gap="0.5rem">
              <Box flex="1" h="0.75rem" bg={fg(0.08)} borderRadius="full" position="relative"><Box position="absolute" left={0} top={0} bottom={0} w={`${g.gop.deserved * 100}%`} bg={g.gop.deserved >= 0.5 ? pal.up : pal.down} borderRadius="full" /></Box>
              <Text fontSize="1rem" fontWeight="950" w="3rem" textAlign="right" {...tab}>{Math.round(g.gop.deserved * 100)}%</Text>
            </Flex>
            <Text fontSize="1.125rem" fontWeight="900" {...tab}>{sg(g.gop.epa_off, 2)}</Text>
            <Text fontSize="1.125rem" fontWeight="900" {...tab}>{sg(g.gop.epa_def, 2)}</Text>
          </Grid>
        ))}
      </Panel>
    </Frame>
  );
};

// ── 2. Josh Brown's comebacks ──
const BROWN = "Josh Brown";
export const MvsuBrown = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const q = d.players.qbs[0];
  const run = d.players.lines.rushing.find((r) => r.player === BROWN || r.player === "Joshua Brown");
  const qbShare = d.units.rushing.find((r) => r.metric === "QB share of carries");
  const pv = gameOf(d, "pvamumvsu26"), ts = gameOf(d, "mvsutsu26");
  const line = (g) => [g?.lines?.passing?.find((x) => x.player === BROWN), g?.lines?.rushing?.find((x) => x.player === BROWN)];
  const story = (g, title, moments) => {
    if (!g) return null;
    const [p, r] = line(g);
    return (
      <Box>
        <Flex align="baseline" justify="space-between" mb="0.5rem">
          <Section pal={pal} team={team} mt={0}>{title}</Section>
          <Text fontSize="1.125rem" fontWeight="900" color={fg(0.75)} {...tab}>Brown: {p ? `${p.yds} passing` : ""}{r ? ` · ${r.yds} rushing, ${r.td} TD` : ""}</Text>
        </Flex>
        <GameStory pal={pal} d={d} g={g} H={300} cols={moments.length} moments={moments} />
      </Box>
    );
  };
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Comebacks">
      <Tiles pal={pal} cols={4} items={[
        { value: (q?.yds ?? 0).toLocaleString(), label: "Passing yards, league games", bar: ink },
        { value: run?.yds ?? "—", label: "Rushing yards", bar: ink },
        { value: qbShare?.value ?? "—", label: "Of the team's carries, by the quarterback", bar: ink },
        { value: `${Math.round((ts?.wp_low ?? 0) * 100)}%`, label: "Lowest win chance he came back from", bar: ink, ink: pal.up },
      ]} />
      {story(pv, `PVAMU: back from ${Math.round((pv?.wp_low ?? 0) * 100)}%`, [
        { t: 1697, team, when: "Q2 1:43 · Down 24 to 0", text: "Brown runs 9 yards for Valley's first touchdown." },
        { t: 2980, team, when: "Q4 10:20 · 3rd and 3", text: "Brown runs 62 yards for a touchdown: 21 to 24." },
        { t: 3469, team, when: "Q4 2:11", text: "Brown finds Caleb Brownlow for 35 yards, and the kick wins it 28 to 27." },
      ])}
      {story(ts, `At TSU: back from ${Math.round((ts?.wp_low ?? 0) * 100)}%`, [
        { t: 2960, team, when: "Q4 10:40 · Down 31 to 17", text: "Brown runs 5 yards for a touchdown after a Luka Sari field goal." },
        { t: 3318, team, when: "Q4 4:42 · 4th and 13", text: "From his own 29, Brown hits Dayvian Bluitt for 71 yards." },
        { t: 3558, team, when: "Q4 0:42", text: "Brown runs 16 yards for the win, 38 to 34." },
      ])}
    </Frame>
  );
};

// ── 3. The defense got real ──
export const MvsuDefense = ({ pal, innerRef, d }) => {
  const team = d.team;
  const def = d.yoy.filter((r) => r.side === "defense");
  const top = [...d.units.rush_defense, ...d.units.pass_defense, ...d.downs.defense].filter((r) => r.rank && r.rank <= 5)
    .sort((a, b) => a.rank - b.rank).slice(0, 8);
  const DF = d.players.lines.defense.map((r) => ({ ...r, havoc: (r.tfl ?? 0) + (r.sacks ?? 0) + (r.int ?? 0) + (r.brup ?? 0) + (r.ff ?? 0) }));
  const fmtN = (v) => (v ? String(v) : "—");
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Defense">
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.1fr)" gap="1rem" alignItems="stretch">
        <Slopes pal={pal} rows={def} title="Defense, 2025 to 2026" />
        <Panel pal={pal} borderTop={`0.375rem solid ${pal.up}`}>
          <Label pal={pal} mb="0.5rem">Top 5 in the 18</Label>
          <RankWall pal={pal} rows={top} label={{ "EPA/play: middle 8": "EPA per play, middle 8", "EPA/play: third down": "EPA per play, 3rd down", "Runs stopped (0-2 yards)": "Runs stopped at 0 to 2 yards", "Runs stuffed (0 or loss)": "Runs stuffed at zero or a loss" }} />
        </Panel>
      </Grid>
      <Panel pal={pal} gap="0.25rem">
        <Label pal={pal}>Runs stuffed, the 18</Label>
        <Dots18 pal={pal} d={d} k="rush_defense.stuff_rate" fmt={(v) => `${(v * 100).toFixed(1)}%`} />
      </Panel>
      <Section pal={pal} team={team}>Havoc plays</Section>
      <Panel pal={pal}>
        <PlayerTable pal={pal} team={team} rows={[...DF].sort((a, b) => b.havoc - a.havoc || (b.tot ?? 0) - (a.tot ?? 0))} bar={{ get: (r) => r.havoc }}
          cols={[
            { label: "Tackles", get: (r) => r.tot, fmt: fmtN },
            { label: "TFL", get: (r) => r.tfl, fmt: fmtN },
            { label: "Sacks", get: (r) => r.sacks, fmt: fmtN },
            { label: "Hurries", get: (r) => r.qbh, fmt: fmtN },
            { label: "Breakups", get: (r) => r.brup, fmt: fmtN },
            { label: "Havoc", get: (r) => r.havoc, fmt: fmtN },
          ]} />
      </Panel>
    </Frame>
  );
};

// ── 4. The kicks that cost them ──
export const MvsuKicks = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const U = d.units;
  const opp = d.drives.drive_profile.find((r) => r.metric === "Opponent average start");
  const worst = [...U.punt, ...U.kickoff, ...U.special_teams_overall, ...U.field_goal, ...U.pat_two_point].filter((r) => r.rank && r.rank >= 17).slice(0, 9);
  const good = [U.kickoff.find((r) => r.metric === "Touchback rate"), U.special_teams_overall.find((r) => r.metric === "Hidden yards")].filter(Boolean);
  const misses = (d.kicking?.deciding ?? []).filter((k) => k.team_id === team && !k.good);
  // The field, our goal line on the left: where opponents started their drives, against the 18's average.
  const Field = () => {
    const W = 1200, H = 150, pad = 30;
    const x = (yd) => pad + (yd / 100) * (W - 2 * pad);
    const ours = opp?.num, the18 = parseFloat(opp?.league);
    return (
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", fontFamily: "inherit" }}>
        <rect x={pad} y={40} width={W - 2 * pad} height={70} fill={fg(0.06)} />
        {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((yd) => <line key={yd} x1={x(yd)} x2={x(yd)} y1={40} y2={110} stroke={fg(0.15)} />)}
        {[10, 20, 30, 40, 50].map((yd) => <text key={yd} x={x(yd)} y={132} textAnchor="middle" fill={fg(0.45)} style={{ fontSize: "15px", fontWeight: 900 }}>{yd}</text>)}
        <text x={pad} y={30} fill={fg(0.55)} style={{ fontSize: "14px", fontWeight: 900, letterSpacing: "0.06em" }}>{nameOf(team).toUpperCase()} GOAL LINE</text>
        {Number.isFinite(the18) && <g><line x1={x(the18)} x2={x(the18)} y1={36} y2={114} stroke={fg(0.6)} strokeWidth={4} /><text x={x(the18) - 8} y={98} textAnchor="end" fill={fg(0.7)} style={{ fontSize: "17px", fontWeight: 950 }}>THE 18: {the18.toFixed(1)}</text></g>}
        {Number.isFinite(ours) && <g><line x1={x(ours)} x2={x(ours)} y1={36} y2={114} stroke={pal.down} strokeWidth={6} /><text x={x(ours) + 10} y={66} fill={pal.down} style={{ fontSize: "20px", fontWeight: 950 }}>OPPONENTS STARTED AT THE {ours.toFixed(0)}</text></g>}
      </svg>
    );
  };
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Special Teams">
      <Tiles pal={pal} cols={4} items={[
        ...["Special teams EPA", "Net punting"].map((m) => [...U.special_teams_overall, ...U.punt].find((r) => r.metric === m)).filter(Boolean)
          .map((r) => ({ value: /EPA/.test(r.metric) ? tidy(r.num.toFixed(1)) : tidy(r.value), label: r.metric, r, bar: ink })),
        opp && { value: `Own ${Math.round(opp.num)}`, label: "Opponents' average drive start", r: opp, bar: ink, size: 3 },
        ...good.slice(0, 1).map((r) => ({ value: tidy(r.value), label: r.metric, r, bar: ink, ink: pal.up })),
      ].filter(Boolean)} />
      <Panel pal={pal} gap="0.5rem">
        <Label pal={pal}>Where opponents started</Label>
        <Field />
      </Panel>
      <Grid templateColumns="minmax(0, 1.2fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} borderTop={`0.375rem solid ${pal.down}`}>
          <Label pal={pal} mb="0.5rem">Last in the 18</Label>
          <RankWall pal={pal} rows={worst} label={{ "Late & close: net punting": "Net punting, late and close", "Late & close: inside the 20": "Inside the 20, late and close" }} />
        </Panel>
        <Flex direction="column" gap="1rem">
          <Panel pal={pal} gap="0.25rem">
            <Label pal={pal}>Net punting, the 18</Label>
            <Dots18 pal={pal} d={d} k="punt.net_punt_avg" fmt={(v) => v.toFixed(1)} />
          </Panel>
          <Panel pal={pal} gap="0.625rem" flex="1">
            <Label pal={pal}>Missed kicks that decided games</Label>
            {misses.map((k) => (
              <Flex key={k.play_id} align="center" gap="0.875rem">
                <Logo id={k.opponent_id} size={2} />
                <Text flex="1" fontSize="1.125rem" fontWeight="800">{k.kind === "pat" ? "Extra point" : `${k.distance} yard field goal`} · Q{k.quarter} {k.clock}</Text>
                <Text fontSize="1rem" fontWeight="950" color={pal.down} {...tab}>W{k.week}</Text>
              </Flex>
            ))}
            {!misses.length && <Text fontSize="1.125rem" color={fg(0.5)}>None</Text>}
          </Panel>
        </Flex>
      </Grid>
    </Frame>
  );
};
