// GPT-only presentation banner, forked from PosterChrome. Export styling stays shared and unchanged.
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { teamAccent, teamLogo, teamShort, teamShortName } from "../../game/export/exportData";
import { CARD_BG, HAIRLINE } from "../../game/export/PosterChrome";
import { ExportWordmark } from "../../molecules/export/ExportWordmark";

// `slide`: the 16:9 banner, a little shorter and with bigger small print (records), read on a TV.
const Side = ({ team, align, winner, slide = false }) => {
  const isRight = align === "right";
  const accent = teamAccent(team.id);
  return (
    <Flex align="center" gap="1rem" direction={isRight ? "row-reverse" : "row"} flex="1" minW={0} position="relative" zIndex={1}>
      <Image src={teamLogo(team.id)} alt="" w={slide ? "7.5rem" : "7.5rem"} h={slide ? "7.5rem" : "7.5rem"} objectFit="contain" flexShrink={0} />
      <Box textAlign={isRight ? "right" : "left"} minW={0}>
        <Text fontSize={String(teamShortName(team.id)).length > 12 ? "2.6rem" : "3rem"} fontWeight="950" textTransform="uppercase" letterSpacing="-0.01em" lineHeight={1} whiteSpace="nowrap" color={winner ? "var(--gg-ink)" : "rgba(var(--gg-fg), calc(0.75 + var(--gg-faint-boost, 0)))"}>
          {teamShortName(team.id)}
        </Text>
        <Text fontSize={"1.8rem"} fontWeight="900" textTransform="uppercase" letterSpacing="0.02em" lineHeight={1.1} color="rgba(var(--gg-fg), calc(0.55 + var(--gg-faint-boost, 0)))" mt="0.125rem">
          {team.mascot}
        </Text>
        <Flex gap="0.375rem" mt={slide ? "0.25rem" : "0.375rem"} justify={isRight ? "flex-end" : "flex-start"} align="baseline">
          <Text fontSize={"1.45rem"} fontWeight="900" color="var(--gg-ink)">{team.confRecord ?? "—"} {team.conference ? String(team.conference).toUpperCase() : ""}</Text>
          <Text fontSize={"1.45rem"} fontWeight="800" color="rgba(var(--gg-fg), calc(0.4 + var(--gg-faint-boost, 0)))">({team.record ?? "—"})</Text>
        </Flex>
      </Box>
      <Text fontSize={"6rem"} fontWeight="950" fontStyle="italic" lineHeight={1} color={winner ? "var(--gg-ink)" : "rgba(var(--gg-fg), calc(0.45 + var(--gg-faint-boost, 0)))"} ml={isRight ? 0 : "auto"} mr={isRight ? "auto" : 0} flexShrink={0}>
        {team.score ?? "—"}
      </Text>
      <Box position="absolute" top="-2.5rem" bottom="-2.5rem" w="0.25rem" bg={accent} {...(isRight ? { right: "-1.75rem" } : { left: "-1.75rem" })} />
    </Flex>
  );
};

// Text on a team-colour fill: dark on a light fill (JSU's white, Southern's
// light blue), white otherwise — so the pill's label never vanishes.
const inkOnFill = (hex) => {
  const raw = String(hex ?? "").replace("#", "");
  if (raw.length !== 6) return "white";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16) / 255);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.6 ? "#0B0B0D" : "white";
};

/** The scoreboard strip, after the game page banner. On the 16:9 slides it is the only header:
 *  `label` puts HBCUGG and the slide's name ("Offensive Breakdown") at the top of the middle. */
export const GptPresentationBanner = ({ header, label }) => {
  const { away, home, winnerId, margin, date, weekLabel, status, isOT } = header;
  const winnerShort = winnerId ? teamShort(winnerId) : null;
  // `date` is ISO on the file ("2026-09-12"); the metadata fallback is already "09/12/2026".
  const parsed = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00`) : null;
  const dateLabel = parsed ? parsed.toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" }) : date ?? null;
  return (
    <Box position="relative" bg={CARD_BG} fontFamily="Inter, system-ui, sans-serif" borderRadius="0" px="1.75rem" py="1.5rem" mb="0" overflow="hidden" border="0.125rem solid" borderColor="line.strong">
      {/* Watermarks — the marks bleeding off both corners, same as the banner standard. */}
      <Image src={teamLogo(away.id)} alt="" position="absolute" left="-2.375rem" bottom="-3.75rem" w="15rem" h="15rem" objectFit="contain" opacity={0.12} pointerEvents="none" />
      <Image src={teamLogo(home.id)} alt="" position="absolute" right="-2.375rem" bottom="-3.75rem" w="15rem" h="15rem" objectFit="contain" opacity={0.12} pointerEvents="none" />

      <Flex align="center" gap="1.5rem">
        <Side team={away} align="left" winner={winnerId === away.id} slide={!!label} />

        <Flex direction="column" align="center" flexShrink={0} px={label ? "1.75rem" : "1.125rem"} borderX="0.0625rem solid" borderColor={HAIRLINE} minW={label ? "18.75rem" : "10.625rem"} position="relative" zIndex={1}>
          {label ? (
            // The slide's middle, four short lines: HBCUGG, the slide's name, the result (pill and
            // margin on one line), the week and date.
            <>
              <ExportWordmark ink="var(--gg-ink)" size="2.375rem" />
              <Text fontSize="1.4rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.2em" mt="0.25rem" whiteSpace="nowrap"
                color="rgba(var(--gg-fg), calc(0.75 + var(--gg-faint-boost, 0)))">
                {label}
              </Text>
              <Flex align="center" gap="0.625rem" mt="0.5rem">
                <Box px="0.625rem" py="0.125rem" bg={winnerId ? teamAccent(winnerId) : "rgba(var(--gg-fg), calc(0.15 + var(--gg-line-boost, 0)))"} borderRadius="0.25rem">
                  <Text fontSize="1.2rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.16em" color={winnerId ? inkOnFill(teamAccent(winnerId)) : "var(--gg-ink)"}>
                    {status === "final" ? `Final${isOT ? " / OT" : ""}` : String(status ?? "").toUpperCase()}
                  </Text>
                </Box>
                <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.04em" whiteSpace="nowrap">
                  {winnerShort && margin != null ? `${winnerShort} by ${margin}` : "—"}
                </Text>
              </Flex>
              <Text fontSize="1.2rem" fontWeight="800" color="rgba(var(--gg-fg), calc(0.5 + var(--gg-faint-boost, 0)))" letterSpacing="0.12em" mt="0.375rem" whiteSpace="nowrap">
                {[weekLabel, dateLabel].filter(Boolean).join(" · ")}
              </Text>
            </>
          ) : (
          <>
          <Box px="0.75rem" py="0.1875rem" bg={winnerId ? teamAccent(winnerId) : "rgba(var(--gg-fg), calc(0.15 + var(--gg-line-boost, 0)))"} borderRadius="0.25rem">
            <Text fontSize="0.6875rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.18em" color={winnerId ? inkOnFill(teamAccent(winnerId)) : "var(--gg-ink)"}>
              {status === "final" ? `Final${isOT ? " / OT" : ""}` : String(status ?? "").toUpperCase()}
            </Text>
          </Box>
          <Text fontSize="1.2rem" fontWeight="950" textTransform="uppercase" letterSpacing="0.06em" mt="0.5rem" whiteSpace="nowrap">
            {winnerShort && margin != null ? `${winnerShort} by ${margin}` : "—"}
          </Text>
          <Text fontSize="0.6875rem" fontWeight="800" color="rgba(var(--gg-fg), calc(0.4 + var(--gg-faint-boost, 0)))" letterSpacing="0.16em" mt="0.25rem" whiteSpace="nowrap">
            {[weekLabel, dateLabel].filter(Boolean).join(" · ")}
          </Text>
          </>
          )}
        </Flex>

        <Side team={home} align="right" winner={winnerId === home.id} slide={!!label} />
      </Flex>
    </Box>
  );
};

