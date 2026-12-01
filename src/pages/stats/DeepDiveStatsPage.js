import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PageShell from "../../components/layouts/PageShell";
import CountingStatsBanner from "../../components/organisms/stats/CountingStatsBanner";
import { ReceiverDeepDive } from "../../components/organisms/deepDive/receivers/ReceiverDeepDive";
import { MondayRecap } from "../../components/organisms/deepDive/mondayRecap/MondayRecap";
import { PlayerSpotlight } from "../../components/organisms/deepDive/playerSpotlight/PlayerSpotlight";
import { SpecialTeams } from "../../components/organisms/deepDive/specialTeams/SpecialTeams";
import { QuarterbackDive } from "../../components/organisms/deepDive/quarterbacks/QuarterbackDive";
import { FinalStretch } from "../../components/organisms/deepDive/finalStretch/FinalStretch";
import { MapsDive } from "../../components/organisms/deepDive/maps/MapsDive";
import { BayouDive } from "../../components/organisms/deepDive/bayou/BayouDive";
import { RECAP_GROUPS } from "../../components/organisms/deepDive/bayou/recapPosters";
import { PostMortemDive } from "../../components/organisms/deepDive/postMortems/PostMortemDive";
import { CHAMP_GROUPS } from "../../components/organisms/deepDive/champ/champPosters";
import { ChampV2Dive } from "../../components/organisms/deepDive/champV2/ChampV2Dive";

const BayouRecap = () => <BayouDive groups={RECAP_GROUPS} slug="bayou-classic-recap" />;
// Same frame (chips, zoomed preview, export) with the championship's posters.
const SwacChampionship = () => <BayouDive groups={CHAMP_GROUPS} slug="swac-championship" />;

// ─────────────────────────────────────────────────────────────────────────────
// DEEP DIVE — /stats/deep-dive, /stats/deep-dive/:subject, /swac-championship
//
// One subject at a time, told through posters for export: charts, infographics,
// tables and team grids. Supports direct URLs per subject and a dedicated
// standalone route for sharing (/swac-championship).
// ─────────────────────────────────────────────────────────────────────────────

const SUBJECTS = [
  { value: "swac-championship-v2", label: "SWAC Championship V2", ghost: "TITLE", View: ChampV2Dive },
  { value: "swac-championship", label: "SWAC Championship", ghost: "TITLE", View: SwacChampionship },
  { value: "receivers", label: "Receivers", ghost: "RECEIVERS", View: ReceiverDeepDive },
  { value: "monday", label: "Monday Recap", ghost: "MONDAY", View: MondayRecap },
  { value: "player-spotlight", label: "Player Spotlight", ghost: "SPOTLIGHT", View: PlayerSpotlight },
  { value: "special-teams", label: "Special Teams", ghost: "SPECIAL", View: SpecialTeams },
  { value: "quarterbacks", label: "Quarterbacks", ghost: "QBS", View: QuarterbackDive },
  { value: "final-stretch", label: "Final Stretch", ghost: "STRETCH", View: FinalStretch },
  { value: "maps", label: "Maps", ghost: "MAPS", View: MapsDive },
  { value: "bayou-classic", label: "Bayou Classic", ghost: "BAYOU", View: BayouDive },
  { value: "bayou-recap", label: "Bayou Classic Recap", ghost: "BAYOU", View: BayouRecap },
  { value: "post-mortems", label: "Post Mortems", ghost: "POST MORTEM", View: PostMortemDive },
];

const DeepDiveStatsPage = ({ forcedSubject = null }) => {
  const { subject: urlSubject } = useParams();
  const navigate = useNavigate();
  const matchedUrl = SUBJECTS.find((s) => s.value === (forcedSubject ?? urlSubject));
  const [picked, setPicked] = useState(matchedUrl?.value ?? SUBJECTS[0].value);

  const activeValue = forcedSubject ?? matchedUrl?.value ?? picked;
  const current = SUBJECTS.find((s) => s.value === activeValue) ?? SUBJECTS[0];
  const { View } = current;

  const handleSelect = (next) => {
    setPicked(next);
    if (urlSubject) {
      navigate(`/stats/deep-dive/${next}`, { replace: true });
    }
  };

  return (
    <PageShell listContent={<View />}>
      <PageShell.Slot cols={4}>
        <CountingStatsBanner
          title={forcedSubject ? "SWAC Championship" : "Deep Dive"}
          ghost={current.ghost}
          views={forcedSubject ? undefined : { options: SUBJECTS.map(({ value, label }) => ({ value, label })), value: current.value, onChange: handleSelect }}
        />
      </PageShell.Slot>
    </PageShell>
  );
};

export default DeepDiveStatsPage;
