import { Box, Flex, Text } from "@chakra-ui/react";
import { ExportWordmark } from "../../../molecules/export/ExportWordmark";
import { POSTER_W_REM, PAGE_H_REM, colorsOf, teamName, teamLogo, caps, tab } from "./pmKit";
import { teamMeta } from "../../../game/export/exportData";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: the cover. Magazine size (8.5 × 11: 87.5rem × 113.25rem). The team's photo as the backdrop under a wash
// of its primary color, HBCUGG as the masthead, the cut out player in front, the season's headline, the cover lines
// (each a number from the issue and what it is, always a positive one). A photo cover reads the same in
// Light and Night, the way a printed cover does.
// cfg.cover: { headline, photo, cutout, issue, lines: [{ value, text }] }, and for a photo that is itself the subject
// (a person standing in the frame, no cutout): photoPosition, linesSide ("left" | "right") so the lines sit on the empty
// side, and subject: true for a lighter wash and no softening.
// ─────────────────────────────────────────────────────────────────────────────

export const COVER_H_REM = PAGE_H_REM;
const DARK = "#0B0B0D";

export const CoverPoster = ({ pal, innerRef, d, cfg }) => {
  const C = cfg?.cover ?? {};
  const team = d.team;
  const c = colorsOf(team);
  const primary = c.primary ?? "#333338";
  const accent = c.secondary ?? "#FFFFFF";
  const S = d.season_summary;
  const right = C.linesSide === "right";
  return (
    <Box ref={innerRef} position="relative" w={`${POSTER_W_REM}rem`} h={`${COVER_H_REM}rem`} overflow="hidden" bg={DARK} color="#FFFFFF">
      {/* The backdrop: the photo, then the team color over it, darkest at the bottom where the headline sits. */}
      {C.photo && <Box position="absolute" inset={0} bgImage={`url(${C.photo})`} bgSize="cover" bgPosition={C.photoPosition ?? "center 30%"} style={{ filter: C.subject ? "saturate(1.05)" : "blur(0.125rem) saturate(1.1)" }} />}
      <Box position="absolute" inset={0} bg={C.subject
        ? `linear-gradient(180deg, ${primary}99 0%, transparent 28%, transparent 55%, ${DARK}CC 80%, ${DARK} 96%)`
        : `linear-gradient(180deg, ${primary}CC 0%, ${primary}88 30%, ${DARK}AA 62%, ${DARK} 92%)`} />
      <Box position="absolute" inset={0} bg={`linear-gradient(${right ? "270deg" : "90deg"}, ${DARK}CC 0%, transparent 55%)`} />

      {/* The mascot as giant ghost type behind the player. */}
      <Text position="absolute" left="-1rem" top="25rem" fontSize="18rem" fontWeight="950" fontStyle="italic" color="#FFFFFF" opacity={0.07}
        textTransform="uppercase" lineHeight={0.8} letterSpacing="-0.06em" whiteSpace="nowrap" pointerEvents="none">{teamMeta(team)?.mascot ?? ""}</Text>

      {/* The masthead, then the edition: the team's logo big beside its name. */}
      <Box position="absolute" top="2.75rem" left="3.5rem" right="3.5rem">
        <Flex align="flex-end" justify="space-between">
          <ExportWordmark ink="#FFFFFF" accent={pal.brand} size="9rem" />
          <Box textAlign="right" pb="1.25rem">
            <Text fontSize="1.375rem" color={accent} {...caps}>{d.season} Post Mortem</Text>
            {C.issue && <Text fontSize="1.125rem" opacity={0.8} {...caps}>{C.issue}</Text>}
          </Box>
        </Flex>
        <Box h="0.375rem" mt="0.5rem" bg={`linear-gradient(90deg, ${accent} 0%, ${accent} 70%, transparent 100%)`} />
        <Flex align="center" gap="1.5rem" mt="1.5rem" direction={right ? "row-reverse" : "row"} textAlign={right ? "right" : "left"}>
          <Box w="11rem" h="11rem" flexShrink={0} bgImage={`url(${teamLogo(team)})`} bgSize="contain" bgRepeat="no-repeat" bgPosition="center"
            style={{ filter: "drop-shadow(0 0.75rem 1.5rem rgba(0,0,0,0.5))" }} />
          <Box>
            <Text fontSize="4.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.88} letterSpacing="-0.03em">{teamName(team)}</Text>
            <Text fontSize="4.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.88} letterSpacing="-0.03em" color={accent}>Edition</Text>
          </Box>
        </Flex>
      </Box>

      {/* The player, standing in front of everything but the words. */}
      {C.cutout && (
        // A tall cutout stands from the bottom edge; a wide one (cutoutBox) sits on the right above the headline.
        <Box position="absolute" right={C.cutoutBox?.right ?? "2rem"} bottom={C.cutoutBox?.bottom ?? "0"} h={C.cutoutBox?.h ?? `${COVER_H_REM - 16}rem`} w={C.cutoutBox?.w ?? "34rem"}
          bgImage={`url(${C.cutout})`} bgSize="contain" bgRepeat="no-repeat" bgPosition={C.cutoutBox?.position ?? "bottom right"}
          style={{ filter: "drop-shadow(0 1.5rem 3rem rgba(0,0,0,0.6))" }} />
      )}

      {!C.cutout && !C.photo && (
        <Box position="absolute" right="-4rem" top="24rem" w="48rem" h="48rem" bgImage={`url(${teamLogo(team)})`} bgSize="contain" bgRepeat="no-repeat" bgPosition="center"
          style={{ filter: "drop-shadow(0 1.5rem 3rem rgba(0,0,0,0.6))" }} />
      )}

      {/* The cover lines, down the empty side. */}
      <Flex position="absolute" {...(right ? { right: "3.5rem" } : { left: "3.5rem" })} top="30rem" w="34rem" direction="column" gap="1.75rem" textAlign={right ? "right" : "left"}>
        {(C.lines ?? []).map((l) => (
          <Box key={l.text} {...(right ? { borderRight: `0.5rem solid ${accent}`, pr: "1.25rem" } : { borderLeft: `0.5rem solid ${accent}`, pl: "1.25rem" })}>
            <Text fontSize="4.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} letterSpacing="-0.03em" color={accent} {...tab}>{l.value}</Text>
            <Text fontSize="1.625rem" fontWeight="900" lineHeight={1.2} mt="0.5rem" textTransform="uppercase">{l.text}</Text>
          </Box>
        ))}
      </Flex>

      {/* The headline and the team. */}
      <Box position="absolute" left="3.5rem" right="3.5rem" bottom="3.25rem">
        <Text fontSize="1.625rem" color={accent} mb="0.75rem" {...caps} {...tab}>{S.record} · {S.conf_record} {S.conf}</Text>
        <Text fontSize="8.5rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.84} letterSpacing="-0.045em" maxW="60rem"
          style={{ textShadow: "0 0.5rem 2rem rgba(0,0,0,0.5)" }}>{C.headline}</Text>
      </Box>
    </Box>
  );
};
