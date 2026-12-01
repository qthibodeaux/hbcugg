import { Image } from "@chakra-ui/react";
import {
  BannerDropdown,
  BANNER_STRIP_BG,
} from "./BannerControls";
import { StatsScopeBanner, StatsScopeHeading } from "./stats/StatsScopeBanner";

// Team Analytics banner — AgentDesignBible.md §2b, built to match
// StatsBanner and PlayerAnalyticsBanner so the whole Stats section reads as
// one place. Replaces the page's old bare ContentContainer header.
//
// Season is the page's only scope control. Team is NOT here (2026-09-21):
// the team is a sub-selection of the Profile tab — the picker under the
// tiles and the sidebar switcher own it, and Trends follows whatever the
// URL says. Matchup's two teams stay in the tab body: they're arguments to
// that view, not page scope.
//
// Week deliberately does NOT live here. Only one tab is weekly, so week is that
// card's own scope and its control sits on the card (see WeekReviewTab). A
// control that steers exactly one of eight tabs is not page scope.
//
// A control the current tab does not read is dimmed, never removed, so the
// strip never reflows underneath you as you move between tabs.

const GRADIENT = `linear-gradient(115deg, #9333EA 0%, #3B0764 40%, ${BANNER_STRIP_BG} 84%)`;

const Title = ({ logo }) => (
  <StatsScopeHeading title="Team Analytics" ghost="TEAMS">
    {logo && (
      <Image
        src={logo}
        alt=""
        position="absolute"
        right="-38px"
        bottom="-10px"
        w={{ base: "220px", lg: "300px" }}
        opacity={0.18}
        pointerEvents="none"
        zIndex={0}
      />
    )}
  </StatsScopeHeading>
);

const Controls = ({ season, setSeason, seasons, seasonDisabled }) => (
  <BannerDropdown
    label="Season"
    value={String(season)}
    onChange={(v) => setSeason(Number(v))}
    options={seasons.map((y) => ({ value: String(y), label: String(y) }))}
    minW="6rem"
    disabled={seasonDisabled}
    disabledHint="This view spans every season"
  />
);

const TeamAnalyticsBanner = ({ logo, ...controls }) => (
  <StatsScopeBanner gradient={GRADIENT} heading={<Title logo={logo} />}>
    <Controls {...controls} />
  </StatsScopeBanner>
);

export default TeamAnalyticsBanner;
