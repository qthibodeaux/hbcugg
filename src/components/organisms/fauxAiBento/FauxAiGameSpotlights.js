import { useMemo } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { Poster, PosterSection, CARD_BG, HAIRLINE, WIDE_W, shadeVsLeague } from "../../game/export/PosterChrome";
import { buildCountingRows, buildAdvancedRows, teamAccent, teamLogo, teamShort, matchupInks } from "../../game/export/exportData";
import { PosterTerm } from "../../game/export/posterTermContext";
import { FauxAiFit } from "./FauxAiFit";
import { SLIDE_H } from "./FauxAiSummarySlide";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > the Game Summary's big views. Each card on the Game Summary opens one of these, drawn as a
// full 16:9 slide in the game export's style (poster variables, so Light and Night follow):
//
//   spot-wp        Win Probability: the whole game's line, big, with every score marked; pregame, halftime and
//                  final; the plays that moved it most (each play's published `wpa`)
//   spot-epa       Expected Points: both teams' running EPA, big; each team's total, per play, passing and
//                  rushing; each team's best plays by EPA
//   spot-info      Game Info: date, kickoff, venue, attendance against capacity, records, time of possession,
//                  weather when sent, and the officiating crew
//   spot-counting  Counting Stats: every counting row as a head to head tile, the bar split by share
//   spot-advanced  Advanced Stats: every efficiency row against the league: the league range, its average, and
//                  where each team landed, the value shaded against the league
//
// Everything printed is the game file's own; the slides only sort and place it.
// ─────────────────────────────────────────────────────────────────────────────

const H = SLIDE_H * 16;
const faint = (a) => `rgba(var(--gg-fg), calc(${a} + var(--gg-faint-boost, 0)))`;
const mono = { fontVariantNumeric: "tabular-nums" };
const caps = { textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: "900" };
const pct = (v) => (typeof v === "number" ? `${Math.round(v * 100)}%` : "—");
const signed = (v, d = 1) => (typeof v === "number" ? `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}` : "—");

const Card = ({ children, ...props }) => (
  <Box bg={CARD_BG} boxShadow="var(--gg-poster-shadow)" borderRadius="1rem" border="0.0625rem solid" borderColor={HAIRLINE} px="1.75rem" py="1.375rem" minW={0} minH={0} display="flex" flexDirection="column" {...props}>{children}</Box>
);

const Slide = ({ children }) => (
  <FauxAiFit w={WIDE_W / 16} h={SLIDE_H}>
    <Poster w={WIDE_W} h={H} display="flex" flexDirection="column">{children}</Poster>
  </FauxAiFit>
);

const TeamTag = ({ id, size = 1 }) => (
  <Flex align="center" gap={`${0.5 * size}rem`}>
    <Image src={teamLogo(id)} alt="" w={`${2 * size}rem`} h={`${2 * size}rem`} objectFit="contain" />
    <Text fontSize={`${1.25 * size}rem`} fontWeight="950" letterSpacing="0.06em" color={teamAccent(id)}>{teamShort(id)}</Text>
  </Flex>
);

const BigNum = ({ value, label, ink, size = 4 }) => (
  <Box minW={0}>
    <Text fontSize={`${size}rem`} fontWeight="950" fontStyle="italic" lineHeight={0.95} letterSpacing="-0.03em" color={ink ?? "var(--gg-ink)"} whiteSpace="nowrap" style={mono}>{value}</Text>
    <Text fontSize="1.0625rem" color={faint(0.6)} mt="0.5rem" {...caps}>{label}</Text>
  </Box>
);

// A play line: quarter and clock, the team it helped, the description, and the number.
const PlayRow = ({ p, teamId, value, valueInk, first }) => (
  <Grid templateColumns="4.5rem 2.5rem minmax(0, 1fr) 7rem" columnGap="0.875rem" alignItems="center" py="0.75rem" borderTop={first ? "none" : "0.0625rem solid"} borderColor={HAIRLINE}>
    <Box>
      <Text fontSize="1.25rem" fontWeight="950" lineHeight={1}>{p.quarter > 4 ? "OT" : `Q${p.quarter}`}</Text>
      <Text fontSize="0.9375rem" fontWeight="800" color={faint(0.55)} style={mono}>{String(p.clock ?? "").replace(/^0(?=\d:)/, "")}</Text>
    </Box>
    <Image src={teamLogo(teamId)} alt="" w="2.25rem" h="2.25rem" objectFit="contain" />
    <Text fontSize="1.1875rem" fontWeight="800" lineHeight={1.25} lineClamp={2}>{p.description}</Text>
    <Text fontSize="2rem" fontWeight="950" textAlign="right" color={valueInk} style={mono}>{value}</Text>
  </Grid>
);

const livePlays = (game) => (game?.play_by_play ?? []).filter((p) => !p.nullified && !p.no_play);

// ── Win Probability ──
export const SpotWinProbability = ({ game, header }) => {
  const { home: homeC, away: awayC } = matchupInks(header.awayId, header.homeId);
  const wp = game?.win_probability ?? {};
  const pre = typeof wp.pregame_home === "number" ? wp.pregame_home : null;
  const fin = typeof wp.final?.home === "number" ? wp.final.home : null;
  const tl = (wp.timeline ?? []).filter((p) => typeof p.wp_home === "number");
  const series = [...(pre != null ? [{ wp_home: pre, quarter: 1 }] : []), ...tl, ...(fin != null ? [{ wp_home: fin, quarter: tl[tl.length - 1]?.quarter }] : [])];
  const n = series.length;
  const W = 1000, Hc = 400;
  const x = (i) => (n > 1 ? (i / (n - 1)) * W : 0);
  const y = (v) => Hc - v * Hc;
  const path = series.map((p, i) => `${i ? "L" : "M"} ${x(i)} ${y(p.wp_home)}`).join(" ");
  const quarters = series.map((p, i) => ({ q: p.quarter, i })).filter((p, k, a) => k > 0 && p.q != null && a[k - 1].q != null && p.q !== a[k - 1].q);
  // A score is where the score on the line changes; the dot is in the scoring team's color.
  const scores = series.map((p, i) => {
    const prev = series.slice(0, i).reverse().find((q) => q.score_home != null);
    if (!prev || p.score_home == null) return null;
    if (p.score_home > prev.score_home) return { i, id: header.homeId, v: p.wp_home };
    if (p.score_away > prev.score_away) return { i, id: header.awayId, v: p.wp_home };
    return null;
  }).filter(Boolean);
  const half = [...tl].reverse().find((p) => p.quarter === 2);
  const swings = useMemo(() => livePlays(game).filter((p) => typeof p.wpa === "number").sort((a, b) => Math.abs(b.wpa) - Math.abs(a.wpa)).slice(0, 6), [game]);
  const homeShort = teamShort(header.homeId);
  return (
    <Slide>
      <Grid flex="1" minH={0} templateColumns="minmax(0, 1fr) 40rem" gap="0.75rem">
        <Card>
          <PosterSection title="Win Probability" accent={homeC} mb="1rem" right={<Flex gap="1.5rem"><TeamTag id={header.awayId} /><TeamTag id={header.homeId} /></Flex>}>{null}</PosterSection>
          <Grid templateColumns="5rem minmax(0, 1fr)" flex="1" minH={0}>
            <Box position="relative">
              {[[1, `${homeShort} 100%`], [0.5, "50%"], [0, `${teamShort(header.awayId)} 100%`]].map(([v, l]) => (
                <Text key={l} position="absolute" right="0.75rem" top={`${(1 - v) * 100}%`} transform="translateY(-50%)" fontSize="0.9375rem" fontWeight="900" color={v === 1 ? homeC : v === 0 ? awayC : faint(0.5)} textAlign="right" lineHeight={1.1}>{l}</Text>
              ))}
            </Box>
            <Box position="relative">
              <svg viewBox={`0 0 ${W} ${Hc}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block", position: "absolute", inset: 0 }}>
                <defs>
                  <clipPath id="faux-wp-top"><rect x="0" y="0" width={W} height={Hc / 2} /></clipPath>
                  <clipPath id="faux-wp-bottom"><rect x="0" y={Hc / 2} width={W} height={Hc / 2} /></clipPath>
                </defs>
                {quarters.map((q) => <line key={q.i} x1={x(q.i)} x2={x(q.i)} y1="0" y2={Hc} stroke="rgba(var(--gg-fg), 0.12)" strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
                <line x1="0" x2={W} y1={Hc / 2} y2={Hc / 2} stroke="rgba(var(--gg-fg), 0.3)" strokeWidth="2" strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
                {n > 1 && (
                  <>
                    <path d={`${path} L ${W} ${Hc / 2} L 0 ${Hc / 2} Z`} fill={homeC} fillOpacity="0.4" clipPath="url(#faux-wp-top)" />
                    <path d={`${path} L ${W} ${Hc / 2} L 0 ${Hc / 2} Z`} fill={awayC} fillOpacity="0.4" clipPath="url(#faux-wp-bottom)" />
                    <path d={path} fill="none" stroke="var(--gg-ink)" strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                  </>
                )}
              </svg>
              {scores.map((s) => (
                <Box key={s.i} position="absolute" left={`${(x(s.i) / W) * 100}%`} top={`${(y(s.v) / Hc) * 100}%`} w="1.125rem" h="1.125rem" borderRadius="full" bg={teamAccent(s.id)} border="0.1875rem solid var(--gg-bg-secondary)" transform="translate(-50%, -50%)" />
              ))}
              {quarters.map((q) => (
                <Text key={q.i} position="absolute" left={`calc(${(x(q.i) / W) * 100}% + 0.5rem)`} top="0.25rem" fontSize="1.125rem" fontWeight="950" color={faint(0.4)}>{q.q > 4 ? "OT" : `Q${q.q}`}</Text>
              ))}
            </Box>
          </Grid>
        </Card>
        <Flex direction="column" gap="0.75rem" minH={0}>
          <Card>
            <Grid templateColumns="repeat(3, minmax(0, 1fr))" columnGap="1rem">
              <BigNum value={pct(pre)} label={`Pregame ${homeShort}`} size={3.25} />
              <BigNum value={pct(half?.wp_home)} label={`Half ${homeShort}`} size={3.25} />
              <BigNum value={pct(fin)} label={`Final ${homeShort}`} size={3.25} ink={fin >= 0.5 ? homeC : awayC} />
            </Grid>
          </Card>
          <Card flex="1">
            <PosterSection title="Biggest Swings" accent={homeC} mb="0.25rem">{null}</PosterSection>
            {swings.map((p, k) => {
              const helped = p.wpa >= 0 ? p.offense_team : p.defense_team;
              return <PlayRow key={p.play_id} p={p} teamId={helped} first={!k} value={`+${Math.round(Math.abs(p.wpa) * 100)}%`} valueInk={teamAccent(helped)} />;
            })}
          </Card>
        </Flex>
      </Grid>
    </Slide>
  );
};

// ── Expected Points ──
export const SpotExpectedPoints = ({ game, header }) => {
  const { home: homeC, away: awayC } = matchupInks(header.awayId, header.homeId);
  const ids = [header.awayId, header.homeId];
  const ink = (id) => (id === header.homeId ? homeC : awayC);
  const tl = game?.epa_timeline ?? {};
  const series = Object.fromEntries(ids.map((id) => [id, (tl[id] ?? []).filter((r) => typeof r.cumulative_epa === "number").map((r, i) => ({ x: r.play_number ?? i + 1, y: r.cumulative_epa }))]));
  const all = [...series[header.awayId], ...series[header.homeId]];
  const maxX = Math.max(1, ...all.map((p) => p.x));
  const lo = Math.min(0, ...all.map((p) => p.y)), hi = Math.max(0, ...all.map((p) => p.y));
  const pad = Math.max(1, (hi - lo) * 0.08);
  const W = 1000, Hc = 400;
  const sx = (v) => (v / maxX) * W;
  const sy = (v) => Hc - ((v - (lo - pad)) / (hi + pad - (lo - pad))) * Hc;
  const path = (pts) => (pts.length ? `M 0 ${sy(0)} ` + pts.map((p) => `L ${sx(p.x)} ${sy(p.y)}`).join(" ") : "");
  const best = useMemo(() => Object.fromEntries(ids.map((id) => [id, livePlays(game).filter((p) => p.offense_team === id && typeof p.epa === "number").sort((a, b) => b.epa - a.epa).slice(0, 3)])), [game]); // eslint-disable-line react-hooks/exhaustive-deps
  const adv = (id) => game?.advanced_team?.[id] ?? {};
  return (
    <Slide>
      <Grid flex="1" minH={0} templateColumns="minmax(0, 1fr) 44rem" gap="0.75rem">
        <Flex direction="column" gap="0.75rem" minH={0}>
          <Card flex="1">
            <PosterSection title="Expected Points Added" accent={homeC} mb="1rem" right={<Flex gap="1.5rem"><TeamTag id={header.awayId} /><TeamTag id={header.homeId} /></Flex>}>{null}</PosterSection>
            <Box position="relative" flex="1" minH={0}>
              <svg viewBox={`0 0 ${W} ${Hc}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block", position: "absolute", inset: 0 }}>
                <line x1="0" x2={W} y1={sy(0)} y2={sy(0)} stroke="rgba(var(--gg-fg), 0.3)" strokeWidth="2" strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
                {ids.map((id) => <path key={id} d={path(series[id])} fill="none" stroke={ink(id)} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
              </svg>
              {ids.map((id) => {
                const last = series[id][series[id].length - 1];
                return last ? (
                  <Text key={id} position="absolute" left={`calc(${(sx(last.x) / W) * 100}% + 0.5rem)`} top={`${(sy(last.y) / Hc) * 100}%`} transform="translateY(-50%)" fontSize="1.75rem" fontWeight="950" color={ink(id)} whiteSpace="nowrap" style={mono}>{signed(last.y)}</Text>
                ) : null;
              })}
              <Text position="absolute" left={0} top={`${(sy(0) / Hc) * 100}%`} transform="translateY(-120%)" fontSize="0.9375rem" fontWeight="900" color={faint(0.45)}>0</Text>
            </Box>
            <Flex justify="space-between" mt="0.5rem" pr="6rem">
              <Text fontSize="1rem" color={faint(0.5)} {...caps}>Play 1</Text>
              <Text fontSize="1rem" color={faint(0.5)} {...caps}>Play {maxX}</Text>
            </Flex>
          </Card>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.75rem">
            {ids.map((id) => (
              <Card key={id} borderTop={`0.375rem solid ${teamAccent(id)}`}>
                <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="1rem" alignItems="end">
                  <BigNum value={signed(adv(id).epa_total)} label={`${teamShort(id)} total`} ink={teamAccent(id)} size={3} />
                  <BigNum value={signed(adv(id).epa_per_play, 2)} label="Per play" size={2.25} />
                  <BigNum value={signed(game?.passing_splits?.[id]?.total?.epa_total)} label="Passing" size={2.25} />
                  <BigNum value={signed(game?.rushing_splits?.[id]?.total?.epa_total)} label="Rushing" size={2.25} />
                </Grid>
              </Card>
            ))}
          </Grid>
        </Flex>
        <Card>
          <PosterSection title="Best Plays" accent={homeC} mb="0.25rem">{null}</PosterSection>
          {ids.map((id) => best[id].map((p, k) => <PlayRow key={p.play_id} p={p} teamId={id} first={!k && id === header.awayId} value={signed(p.epa)} valueInk={teamAccent(id)} />))}
        </Card>
      </Grid>
    </Slide>
  );
};

// ── Game Info ──
const fmtDate = (s) => {
  const m = String(s ?? "").match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return s ?? "—";
  return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
};
const person = (n) => { const [last, first] = String(n ?? "").split(","); return first ? `${first.trim()} ${last.trim()}` : n; };

export const SpotGameInfo = ({ game, header }) => {
  const v = game?.venue ?? {};
  const md = game?.metadata ?? {};
  const att = game?.attendance ?? md.attendance;
  const cap = v.capacity;
  const top = game?.time_of_possession?.teams ?? {};
  const teams = [[header.awayId, game?.away_team], [header.homeId, game?.home_team]];
  const officials = Object.entries(md.officials ?? {});
  const weather = [md.weather, md.temperature != null ? `${md.temperature}°` : null].filter(Boolean).join(" · ");
  const fact = (label, value, sub) => (
    <Box py="1.125rem" borderTop="0.0625rem solid" borderColor={HAIRLINE}>
      <Text fontSize="1rem" color={faint(0.55)} {...caps}>{label}</Text>
      <Text fontSize="2.25rem" fontWeight="950" lineHeight={1.1} mt="0.25rem">{value ?? "—"}</Text>
      {sub && <Text fontSize="1.25rem" fontWeight="800" color={faint(0.65)} mt="0.125rem">{sub}</Text>}
    </Box>
  );
  return (
    <Slide>
      <Grid flex="1" minH={0} templateColumns="minmax(0, 1.25fr) minmax(0, 1fr) minmax(0, 0.85fr)" gap="0.75rem">
        <Card>
          <PosterSection title="The Game" accent={teamAccent(header.homeId)} mb="0.25rem">{null}</PosterSection>
          {fact("Date", fmtDate(game?.date), game?.week_label)}
          {fact("Kickoff", String(game?.kickoff_time ?? md.kickoff_time ?? "—").replace(/^0/, ""))}
          {fact("Venue", v.name ?? v.stadium, [v.city, v.state].filter(Boolean).join(", ") + (v.neutral_site ? " · Neutral site" : ""))}
          {fact("Attendance", typeof att === "number" ? att.toLocaleString() : "—", typeof att === "number" && cap ? `${Math.round((att / cap) * 100)}% of ${cap.toLocaleString()} capacity` : null)}
          {weather && fact("Weather", weather)}
          {fact("Game", game?.is_conference_game ? "Conference game" : "Non conference game")}
        </Card>
        <Card>
          <PosterSection title="The Teams" accent={teamAccent(header.homeId)} mb="0.25rem">{null}</PosterSection>
          {teams.map(([id, t]) => (
            <Flex key={id} align="center" gap="1.25rem" py="1.25rem" borderTop="0.0625rem solid" borderColor={HAIRLINE}>
              <Image src={teamLogo(id)} alt="" w="5rem" h="5rem" objectFit="contain" />
              <Box flex="1" minW={0}>
                <Text fontSize="2.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1} color={teamAccent(id)}>{teamShort(id)}</Text>
                <Text fontSize="1.375rem" fontWeight="800" color={faint(0.7)} mt="0.375rem">{t?.record ?? "—"} · {t?.conference_record ?? "—"} conf · {id === header.homeId ? "Home" : "Away"}</Text>
              </Box>
              <Text fontSize="4.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} style={mono}>{t?.score ?? "—"}</Text>
            </Flex>
          ))}
          <Box pt="1.25rem" borderTop="0.0625rem solid" borderColor={HAIRLINE}>
            <Text fontSize="1rem" color={faint(0.55)} mb="0.75rem" {...caps}>Time of possession</Text>
            <Flex h="3rem" borderRadius="0.5rem" overflow="hidden">
              {teams.map(([id]) => (
                <Flex key={id} flex={top[id]?.share ?? 0.5} bg={teamAccent(id)} align="center" justify="center">
                  <Text fontSize="1.5rem" fontWeight="950" color="#FFFFFF" style={mono}>{top[id]?.display ?? "—"}</Text>
                </Flex>
              ))}
            </Flex>
          </Box>
        </Card>
        <Card>
          <PosterSection title="Officials" accent={teamAccent(header.homeId)} mb="0.25rem">{null}</PosterSection>
          {officials.length ? officials.map(([role, name]) => (
            <Box key={role} py="0.75rem" borderTop="0.0625rem solid" borderColor={HAIRLINE}>
              <Text fontSize="0.9375rem" color={faint(0.55)} {...caps}>{role}</Text>
              <Text fontSize="1.5rem" fontWeight="950" lineHeight={1.15}>{person(name)}</Text>
            </Box>
          )) : <Text fontSize="1.5rem" color={faint(0.5)} mt="1rem">—</Text>}
        </Card>
      </Grid>
    </Slide>
  );
};

// ── Counting Stats: head to head tiles, the bar split by share ──
const TwoTeamHead = ({ header, title }) => (
  <Flex align="center" justify="space-between" mb="0.75rem">
    <TeamTag id={header.awayId} size={1.4} />
    <Text fontSize="1.25rem" color={faint(0.55)} {...caps}>{title}</Text>
    <TeamTag id={header.homeId} size={1.4} />
  </Flex>
);

export const SpotCounting = ({ game, header, leagueAvg }) => {
  const rows = useMemo(() => buildCountingRows(game, leagueAvg), [game, leagueAvg]);
  const { home: homeC, away: awayC } = matchupInks(header.awayId, header.homeId);
  return (
    <Slide>
      <TwoTeamHead header={header} title="Team Stats" />
      <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gridAutoRows="1fr" gap="0.75rem">
        {rows.map((r) => {
          const a = typeof r.away === "number" ? r.away : null, h = typeof r.home === "number" ? r.home : null;
          const both = a != null && h != null && a >= 0 && h >= 0 && a + h > 0;
          const aWins = a != null && h != null && a !== h && (r.lowerIsBetter ? a < h : a > h);
          const hWins = a != null && h != null && a !== h && !aWins;
          return (
            <Card key={r.key} py="1rem" justifyContent="center">
              <Grid templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" alignItems="center" columnGap="1rem">
                <Box>
                  <Text fontSize="3rem" fontWeight="950" lineHeight={1} color={aWins ? awayC : "var(--gg-ink)"} style={mono}>{a == null ? "—" : r.fmt(a)}</Text>
                  {r.awaySub && <Text fontSize="1.125rem" fontWeight="800" color={faint(0.6)} style={mono}>{r.awaySub}</Text>}
                </Box>
                <Text fontSize="1.25rem" textAlign="center" {...caps}>{r.label}</Text>
                <Box textAlign="right">
                  <Text fontSize="3rem" fontWeight="950" lineHeight={1} color={hWins ? homeC : "var(--gg-ink)"} style={mono}>{h == null ? "—" : r.fmt(h)}</Text>
                  {r.homeSub && <Text fontSize="1.125rem" fontWeight="800" color={faint(0.6)} style={mono}>{r.homeSub}</Text>}
                </Box>
              </Grid>
              {both && (
                <Flex h="0.75rem" mt="0.75rem" borderRadius="full" overflow="hidden" gap="0.25rem">
                  <Box flex={a} bg={awayC} opacity={aWins ? 1 : 0.4} />
                  <Box flex={h} bg={homeC} opacity={hWins ? 1 : 0.4} />
                </Flex>
              )}
            </Card>
          );
        })}
      </Grid>
    </Slide>
  );
};

// ── Advanced Stats: each row against the league ──
export const SpotAdvanced = ({ game, header, leagueAvg }) => {
  const rows = useMemo(() => buildAdvancedRows(game, leagueAvg), [game, leagueAvg]);
  const { home: homeC, away: awayC } = matchupInks(header.awayId, header.homeId);
  const cell = (r, v) => (
    <Box bg={shadeVsLeague(v, r.league, { lowerIsBetter: r.lowerIsBetter }) ?? "transparent"} borderRadius="0.5rem" px="0.875rem" py="0.25rem" minW="8rem" textAlign="center">
      <Text fontSize="2.5rem" fontWeight="950" lineHeight={1.1} whiteSpace="nowrap" style={mono}>{v == null ? "—" : r.fmt(v)}</Text>
    </Box>
  );
  return (
    <Slide>
      <TwoTeamHead header={header} title="Advanced Stats" />
      <Grid flex="1" minH={0} templateColumns="repeat(2, minmax(0, 1fr))" gridAutoRows="1fr" gap="0.75rem">
        {rows.map((r) => {
          const L = r.league;
          const vals = [r.away, r.home, L?.min, L?.max].filter((v) => typeof v === "number");
          const lo = Math.min(...vals), hi = Math.max(...vals);
          const at = (v) => (hi === lo ? 50 : ((v - lo) / (hi - lo)) * 100);
          return (
            <Card key={r.key} py="0.875rem" justifyContent="center">
              <Grid templateColumns="auto minmax(0, 1fr) auto" alignItems="center" columnGap="1.25rem">
                {cell(r, r.away)}
                <Box textAlign="center" minW={0}>
                  <PosterTerm rowKey={r.key}><Text fontSize="1.25rem" {...caps}>{r.label}</Text></PosterTerm>
                  {L && vals.length > 1 && (
                    <Box position="relative" h="1.75rem" mt="0.625rem" mx="0.75rem">
                      <Box position="absolute" left={`${at(L.min ?? lo)}%`} right={`${100 - at(L.max ?? hi)}%`} top="50%" h="0.375rem" transform="translateY(-50%)" bg={faint(0.15)} borderRadius="full" />
                      <Box position="absolute" left={`${at(L.avg)}%`} top={0} bottom={0} w="0.1875rem" bg={faint(0.55)} transform="translateX(-50%)" />
                      {[[r.away, awayC], [r.home, homeC]].map(([v, c], k) => (typeof v === "number" ? (
                        <Box key={k} position="absolute" left={`${at(v)}%`} top="50%" w="1.125rem" h="1.125rem" borderRadius="full" bg={c} border="0.1875rem solid var(--gg-bg-secondary)" transform="translate(-50%, -50%)" />
                      ) : null))}
                    </Box>
                  )}
                  <Text fontSize="0.9375rem" fontWeight="800" color={faint(0.5)} mt="0.375rem" style={mono}>{L ? `League ${r.fmt(L.avg)}` : ""}</Text>
                </Box>
                {cell(r, r.home)}
              </Grid>
            </Card>
          );
        })}
      </Grid>
    </Slide>
  );
};
