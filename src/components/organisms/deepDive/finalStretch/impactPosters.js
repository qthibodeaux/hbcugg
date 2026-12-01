import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { DATA, Frame, Panel, Board, PersonLead, Logo, LEAD, person, fgOf, caps, tab, inkOf, f1, sg1, p0, dash } from "./fsKit";
import { teamMeta } from "../../../game/export/exportData";

// ─────────────────────────────────────────────────────────────────────────────
// Final Stretch > players by impact: what each player did on the plays he is named on (the backend's IMPACT.md /
// output/impact_2026.json, 2026-11-24). No PAR, no shares, no before and after. Per game is per TEAM game, so a
// missed game counts as zero; a game he isn't named in prints a dash.
//
//   Offense / Defense        one board per position; defense shows his games side by side, offense leads with the
//                            box line (`box`: the published game box scores totaled over the window's games,
//                            checked against LEADERS.md: 30 of 30 lines match)
//   Key Plays                two short boards to a poster: first downs, conversions, explosives, stops, havoc
//   Best Games and Plays     one row per moment
//
// Boards come in three windows (`win`: stretch, last3, last2), picked on the page.
// ─────────────────────────────────────────────────────────────────────────────

const I = DATA.impact;
export const WINDOWS = [
  { id: "stretch", label: "Weeks 8 to 12" },
  { id: "last3", label: "Last 3 games" },
  { id: "last2", label: "Last 2 games" },
];
const windowTag = (group, win) => (win === "stretch" ? group : `${group} · ${WINDOWS.find((w) => w.id === win)?.label}`);
const abbr = (id) => teamMeta(id)?.shortName ?? id;
const ofText = (s) => (s == null ? dash : String(s).replace("/", " of "));
const mix = (ink, share) => `color-mix(in srgb, ${ink} ${Math.round(Math.max(0, Math.min(1, share)) * 100)}%, transparent)`;

// Ranks come from the file, so ties keep theirs.
const RankedLead = (pal) => (r) => PersonLead(pal)(r, r.rk - 1);

// ── A defender's games in order, one cell each, darker for more. ──
const Games = ({ pal, values, max }) => {
  const fg = fgOf(pal);
  return (
    <Flex gap="0.25rem" h="2.5rem">
      {values.map((v, i) => (
        <Flex key={i} flex="1" minW={0} align="center" justify="center" borderRadius="0.25rem"
          bg={v == null ? fg(0.03) : mix(pal.brand, v === 0 ? 0.04 : 0.1 + (Math.abs(v) / max) * 0.45)}>
          <Text fontSize="1.125rem" fontWeight="950" color={v == null ? fg(0.3) : pal.ink} {...tab}>{v == null ? dash : v}</Text>
        </Flex>
      ))}
    </Flex>
  );
};

const gamesCol = (pal, rows, key, h) => {
  const max = Math.max(1, ...rows.flatMap((r) => r[key]).filter((v) => v != null).map(Math.abs));
  return { h, w: "minmax(0, 1fr)", align: "center", node: (r) => <Games pal={pal} values={r[key]} max={max} /> };
};

// The file lists every stretch game in every window; a last 3 or last 2 board shows just those games.
const KEEP = { last3: 3, last2: 2 };
const lastGames = (win) => (r) => (KEEP[win] ? { ...r, stops_by_game: r.stops_by_game?.slice(-KEEP[win]) } : r);

// A number over what it came from ("71%" over "79 of 112").
const Over = ({ pal, top, under }) => (
  <Box textAlign="right">
    <Text fontSize="1.375rem" fontWeight="950" lineHeight={1} {...tab}>{top}</Text>
    <Text fontSize="0.875rem" fontWeight="800" color={fgOf(pal)(0.6)} mt="0.25rem" whiteSpace="nowrap" {...tab}>{under}</Text>
  </Box>
);
const per = (a, b) => (a != null && b ? a / b : null);
const big = (n) => (n == null ? dash : n.toLocaleString());
// `v` is the value the cell is shaded by.
const over = (pal, h, v, f, under) => ({ h, w: "minmax(0, 1.2fr)", v, heat: "max", node: (r) => <Over pal={pal} top={v(r) == null ? dash : f(v(r))} under={under(r)} /> });
const wide = "minmax(0, 1fr)";

// The box line first (totals over the window's games, from the published box scores), then the impact columns.
const BOX = {
  qb: (pal) => [
    over(pal, "Completion", (r) => per(r.box.passing?.completions, r.box.passing?.attempts), p0, (r) => `${r.box.passing?.completions ?? 0} of ${r.box.passing?.attempts ?? 0}`),
    over(pal, "Passing yards", (r) => r.box.passing?.yards ?? 0, big, (r) => `${f1(per(r.box.passing?.yards, r.box.passing?.attempts))} per att`),
    { h: "Pass TD", w: wide, v: (r) => r.box.passing?.touchdowns ?? 0, heat: "max" },
    { h: "INT", w: wide, v: (r) => r.box.passing?.interceptions ?? 0, heat: "min" },
    over(pal, "Rushing yards", (r) => r.box.rushing?.yards ?? 0, big, (r) => `${r.box.rushing?.attempts ?? 0} car, ${r.box.rushing?.touchdowns ?? 0} TD`),
  ],
  rb: (pal) => [
    over(pal, "Rushing yards", (r) => r.box.rushing?.yards ?? 0, big, (r) => `${r.box.rushing?.attempts ?? 0} carries`),
    { h: "Per carry", w: wide, v: (r) => per(r.box.rushing?.yards, r.box.rushing?.attempts), f: f1, heat: "max" },
    { h: "Rush TD", w: wide, v: (r) => r.box.rushing?.touchdowns ?? 0, heat: "max" },
    over(pal, "Receiving yards", (r) => r.box.receiving?.yards ?? 0, big, (r) => `${r.box.receiving?.receptions ?? 0} catches`),
  ],
  wr: (pal) => [
    over(pal, "Receiving yards", (r) => r.box.receiving?.yards ?? 0, big, (r) => `${r.box.receiving?.receptions ?? 0} catches`),
    { h: "Per catch", w: wide, v: (r) => per(r.box.receiving?.yards, r.box.receiving?.receptions), f: f1, heat: "max" },
    { h: "TD", w: wide, v: (r) => r.box.receiving?.touchdowns ?? 0, heat: "max" },
  ],
};
// "20/38" as a rate.
const convRate = (s) => { const [a, b] = String(s ?? "").split("/").map(Number); return per(a, b); };

// The number the boards are ranked by, always first. Quarterbacks: then the box line, then the rates. Backs and
// receivers: then the rates, with the counting numbers on the right.
const EPA_COL = { h: "EPA per game", w: wide, v: (r) => r.epa_per_g, f: sg1, heat: "max" };

const offense = (key, headline) => ({ pal, innerRef, win = "stretch" }) => {
  const rows = I[key][win].map(person);
  const rates = [
    { h: "Success rate", w: wide, v: (r) => r.success, f: p0, heat: "max" },
    over(pal, "3rd + 4th downs converted", (r) => convRate(r["3rd_4th_conv"]), p0, (r) => ofText(r["3rd_4th_conv"])),
    { h: "Explosive plays per game", w: wide, v: (r) => r.explosive_per_g, f: f1, heat: "max" },
  ];
  return (
    <Frame pal={pal} innerRef={innerRef} group={windowTag("Offense", win)} headline={headline}>
      <Panel pal={pal}>
        <Board pal={pal} grid leaders rows={rows} lead={RankedLead(pal)} leadW={LEAD} rowH="4.25rem" fs="1.375rem" headFs="0.75rem" cols={[
          ...(key === "qb" ? [EPA_COL, ...BOX.qb(pal), ...rates] : [EPA_COL, ...rates, ...BOX[key](pal)]),
        ]} />
      </Panel>
    </Frame>
  );
};

// What the defense columns count, along the bottom of those boards. The backend credits a defender with a tackle or
// assist, sack, pass breakup, interception, or a forced, recovered or blocked ball (play_filters.DEFENSIVE_ROLES,
// hurries left out), so "makes the play" covers all of those.
const DEFENSE_TERMS = [
  ["Makes the play", "A tackle or assist, sack, pass breakup, interception, or a fumble forced or recovered."],
  ["EPA impact", "Expected points the offense lost on plays he made. Shared evenly when more than one defender makes the play."],
  ["Stop", "He makes the play and the offense falls short: under half the yards to go on 1st down, under 70% on 2nd, or no conversion on 3rd or 4th."],
  ["Havoc", "A tackle for loss, sack, forced fumble, pass breakup or interception."],
  ["3rd + 4th down stop", "He makes the play that keeps the offense from converting on 3rd or 4th down."],
  ["Drive ended", "He makes the last play of a drive that ends in a punt, turnover or turnover on downs."],
];
const Definitions = ({ pal }) => (
  <Panel pal={pal}>
    <Grid templateColumns="repeat(3, minmax(0, 1fr))" columnGap="2rem" rowGap="1rem">
      {DEFENSE_TERMS.map(([term, text]) => (
        <Box key={term}>
          <Text fontSize="1.125rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.04em">{term}</Text>
          <Text fontSize="1.0625rem" fontWeight="700" lineHeight={1.35} mt="0.25rem" color={fgOf(pal)(0.72)}>{text}</Text>
        </Box>
      ))}
    </Grid>
  </Panel>
);

const defense = (key, headline) => ({ pal, innerRef, win = "stretch" }) => {
  const rows = I[key][win].map(person).map(lastGames(win));
  return (
    <Frame pal={pal} innerRef={innerRef} group={windowTag("Defense", win)} headline={headline}>
      <Panel pal={pal}>
        <Board pal={pal} grid leaders rows={rows} lead={RankedLead(pal)} leadW={LEAD} rowH="4rem" fs="1.25rem" headFs="0.6875rem" cols={[
          { h: "EPA impact per game", w: "6.25rem", v: (r) => r.epa_taken_per_g, f: f1, heat: "max" },
          { h: "Stops per game", w: "5.5rem", v: (r) => r.stops_per_g, f: f1, heat: "max" },
          { h: "Havoc per game", w: "5.5rem", v: (r) => r.havoc_plays_per_g, f: f1, heat: "max" },
          { h: "3rd + 4th down stops per game", w: "6.5rem", v: (r) => r.series_ended_per_g, f: f1, heat: "max" },
          { h: "Drives ended per game", w: "5.75rem", v: (r) => r.drives_ended_per_g, f: f1, heat: "max" },
          { h: "Late and close stops", w: "5.75rem", v: (r) => r.late_and_close_stops, align: "center" },
          gamesCol(pal, rows, "stops_by_game", "Stops, game by game"),
        ]} />
      </Panel>
      <Definitions pal={pal} />
    </Frame>
  );
};

// ── Short boards: two to a poster ──
// Whole rank groups only, so a tie is never cut in the middle.
const wholeRanks = (rows, cap = 12) => {
  const out = [];
  for (const rk of [...new Set(rows.map((r) => r.rk))]) {
    const tied = rows.filter((r) => r.rk === rk);
    if (out.length && out.length + tied.length > cap) break;
    out.push(...tied);
  }
  return out;
};

const ShortBoard = ({ pal, title, rows, f = f1, total = true }) => {
  const fg = fgOf(pal);
  const shown = wholeRanks(rows);
  const max = Math.max(0.1, ...shown.map((r) => r.value));
  return (
    <Panel pal={pal} px="1.5rem">
      <Text fontSize="1.625rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1} mb="0.75rem" pb="0.375rem" borderBottom={`0.25rem solid ${pal.brand}`} alignSelf="flex-start">{title}</Text>
      {shown.map((r, i) => (
        <Grid key={`${r.player}-${r.team}`} templateColumns="2rem 2.5rem minmax(0, 1fr) 10rem 4.5rem" columnGap="0.75rem" alignItems="center" h="3.625rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
          <Text fontSize="1.0625rem" fontWeight="900" color={fg(0.45)} textAlign="right" {...tab}>{r.rk}</Text>
          <Logo id={r.team} size={2.25} />
          <Box minW={0}>
            <Text fontSize={r.player.length > 16 ? "1.0625rem" : "1.25rem"} fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{r.player}</Text>
            <Text fontSize="0.875rem" fontWeight="900" color={inkOf(r.team)} {...caps}>{abbr(r.team)} · {r.pos}{total ? ` · ${r.total}` : ""}</Text>
          </Box>
          <Box h="1.125rem" bg={fg(0.06)} borderRadius="0.25rem" overflow="hidden"><Box h="100%" w={`${(r.value / max) * 100}%`} bg={inkOf(r.team)} /></Box>
          <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" textAlign="right" {...tab}>{f(r.value)}</Text>
        </Grid>
      ))}
    </Panel>
  );
};

const pair = (headline, boards) => ({ pal, innerRef, win = "stretch" }) => (
  <Frame pal={pal} innerRef={innerRef} group={windowTag("Key Plays", win)} headline={headline}>
    <Grid templateColumns={`repeat(${boards.length}, minmax(0, 1fr))`} gap="1.25rem" alignItems="start">
      {boards.map((b) => <ShortBoard key={b.key} pal={pal} title={b.title} rows={I[b.key][win]} f={b.f} total={b.total} />)}
    </Grid>
  </Frame>
);

// ── Best games and plays ──
const gameText = (g) => `Week ${g.week} ${g.where} ${abbr(g.opp)}, ${g.result} ${g.score}`;
// "Q1 01:25, 3&7" reads "Q1 1:25 · 3rd and 7".
const DOWNS = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" };
const spotText = (s) => String(s ?? "").replace(/^(Q\d|OT\d?) 0?(\d+:\d+), (\d)&(\d+)$/, (_, q, c, d, n) => `${q} ${c} · ${DOWNS[d]} and ${n}`);

const Moments = ({ pal, rows, value, what, unit }) => {
  const fg = fgOf(pal);
  const max = Math.max(0.1, ...rows.map(value));
  return (
    <Panel pal={pal}>
      {rows.map((r, i) => (
        <Grid key={i} templateColumns="2.25rem 3rem 22rem minmax(0, 1fr) 8rem" columnGap="1.125rem" alignItems="center" minH="4.5rem" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
          <Text fontSize="1.25rem" fontWeight="900" color={fg(0.45)} textAlign="right" {...tab}>{r.rk}</Text>
          <Logo id={r.team} size={2.75} />
          <Box minW={0}>
            <Text fontSize={r.player.length > 16 ? "1.375rem" : "1.625rem"} fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap">{r.player}</Text>
            <Text fontSize="1.0625rem" fontWeight="800" color={fg(0.6)} whiteSpace="nowrap">{abbr(r.team)} · {gameText(r.game)}</Text>
          </Box>
          <Box minW={0}>
            <Text fontSize="1.375rem" fontWeight="900" lineHeight={1.15} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{what(r)}</Text>
            <Box h="0.625rem" mt="0.375rem" bg={fg(0.06)} borderRadius="full" overflow="hidden"><Box h="100%" w={`${(value(r) / max) * 100}%`} bg={inkOf(r.team)} /></Box>
          </Box>
          <Box textAlign="right">
            <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.95} {...tab}>{f1(value(r))}</Text>
            <Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>{unit}</Text>
          </Box>
        </Grid>
      ))}
    </Panel>
  );
};

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (...parts) => parts.filter(Boolean).join(" · ");
const moments = (key, headline, value, what, unit) => ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group="Best Games and Plays" headline={headline}>
    <Moments pal={pal} rows={I.singles[key].slice(0, 12)} value={value} what={what} unit={unit} />
  </Frame>
);

export const OFFENSE_POSTERS = [
  { id: "qb", chip: "Quarterbacks", windows: true, Poster: offense("qb", "| Quarterbacks") },
  { id: "rb", chip: "Running Backs", windows: true, Poster: offense("rb", "Running | Backs") },
  { id: "wr", chip: "Receiving", windows: true, Poster: offense("wr", "| Receiving") },
];

export const DEFENSE_POSTERS = [
  { id: "dl", chip: "Defensive Line", windows: true, Poster: defense("dl", "Defensive | Line") },
  { id: "lb", chip: "Linebackers", windows: true, Poster: defense("lb", "| Linebackers") },
  { id: "db", chip: "Defensive Backs", windows: true, Poster: defense("db", "Defensive | Backs") },
];

// The first four boards leave quarterbacks out (the backend's call: they have their own board).
export const KEY_POSTERS = [
  { id: "chains", chip: "First Downs and Conversions", windows: true, Poster: pair("First Downs and | Conversions", [
    { key: "chains", title: "1st downs + TD per game" }, { key: "conversions", title: "3rd + 4th downs converted per game" },
  ]) },
  { id: "scoring", chip: "Scoring Drives and Explosive Plays", windows: true, Poster: pair("Scoring Drives and | Explosive Plays", [
    { key: "scoring_drives", title: "Scoring drives per game" }, { key: "explosive", title: "Explosive plays per game" },
  ]) },
  { id: "late", chip: "Late and Close", windows: true, Poster: pair("4th Quarter, | One Score Game", [
    { key: "late_close", title: "Total EPA", total: false },
  ]) },
  { id: "stops", chip: "Stops and Drives Ended", windows: true, Poster: pair("Getting Off | the Field", [
    { key: "series_ended", title: "3rd + 4th down stops per game" }, { key: "drives_ended", title: "Drives ended per game" },
  ]) },
  { id: "havoc", chip: "Havoc", windows: true, Poster: pair("Havoc | Plays", [{ key: "havoc", title: "Havoc plays per game" }]) },
];

export const MOMENT_POSTERS = [
  { id: "game-offense", chip: "Best Games: Offense", Poster: moments("game_offense", "Best Games: | Offense", (r) => r.epa, (r) => list(plural(r.plays, "play"), `${r.chains_moved} 1st downs + TD`, r.td ? `${r.td} TD` : null), "EPA") },
  { id: "game-defense", chip: "Best Games: Defense", Poster: moments("game_defense", "Best Games: | Defense", (r) => r.epa_taken, (r) => list(plural(r.stops, "stop"), `${r.havoc} havoc`, r.drives_ended ? plural(r.drives_ended, "drive ended", "drives ended") : null), "EPA impact") },
  { id: "drive", chip: "Best Drives", Poster: moments("drive", "Best | Drives", (r) => r.epa, (r) => plural(r.plays, "play"), "EPA") },
  { id: "play-offense", chip: "Biggest Plays: Offense", Poster: moments("play_offense", "Biggest Plays: | Offense", (r) => r.epa, (r) => list(`${r.yards} yards ${r.how}`, r.td, spotText(r.situation)), "EPA") },
  { id: "play-defense", chip: "Biggest Plays: Defense", Poster: moments("play_defense", "Biggest Plays: | Defense", (r) => r.epa_taken, (r) => list(r.turnover === "yes" ? "Turnover" : "Stop", spotText(r.situation)), "EPA impact") },
];
