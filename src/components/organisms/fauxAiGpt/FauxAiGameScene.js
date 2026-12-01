import { useMemo, useState } from "react";
import { Box, Flex, Grid } from "@chakra-ui/react";
import { Board } from "../../game/export/OffensePoster";
import { DrivesWidePoster } from "../../game/export/DrivesPoster";
import { Poster, WIDE_W } from "../../game/export/PosterChrome";
import { teamAccent, buildAdvancedRows } from "../../game/export/exportData";
import { GameFlowStrip } from "../../game/export/GameFlowStrip";
import { useLeagueAverages } from "../../../hooks/useSWACData";
import { useColorScheme } from "../../../theme/colorScheme";
import { FauxAiScaled } from "./FauxAiScaled";
import { FauxAiFit } from "./FauxAiFit";
import { FauxAiGameBanner } from "./FauxAiGameBanner";
import { FauxAiSummarySlide, ScoringList, SLIDE_H } from "./FauxAiSummarySlide";
import { FauxAiGameTitle } from "./FauxAiGameTitle";
import { FauxAiScoringSpotlight } from "./FauxAiScoringSpotlight";
import { FauxAiTeamStatsSpotlight } from "./FauxAiTeamStatsSpotlight";
import { FauxAiTeamPlayersSpotlight } from "./FauxAiTeamPlayersSpotlight";
import { FauxAiPlayerCompareSpotlight } from "./FauxAiPlayerCompareSpotlight";
import { SpotWinProbability, SpotExpectedPoints, SpotGameInfo, SpotAdvanced } from "./FauxAiGameSpotlights";
import { FauxAiGptDefinitionDrawer } from "./FauxAiGptDefinitionDrawer";
import { DefinitionLinks } from "./FauxAiDefinition";
import { PosterTermContext } from "../../game/export/posterTermContext";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Game scene: one game on the stage, and nothing to scroll.
//
//   banner   the themed game banner, scaled to the frame's width; its buttons are the sections
//   body     fills the rest of the frame exactly:
//              summary    the game's title screen (FauxAiGameTitle): deluxe banner and live tiles, full frame.
//                         (Before 2026-11-22 this was the Summary slide, FauxAiSummarySlide; each card
//                         opens its section
//              spot-*     the Game Summary's big views (FauxAiGameSpotlights.js, FauxAiScoringSpotlight.js):
//                         win probability, expected points, game info, counting stats, advanced stats, scoring
//              scoring    the scoring plays as a table, rows sized so any count fits
//              team       the Offensive Breakdown slide
//              advanced   win probability and EPA on the slide's flow strip, with the efficiency metrics
//              drives     both teams' drive charts
//              away/home  that team's boxscore slide
//
// The slides are the game export's 16:9 slides (120rem by 67.5rem): they read the same game file and follow Light
// and Night, and `FauxAiFit` shows each as large as the frame allows. Everything else is sized from the frame
// with container units (cqw, cqh), so it grows with it.
// ─────────────────────────────────────────────────────────────────────────────

// ── Scoring: the scoring plays as a slide, the same list as on the summary at full size ──
const Scoring = ({ game, header }) => (
  <FauxAiFit w={WIDE_W / 16} h={SLIDE_H}>
    <Poster w={WIDE_W} h={SLIDE_H * 16} display="flex" flexDirection="column">
      <ScoringList game={game} header={header} accent={teamAccent(header.awayId === game?.winner_team_id ? header.awayId : header.homeId)} big />
    </Poster>
  </FauxAiFit>
);

// ── Advanced: the flow strip (line score, win probability, EPA) over the efficiency metrics ──
const Advanced = ({ game, header, leagueAvg }) => {
  const rows = useMemo(() => buildAdvancedRows(game, leagueAvg), [game, leagueAvg]);
  const accent = teamAccent(game?.winner_team_id ?? header.homeId);
  return (
    <FauxAiFit w={WIDE_W / 16} h={SLIDE_H}>
      <Poster w={WIDE_W} h={SLIDE_H * 16} display="flex" flexDirection="column">
        <Grid flex="1" minH={0} templateColumns="45rem minmax(0, 1fr)" gap="0.75rem" alignItems="stretch">
          <GameFlowStrip game={game} awayId={header.awayId} homeId={header.homeId} stacked />
          <Board title="Advanced Metrics" rows={rows} accent={accent} awayId={header.awayId} homeId={header.homeId} wide />
        </Grid>
      </Poster>
    </FauxAiFit>
  );
};

// A stat row on the slides, by its key, and the glossary term that defines it (canonical ids from the chat side's
// `getFauxMetricDefinition`). Rows not listed here have no definition to open.
const ROW_TERMS = {
  sr: "success-rate",
  passSr: "success-rate",
  rushSr: "success-rate",
  epaTotal: "expected-points-added",
  epaPlay: "epa-play",
  expl: "explosive-play-rate",
  start: "average-start",
};

// `getDefinition(id)` returns a glossary definition or null; `onDefine(definition)` presents it. With both, a stat
// name on the slides opens its definition, and the definition's examples come from this game.
// `spot` / `onSpot`: what a spotlight is standing on (a player or a drive), held by the stage page so the rail shows it.
export const FauxAiGameScene = ({ game, header, section = "summary", onSection, getDefinition = null, onDefine = null, spot = null, onSpot = null }) => {
  // Subscribed so the slides redraw when the scheme flips.
  useColorScheme();
  const [drawerDef, setDrawerDef] = useState(null);
  const terms = useMemo(() => {
    if (!getDefinition) return null;
    const lookup = (key) => (ROW_TERMS[key] ? getDefinition(ROW_TERMS[key]) : null);
    return { canDefine: (key) => Boolean(lookup(key)), define: (key) => { const d = lookup(key); if (d) setDrawerDef(d); } };
  }, [getDefinition]);
  const drawerLinks = useMemo(() => (getDefinition ? {
    has: (id) => Boolean(getDefinition(id)),
    open: (id) => { const d = getDefinition(id); if (d) setDrawerDef(d); },
    label: (id) => getDefinition(id)?.term?.toLowerCase(),
  } : null), [getDefinition]);
  const season = Number(game?.season) || undefined;
  const { data: leagueAvg } = useLeagueAverages(season);

  // "summary" is the game's title screen: the deluxe banner and its live tiles fill the frame, no reduced banner.
  if (section === "summary") return <FauxAiGameTitle game={game} header={header} onSection={onSection} leagueAvg={leagueAvg} />;

  let body = null;
  if (section === "spot-scoring") body = <FauxAiScoringSpotlight game={game} subject={spot} onSubject={onSpot} />;
  else if (section === "spot-wp") body = <SpotWinProbability game={game} header={header} />;
  else if (section === "spot-epa") body = <SpotExpectedPoints game={game} header={header} />;
  else if (section === "spot-info") body = <SpotGameInfo game={game} header={header} />;
  else if (section === "spot-counting" || section === "team") body = <FauxAiTeamStatsSpotlight game={game} header={header} leagueAvg={leagueAvg} />;
  else if (section === "spot-advanced") body = <SpotAdvanced game={game} header={header} leagueAvg={leagueAvg} />;
  else if (section === "info") body = <FauxAiSummarySlide game={game} header={header} leagueAvg={leagueAvg} onSection={onSection} />;
  else if (section === "scoring") body = <Scoring game={game} header={header} />;
  else if (section === "advanced") body = <Advanced game={game} header={header} leagueAvg={leagueAvg} />;
  else if (section === "drives") body = <FauxAiFit><DrivesWidePoster game={game} /></FauxAiFit>;
  else if (section === "compare") {
    body = (
      <FauxAiPlayerCompareSpotlight
        key={spot?.kind === "compare" ? `${spot.group}-${spot.awayKey ?? ""}-${spot.homeKey ?? ""}` : "compare"}
        game={game}
        header={header}
        spot={spot}
        onSection={onSection}
      />
    );
  } else if (section === "away" || section === "home") {
    body = (
      <FauxAiTeamPlayersSpotlight
        game={game}
        header={header}
        teamId={section === "away" ? header.awayId : header.homeId}
        onSection={onSection}
        onSpot={onSpot}
      />
    );
  }

  return (
    <Flex direction="column" position="absolute" inset={0} bg="bg.primary" overflow="hidden">
      <Box flexShrink={0}>
        <FauxAiScaled base={120}>
          <FauxAiGameBanner header={header} game={game} section={section} onSection={(sec) => { setDrawerDef(null); onSection?.(sec); }} />
        </FauxAiScaled>
      </Box>
      <PosterTermContext.Provider value={terms}>
        <Box flex="1" minH={0} position="relative" overflow="hidden">
          {body}
          {drawerDef && (
            <DefinitionLinks.Provider value={drawerLinks}>
              <FauxAiGptDefinitionDrawer
                definition={drawerDef}
                game={game}
                onClose={() => setDrawerDef(null)}
              />
            </DefinitionLinks.Provider>
          )}
        </Box>
      </PosterTermContext.Provider>
    </Flex>
  );
};

export default FauxAiGameScene;
