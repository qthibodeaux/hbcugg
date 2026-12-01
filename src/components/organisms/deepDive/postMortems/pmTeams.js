import { CoverPoster } from "./coverPoster";
import { SeasonPoster, GamesPoster } from "./seasonPosters";
import { PassingPoster, ReceivingPoster, RushingPoster } from "./offensePosters";
import { RushDefensePoster, PassDefensePoster, SpecialTeamsPoster } from "./defensePosters";
import { DrivesPoster, OutlookPoster } from "./outlookPosters";
import { QuarterbacksPoster, ReceiversPoster, BallCarriersPoster, DefensivePlayersPoster } from "./playerPosters";
import MSU from "../../../../data/postmortems/meacmsu.json";
import HU from "../../../../data/postmortems/meachu.json";
import FAMU from "../../../../data/postmortems/swacfamu.json";
import MVSU from "../../../../data/postmortems/swacmvsu.json";
import { FamuParker, FamuGround, FamuDefense, FamuKicking, rivalPoster } from "./famuFeatures";
import { MvsuTwo, MvsuBrown, MvsuDefense, MvsuKicks } from "./mvsuFeatures";
import { MagGames, MagPassing, MagQuarterbacks, MagReceiving, MagRushing, MagRushDefense, MagPassDefense, MagSpecialTeams } from "./magazinePages";
import { PassingTeamPage, ReceivingTeamPage, RushingTeamPage, RushDefenseTeamPage, PassDefenseTeamPage, SpecialTeamsTeamPage, SpecialTeamsPlayersPage, BigGamesPage, PenaltiesPage } from "./unitPages";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: the teams, worst rated first. Each team is its data file plus the few things only that team has
// (the cover's headline, lines and photos; the turning point on Game by Game). The posters are the same for every team; what
// each one shows comes from the team's data. Morgan (#18) and Howard (#17) so far.
// ─────────────────────────────────────────────────────────────────────────────

export const PM_POSTERS = [
  { id: "cover", chip: "Cover", Poster: CoverPoster },
  { id: "season", chip: "Season", Poster: SeasonPoster },
  { id: "games", chip: "Game by Game", Poster: GamesPoster },
  { id: "passing", chip: "Passing", Poster: PassingPoster },
  { id: "quarterbacks", chip: "QB Rankings", Poster: QuarterbacksPoster },
  { id: "receiving", chip: "Receiving", Poster: ReceivingPoster },
  { id: "receivers", chip: "Receivers", Poster: ReceiversPoster },
  { id: "rushing", chip: "Rushing", Poster: RushingPoster },
  { id: "ball-carriers", chip: "Rushers", Poster: BallCarriersPoster },
  { id: "rush-defense", chip: "Rush Defense", Poster: RushDefensePoster },
  { id: "pass-defense", chip: "Pass Defense", Poster: PassDefensePoster },
  { id: "defensive-players", chip: "Defensive Players", Poster: DefensivePlayersPoster },
  { id: "special-teams", chip: "Special Teams", Poster: SpecialTeamsPoster },
  { id: "drives", chip: "Drives, Downs, Discipline", Poster: DrivesPoster },
  { id: "outlook", chip: "Year Over Year", Poster: OutlookPoster },
  // Features: one team's own story pages. A team lists the ones it uses in `pages`.
  // The magazine pages (FAMU, Valley and after): a team page and a players page per unit.
  { id: "mag-games", chip: "Game by Game", Poster: MagGames },
  { id: "mag-passing", chip: "Passing", Poster: MagPassing },
  { id: "mag-qbs", chip: "Quarterbacks", Poster: MagQuarterbacks },
  { id: "mag-receiving", chip: "Receiving", Poster: MagReceiving },
  { id: "mag-rushing", chip: "Rushing and the Line", Poster: MagRushing },
  { id: "mag-rushd", chip: "Rush Defense", Poster: MagRushDefense },
  { id: "mag-passd", chip: "Pass Defense", Poster: MagPassDefense },
  { id: "mag-st", chip: "Special Teams", Poster: MagSpecialTeams },
  { id: "big-games", chip: "Big Games", Poster: BigGamesPage },
  { id: "pass-team", chip: "Passing vs the 18", Poster: PassingTeamPage },
  { id: "recv-team", chip: "Receiving vs the 18", Poster: ReceivingTeamPage },
  { id: "rush-team", chip: "Rushing vs the 18", Poster: RushingTeamPage },
  { id: "rushd-team", chip: "Rush Defense vs the 18", Poster: RushDefenseTeamPage },
  { id: "passd-team", chip: "Pass Defense vs the 18", Poster: PassDefenseTeamPage },
  { id: "st-team", chip: "Special Teams vs the 18", Poster: SpecialTeamsTeamPage },
  { id: "st-players", chip: "Special Teams Players", Poster: SpecialTeamsPlayersPage },
  { id: "penalties", chip: "Penalties", Poster: PenaltiesPage },
  { id: "famu-parker", chip: "Quarterback", Poster: FamuParker },
  { id: "famu-ground", chip: "Rushing", Poster: FamuGround },
  { id: "famu-defense", chip: "Defense", Poster: FamuDefense },
  { id: "famu-kicking", chip: "Special Teams", Poster: FamuKicking },
  { id: "famu-rivals", chip: "vs Valley", Poster: rivalPoster() },
  { id: "mvsu-two", chip: "Ratings", Poster: MvsuTwo },
  { id: "mvsu-brown", chip: "Comebacks", Poster: MvsuBrown },
  { id: "mvsu-defense", chip: "Defense", Poster: MvsuDefense },
  { id: "mvsu-kicks", chip: "Special Teams", Poster: MvsuKicks },
  { id: "mvsu-rivals", chip: "vs FAMU", Poster: rivalPoster() },
];

// Morgan and Howard: the first two issues, built before the features, on the shared pages.
const SHARED = ["cover", "season", "games", "passing", "quarterbacks", "receiving", "receivers", "rushing", "ball-carriers", "rush-defense", "pass-defense", "defensive-players", "special-teams", "drives", "outlook"];

export const PM_TEAMS = [
  {
    id: "meacmsu", data: MSU, pages: SHARED,
    cfg: {
      // The cover: the backend's title, the team's photos (public/pics/msu), and four lines from inside the issue.
      cover: {
        headline: "A Defense to Build On",
        issue: "Issue 1 of 18",
        photo: "/pics/msu/Untitled.jpg",
        cutout: "/pics/msu/qb_cutout_fixed.png",
        // Positive lines only.
        lines: [
          { value: `#${MSU.season_summary.rating.defense.now_rank}`, text: "Defense in the league, top 5 two years running" },
          { value: "5-1", text: "The start: five wins in the first six games" },
          { value: "#1", text: "Offense in the two minute drill" },
          { value: `${Math.round(MSU.outlook.find((o) => o.group.startsWith("Underclass")).scrimmage.share * 100)}%`, text: "Of the yards come from players who can return" },
        ],
      },
      // Game by Game: a callout on the game that turned the season, with the record before and after it.
      turn: {
        game: "humsu26",
        label: "Turning point",
        text: "Led 20 to 6 with 13:26 left and a 96% win chance. Lost in OT on Ben Chandler IV's 87 yard pick six.",
      },
    },
  },
  {
    id: "meachu", data: HU, pages: SHARED,
    cfg: {
      // The cover: the sideline portrait (public/pics/hu/hu2.jpg) full bleed; he stands left, so the lines go right.
      cover: {
        headline: "Winning the Field",
        issue: "Issue 2 of 18",
        photo: "/pics/hu/hu2.jpg",
        photoPosition: "center 20%",
        subject: true,
        linesSide: "right",
        // Positive lines only.
        lines: [
          { value: "#1", text: "In field position margin" },
          { value: "87", text: "Yards on Ben Chandler IV's pick six to beat Morgan in OT" },
          { value: `${HU.players.lines.rushing.find((r) => r.player === "Billy Roberson II")?.yds ?? ""}`, text: "Rushing yards for Billy Roberson II" },
          { value: `${Math.round(HU.outlook.find((o) => o.group.startsWith("Underclass")).scrimmage.share * 100)}%`, text: "Of the yards come back next year" },
        ],
      },
      turn: {
        game: "humsu26",
        label: "Turning point",
        text: "Down 20 to 6 with 13:26 left. Isaiah Freeman led two touchdown drives, and Ben Chandler IV's 87 yard pick six won it in OT.",
      },
    },
  },
  {
    // FAMU (#16), 17 pages: the magazine structure (magazinePages.js), a team page and a players page per unit.
    id: "swacfamu", data: FAMU,
    pages: ["cover", "season", "mag-games", "mag-passing", "mag-qbs", "mag-receiving", "receivers", "mag-rushing", "ball-carriers", "mag-rushd", "mag-passd", "defensive-players", "mag-st", "st-players", "drives", "penalties", "outlook"],
    cfg: {
      // Game by Game: moments for the game of the year (the data picks the Bama State comeback from 4%).
      feature: {
        game: "famuasu26",
        moments: [
          { t: 2291, team: "swacasu", when: "Q3 6:49", text: "Omari Russell returns a Parker interception for a touchdown: 24 to 14." },
          { t: 2927, team: "swacfamu", when: "Q4 11:13 · 2nd and 23", text: "Parker hits Armand Burris for 88 yards. The extra point is blocked." },
          { t: 3237, team: "swacfamu", when: "Q4 6:03 · 3rd and 7", text: "Burris again for the go ahead touchdown, and the two point pass: 28 to 27." },
          { end: true, team: "swacfamu", when: "Q4 0:00", text: "Isiah Davis blocks a 47 yard field goal as time runs out." },
        ],
      },
      cover: {
        headline: "The Freshman",
        issue: "Issue 3 of 18",
        photo: "/pics/famu/famu.jpg",
        cutout: "/pics/famu/famu_cutout.png",
        cutoutBox: { w: "56rem", h: "34rem", right: "-1rem", bottom: "27rem" },
        lines: [
          { value: (FAMU.players.qbs[0]?.yds ?? 0).toLocaleString(), text: "Passing yards for freshman Armond Parker" },
          { value: "#2", text: "Receiving yards allowed per game" },
          { value: "51,345", text: "Fans for the Florida Classic win over Bethune" },
          { value: "#2", text: "Net punting in the league" },
        ],
      },
    },
  },
  {
    // Valley (#15), 18 pages: the same magazine structure plus Ratings (SP+ and our rating disagree on its season).
    id: "swacmvsu", data: MVSU,
    pages: ["cover", "season", "mag-games", "mvsu-two", "mag-passing", "mag-qbs", "mag-receiving", "receivers", "mag-rushing", "ball-carriers", "mag-rushd", "mag-passd", "defensive-players", "mag-st", "st-players", "drives", "penalties", "outlook"],
    cfg: {
      // Game by Game: the PVAMU comeback from 3%. Quarterbacks: the TSU comeback from 2%.
      feature: {
        game: "pvamumvsu26",
        moments: [
          { t: 1697, team: "swacmvsu", when: "Q2 1:43 · Down 24 to 0", text: "Josh Brown runs 9 yards for Valley's first touchdown." },
          { t: 2980, team: "swacmvsu", when: "Q4 10:20 · 3rd and 3", text: "Brown runs 62 yards for a touchdown: 21 to 24." },
          { t: 3469, team: "swacmvsu", when: "Q4 2:11", text: "Brown finds Caleb Brownlow for 35 yards, and the kick wins it 28 to 27." },
        ],
      },
      qbMoment: {
        game: "mvsutsu26",
        title: "At TSU: back from 2%",
        moments: [
          { t: 2960, team: "swacmvsu", when: "Q4 10:40 · Down 31 to 17", text: "Brown runs 5 yards for a touchdown." },
          { t: 3318, team: "swacmvsu", when: "Q4 4:42 · 4th and 13", text: "From his own 29, Brown hits Dayvian Bluitt for 71 yards." },
          { t: 3558, team: "swacmvsu", when: "Q4 0:42", text: "Brown runs 16 yards for the win, 38 to 34." },
        ],
      },
      cover: {
        headline: "Never Out of It",
        issue: "Issue 4 of 18",
        photo: "/pics/valley/valley1.jpg",
        cutout: "/pics/valley/valley123_cutout.png",
        cutoutBox: { w: "56rem", h: "38rem", right: "-3rem", bottom: "26rem" },
        lines: [
          { value: `#${MVSU.season_summary.rating.defense.now_rank}`, text: "Defense in the 18, up from #7" },
          { value: "2%", text: "The win chance Josh Brown came back from at TSU" },
          { value: "#2", text: "Runs stuffed at zero or a loss" },
          { value: `${Math.round(MVSU.outlook.find((o) => o.group.startsWith("Underclass")).scrimmage.share * 100)}%`, text: "Of the yards come back next year" },
        ],
      },
    },
  },
];
