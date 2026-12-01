import { GptPresentationBanner } from "./GptPresentationBanner";
import { useMemo } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { CARD_BG, HAIRLINE } from "../../game/export/PosterChrome";
import { buildHeader, teamMeta, contrast } from "../../game/export/exportData";
import { useColorScheme } from "../../../theme/colorScheme";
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
  const [scheme] = useColorScheme();
  const ticker = (game?.ticker ?? []).filter((row) => row?.label && row?.text);
  const tickerInk = (id) => {
    const colors = teamMeta(id)?.colors;
    const bg = scheme === "light" ? "#ECECF0" : "#1F1F25";
    return [colors?.primary, colors?.secondary].filter(Boolean).sort((a, b) => contrast(b, bg) - contrast(a, bg))[0] ?? "var(--gg-ink)";
  };
  const loop = [...ticker, ...ticker];

  return (
    <Box data-gg-poster="" bg="var(--gg-bg-primary)" color="var(--gg-ink)" px="0" pt="0" pb="0" borderBottom="0.25rem solid" borderBottomColor="var(--gg-ink)">
      <style>{TICKER_CSS}</style>
      <GptPresentationBanner header={exportHeader} label={sectionLabel(section, header)} />

      <Flex gap="0" pt="0" wrap="wrap">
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
              borderRadius="0"
              border="0.125rem solid"
              borderColor={on ? "var(--gg-ink)" : HAIRLINE}
              bg={on ? "var(--gg-ink)" : CARD_BG}
              color={on ? "var(--gg-bg-primary)" : faint(0.78)}
              boxShadow="none"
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
        <Box mt="0" h="3.6rem" bg="bg.raised" overflow="hidden" borderTop="0.125rem solid" borderColor="line.strong">
          <Flex className="faux-ai-banner-ticker" h="full" align="center" gap="3.5rem" w="max-content" style={{ animation: `fauxAiBannerTicker ${TICKER_SECONDS}s linear infinite` }}>
            {loop.map((row, i) => (
              <Flex key={`${row.label}-${i}`} align="baseline" gap="0.75rem" flexShrink={0}>
                <Text fontSize="1.2rem" fontWeight="950" color={row.team_id ? tickerInk(row.team_id) : faint(0.65)} textTransform="uppercase" letterSpacing="0.16em">{String(row.label).toUpperCase()}</Text>
                <Text fontSize="1.5rem" fontWeight="800" color={faint(0.72)} whiteSpace="nowrap">{row.kind === "leader" && /\s(?=\d)/.test(row.text) ? <><Box as="span" color={tickerInk(row.team_id)}>{row.text.split(/\s(?=\d)/)[0]}</Box>{row.text.slice(row.text.split(/\s(?=\d)/)[0].length)}</> : row.text}</Text>
              </Flex>
            ))}
          </Flex>
        </Box>
      )}
    </Box>
  );
};

export default FauxAiGameBanner;
