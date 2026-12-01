import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { teamLogo, teamShort } from "../../game/export/exportData";
import { SERIF } from "../home/gloryTeam/gloryContent";
import { pickEpaPlays } from "./fauxAiEpaPlays";

const heavy = { fontWeight: "900", fontFamily: "'Inter', system-ui, sans-serif" };
const tab = { fontVariantNumeric: "tabular-nums" };
const signed = (value) => `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
const signedPct = (value) => `${value > 0 ? "+" : ""}${(value * 100).toFixed(1)}%`;
const down = (n) => ["", "1st", "2nd", "3rd", "4th"][n];

const formatSpot = (absYard, offenseId, defenseId) => {
  if (!Number.isFinite(Number(absYard))) return null;
  const y = Math.round(Number(absYard));
  if (y === 50) return "50 yd line";
  if (y < 50) return `${teamShort(offenseId)} ${y}`;
  return `${teamShort(defenseId)} ${100 - y}`;
};

const cleanPlayText = (p) => {
  const raw = String(p.description ?? "").split(/ for | incomplete| pass INTERCEPTED|,| \(/)[0].trim();
  const clean = raw.replace(/\b[A-Z]\.\s*/g, "").replace(/\s+/g, " ").trim();
  const yds = Number.isFinite(p.yards_gained) ? p.yards_gained : null;
  const passMatch = clean.match(/^(.+?)\s+(?:pass\s+)?to\s+(.+)$/i);
  if (passMatch) return yds != null ? `${passMatch[1].trim()} ${yds} yd pass to ${passMatch[2].trim()}` : `${passMatch[1].trim()} pass to ${passMatch[2].trim()}`;
  const rushMatch = clean.match(/^(.+?)\s+rush\b/i);
  if (rushMatch) return yds != null ? `${rushMatch[1].trim()} ${yds} yd rush` : `${rushMatch[1].trim()} rush`;
  return p.description;
};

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

const Situation = ({ label, sub = null, children }) => (
  <Box>
    <Text {...heavy} fontSize="0.95rem" color="text.muted" textTransform="uppercase" letterSpacing="0.08em">{label}</Text>
    <Text {...heavy} fontSize="2.1rem" lineHeight={1.15} color="text.primary" mt="0.3rem">{children}</Text>
    {sub && <Text fontSize="1.05rem" fontWeight="800" color="text.secondary" mt="0.2rem" style={tab}>{sub}</Text>}
  </Box>
);

const EpaPlay = ({ play: p, scale, game }) => {
  const good = p.epa > 0;
  const color = good ? "var(--gg-pos)" : "var(--gg-neg)";
  const width = Math.abs(p.epa) / scale * 48;

  const yardBefore = Number.isFinite(Number(p.yardline_absolute ?? p.spot?.absolute)) ? Number(p.yardline_absolute ?? p.spot?.absolute) : null;
  const yardAfter = Number.isFinite(Number(p.yardline_after_absolute))
    ? Number(p.yardline_after_absolute)
    : (yardBefore != null && Number.isFinite(Number(p.yards_gained)) ? yardBefore + Number(p.yards_gained) : null);
  const spotBefore = yardBefore != null ? `${formatSpot(yardBefore, p.offense_team, p.defense_team)} · ${100 - Math.round(yardBefore)} to TD` : null;
  const spotAfter = yardAfter != null ? `${formatSpot(yardAfter, p.offense_team, p.defense_team)} · ${100 - Math.round(yardAfter)} to TD` : null;

  const awayId = game?.away_team?.team_id;
  const homeId = game?.home_team?.team_id;
  const scoreText = awayId && homeId && p.score_away_after != null && p.score_home_after != null
    ? `${teamShort(awayId)} ${p.score_away_after} · ${teamShort(homeId)} ${p.score_home_after}`
    : null;

  const tl = game?.win_probability?.timeline ?? [];
  const ti = tl.findIndex((t) => t.play_id === p.play_id);
  const isHomeOffense = p.offense_team === homeId;
  const wpOf = (entry) => (entry && typeof entry.wp_home === "number" ? (isHomeOffense ? entry.wp_home : 1 - entry.wp_home) : null);
  const wpBefore = ti > 0 ? wpOf(tl[ti - 1]) : null;
  const wpAfter = ti >= 0 ? wpOf(tl[ti]) : null;
  const hasWpa = typeof p.wpa === "number" && Number.isFinite(p.wpa);

  return (
    <Box border="0.125rem solid" borderColor="line.strong" borderRadius="0" bg="bg.secondary" px="1.8rem" py="1.4rem" minW={0}>
      <Flex align="center" gap="0.65rem" mb="0.55rem">
        <Image src={teamLogo(p.offense_team)} alt="" w="1.65rem" h="1.65rem" objectFit="contain" />
        <Text {...heavy} fontSize="1.15rem" color="text.secondary" style={tab}>{teamShort(p.offense_team)} · {p.quarter > 4 ? "OT" : `Q${p.quarter}`} {String(p.clock ?? "").replace(/^0(?=\d:)/, "")}</Text>
        {scoreText && (
          <Text fontSize="1.05rem" fontWeight="800" color="text.muted" ml="0.5rem" style={tab}>{scoreText}</Text>
        )}
        <Text ml="auto" {...heavy} fontSize="1.35rem" color="text.primary" style={tab}>+{p.yards_gained} yards</Text>
      </Flex>
      <Text fontSize="1.35rem" fontWeight="800" color="text.primary" lineHeight={1.25} minH="2.2rem">{cleanPlayText(p)}</Text>
      <Grid templateColumns="1fr auto 1fr" gap="1rem" alignItems="center" my="1.1rem">
        <Situation label="Before the snap" sub={spotBefore}>{down(p.down)} &amp; {p.distance}</Situation>
        <Text fontSize="2.5rem" color="text.muted">→</Text>
        <Situation label="After the play" sub={spotAfter}>{good ? "First down" : `${down(p.down + 1)} & ${p.distance - p.yards_gained}`}</Situation>
      </Grid>
      <Flex align="baseline" justify="space-between" gap="1rem" mt="0.4rem" wrap="wrap">
        <Flex align="baseline" gap="0.8rem">
          <Text {...heavy} fontSize="3.4rem" color={color} lineHeight={1} style={tab}>{signed(p.epa)}</Text>
          <Text {...heavy} fontSize="1.2rem" color={color}>EPA · {good ? "Improved" : "Worsened"}</Text>
        </Flex>
        {(hasWpa || (wpBefore != null && wpAfter != null)) && (
          <Text fontSize="1.05rem" fontWeight="800" color="text.secondary" style={tab}>
            {wpBefore != null && wpAfter != null ? `WP ${(wpBefore * 100).toFixed(1)}% → ${(wpAfter * 100).toFixed(1)}%` : ""}
            {wpBefore != null && wpAfter != null && hasWpa ? " · " : ""}
            {hasWpa ? `WPA ${signedPct(p.wpa)}` : ""}
          </Text>
        )}
      </Flex>
      <Box position="relative" h="1.4rem" mt="0.9rem" bg="bg.raised" borderRadius="0" aria-label={`Offensive EPA: ${signed(p.epa)}`}>
        <Box position="absolute" left="50%" top="-0.25rem" bottom="-0.25rem" w="0.125rem" bg="text.muted" />
        <Box position="absolute" left={good ? "50%" : `${50 - width}%`} w={`${width}%`} h="full" bg={color} />
      </Box>
      <Flex justify="space-between" mt="0.45rem" color="text.muted" fontSize="0.95rem"><Text>Worse for offense</Text><Text>0</Text><Text>Better for offense</Text></Flex>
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
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.5rem">{plays.map((p) => <EpaPlay key={p.play_id} play={p} scale={scale} game={game} />)}</Grid>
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
