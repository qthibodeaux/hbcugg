import { useMemo, useState } from "react";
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

const TeamTag = ({ id, ink = null, size = 1 }) => (
  <Flex align="center" gap={`${0.5 * size}rem`}>
    <Image src={teamLogo(id)} alt="" w={`${2 * size}rem`} h={`${2 * size}rem`} objectFit="contain" />
    <Text fontSize={`${1.25 * size}rem`} fontWeight="950" letterSpacing="0.06em" color={ink ?? teamAccent(id)}>{teamShort(id)}</Text>
  </Flex>
);

const BigNum = ({ value, label, ink, size = 4 }) => (
  <Box minW={0}>
    <Text fontSize={`${size}rem`} fontWeight="950" fontStyle="italic" lineHeight={0.95} letterSpacing="-0.03em" color={ink ?? "var(--gg-ink)"} whiteSpace="nowrap" style={mono}>{value}</Text>
    <Text fontSize="1.0625rem" color={faint(0.6)} mt="0.5rem" {...caps}>{label}</Text>
  </Box>
);

// A play line: quarter and clock, the team it helped, the description, and the number.
const PlayRow = ({ p, teamId, value, valueInk, first, active = false, onEnter = null, onLeave = null, onClick = null, big = false }) => (
  <Grid
    templateColumns={big ? "5.2rem 2.8rem minmax(0, 1fr) 8rem" : "4.5rem 2.5rem minmax(0, 1fr) 7rem"}
    columnGap={big ? "1rem" : "0.875rem"}
    alignItems="center"
    flex={big ? "1" : undefined}
    py={big ? "0.65rem" : "0.75rem"}
    px={big ? "0.75rem" : "0.5rem"}
    borderTop={first ? "none" : "0.0625rem solid"}
    borderColor={active ? "brand.500" : "line.strong"}
    bg={active ? "bg.raised" : "transparent"}
    cursor={onClick || onEnter ? "pointer" : "default"}
    transition="background 0.12s"
    onMouseEnter={onEnter}
    onMouseLeave={onLeave}
    onClick={onClick}
  >
    <Box>
      <Text fontSize={big ? "1.55rem" : "1.25rem"} fontWeight="950" lineHeight={1}>{p.quarter > 4 ? "OT" : `Q${p.quarter}`}</Text>
      <Text fontSize={big ? "1.15rem" : "0.9375rem"} fontWeight="800" color={faint(0.65)} mt="0.15rem" style={mono}>{String(p.clock ?? "").replace(/^0(?=\d:)/, "")}</Text>
    </Box>
    <Image src={teamLogo(teamId)} alt="" w={big ? "2.6rem" : "2.25rem"} h={big ? "2.6rem" : "2.25rem"} objectFit="contain" />
    <Text fontSize={big ? "1.4rem" : "1.1875rem"} fontWeight="800" lineHeight={1.25} lineClamp={2}>{p.description}</Text>
    <Text fontSize={big ? "2.35rem" : "2rem"} fontWeight="950" fontStyle={big ? "italic" : undefined} textAlign="right" color={valueInk} style={mono}>{value}</Text>
  </Grid>
);

const livePlays = (game) => (game?.play_by_play ?? []).filter((p) => !p.nullified && !p.no_play);

// ── Win Probability ──
export const SpotWinProbability = ({ game, header }) => {
  const { home: homeC, away: awayC } = matchupInks(header.awayId, header.homeId);
  const teamInk = (id) => (id === header.homeId ? homeC : awayC);
  const [activePlayId, setActivePlayId] = useState(null);
  const wp = game?.win_probability ?? {};
  const pre = typeof wp.pregame_home === "number" ? wp.pregame_home : null;
  const fin = typeof wp.final?.home === "number" ? wp.final.home : null;
  const tl = useMemo(() => (wp.timeline ?? []).filter((p) => typeof p.wp_home === "number"), [wp.timeline]);
  const series = useMemo(
    () => [...(pre != null ? [{ wp_home: pre, quarter: 1 }] : []), ...tl, ...(fin != null ? [{ wp_home: fin, quarter: tl[tl.length - 1]?.quarter }] : [])],
    [pre, tl, fin]
  );
  const n = series.length;
  const W = 1000, Hc = 400;
  const x = (i) => (n > 1 ? (i / (n - 1)) * W : 0);
  const y = (v) => Hc - v * Hc;
  const path = series.map((p, i) => `${i ? "L" : "M"} ${x(i)} ${y(p.wp_home)}`).join(" ");
  const quarters = series.map((p, i) => ({ q: p.quarter, i })).filter((p, k, a) => k > 0 && p.q != null && a[k - 1].q != null && p.q !== a[k - 1].q);
  const playById = useMemo(() => new Map(livePlays(game).map((p) => [p.play_id, p])), [game]);
  const swings = useMemo(() => livePlays(game).filter((p) => typeof p.wpa === "number").sort((a, b) => Math.abs(b.wpa) - Math.abs(a.wpa)).slice(0, 6), [game]);
  const swingIds = useMemo(() => new Set(swings.map((p) => p.play_id)), [swings]);

  // Interactive dots on the curve: every scoring play AND every top-6 swing play.
  const dots = useMemo(() => {
    const out = [];
    const seen = new Set();
    series.forEach((p, i) => {
      const prev = series.slice(0, i).reverse().find((q) => q.score_home != null);
      const isHomeScore = prev && p.score_home != null && p.score_home > prev.score_home;
      const isAwayScore = prev && p.score_away != null && p.score_away > prev.score_away;
      const isSwing = Boolean(p.play_id && swingIds.has(p.play_id));
      if (!isHomeScore && !isAwayScore && !isSwing) return;
      const key = p.play_id ?? `i-${i}`;
      if (seen.has(key)) return;
      seen.add(key);
      const play = p.play_id ? playById.get(p.play_id) : null;
      const id = isHomeScore ? header.homeId : isAwayScore ? header.awayId : (play ? (play.wpa >= 0 ? play.offense_team : play.defense_team) : header.homeId);
      out.push({ key, i, id, v: p.wp_home, playId: p.play_id ?? null, isSwing });
    });
    return out;
  }, [series, swingIds, playById, header.homeId, header.awayId]);

  const activePoint = activePlayId ? series.map((p, i) => ({ p, i })).find(({ p }) => p.play_id === activePlayId) : null;
  const activePlay = activePlayId ? playById.get(activePlayId) ?? null : null;
  const activeHelped = activePlay ? (activePlay.wpa >= 0 ? activePlay.offense_team : activePlay.defense_team) : null;
  const half = [...tl].reverse().find((p) => p.quarter === 2);
  const homeShort = teamShort(header.homeId);
  const awayShort = teamShort(header.awayId);
  const playStep = n > 140 ? 20 : n > 90 ? 15 : 10;
  const playTicks = Array.from({ length: Math.floor((Math.max(n - 1, 1)) / playStep) + 1 }, (_, k) => k * playStep);
  const flatCard = { bg: CARD_BG, boxShadow: "none", borderRadius: "0", border: "0.125rem solid", borderColor: "line.strong", px: "1.75rem", py: "1.25rem", minW: 0, minH: 0, display: "flex", flexDirection: "column" };
  return (
    <FauxAiFit w={WIDE_W / 16} h={SLIDE_H} fillHeight>
      <Box data-gg-poster="" w="full" h="full" display="flex" flexDirection="column" bg="bg.primary" color="var(--gg-ink)" fontFamily="'Inter', system-ui, sans-serif" p="0" overflow="hidden">
        <Grid flex="1" minH={0} templateColumns="minmax(0, 1fr) 44rem" gap="0">
          <Box {...flatCard} onMouseLeave={() => setActivePlayId(null)}>
            <PosterSection title="Win Probability" accent={homeC} mb="1rem" right={<Flex gap="1.75rem"><TeamTag id={header.awayId} ink={awayC} size={1.2} /><TeamTag id={header.homeId} ink={homeC} size={1.2} /></Flex>}>{null}</PosterSection>
            <Grid templateColumns="9.5rem minmax(0, 1fr)" templateRows="minmax(0, 1fr) auto" flex="1" minH={0}>
              <Box position="relative">
                {[
                  [1, `${homeShort} 100%`, homeC],
                  [0.75, `${homeShort} 75%`, homeC],
                  [0.5, "50%", faint(0.7)],
                  [0.25, `${awayShort} 75%`, awayC],
                  [0, `${awayShort} 100%`, awayC],
                ].map(([v, l, c]) => (
                  <Text key={l} position="absolute" right="0.9rem" top={`${(1 - v) * 100}%`} transform="translateY(-50%)" fontSize={v === 0.75 || v === 0.25 ? "1.2rem" : "1.4rem"} fontWeight="950" color={c} textAlign="right" lineHeight={1} whiteSpace="nowrap" style={mono}>{l}</Text>
                ))}
              </Box>
              <Box position="relative" overflow="hidden">
                {/* Watermarked team logos in each team's half of the chart (GameOnPaper style) */}
                <Image src={teamLogo(header.homeId)} alt="" position="absolute" left="3.5%" top="25%" transform="translateY(-50%)" w="11.5rem" h="11.5rem" objectFit="contain" opacity={0.18} pointerEvents="none" />
                <Image src={teamLogo(header.awayId)} alt="" position="absolute" left="3.5%" top="75%" transform="translateY(-50%)" w="11.5rem" h="11.5rem" objectFit="contain" opacity={0.18} pointerEvents="none" />
                <svg viewBox={`0 0 ${W} ${Hc}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block", position: "absolute", inset: 0 }}>
                  <defs>
                    <clipPath id="faux-wp-top"><rect x="0" y="0" width={W} height={Hc / 2} /></clipPath>
                    <clipPath id="faux-wp-bottom"><rect x="0" y={Hc / 2} width={W} height={Hc / 2} /></clipPath>
                  </defs>
                  {/* Vertical play-number gridlines (hashes) */}
                  {playTicks.map((tick) => (
                    <line key={`pt-${tick}`} x1={x(tick)} x2={x(tick)} y1="0" y2={Hc} stroke="rgba(var(--gg-fg), 0.1)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                  ))}
                  {/* Horizontal percent lines: 100%, 75%, 50% (strong), 25%, 0% */}
                  {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                    <line
                      key={`hp-${v}`}
                      x1="0"
                      x2={W}
                      y1={y(v)}
                      y2={y(v)}
                      stroke={v === 0.5 ? "rgba(var(--gg-fg), 0.55)" : "rgba(var(--gg-fg), 0.16)"}
                      strokeWidth={v === 0.5 ? "2.5" : "1.5"}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                  {/* Stronger vertical quarter boundary lines */}
                  <line x1="1" x2="1" y1="0" y2={Hc} stroke="rgba(var(--gg-fg), 0.5)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
                  {quarters.map((q) => <line key={q.i} x1={x(q.i)} x2={x(q.i)} y1="0" y2={Hc} stroke="rgba(var(--gg-fg), 0.5)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />)}
                  {n > 1 && (
                    <>
                      <path d={`${path} L ${W} ${Hc / 2} L 0 ${Hc / 2} Z`} fill={homeC} fillOpacity="0.4" clipPath="url(#faux-wp-top)" />
                      <path d={`${path} L ${W} ${Hc / 2} L 0 ${Hc / 2} Z`} fill={awayC} fillOpacity="0.4" clipPath="url(#faux-wp-bottom)" />
                      <path d={path} fill="none" stroke="var(--gg-ink)" strokeWidth="4" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                    </>
                  )}
                  {activePoint && (
                    <line x1={x(activePoint.i)} x2={x(activePoint.i)} y1="0" y2={Hc} stroke="var(--chakra-colors-brand-500)" strokeWidth="3" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
                  )}
                </svg>
                {dots.map((d) => {
                  const isActive = Boolean(activePlayId && d.playId === activePlayId);
                  return (
                    <Box
                      key={d.key}
                      as={d.playId ? "button" : "div"}
                      type={d.playId ? "button" : undefined}
                      aria-label={d.playId ? "Highlight play" : undefined}
                      position="absolute"
                      left={`${(x(d.i) / W) * 100}%`}
                      top={`${(y(d.v) / Hc) * 100}%`}
                      w={isActive ? "1.8rem" : d.isSwing ? "1.35rem" : "1.15rem"}
                      h={isActive ? "1.8rem" : d.isSwing ? "1.35rem" : "1.15rem"}
                      borderRadius="full"
                      bg={isActive ? "brand.500" : teamInk(d.id)}
                      border="0.2rem solid var(--gg-bg-secondary)"
                      transform="translate(-50%, -50%)"
                      cursor={d.playId ? "pointer" : "default"}
                      zIndex={isActive ? 3 : 2}
                      transition="width 0.12s, height 0.12s"
                      onMouseEnter={d.playId ? () => setActivePlayId(d.playId) : undefined}
                      onFocus={d.playId ? () => setActivePlayId(d.playId) : undefined}
                      onClick={d.playId ? () => setActivePlayId((cur) => (cur === d.playId ? null : d.playId)) : undefined}
                    />
                  );
                })}
                <Text position="absolute" left="0.65rem" top="0.35rem" fontSize="1.55rem" fontWeight="950" color={faint(0.65)}>Q1</Text>
                {quarters.map((q) => (
                  <Text key={q.i} position="absolute" left={`calc(${(x(q.i) / W) * 100}% + 0.65rem)`} top="0.35rem" fontSize="1.55rem" fontWeight="950" color={faint(0.65)}>{q.q > 4 ? "OT" : `Q${q.q}`}</Text>
                ))}
              </Box>
              {/* Play number x-axis ticks */}
              <Box />
              <Box pt="0.5rem">
                <Box position="relative" h="1.7rem">
                  {playTicks.map((tick) => (
                    <Text
                      key={`lbl-${tick}`}
                      position="absolute"
                      left={`${(x(tick) / W) * 100}%`}
                      transform={tick === 0 ? "none" : "translateX(-50%)"}
                      fontSize="1.15rem"
                      fontWeight="900"
                      color={faint(0.6)}
                      style={mono}
                    >
                      {tick}
                    </Text>
                  ))}
                </Box>
                <Text textAlign="center" fontSize="1.05rem" color={faint(0.55)} mt="0.15rem" {...caps}>Play Number</Text>
              </Box>
            </Grid>
            {activePlay && (
              <Flex align="center" gap="1rem" mt="0.85rem" px="1rem" py="0.65rem" bg="bg.raised" border="0.125rem solid" borderColor="brand.500" flexShrink={0}>
                <Text fontSize="1.3rem" fontWeight="950" color="brand.500" whiteSpace="nowrap" style={mono}>
                  {activePlay.quarter > 4 ? "OT" : `Q${activePlay.quarter}`} · {String(activePlay.clock ?? "").replace(/^0(?=\d:)/, "")}
                </Text>
                {activeHelped && <Image src={teamLogo(activeHelped)} alt="" w="2rem" h="2rem" objectFit="contain" flexShrink={0} />}
                <Text fontSize="1.3rem" fontWeight="800" color="text.primary" flex="1" minW={0} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                  {activePlay.description}
                </Text>
                {typeof activePlay.wpa === "number" && (
                  <Text fontSize="1.6rem" fontWeight="950" fontStyle="italic" color={activeHelped ? teamInk(activeHelped) : "brand.500"} whiteSpace="nowrap" style={mono}>
                    +{Math.round(Math.abs(activePlay.wpa) * 100)}%
                  </Text>
                )}
              </Flex>
            )}
          </Box>
          <Flex direction="column" gap="0" minH={0}>
            <Box {...flatCard} borderBottom="0">
              <Grid templateColumns="repeat(3, minmax(0, 1fr))" columnGap="1rem">
                <BigNum value={pct(pre)} label={`Pregame ${homeShort}`} size={3.4} />
                <BigNum value={pct(half?.wp_home)} label={`Half ${homeShort}`} size={3.4} />
                <BigNum value={pct(fin)} label={`Final ${homeShort}`} size={3.4} ink={fin >= 0.5 ? homeC : awayC} />
              </Grid>
            </Box>
            <Box {...flatCard} flex="1" overflow="hidden" onMouseLeave={() => setActivePlayId(null)}>
              <PosterSection title="Biggest Swings" accent={homeC} mb="0.35rem">{null}</PosterSection>
              <Flex direction="column" flex="1" minH={0}>
                {swings.map((p, k) => {
                  const helped = p.wpa >= 0 ? p.offense_team : p.defense_team;
                  return (
                    <PlayRow
                      key={p.play_id}
                      p={p}
                      teamId={helped}
                      first={!k}
                      big
                      value={`+${Math.round(Math.abs(p.wpa) * 100)}%`}
                      valueInk={teamInk(helped)}
                      active={activePlayId === p.play_id}
                      onEnter={() => setActivePlayId(p.play_id)}
                      onClick={() => setActivePlayId((cur) => (cur === p.play_id ? null : p.play_id))}
                    />
                  );
                })}
              </Flex>
            </Box>
          </Flex>
        </Grid>
      </Box>
    </FauxAiFit>
  );
};

// ── Expected Points ──
export const SpotExpectedPoints = ({ game, header }) => {
  const { home: homeC, away: awayC } = matchupInks(header.awayId, header.homeId);
  const ids = useMemo(() => [header.awayId, header.homeId], [header.awayId, header.homeId]);
  const ink = (id) => (id === header.homeId ? homeC : awayC);
  const [activePlayId, setActivePlayId] = useState(null);
  const series = useMemo(() => {
    const tl = game?.epa_timeline ?? {};
    return Object.fromEntries(ids.map((id) => [id, (tl[id] ?? []).filter((r) => typeof r.cumulative_epa === "number").map((r, i) => ({ x: r.play_number ?? i + 1, y: r.cumulative_epa, playId: r.play_id ?? null }))]));
  }, [ids, game?.epa_timeline]);
  const all = [...series[header.awayId], ...series[header.homeId]];
  const maxX = Math.max(1, ...all.map((p) => p.x));
  const lo = Math.min(0, ...all.map((p) => p.y)), hi = Math.max(0, ...all.map((p) => p.y));
  const pad = Math.max(1, (hi - lo) * 0.1);
  const W = 1000, Hc = 400;
  const sx = (v) => (v / maxX) * W;
  const sy = (v) => Hc - ((v - (lo - pad)) / (hi + pad - (lo - pad))) * Hc;
  const path = (pts) => (pts.length ? `M 0 ${sy(0)} ` + pts.map((p) => `L ${sx(p.x)} ${sy(p.y)}`).join(" ") : "");
  const best = useMemo(
    () => Object.fromEntries(ids.map((id) => [id, livePlays(game).filter((p) => p.offense_team === id && typeof p.epa === "number").sort((a, b) => b.epa - a.epa).slice(0, 3)])),
    [game, ids]
  );
  const bestList = useMemo(() => ids.flatMap((id) => best[id].map((p) => ({ p, id }))), [ids, best]);
  const bestByPlayId = useMemo(() => new Map(bestList.map((item) => [item.p.play_id, item])), [bestList]);
  const dots = useMemo(() => {
    const out = [];
    ids.forEach((id) => {
      series[id].forEach((pt) => {
        if (pt.playId && bestByPlayId.has(pt.playId)) out.push({ ...pt, id });
      });
    });
    return out;
  }, [ids, series, bestByPlayId]);
  const activeDot = activePlayId ? dots.find((d) => d.playId === activePlayId) ?? null : null;
  const activeEntry = activePlayId ? bestByPlayId.get(activePlayId) ?? null : null;
  const adv = (id) => game?.advanced_team?.[id] ?? {};
  const flatCard = { bg: CARD_BG, boxShadow: "none", borderRadius: "0", border: "0.125rem solid", borderColor: "line.strong", px: "1.75rem", py: "1.25rem", minW: 0, minH: 0, display: "flex", flexDirection: "column" };
  return (
    <FauxAiFit w={WIDE_W / 16} h={SLIDE_H} fillHeight>
      <Box data-gg-poster="" w="full" h="full" display="flex" flexDirection="column" bg="bg.primary" color="var(--gg-ink)" fontFamily="'Inter', system-ui, sans-serif" p="0" overflow="hidden">
        <Grid flex="1" minH={0} templateColumns="minmax(0, 1fr) 44rem" gap="0">
          <Flex direction="column" gap="0" minH={0}>
            <Box {...flatCard} flex="1" borderBottom="0" onMouseLeave={() => setActivePlayId(null)}>
              <Flex align="center" justify="space-between" pb="0.65rem" mb="0.85rem" borderBottom="0.125rem solid" borderColor="line.strong" gap="1rem" flexShrink={0}>
                <Flex align="center" gap="0.65rem">
                  <Box w="0.55rem" h="0.55rem" bg={homeC} borderRadius="full" />
                  <PosterTerm rowKey="epaTotal">
                    <Text fontSize="1.15rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.16em" color="text.primary">
                      Expected Points Added
                    </Text>
                  </PosterTerm>
                </Flex>
                <Flex gap="1.75rem"><TeamTag id={header.awayId} ink={awayC} size={1.2} /><TeamTag id={header.homeId} ink={homeC} size={1.2} /></Flex>
              </Flex>
              <Box position="relative" flex="1" minH={0} mr="6.5rem">
                <svg viewBox={`0 0 ${W} ${Hc}`} width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block", position: "absolute", inset: 0 }}>
                  <line x1="0" x2={W} y1={sy(0)} y2={sy(0)} stroke="rgba(var(--gg-fg), 0.35)" strokeWidth="2" strokeDasharray="6 6" vectorEffect="non-scaling-stroke" />
                  {ids.map((id) => <path key={id} d={path(series[id])} fill="none" stroke={ink(id)} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
                  {activeDot && (
                    <line x1={sx(activeDot.x)} x2={sx(activeDot.x)} y1="0" y2={Hc} stroke="var(--chakra-colors-brand-500)" strokeWidth="3" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
                  )}
                </svg>
                {dots.map((d) => {
                  const isActive = activePlayId === d.playId;
                  return (
                    <Box
                      key={d.playId}
                      as="button"
                      type="button"
                      aria-label="Highlight EPA play"
                      position="absolute"
                      left={`${(sx(d.x) / W) * 100}%`}
                      top={`${(sy(d.y) / Hc) * 100}%`}
                      w={isActive ? "1.8rem" : "1.25rem"}
                      h={isActive ? "1.8rem" : "1.25rem"}
                      borderRadius="full"
                      bg={isActive ? "brand.500" : ink(d.id)}
                      border="0.2rem solid var(--gg-bg-secondary)"
                      transform="translate(-50%, -50%)"
                      cursor="pointer"
                      zIndex={isActive ? 3 : 2}
                      transition="width 0.12s, height 0.12s"
                      onMouseEnter={() => setActivePlayId(d.playId)}
                      onFocus={() => setActivePlayId(d.playId)}
                      onClick={() => setActivePlayId((cur) => (cur === d.playId ? null : d.playId))}
                    />
                  );
                })}
                {ids.map((id) => {
                  const last = series[id][series[id].length - 1];
                  return last ? (
                    <Text key={id} position="absolute" left={`calc(${(sx(last.x) / W) * 100}% + 0.65rem)`} top={`${(sy(last.y) / Hc) * 100}%`} transform="translateY(-50%)" fontSize="2.1rem" fontWeight="950" fontStyle="italic" color={ink(id)} whiteSpace="nowrap" style={mono}>{signed(last.y)}</Text>
                  ) : null;
                })}
                <Text position="absolute" left="0.25rem" top={`${(sy(0) / Hc) * 100}%`} transform="translateY(-120%)" fontSize="1.35rem" fontWeight="950" color={faint(0.6)} style={mono}>0</Text>
              </Box>
              <Flex justify="space-between" mt="0.6rem" mr="6.5rem">
                <Text fontSize="1.2rem" color={faint(0.65)} {...caps}>Play 1</Text>
                <Text fontSize="1.2rem" color={faint(0.65)} {...caps}>Play {maxX}</Text>
              </Flex>
              {activeEntry && (
                <Flex align="center" gap="1rem" mt="0.75rem" px="1rem" py="0.6rem" bg="bg.raised" border="0.125rem solid" borderColor="brand.500" flexShrink={0}>
                  <Text fontSize="1.3rem" fontWeight="950" color="brand.500" whiteSpace="nowrap" style={mono}>
                    {activeEntry.p.quarter > 4 ? "OT" : `Q${activeEntry.p.quarter}`} · {String(activeEntry.p.clock ?? "").replace(/^0(?=\d:)/, "")}
                  </Text>
                  <Image src={teamLogo(activeEntry.id)} alt="" w="2rem" h="2rem" objectFit="contain" flexShrink={0} />
                  <Text fontSize="1.3rem" fontWeight="800" color="text.primary" flex="1" minW={0} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                    {activeEntry.p.description}
                  </Text>
                  <Text fontSize="1.6rem" fontWeight="950" fontStyle="italic" color={ink(activeEntry.id)} whiteSpace="nowrap" style={mono}>
                    {signed(activeEntry.p.epa)}
                  </Text>
                </Flex>
              )}
            </Box>
            <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0" flexShrink={0}>
              {ids.map((id, idx) => (
                <Box key={id} {...flatCard} borderTop={`0.375rem solid ${ink(id)}`} borderRight={idx === 0 ? "0" : "0.125rem solid"} borderRightColor="line.strong" py="1.1rem">
                  <Grid templateColumns="repeat(4, minmax(0, 1fr))" columnGap="0.9rem" alignItems="start">
                    <BigNum value={signed(adv(id).epa_total)} label={`${teamShort(id)} total`} ink={ink(id)} size={3.1} />
                    <BigNum value={signed(adv(id).epa_per_play, 2)} label="Per play" size={2.35} />
                    <BigNum value={signed(game?.passing_splits?.[id]?.total?.epa_total)} label="Passing" size={2.35} />
                    <BigNum value={signed(game?.rushing_splits?.[id]?.total?.epa_total)} label="Rushing" size={2.35} />
                  </Grid>
                </Box>
              ))}
            </Grid>
          </Flex>
          <Box {...flatCard} overflow="hidden" onMouseLeave={() => setActivePlayId(null)}>
            <PosterSection title="Best Plays" accent={homeC} mb="0.35rem">{null}</PosterSection>
            <Flex direction="column" flex="1" minH={0}>
              {bestList.map(({ p, id }, idx) => (
                <PlayRow
                  key={p.play_id}
                  p={p}
                  teamId={id}
                  first={idx === 0}
                  big
                  value={signed(p.epa)}
                  valueInk={ink(id)}
                  active={activePlayId === p.play_id}
                  onEnter={() => setActivePlayId(p.play_id)}
                  onClick={() => setActivePlayId((cur) => (cur === p.play_id ? null : p.play_id))}
                />
              ))}
            </Flex>
          </Box>
        </Grid>
      </Box>
    </FauxAiFit>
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
