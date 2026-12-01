import { Box } from "@chakra-ui/react";
import PageShell from "../../layouts/PageShell";
import { SummaryTab } from "../../game/page/summary/SummaryTab";
import { useAllPlayersByYear, useLeagueAverages } from "../../../hooks/useSWACData";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Summary: the game page's Summary tab (scoring, team stats, leaders, win probability, the game's
// facts) as a view of the open game. It is the game page's own set of cards, fed by the same published game file,
// so it is a reuse, not a rebuild; each card follows the page's Light and Night rules as far as the game page's
// own cards do (the cards still drawn with fixed dark colors are the ones to convert next).
// ─────────────────────────────────────────────────────────────────────────────

export const BentoSummaryCard = ({ game }) => {
  const meta = game?.metadata ?? {};
  const season = Number(meta.season) || Number(game?.season) || 2025;
  const { players: playerSeasons = [] } = useAllPlayersByYear(season);
  // Season before, for headshots: the current roster's image URLs can be placeholders.
  const { players: priorPlayerSeasons = [] } = useAllPlayersByYear(Number(season) - 1);
  const { data: leagueAvg } = useLeagueAverages(season);

  const awayId = game?.away_team?.team_id ?? game?.away_team?.id ?? meta.away_team?.team_id ?? meta.away_team?.id ?? meta.away_team ?? "";
  const homeId = game?.home_team?.team_id ?? game?.home_team?.id ?? meta.home_team?.team_id ?? meta.home_team?.id ?? meta.home_team ?? "";

  return (
    <Box w="full" bg="bg.primary">
      <PageShell embedded bleed>
        <SummaryTab
          game={game}
          awayId={awayId}
          homeId={homeId}
          meta={meta}
          teamBox={game?.team_box ?? {}}
          teamStats={game?.team_stats}
          advancedTeam={game?.advanced_team ?? {}}
          teamEntries={Object.entries(game?.individual_stats ?? {})}
          playerSeasons={playerSeasons}
          priorPlayerSeasons={priorPlayerSeasons}
          leagueAvg={leagueAvg}
          productionScores={game?.production_scores ?? {}}
          driveSummary={game?.drive_summary ?? []}
          plays={game?.play_by_play ?? []}
        />
      </PageShell>
    </Box>
  );
};

export default BentoSummaryCard;
