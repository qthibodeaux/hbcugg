import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { teamLogo, teamShort } from "../../game/export/exportData";
import { SERIF } from "../home/gloryTeam/gloryContent";
import { pickEpaPlays } from "./fauxAiEpaPlays";

const heavy = { fontWeight: "900", fontFamily: "'Inter', system-ui, sans-serif" };
const signed = (value) => `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
const down = (n) => ["", "1st", "2nd", "3rd", "4th"][n];

/** Optional deeper teaching, in place: keeps the current definition and game intact. */
export const EpaFurtherExplanation = ({ lessons = [], compact = false, expandedOnly = false }) => {
  const [isExpanded, setExpanded] = useState(false);
  const expanded = expandedOnly || isExpanded;
  const [selected, setSelected] = useState(null);
  const lesson = lessons.find((item) => item.id === selected) ?? lessons[0];
  if (!lessons.length) return null;
  return (
    <Box borderTop="1px solid" borderColor="line" pt={compact ? "0.75rem" : "1.2rem"}>
      {!expandedOnly && <Box as="button" type="button" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)} border="1px solid" borderColor="brand.500" borderRadius="0.375rem" px={compact ? "0.7rem" : "1.3rem"} py={compact ? "0.4rem" : "0.65rem"} color="text.primary" _hover={{ bg: "bg.raised" }} _focusVisible={{ outline: "2px solid", outlineColor: "brand.400", outlineOffset: "3px" }}>
        <Text {...heavy} fontSize={compact ? "0.75rem" : "1.4rem"}>{expanded ? "Back to the short explanation ↑" : "Explain EPA further →"}</Text>
      </Box>}
      {expanded && (
        <Box mt={compact ? "0.75rem" : "1.2rem"}>
          <Flex gap={compact ? "0.4rem" : "0.7rem"} wrap="wrap" role="group" aria-label="EPA explanation topics">
            {lessons.map((item) => (
              <Box key={item.id} as="button" type="button" aria-pressed={lesson.id === item.id} onClick={() => setSelected(item.id)} px={compact ? "0.55rem" : "0.9rem"} py="0.45rem" borderRadius="0.25rem" border="1px solid" borderColor={lesson.id === item.id ? "brand.500" : "line.strong"} bg={lesson.id === item.id ? "brand.500" : "bg.card"} color={lesson.id === item.id ? "white" : "text.primary"} fontSize={compact ? "0.8rem" : "1.25rem"} fontWeight="700">{item.label}</Box>
            ))}
          </Flex>
          <Text mt={compact ? "0.65rem" : "1rem"} fontFamily={SERIF} fontSize={compact ? "1rem" : "1.75rem"} lineHeight={1.35} color="text.primary">{lesson.text}</Text>
        </Box>
      )}
    </Box>
  );
};

const Situation = ({ label, children }) => (
  <Box>
    <Text {...heavy} fontSize="1rem" color="text.muted" textTransform="uppercase" letterSpacing="0.08em">{label}</Text>
    <Text {...heavy} fontSize="2.1rem" lineHeight={1.15} color="text.primary" mt="0.4rem">{children}</Text>
  </Box>
);

const EpaPlay = ({ play: p, scale }) => {
  const good = p.epa > 0;
  const color = good ? "var(--gg-pos)" : "var(--gg-neg)";
  const width = Math.abs(p.epa) / scale * 48;
  return (
    <Box border="1px solid" borderColor="line.strong" borderRadius="0.4rem" px="1.8rem" py="1.5rem" minW={0}>
      <Flex align="center" gap="0.6rem" mb="0.6rem">
        <Image src={teamLogo(p.offense_team)} alt="" w="1.6rem" h="1.6rem" />
        <Text {...heavy} fontSize="1.15rem" color="text.secondary">{teamShort(p.offense_team)} · {p.quarter > 4 ? "OT" : `Q${p.quarter}`} {p.clock}</Text>
        <Text ml="auto" {...heavy} fontSize="1.3rem" color="text.primary">+{p.yards_gained} yards</Text>
      </Flex>
      <Text fontSize="1.25rem" color="text.secondary" lineHeight={1.3} minH="3.3rem">{p.description}</Text>
      <Grid templateColumns="1fr auto 1fr" gap="1rem" alignItems="center" my="1.2rem">
        <Situation label="Before the snap">{down(p.down)} &amp; {p.distance}</Situation>
        <Text fontSize="2.5rem" color="text.muted">→</Text>
        <Situation label="After the play">{good ? "First down" : `${down(p.down + 1)} & ${p.distance - p.yards_gained}`}</Situation>
      </Grid>
      <Flex align="baseline" gap="0.8rem" mt="0.6rem">
        <Text {...heavy} fontSize="3.5rem" color={color} lineHeight={1} style={{ fontVariantNumeric: "tabular-nums" }}>{signed(p.epa)}</Text>
        <Text {...heavy} fontSize="1.2rem" color={color}>EPA · {good ? "Improved" : "Worsened"}</Text>
      </Flex>
      <Box position="relative" h="1.5rem" mt="1rem" bg="bg.secondary" borderRadius="0.2rem" aria-label={`Offensive EPA: ${signed(p.epa)}`}>
        <Box position="absolute" left="50%" top="-0.25rem" bottom="-0.25rem" w="0.125rem" bg="text.muted" />
        <Box position="absolute" left={good ? "50%" : `${50 - width}%`} w={`${width}%`} h="full" bg={color} />
      </Box>
      <Flex justify="space-between" mt="0.5rem" color="text.muted" fontSize="0.95rem"><Text>Worse for offense</Text><Text>0</Text><Text>Better for offense</Text></Flex>
    </Box>
  );
};

export const EpaDefinitionGraphic = ({ definition, game }) => {
  const plays = useMemo(() => pickEpaPlays(game), [game]);
  const [more, setMore] = useState(false);
  const sameGain = plays.length === 2 && plays[0].yards_gained === plays[1].yards_gained;
  const scale = Math.max(0.01, ...plays.map((p) => Math.abs(p.epa)));
  return (
    <Flex direction="column" flex="1" minH={0} gap="1rem" borderTop="1px solid" borderColor="line" pt="1.2rem">
      <Flex align="baseline" justify="space-between" gap="2rem">
        <Text fontFamily={SERIF} fontSize="2.65rem" fontWeight="700">{sameGain ? "Same gain. Different value." : "The situation gives the gain its value."}</Text>
        <Text fontSize="1.3rem" color="text.secondary">Positive helps the offense · Negative favors the defense</Text>
      </Flex>
      {more ? (
        <Box flex="1"><EpaFurtherExplanation lessons={definition.learnMore} expandedOnly /></Box>
      ) : plays.length === 2 ? (
        <>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.5rem">{plays.map((p) => <EpaPlay key={p.play_id} play={p} scale={scale} />)}</Grid>
          <Text fontSize="1.15rem" color="text.muted">Real plays from this game · Published offensive EPA · Bar lengths share one scale · Down, distance and field position can differ.</Text>
        </>
      ) : (
        <Box flex="1" py="1.8rem">
          <Grid templateColumns="1fr auto 1fr auto 1fr" gap="2rem" alignItems="center">
            <Situation label="Before the snap">A situation with an estimated scoring value</Situation><Text fontSize="3rem">→</Text>
            <Situation label="After the play">A new situation, including any points scored</Situation><Text fontSize="3rem">→</Text>
            <Situation label="Value added">How much did the scoring outlook change?</Situation>
          </Grid>
          <Text fontFamily={SERIF} fontSize="2rem" mt="2rem">For example: gaining five yards on 3rd &amp; 4 earns a first down. Five yards on 3rd &amp; 10 leaves 4th &amp; 5.</Text>
          <Text color="text.muted" fontSize="1.3rem" mt="1rem">Illustrative situations, not model estimates. {game ? "This game has no suitable pair of published EPA examples." : "Open a game to see examples from its published plays."}</Text>
        </Box>
      )}
      <Flex mt="auto" pt="0.8rem" borderTop="1px solid" borderColor="line" align="center" justify="space-between" gap="2rem">
        <Box><Text fontFamily={SERIF} fontSize="1.7rem">EPA = scoring value after − scoring value before</Text><Text color="text.muted" fontSize="1.1rem">Scoring plays include points scored; possession changes keep the original offense’s perspective.</Text></Box>
        <Box as="button" type="button" aria-expanded={more} onClick={() => setMore((value) => !value)} bg="brand.500" color="white" px="1.4rem" py="0.8rem" borderRadius="0.3rem" fontWeight="900" fontSize="1.3rem">{more ? "← Back to examples" : "Explain EPA further →"}</Box>
      </Flex>
    </Flex>
  );
};
