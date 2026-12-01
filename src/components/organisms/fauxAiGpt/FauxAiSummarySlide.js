import { useMemo } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { PosterSection, CARD_BG, HAIRLINE, WIDE_W } from "../../game/export/PosterChrome";
import { GameFlowStrip } from "../../game/export/GameFlowStrip";
import { teamAccent, teamLogo } from "../../game/export/exportData";
import { buildScoringPlays } from "../../../utils/gameSummary/scoringPlaysModel";
import { FauxAiFit } from "./FauxAiFit";
import { MetricsSummaryTile, PerformersSummaryTile, ScoringPlaysSummaryTile, TeamStatsSummaryTile } from "./FauxAiSummaryTiles";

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
const mono = { fontFamily: "Inter, system-ui, sans-serif", fontVariantNumeric: "tabular-nums" };

const SUMMARY_CSS = `
  .gg-gpt-summary .gg-gpt-flow > div { gap: 0 !important; flex: 1; height: 100%; grid-template-rows: auto minmax(0, 1fr) minmax(0, 1fr); }
  .gg-gpt-summary .gg-gpt-flow [role="button"] { height: 100%; min-height: 0; }
  .gg-gpt-summary .gg-gpt-flow [role="button"] > div:first-child,
  .gg-gpt-summary .gg-gpt-flow > div > div:not([role="button"]),
  .gg-gpt-summary .gg-gpt-board > div:first-child {
    border-radius: 0 !important;
    box-shadow: none !important;
    border: 0.125rem solid var(--gg-line-strong) !important;
    padding: 0 !important;
    flex: 1;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }
  .gg-gpt-summary .gg-gpt-flow [role="button"] > div:first-child,
  .gg-gpt-summary .gg-gpt-flow > div > div:not([role="button"]) {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  /* Flush solid purple CTA bar on GameFlowStrip cards (Scoring, Win Probability, Expected Points). */
  .gg-gpt-summary .gg-gpt-flow [role="button"] > div:first-child > div:first-child,
  .gg-gpt-summary .gg-gpt-flow > div > div:not([role="button"]) > div:first-child {
    background: var(--chakra-colors-brand-500) !important;
    color: #FFFFFF !important;
    padding: 0.55rem 1.125rem !important;
    margin: 0 !important;
    border-bottom: 0.125rem solid var(--gg-line-strong) !important;
  }
  .gg-gpt-summary .gg-gpt-flow [role="button"] > div:first-child > div:first-child p,
  .gg-gpt-summary .gg-gpt-flow > div > div:not([role="button"]) > div:first-child p {
    color: #FFFFFF !important;
    font-size: 1rem !important;
    font-weight: 950 !important;
    letter-spacing: 0.14em !important;
  }
  .gg-gpt-summary .gg-gpt-flow [role="button"] > div:first-child > div:first-child::after {
    content: "→";
    color: #FFFFFF;
    font-size: 1.15rem;
    font-weight: 950;
    line-height: 1;
    margin-left: 0.6rem;
    flex-shrink: 0;
  }
  .gg-gpt-summary .gg-gpt-flow [role="button"] > div:first-child > :not(:first-child),
  .gg-gpt-summary .gg-gpt-flow > div > div:not([role="button"]) > :not(:first-child) {
    margin-left: 1rem;
    margin-right: 1rem;
  }
  .gg-gpt-summary .gg-gpt-flow [role="button"] > div:first-child > :last-child,
  .gg-gpt-summary .gg-gpt-flow > div > div:not([role="button"]) > :last-child {
    margin-bottom: 0.65rem;
  }
  /* Flush solid purple CTA bar on Board (Team Stats). */
  .gg-gpt-summary .gg-gpt-board > div:first-child > div:first-child {
    margin: 0 !important;
  }
  .gg-gpt-summary .gg-gpt-board > div:first-child > div:first-child > div:first-child {
    background: var(--chakra-colors-brand-500) !important;
    color: #FFFFFF !important;
    padding: 0.55rem 1.125rem !important;
    margin: 0 !important;
    border-bottom: 0.125rem solid var(--gg-line-strong) !important;
  }
  .gg-gpt-summary .gg-gpt-board > div:first-child > div:first-child > div:first-child p {
    color: #FFFFFF !important;
    font-size: 1rem !important;
    font-weight: 950 !important;
    letter-spacing: 0.14em !important;
  }
  .gg-gpt-summary .gg-gpt-board > div:first-child > div:first-child > div:first-child > div:first-child > div:first-child {
    background: #FFFFFF !important;
  }
  .gg-gpt-summary .gg-gpt-board > div:first-child > div:first-child > div:first-child::after {
    content: "→";
    color: #FFFFFF;
    font-size: 1.15rem;
    font-weight: 950;
    line-height: 1;
    margin-left: 0.6rem;
    flex-shrink: 0;
  }
  .gg-gpt-summary .gg-gpt-board > div:first-child > div:nth-child(2) {
    padding: 0.35rem 1.125rem 0.65rem !important;
  }
  .gg-gpt-summary .gg-flow-ring { border-radius: 0 !important; }
`;

const CtaHead = ({ title, right = null, interactive = true }) => (
  <Flex align="center" justify="space-between" gap="0.75rem" bg="brand.500" color="white" px="1.125rem" py="0.55rem" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
    <Flex align="center" gap="0.55rem" minW={0}>
      <Box w="0.45rem" h="0.45rem" bg="white" borderRadius="full" flexShrink={0} />
      <Text fontSize="1rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.14em" color="white" whiteSpace="nowrap">
        {title}
      </Text>
    </Flex>
    <Flex align="center" gap="0.75rem" flexShrink={0}>
      {right}
      {interactive && <Text fontSize="1.15rem" fontWeight="950" color="white" lineHeight={1}>→</Text>}
    </Flex>
  </Flex>
);

const Card = ({ children, onOpen, label, flushHead = false, ...props }) => (
  <Box position="relative" bg={CARD_BG} boxShadow="none" borderRadius="0" border="0.125rem solid" borderColor="line.strong" px={flushHead ? "0" : "1.5rem"} py={flushHead ? "0" : "1.125rem"} minW={0} minH={0} display="flex" flexDirection="column" overflow="hidden" css={{ "&:hover .faux-ai-ring": { opacity: 1 } }} {...props}>
    {children}
    <Cta onOpen={onOpen} label={label} />
  </Box>
);

// The click target over a card: a ring on hover, the whole card opens its section.
const Cta = ({ onOpen, label }) => (onOpen ? (
  <>
    <Box className="faux-ai-ring" position="absolute" inset={0} borderRadius="0" border="0.1875rem solid" borderColor="brand.500" pointerEvents="none" opacity={0} transition="opacity 0.15s" zIndex={3} />
    <Box as="button" type="button" position="absolute" inset={0} zIndex={2} cursor="pointer" aria-label={`Open ${label}`} onClick={onOpen} />
  </>
) : null);

// A card opens its section only when there is somewhere to go; a preview (no onSection) draws no click targets.
const opener = (onSection, section) => (onSection ? () => onSection(section) : null);

// ── Scoring plays (used by the standalone Scoring section slide, larger) ──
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
  const useCtaHead = !big;
  return (
    <Card onOpen={onOpen} label="Scoring" flex="1" h={big ? "100%" : undefined} flushHead={useCtaHead}>
      {useCtaHead
        ? <CtaHead title="Scoring Plays" interactive={Boolean(onOpen)} />
        : <PosterSection title="Scoring Plays" accent={accent} mb="0.5rem">{null}</PosterSection>}
      <Flex direction="column" flex="1" minH={0} px={useCtaHead ? "1.25rem" : "0"} py={useCtaHead ? "0.35rem" : "0"}>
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

export const FauxAiSummarySlide = ({ game, header, leagueAvg, onSection }) => (
  <FauxAiFit w={WIDE_W / 16} h={SLIDE_H} fillHeight>
    <Box data-gg-poster="" className="gg-gpt-summary" w="full" h="full" display="flex" flexDirection="column" bg="bg.primary" color="var(--gg-ink)" fontFamily="'Inter', system-ui, sans-serif" p="0" position="relative" overflow="hidden">
      <style>{SUMMARY_CSS}</style>
      <Grid flex="1" minH={0} templateColumns="35rem minmax(0, 1fr) minmax(0, 1fr)" gap="0" alignItems="stretch">
        {/* Left column: Line Score, Win Probability, and Expected Points → their spotlights. */}
        <Box className="gg-gpt-flow" position="relative" display="flex" flexDirection="column" minH={0}>
          <GameFlowStrip game={game} awayId={header.awayId} homeId={header.homeId} stacked
            onPart={onSection ? (part) => onSection({ lineScore: "spot-scoring", winProbability: "spot-wp", expectedPoints: "spot-epa" }[part] ?? "advanced") : null} />
        </Box>
        {/* Middle column: live Team Stats + live Scoring Plays spotlight */}
        <Flex direction="column" gap="0" minW={0} minH={0}>
          <TeamStatsSummaryTile game={game} header={header} leagueAvg={leagueAvg} onOpen={opener(onSection, "spot-counting")} />
          <ScoringPlaysSummaryTile game={game} header={header} onOpen={opener(onSection, "spot-scoring")} />
        </Flex>
        {/* Right column: live Metrics/Series Flow + live Top Performers (Offense/Defense with photos) */}
        <Flex direction="column" gap="0" minW={0} minH={0}>
          <MetricsSummaryTile game={game} header={header} leagueAvg={leagueAvg} onOpen={opener(onSection, "spot-advanced")} />
          <PerformersSummaryTile game={game} header={header} onOpen={opener(onSection, game?.winner_team_id === header.homeId ? "home" : "away")} />
        </Flex>
      </Grid>
    </Box>
  </FauxAiFit>
);

export default FauxAiSummarySlide;
