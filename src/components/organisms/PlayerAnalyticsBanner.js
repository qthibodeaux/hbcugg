import { BannerDropdown, BANNER_STRIP_BG } from "./BannerControls";
import { StatsScopeBanner, StatsScopeHeading } from "./stats/StatsScopeBanner";

// Production Player Analytics banner — first production banner built directly
// to the standard locked in AgentDesignBible.md §2b (2026-07-29), no legacy
// pattern to migrate from (this page previously had no banner at all).
// Proven out in the Component Lab as #1503/#1504 before being promoted here.

const DIVISIONS = [
  { value: "all", label: "All Divisions" },
  { value: "swac-west", label: "SWAC West" },
  { value: "swac-east", label: "SWAC East" },
  { value: "meac", label: "MEAC" },
];

const POSITION_POOLS = [
  { value: "all", label: "All Positions" },
  { value: "QB", label: "QB" },
  { value: "RB", label: "RB" },
  { value: "WR", label: "WR" },
  { value: "TE", label: "TE" },
  { value: "OL", label: "OL" },
  { value: "DL", label: "DL" },
  { value: "LB", label: "LB" },
  { value: "DB", label: "DB" },
  { value: "ST", label: "K / P" },
];

const GRADIENT = `linear-gradient(115deg, #A855F7 0%, #4A1372 38%, ${BANNER_STRIP_BG} 82%)`;

const PlayerAnalyticsBanner = ({ division, setDivision, positionPool, setPositionPool }) => (
  <StatsScopeBanner
    gradient={GRADIENT}
    heading={<StatsScopeHeading title="Player Analytics" ghost="ANALYTICS" />}
  >
    <BannerDropdown label="Season" value="2025" options={[{ value: "2025", label: "2025" }]} minW="6rem" />
    <BannerDropdown label="Division" value={division} onChange={setDivision} options={DIVISIONS} minW="9rem" />
    <BannerDropdown label="Position Pool" value={positionPool} onChange={setPositionPool} options={POSITION_POOLS} minW="9rem" />
  </StatsScopeBanner>
);

export default PlayerAnalyticsBanner;
