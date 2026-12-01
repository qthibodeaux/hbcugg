import {
  BannerDropdown,
  BannerSegmentedPills,
  BANNER_STRIP_BG,
} from "../BannerControls";
import { StatsScopeBanner, StatsScopeHeading } from "./StatsScopeBanner";

// Counting-stats banner — same construction as StatsBanner / TeamAnalyticsBanner
// (AgentDesignBible §2b): violet Stats-section gradient, ghost word, title on
// the standard size spec, controls in the strip. Used by /stats/team and
// /stats/player with a different title and control set.
//
// Controls: season dropdown, conference scope pills (All / SWAC / MEAC), and —
// on the player page only — the Offense / Defense side pills that pick which
// tab set is showing, and a Season / Week switch with a week picker (`views`,
// `weekPicker`) for the weekly top performers.

const GRADIENT = `linear-gradient(115deg, #C084FC 0%, #6D28D9 36%, ${BANNER_STRIP_BG} 84%)`;

const CONFERENCES = [
  { value: "all", label: "All" },
  { value: "SWAC", label: "SWAC" },
  { value: "MEAC", label: "MEAC" },
];

const Controls = ({ season, setSeason, seasons, conference, setConference, side, setSide, sides, views, weekPicker }) => (
  <>
    {seasons && (
      <BannerDropdown
        label="Season"
        value={String(season)}
        onChange={(v) => setSeason(Number(v))}
        options={seasons.map((y) => ({ value: String(y), label: String(y) }))}
        minW="6rem"
      />
    )}
    {setConference && <BannerSegmentedPills options={CONFERENCES} value={conference} onChange={setConference} />}
    {sides && <BannerSegmentedPills options={sides} value={side} onChange={setSide} />}
    {views && <BannerSegmentedPills options={views.options} value={views.value} onChange={views.onChange} />}
    {views?.value === "week" && weekPicker && (
      <BannerDropdown
        label="Week"
        value={String(weekPicker.value)}
        onChange={(v) => weekPicker.onChange(Number(v))}
        options={weekPicker.weeks.map((w) => ({ value: String(w), label: String(w) }))}
        minW="5rem"
      />
    )}
  </>
);

const CountingStatsBanner = ({ title, ghost, ...controls }) => (
  <StatsScopeBanner gradient={GRADIENT} heading={<StatsScopeHeading title={title} ghost={ghost} />}>
    <Controls {...controls} />
  </StatsScopeBanner>
);

export default CountingStatsBanner;
