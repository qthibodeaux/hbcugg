import { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { FauxAiDefinitionScene } from "./FauxAiDefinition";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Quick Definition Slide-Over Drawer.
//
// Slides in from the right edge of the presentation stage when a stat term (e.g. Expected Points Added,
// Success Rate, EPA / Play) is clicked on a game screen, and slides back out smoothly on Close.
// ─────────────────────────────────────────────────────────────────────────────

const DRAWER_CSS = `
  @keyframes gptDefSlideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
  @keyframes gptDefSlideOut { from { transform: translateX(0); } to { transform: translateX(100%); } }
  .gpt-def-drawer-in { animation: gptDefSlideIn 0.24s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .gpt-def-drawer-out { animation: gptDefSlideOut 0.22s cubic-bezier(0.4, 0, 1, 1) both; }
  @media (prefers-reduced-motion: reduce) {
    .gpt-def-drawer-in, .gpt-def-drawer-out { animation: none; }
  }
`;

const caps = { textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: "950" };

export const FauxAiGptDefinitionDrawer = ({ definition, game, onClose }) => {
  const [closing, setClosing] = useState(false);
  if (!definition) return null;

  const handleClose = () => {
    if (closing) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      onClose?.();
      return;
    }
    setClosing(true);
  };

  return (
    <Box position="absolute" inset={0} zIndex={25} overflow="hidden">
      <style>{DRAWER_CSS}</style>
      {/* Full-stage slide-in / slide-out panel covering the entire variable presentation area */}
      <Flex
        className={closing ? "gpt-def-drawer-out" : "gpt-def-drawer-in"}
        onAnimationEnd={() => { if (closing) onClose?.(); }}
        direction="column"
        position="absolute"
        inset={0}
        w="100%"
        h="100%"
        bg="bg.primary"
        borderLeft="0.25rem solid"
        borderColor="brand.500"
        overflow="hidden"
      >
        <Flex
          align="center"
          justify="space-between"
          gap="0.75rem"
          px="1.25rem"
          py="0.55rem"
          bg="bg.raised"
          borderBottom="0.125rem solid"
          borderColor="line.strong"
          flexShrink={0}
        >
          <Flex align="center" gap="0.6rem" minW={0}>
            <Box w="0.5rem" h="0.5rem" borderRadius="full" bg="brand.500" flexShrink={0} />
            <Text {...caps} fontSize="0.85rem" color="text.secondary" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
              Definition · {definition.term}
            </Text>
          </Flex>
          <Box
            as="button"
            type="button"
            onClick={handleClose}
            px="0.85rem"
            py="0.35rem"
            bg="brand.500"
            color="white"
            borderRadius="0"
            cursor="pointer"
            flexShrink={0}
            _hover={{ bg: "brand.600" }}
          >
            <Text {...caps} fontSize="0.75rem" color="white">Close ×</Text>
          </Box>
        </Flex>
        <Box position="relative" flex="1" minH={0} overflow="hidden">
          <FauxAiDefinitionScene key={`drawer:${definition.id}`} definition={definition} game={game} />
        </Box>
      </Flex>
    </Box>
  );
};

export default FauxAiGptDefinitionDrawer;
