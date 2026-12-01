import { useState } from "react";
import { Box, Flex } from "@chakra-ui/react";
import { FauxAiFit } from "../fauxAiBento/FauxAiFit";
import { FauxAiDefinitionSlide, FauxAiDefinitionCard, DefinitionLinks } from "../fauxAiBento/FauxAiDefinition";
import fixture from "./fauxAiBentoFixture.json";

// ─────────────────────────────────────────────────────────────────────────────
// Glossary definition on the Faux AI stage (lab, variant A): the production slide and chat card, fed with a
// DRAFT definition that uses the rich text the words side can write (emphasis, links to other terms, a tiered
// rule as a list). Plays come from the AAMU at PVAMU fixture (2026 Week 10).
// The wording here is a placeholder; the real copy comes from the glossary.
// ─────────────────────────────────────────────────────────────────────────────

const DRAFT = {
  id: "success-rate",
  term: "Success Rate",
  short: "SR%",
  sides: "offense · defense allowed",
  body: [
    "The share of an offense's plays that keep it **on schedule**: each play has to gain a set part of the [[line-to-gain|yards to go]] for its down.",
    { list: [
      { label: "1st down", text: "**50%** of the yards to go" },
      { label: "2nd down", text: "**70%** of the yards to go" },
      { label: "3rd & 4th down", text: "**100%**: a [[first-down|first down]] or a touchdown" },
    ] },
  ],
  math: { num: "successful plays", den: "eligible plays" },
  examples: ["On 1st & 10, a gain of **5 yards** is a success.", "On 3rd & 4, a gain of **3 yards** is not."],
};

const LINKS = { has: () => true, open: () => {}, label: (id) => id.replace(/-/g, " ") };

export const GlossaryDefinitionSuccessRateA = () => {
  const [view, setView] = useState("stage");
  return (
    <DefinitionLinks.Provider value={LINKS}>
      <Box position="relative" w="100%" h="100%" minH="30rem" bg="bg.secondary" overflow="hidden">
        {view === "stage" ? (
          <FauxAiFit><FauxAiDefinitionSlide definition={DRAFT} game={fixture} /></FauxAiFit>
        ) : (
          <Flex p="1.5rem" justify="center"><FauxAiDefinitionCard definition={DRAFT} onPresent={() => setView("stage")} /></Flex>
        )}
        <Flex position="absolute" top="0.5rem" right="0.5rem" gap="0.35rem" zIndex={5}>
          {["stage", "chat"].map((v) => (
            <Box key={v} as="button" type="button" onClick={() => setView(v)} bg={view === v ? "brand.500" : "bg.card"} color={view === v ? "white" : "text.secondary"} borderRadius="0.25rem" px="0.5rem" py="0.15rem" fontSize="0.65rem" fontWeight="900" letterSpacing="0.08em" textTransform="uppercase">
              {v}
            </Box>
          ))}
          <Box bg="bg.card" color="text.muted" borderRadius="0.25rem" px="0.5rem" py="0.15rem" fontSize="0.65rem" fontWeight="900" letterSpacing="0.08em">DRAFT WORDING</Box>
        </Flex>
      </Box>
    </DefinitionLinks.Provider>
  );
};
