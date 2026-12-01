import { useMemo } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { PosterBanner, CARD_BG, HAIRLINE } from "../../game/export/PosterChrome";
import { buildHeader } from "../../game/export/exportData";
import { buildTickerItems } from "../../molecules/game/scoreboard/scoreboardModel";
import { GAME_SECTIONS, sectionLabel } from "./fauxAiGameSection";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Game banner: the banner over a game on the stage, drawn as the game export's 16:9 slides draw
// theirs (the export's own `PosterBanner`: both teams with their logo watermarks, the score, FINAL and the margin,
// HBCUGG and the current section's name in the middle). It follows Light and Night through the poster variables.
//
// Under it, the buttons that are the game's sections (Summary, Scoring, Team Stats, Advanced Stats, Drives, and a
// Players button for each team), then a slow, neutral ticker (theme colors only, never a team's or the brand's).
// Going back to the week is the path rail's job, so there is no back button. Sized for presenting.
//
// Laid out at the slide's width (120rem); the scene scales it to the frame.
// ─────────────────────────────────────────────────────────────────────────────

const TICKER_SECONDS = 70;
const TICKER_CSS = `
  @keyframes fauxAiBannerTicker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  @media (prefers-reduced-motion: reduce) { .faux-ai-banner-ticker { animation: none !important; } }
`;
const faint = (a) => `rgba(var(--gg-fg), calc(${a} + var(--gg-faint-boost, 0)))`;

export const FauxAiGameBanner = ({ header, game, section = "summary", onSection }) => {
  const exportHeader = useMemo(() => buildHeader(game), [game]);
  const buttons = [
    // Summary is the title screen now; the rail and Back lead to it, so it has no button here.
    ...GAME_SECTIONS.filter((x) => x.id !== "summary" && (x.id !== "drives" || header.hasDrives)),
    { id: "away", label: `${header.away.shortName} Players` },
    { id: "home", label: `${header.home.shortName} Players` },
  ];
  const ticker = buildTickerItems(game);
  const loop = [...ticker, ...ticker];

  return (
    <Box data-gg-poster="" bg="var(--gg-bg-primary)" color="var(--gg-ink)" px="1.75rem" pt="1.25rem" pb="0">
      <style>{TICKER_CSS}</style>
      <PosterBanner header={exportHeader} label={sectionLabel(section, header)} />

      <Flex gap="0.75rem" pt="1rem" wrap="wrap">
        {buttons.map((v) => {
          const on = section === v.id;
          return (
            <Box
              key={v.id}
              as="button"
              type="button"
              onClick={() => onSection?.(v.id)}
              aria-pressed={on}
              px="1.75rem"
              py="0.7rem"
              borderRadius="0.75rem"
              border="0.0625rem solid"
              borderColor={on ? "var(--gg-ink)" : HAIRLINE}
              bg={on ? "var(--gg-ink)" : CARD_BG}
              color={on ? "var(--gg-bg-primary)" : faint(0.78)}
              boxShadow={on ? "none" : "var(--gg-poster-shadow)"}
              fontSize="1.3rem"
              fontWeight="950"
              textTransform="uppercase"
              letterSpacing="0.1em"
              _hover={on ? undefined : { color: "var(--gg-ink)" }}
            >
              {v.label}
            </Box>
          );
        })}
      </Flex>

      {loop.length > 0 && (
        <Box mt="1rem" h="2rem" overflow="hidden" borderTop="0.0625rem solid" borderBottom="0.0625rem solid" borderColor={HAIRLINE}>
          <Flex className="faux-ai-banner-ticker" h="full" align="center" gap="3.5rem" w="max-content" style={{ animation: `fauxAiBannerTicker ${TICKER_SECONDS}s linear infinite` }}>
            {loop.map(([label, value], i) => (
              <Flex key={`${label}-${i}`} align="baseline" gap="0.75rem" flexShrink={0}>
                <Text fontSize="0.9rem" fontWeight="950" color={faint(0.45)} textTransform="uppercase" letterSpacing="0.16em">{label}</Text>
                <Text fontSize="1.1rem" fontWeight="800" color={faint(0.72)} whiteSpace="nowrap">{value}</Text>
              </Flex>
            ))}
          </Flex>
        </Box>
      )}
    </Box>
  );
};

export default FauxAiGameBanner;
