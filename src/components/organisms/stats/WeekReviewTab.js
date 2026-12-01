import { useState, useRef } from "react";
import { Box, Text, Flex } from "@chakra-ui/react";
import { ExportCardButton } from "./ExportCardButton";
import { WeekControl } from "./weekReview/WeekControl";
import { WeekChart } from "./weekReview/WeekChart";
import { ExportWordmark } from "../../molecules/export/ExportWordmark";
import { paletteOf } from "../../molecules/export/posterPalette";
import { useColorScheme } from "../../../theme/colorScheme";

// ─── Tab ─────────────────────────────────────────────────────────────────────

const WeekReviewTab = ({ review }) => {
  const [picked, setPicked] = useState(null);
  const cardRef = useRef(null);
  const [scheme] = useColorScheme();
  const pal = paletteOf(scheme);
  const week = picked ?? review.defaultWeek;
  const wk = review.weeks.find((w) => w.week === week) ?? review.weeks.find((w) => w.played);

  if (!wk) {
    return (
      <Box bg="bg.secondary" border="1px solid" borderColor="line" borderRadius="lg" p={4}>
        <Text fontSize="sm" color="text.muted">No weeks in this season yet.</Text>
      </Box>
    );
  }

  return (
    <Flex direction="column" gap={4}>
      {/* Own header rather than the shared Section: the title is the card's
          whole point here, so it carries the weight instead of an accent tick. */}
      <Box ref={cardRef} bg="bg.secondary" border="1px solid" borderColor="line" borderRadius="lg" p={{ base: 4, lg: 5 }}>
        {/* The export look: HBCUGG and the week on top, the question big with its accent, then the measure. */}
        <Flex align="center" justify="space-between" gap={4} pb={3} mb={4} borderBottom="1px solid" borderColor="line">
          <ExportWordmark ink={pal.ink} accent={pal.brand} size="1.75rem" />
          <Flex align="center" gap={3}>
            <Text fontSize={{ base: "0.75rem", lg: "0.95rem" }} fontWeight="900" color={pal.orange} textTransform="uppercase" letterSpacing="0.1em" whiteSpace="nowrap">
              {review.season ?? ""} · {wk.label}
            </Text>
            <Box data-export-skip="true">
              <ExportCardButton target={cardRef} filename={`did-we-really-get-beat-that-bad-${review.season ?? "season"}-week-${wk.week}.png`} />
            </Box>
          </Flex>
        </Flex>
        <Text fontSize={{ base: "2rem", lg: "3.75rem" }} fontWeight="950" fontStyle="italic" color={pal.ink} textTransform="uppercase" letterSpacing="-0.04em" lineHeight={0.92}>
          Did We Really Get Beat <Box as="span" color={pal.brand}>That Bad</Box>?
        </Text>
        <Text fontSize={{ base: "0.85rem", lg: "1.05rem" }} fontWeight="900" color={pal.orange} textTransform="uppercase" letterSpacing="0.1em" mt={2} mb={4}>
          Net success rate, winner minus loser
        </Text>

        <Box mb={4} data-export-skip="true">
          <WeekControl weeks={review.weeks} value={wk.week} onChange={setPicked} />
        </Box>

        <WeekChart games={wk.games} />
      </Box>

    </Flex>
  );
};

export default WeekReviewTab;
