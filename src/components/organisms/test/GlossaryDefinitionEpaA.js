import { Box, Flex } from "@chakra-ui/react";
import { FauxAiDefinitionCard, FauxAiDefinitionScene } from "../fauxAiBento/FauxAiDefinition";
import fixture from "./fauxAiBentoFixture.json";

// EPA audition: real published plays, plus the no-game and compact chat states.
// The live glossary supplies copy; this lab uses a local explanation with real fixture data.
const DEFINITION = {
  id: "expected-points-added", term: "Expected Points Added", short: "EPA",
  explanation: "EPA measures how much a play improves or worsens the offense’s scoring outlook. Expected Points is the estimated scoring value of a situation; EPA measures how it changes because of the play.",
  math: { expr: "EP after − EP before" },
  examples: ["Gaining yards can still lose value when the offense uses a down without gaining enough."],
  learnMore: [
    { id: "baseline", label: "Where do Expected Points come from?", text: "A model estimates the scoring value of a situation using historical football data. Down, distance and field position help describe the situation. The value is an expectation, not points already scored." },
    { id: "gains", label: "Why can gaining yards lose value?", text: "A gain can leave the offense facing a more difficult next down. On third down, falling short means the offense now faces fourth down. The actual EPA depends on the full situation." },
    { id: "defense", label: "How do I read defensive EPA?", text: "For defensive EPA allowed, lower is better: negative means the opposing offense lost scoring value. Always check the metric label and its sign convention." },
  ],
};

export const GlossaryDefinitionEpaA = () => (
  <Flex direction="column" w="full" h="full" gap="1rem">
    <Box position="relative" aspectRatio="16 / 9" flexShrink={0}><FauxAiDefinitionScene definition={DEFINITION} game={fixture} /></Box>
    <Box position="relative" aspectRatio="16 / 9" flexShrink={0}><FauxAiDefinitionScene definition={DEFINITION} /></Box>
    <FauxAiDefinitionCard definition={DEFINITION} />
  </Flex>
);
