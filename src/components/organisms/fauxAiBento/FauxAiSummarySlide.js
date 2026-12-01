import { useMemo } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { Poster, PosterSection, CARD_BG, HAIRLINE, WIDE_W, shadeVsLeague } from "../../game/export/PosterChrome";
import { GameFlowStrip } from "../../game/export/GameFlowStrip";
import { Board } from "../../game/export/OffensePoster";
import { buildBoxscore, buildCountingRows, buildAdvancedRows, teamAccent, teamLogo, teamShort } from "../../game/export/exportData";
import { buildScoringPlays } from "../../../utils/gameSummary/scoringPlaysModel";
import { FauxAiFit } from "./FauxAiFit";
import { PosterTerm } from "../../game/export/posterTermContext";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Summary, drawn as one of the game export's 16:9 slides.
//
// The game export's slides are the look for everything on the stage: white cards on a soft slide, hairline
// borders, a team colored dot on every card head, big readable type, the two teams' colors as the only color.
// They follow Light and Night through the poster's own variables, so this slide does too.
//
//   left     the export's game flow cards: line score, win probability, expected points
//   middle   Team Stats (the export's own board, bars against the league) over the scoring plays
//   right    Metrics (the efficiency reads as league shaded cells, the export's boxscore treatment) over Top Performers
//
// Every card is a way in: it opens its section (flow cards and metrics to Advanced Stats, team stats to Team Stats,
// the plays to Scoring, performers to that team's players). `FauxAiFit` shows the slide as large as the frame
// allows, so type grows with the stage and nothing scrolls.
// ─────────────────────────────────────────────────────────────────────────────

export const SLIDE_H = 53; // rem: the body under the banner of a 16:9 stage
const faint = (a) => `rgba(var(--gg-fg), calc(${a} + var(--gg-faint-boost, 0)))`;
const mono = { fontFamily: "mono", fontVariantNumeric: "tabular-nums" };

const Card = ({ children, onOpen, label, ...props }) => (
  <Box position="relative" bg={CARD_BG} boxShadow="var(--gg-poster-shadow)" borderRadius="1rem" border="0.0625rem solid" borderColor={HAIRLINE} px="1.5rem" py="1.125rem" minW={0} minH={0} display="flex" flexDirection="column" overflow="hidden" css={{ "&:hover .faux-ai-ring": { opacity: 1 } }} {...props}>
    {children}
    <Cta onOpen={onOpen} label={label} />
  </Box>
);

// The click target over a card: a ring on hover, the whole card opens its section.
const Cta = ({ onOpen, label }) => (onOpen ? (
  <>
    <Box className="faux-ai-ring" position="absolute" inset={0} borderRadius="1rem" border="0.1875rem solid" borderColor="brand.500" pointerEvents="none" opacity={0} transition="opacity 0.15s" zIndex={3} />
    <Box as="button" type="button" position="absolute" inset={0} zIndex={2} cursor="pointer" aria-label={`Open ${label}`} onClick={onOpen} />
  </>
) : null);

// A card opens its section only when there is somewhere to go; a preview (no onSection) draws no click targets.
const opener = (onSection, section) => (onSection ? () => onSection(section) : null);

const Chevron = () => <Text fontSize="1.75rem" fontWeight="900" color="brand.500" lineHeight={1}>›</Text>;

// ── Top performers ──
const fmtPass = (p) => (p ? [p.completions != null && p.attempts != null ? `${p.completions}/${p.attempts}` : null, p.yards != null ? `${p.yards} YDS` : null, p.touchdowns ? `${p.touchdowns} TD` : null, p.interceptions ? `${p.interceptions} INT` : null].filter(Boolean).join("  ·  ") : "—");
const fmtRush = (p) => (p ? [p.attempts != null ? `${p.attempts} CAR` : null, p.yards != null ? `${p.yards} YDS` : null, p.ypc != null ? `${Number(p.ypc).toFixed(1)} AVG` : null].filter(Boolean).join("  ·  ") : "—");
const fmtRec = (p) => (p ? [p.receptions != null ? `${p.receptions} REC` : null, p.yards != null ? `${p.yards} YDS` : null].filter(Boolean).join("  ·  ") : "—");

const Performers = ({ game, header, accent, onSection }) => {
  const away = useMemo(() => buildBoxscore(game, header.awayId), [game, header.awayId]);
  const home = useMemo(() => buildBoxscore(game, header.homeId), [game, header.homeId]);
  const rows = [
    ["Passing", away.passers?.[0], home.passers?.[0], fmtPass],
    ["Rushing", away.rushers?.[0], home.rushers?.[0], fmtRush],
    ["Receiving", away.receivers?.[0], home.receivers?.[0], fmtRec],
  ];
  const side = (id, p, f, right) => (
    <Box minW={0} textAlign={right ? "right" : "left"} pl={right ? 0 : "0.9rem"} pr={right ? "0.9rem" : 0} borderLeft={right ? "none" : "0.3125rem solid"} borderRight={right ? "0.3125rem solid" : "none"} borderColor={teamAccent(id)}>
      <Text fontSize="1.5rem" fontWeight="950" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{p?.name ?? "—"}</Text>
      <Text fontSize="1rem" fontWeight="900" letterSpacing="0.03em" color={faint(0.62)} mt="0.25rem" whiteSpace="nowrap" style={mono}>{f(p)}</Text>
    </Box>
  );
  return (
    <Card onOpen={opener(onSection, game?.winner_team_id === header.homeId ? "home" : "away")} label="the players" flex="1">
      <PosterSection title="Top Performers" accent={accent} mb="0.5rem" right={<Flex align="center" gap="0.9rem">{[header.awayId, header.homeId].map((id) => <Flex key={id} align="center" gap="0.4rem"><Image src={teamLogo(id)} alt="" w="1.4rem" h="1.4rem" objectFit="contain" /><Text fontSize="0.9rem" fontWeight="900" letterSpacing="0.12em" color={faint(0.6)}>{teamShort(id)}</Text></Flex>)}<Chevron /></Flex>}>{null}</PosterSection>
      <Flex direction="column" flex="1" minH={0}>
        {rows.map(([label, a, h, f], i) => (
          <Grid key={label} flex="1" templateColumns="minmax(0, 1fr) 6.5rem minmax(0, 1fr)" alignItems="center" borderTop={i ? "0.0625rem solid" : "none"} borderColor={HAIRLINE} columnGap="0.4rem">
            {side(header.awayId, a, f, false)}
            <Text textAlign="center" fontSize="0.9375rem" fontWeight="950" letterSpacing="0.16em" textTransform="uppercase" color={faint(0.5)}>{label}</Text>
            {side(header.homeId, h, f, true)}
          </Grid>
        ))}
      </Flex>
    </Card>
  );
};

// ── Metrics: the efficiency reads as league shaded cells ──
const METRIC_KEYS = ["sr", "passSr", "rushSr", "series", "expl", "rzEpa", "ypd", "start"];

const Metrics = ({ game, header, accent, leagueAvg, onSection }) => {
  const rows = useMemo(() => buildAdvancedRows(game, leagueAvg).filter((r) => METRIC_KEYS.includes(r.key)), [game, leagueAvg]);
  const cell = (r, v) => (
    <Flex justify="center">
      <Box bg={shadeVsLeague(v, r.league, { lowerIsBetter: r.lowerIsBetter }) ?? "transparent"} borderRadius="0.375rem" minW="6.5rem" px="0.7rem" py="0.2rem" textAlign="center">
        <Text fontSize="1.625rem" fontWeight="950" lineHeight={1.15} whiteSpace="nowrap" style={mono}>{v == null ? "—" : r.fmt(v)}</Text>
      </Box>
    </Flex>
  );
  return (
    <Card onOpen={opener(onSection, "spot-advanced")} label="Advanced Stats" flex="1.15">
      <PosterSection title="Metrics" accent={accent} mb="0.5rem" right={<Flex align="center" gap="0.9rem">{[header.awayId, header.homeId].map((id) => <Flex key={id} align="center" gap="0.4rem"><Image src={teamLogo(id)} alt="" w="1.4rem" h="1.4rem" objectFit="contain" /><Text fontSize="0.9rem" fontWeight="900" letterSpacing="0.12em" color={faint(0.6)}>{teamShort(id)}</Text></Flex>)}<Chevron /></Flex>}>{null}</PosterSection>
      <Flex direction="column" flex="1" minH={0}>
        {rows.map((r, i) => (
          <Grid key={r.key} flex="1" templateColumns="minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1fr)" alignItems="center" columnGap="0.75rem" borderTop={i ? "0.0625rem solid" : "none"} borderColor={HAIRLINE}>
            {cell(r, r.away)}
            <Box textAlign="center">
              <PosterTerm rowKey={r.key}><Text fontSize="1.0625rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.04em" lineHeight={1.1}>{r.label}</Text></PosterTerm>
              <Text fontSize="0.75rem" fontWeight="800" color={faint(0.4)} letterSpacing="0.04em" mt="0.15rem">{r.league ? `Lg Avg ${r.fmt(r.league.avg)}` : "Lg Avg —"}</Text>
            </Box>
            {cell(r, r.home)}
          </Grid>
        ))}
      </Flex>
    </Card>
  );
};

// ── Scoring plays (also the Scoring section, larger) ──
export const ScoringList = ({ game, header, accent, onOpen = null, big = false }) => {
  const plays = useMemo(
    () => buildScoringPlays({ scoringPlays: game?.scoring_plays, driveSummary: game?.drive_summary, awayId: header.awayId, homeId: header.homeId, identity: null }),
    [game, header.awayId, header.homeId]
  );
  const n = Math.max(plays.length, 1);
  // Bigger type for fewer scores, and every score fits at any count: the rows share the card's height.
  const t = big ? (n <= 6 ? 2.5 : n <= 10 ? 2.1 : n <= 14 ? 1.75 : 1.45) : (n <= 4 ? 1.3 : n <= 7 ? 1.05 : 0.85);
  const meta = (id) => (id === header.awayId ? header.away : header.home);
  const label = (q) => (q > 4 ? "OT" : `Q${q}`);
  return (
    <Card onOpen={onOpen} label="Scoring" flex="1" h={big ? "100%" : undefined}>
      <PosterSection title="Scoring Plays" accent={accent} mb="0.5rem" right={onOpen ? <Chevron /> : null}>{null}</PosterSection>
      <Flex direction="column" flex="1" minH={0}>
        {plays.map((p, i) => {
          const tm = meta(p.teamId);
          return (
            <Grid key={p.key} flex="1" templateColumns={`${t * 2.6}rem ${t * 1.7}rem minmax(0, 1fr) ${t * 6.2}rem`} alignItems="center" columnGap={`${t * 0.7}rem`} borderTop={i ? "0.0625rem solid" : "none"} borderColor={HAIRLINE} minH={0}>
              <Box>
                <Text fontSize={`${t * 0.7}rem`} fontWeight="950" color={teamAccent(p.teamId)} lineHeight={1}>{label(p.quarter)}</Text>
                <Text fontSize={`${t * 0.55}rem`} fontWeight="800" color={faint(0.5)} lineHeight={1.2} style={mono}>{p.clock}</Text>
              </Box>
              <Image src={teamLogo(p.teamId)} alt="" w={`${t * 1.5}rem`} h={`${t * 1.5}rem`} objectFit="contain" />
              <Box minW={0}>
                <Text fontSize={`${t * 0.85}rem`} fontWeight="950" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{p.line}{p.extra ? ` (${p.extra})` : ""}</Text>
                {p.scorer && <Text fontSize={`${t * 0.55}rem`} fontWeight="900" letterSpacing="0.06em" textTransform="uppercase" color={faint(0.55)} lineHeight={1.2} whiteSpace="nowrap">{p.scorer} · {tm.shortName}</Text>}
              </Box>
              <Text fontSize={`${t * 0.85}rem`} fontWeight="950" textAlign="right" whiteSpace="nowrap" style={mono}>{p.awayScore ?? "—"} <Box as="span" color={faint(0.4)}>–</Box> {p.homeScore ?? "—"}</Text>
            </Grid>
          );
        })}
        {plays.length === 0 && <Text fontSize="1.5rem" color={faint(0.5)} mt="2rem">No scoring plays on file for this game.</Text>}
      </Flex>
    </Card>
  );
};

export const FauxAiSummarySlide = ({ game, header, leagueAvg, onSection }) => {
  const accent = teamAccent(game?.winner_team_id ?? header.homeId);
  const counting = useMemo(() => buildCountingRows(game, leagueAvg).slice(0, 8), [game, leagueAvg]);
  return (
    <FauxAiFit w={WIDE_W / 16} h={SLIDE_H}>
      <Poster w={WIDE_W} h={SLIDE_H * 16} display="flex" flexDirection="column">
        <Grid flex="1" minH={0} templateColumns="35rem minmax(0, 1fr) minmax(0, 1fr)" gap="0.75rem" alignItems="stretch">
          {/* Each flow card opens on its own: the line score into its spotlight, the charts into Advanced Stats
              until they get spotlights of their own. */}
          <Box position="relative" display="flex" flexDirection="column" minH={0}>
            <GameFlowStrip game={game} awayId={header.awayId} homeId={header.homeId} stacked
              onPart={onSection ? (part) => onSection({ lineScore: "spot-scoring", winProbability: "spot-wp", expectedPoints: "spot-epa" }[part] ?? "advanced") : null} />
          </Box>
          <Flex direction="column" gap="0.75rem" minW={0} minH={0}>
            <Box position="relative" flex="1.25" minH={0} display="flex" flexDirection="column" css={{ "&:hover .faux-ai-ring": { opacity: 1 } }}>
              <Board title="Team Stats" rows={counting} accent={accent} awayId={header.awayId} homeId={header.homeId} wide />
              <Cta onOpen={opener(onSection, "spot-counting")} label="Team Stats" />
            </Box>
            <ScoringList game={game} header={header} accent={accent} onOpen={opener(onSection, "scoring")} />
          </Flex>
          <Flex direction="column" gap="0.75rem" minW={0} minH={0}>
            <Metrics game={game} header={header} accent={accent} leagueAvg={leagueAvg} onSection={onSection} />
            <Performers game={game} header={header} accent={accent} onSection={onSection} />
          </Flex>
        </Grid>
      </Poster>
    </FauxAiFit>
  );
};

export default FauxAiSummarySlide;
