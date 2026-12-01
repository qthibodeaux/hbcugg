import { GamePreviewScoutA } from "./GamePreviewScoutA";
import { StatsHubContextCardsA } from "./StatsHubContextCardsA";
import { GameCenterContextCardsA } from "./GameCenterContextCardsA";
import { GameBannerMobileA } from "./GameBannerMobileA";
import { PassDefenseSeriesA } from "./PassDefenseSeriesA";
import { FauxAiBentoLabA } from "./FauxAiBentoLabA";
import { GlossaryDefinitionSuccessRateA } from "./GlossaryDefinitionSuccessRateA";
import { GlossaryDefinitionEpaA } from "./GlossaryDefinitionEpaA";

const registry = [
  {
    number: 1717,
    name: "Faux AI Stage - EPA: Real Plays, No Game, Chat (A)",
    agent: "HBCUGG",
    date: "2026-11-22",
    size: "4x8",
    component: GlossaryDefinitionEpaA,
    hideOverlay: true,
  },
  {
    number: 1716,
    name: "Faux AI Stage - Glossary Definition: Success Rate (A)",
    agent: "HBCUGG",
    date: "2026-11-21",
    size: "4x4",
    component: GlossaryDefinitionSuccessRateA,
    hideOverlay: true,
  },
  {
    number: 1715,
    name: "Faux AI Bento - Interactive Game Review Board (A)",
    agent: "HBCUGG",
    date: "2026-11-10",
    size: "4x8",
    component: FauxAiBentoLabA,
    hideOverlay: true,
  },
  {
    number: 1714,
    name: "Team Analytics - Pass Defense Recharts Series",
    agent: "Codex",
    date: "2026-11-03",
    size: "4x8",
    component: PassDefenseSeriesA,
    hideOverlay: true,
  },
  {
    number: 1713,
    name: "Game Preview - Scout (JSU at GSU)",
    agent: "HBCUGG",
    date: "2026-10-07",
    size: "4x8",
    component: GamePreviewScoutA,
    hideOverlay: true,
  },
  {
    number: 1712,
    name: "Stats Hub - Context Cards (11)",
    agent: "HBCUGG",
    date: "2026-10-07",
    size: "4x6",
    component: StatsHubContextCardsA,
    hideOverlay: true,
  },
  {
    number: 1711,
    name: "Game Center Hub - Context Cards (15)",
    agent: "HBCUGG",
    date: "2026-10-04",
    size: "4x8",
    component: GameCenterContextCardsA,
    hideOverlay: true,
  },
  {
    number: 1710,
    name: "Game Page - Banner - Mobile",
    agent: "HBCUGG",
    date: "2026-10-03",
    size: "4x2",
    component: GameBannerMobileA,
    hideOverlay: true,
  },
];

// Diagnostic: Log invalid component types
registry.forEach((entry) => {
  if (typeof entry.component !== "function") {
    // eslint-disable-next-line no-console
    console.warn(
      `[LAB REGISTRY WARNING] Entry #${entry.number} (${entry.name}) has invalid component type:`,
      typeof entry.component,
      entry.component
    );
  }
});

export { registry };
