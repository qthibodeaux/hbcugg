import { CoverPoster, RadarTapePoster, MismatchTugPoster, FieldPositionPoster } from "./matchupPosters";
import { AirWarPoster, GroundHingePoster, TendenciesPoster, DriveAutopsyPoster } from "./attackPosters";
import { Week10Poster, AamuDefenseTestPoster, MidseasonShiftsPoster, PvLockdownPoster, CommonLookAlikesPoster } from "./rematchPosters";
import { GamePlansPoster, PathsBreakingPoster, StarsHonorsPoster, RedTeamLedgerPoster } from "./gamedayPosters";

export const CHAMP_V2_GROUPS = [
  {
    id: "matchup",
    label: "The Matchup",
    posters: [
      { id: "cover", chip: "Title card", Poster: CoverPoster },
      { id: "radar-tape", chip: "Radar & tape", Poster: RadarTapePoster },
      { id: "mismatch-tug", chip: "Mismatch tug", Poster: MismatchTugPoster },
      { id: "field-position", chip: "Field & kicks", Poster: FieldPositionPoster },
    ],
  },
  {
    id: "attack",
    label: "Where to Attack",
    posters: [
      { id: "air-war", chip: "Through the air", Poster: AirWarPoster },
      { id: "ground-hinge", chip: "Ground hinge", Poster: GroundHingePoster },
      { id: "tendencies", chip: "Self scout", Poster: TendenciesPoster },
      { id: "drive-autopsy", chip: "Why drives die", Poster: DriveAutopsyPoster },
    ],
  },
  {
    id: "rematch",
    label: "Rematch & Truth",
    posters: [
      { id: "week10", chip: "Week 10", Poster: Week10Poster },
      { id: "aamu-defense", chip: "AAMU defense", Poster: AamuDefenseTestPoster },
      { id: "midseason-shifts", chip: "Midseason shifts", Poster: MidseasonShiftsPoster },
      { id: "pv-lockdown", chip: "PV last 4", Poster: PvLockdownPoster },
      { id: "common-foes", chip: "Common foes", Poster: CommonLookAlikesPoster },
    ],
  },
  {
    id: "gameday",
    label: "Game Day & Verdict",
    posters: [
      { id: "game-plans", chip: "Two game plans", Poster: GamePlansPoster },
      { id: "paths-breaking", chip: "Paths & hinges", Poster: PathsBreakingPoster },
      { id: "stars-honors", chip: "Stars & All-SWAC", Poster: StarsHonorsPoster },
      { id: "red-team-ledger", chip: "Red team & ledger", Poster: RedTeamLedgerPoster },
    ],
  },
];
