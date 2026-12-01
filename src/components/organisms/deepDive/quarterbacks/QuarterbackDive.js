import { useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { ExportCardButton } from "../../stats/ExportCardButton";
import { paletteOf } from "../../../molecules/export/posterPalette";
import { useColorScheme } from "../../../../theme/colorScheme";
import { useLayoutDensity } from "../../../../hooks/useLayoutDensity";
import { DATA, POSTER_W_REM } from "./qbKit";
import { BOARD_POSTERS } from "./boardPosters";
import { THROW_POSTERS } from "./throwPosters";
import { SITUATION_POSTERS, CLUTCH_POSTERS } from "./situationPosters";
import { LEGS_POSTERS } from "./legsPosters";
import { LEADER_POSTERS } from "./leaderPosters";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Quarterbacks: the backend's QB exploration as groups, a chip per poster, a zoomed
// preview with Export, and the PNG comes off a hidden full size copy. First round: the leaderboard, how they
// throw, situations, clutch and legs. Trend, pass defenses and people (rotations, transfers) come next.
// ─────────────────────────────────────────────────────────────────────────────

const GROUPS = [
  { id: "board", label: "The Leaderboard", posters: BOARD_POSTERS },
  { id: "leaders", label: "Passers", posters: LEADER_POSTERS },
  { id: "throw", label: "How They Throw", posters: THROW_POSTERS },
  { id: "situations", label: "Situations", posters: SITUATION_POSTERS },
  { id: "clutch", label: "Clutch", posters: CLUTCH_POSTERS },
  { id: "legs", label: "Legs", posters: LEGS_POSTERS },
];

const Chip = ({ on, onClick, children, strong }) => (
  <Flex as="button" type="button" onClick={onClick} px={3.5} h="2.2rem" align="center" borderRadius="md" border="1px solid"
    borderColor={on ? "brand.500" : "line.strong"} bg={on ? (strong ? "brand.500" : "line") : "transparent"} _hover={{ bg: strong && on ? "brand.500" : "line" }}>
    <Text fontSize="sm" fontWeight={on ? "900" : "700"} color={on ? "text.primary" : "text.secondary"} whiteSpace="nowrap">{children}</Text>
  </Flex>
);

export const QuarterbackDive = () => {
  const [scheme] = useColorScheme();
  const pal = paletteOf(scheme);
  const { isMobile } = useLayoutDensity();
  const [groupId, setGroupId] = useState(GROUPS[0].id);
  const [posterId, setPosterId] = useState(GROUPS[0].posters[0].id);
  const group = GROUPS.find((g) => g.id === groupId) ?? GROUPS[0];
  const item = group.posters.find((p) => p.id === posterId) ?? group.posters[0];
  const posterRef = useRef(null);
  const { Poster } = item;
  const posterPx = POSTER_W_REM * 16;
  const zoom = isMobile ? (window.innerWidth - 24) / posterPx : Math.max(0.35, Math.min(0.75, (window.innerWidth - 520) / posterPx));

  return (
    <Box>
      <Flex gap={2} mb={3} wrap="wrap">
        {GROUPS.map((g) => <Chip key={g.id} strong on={g.id === group.id} onClick={() => { setGroupId(g.id); setPosterId(g.posters[0].id); }}>{g.label}</Chip>)}
      </Flex>
      <Flex align="center" justify="space-between" gap={3} mb={4} wrap="wrap">
        <Flex gap={2} wrap="wrap">
          {group.posters.map((p) => <Chip key={p.id} on={p.id === item.id} onClick={() => setPosterId(p.id)}>{p.chip}</Chip>)}
        </Flex>
        <ExportCardButton target={posterRef} filename={() => `quarterbacks-${DATA.season}-w${DATA.week}-${item.id}-${scheme}.png`} />
      </Flex>

      <Box w="fit-content" boxShadow="0 1rem 3rem rgba(0,0,0,0.5)" style={{ zoom }}>
        <Poster pal={pal} />
      </Box>

      {/* Export source: off screen, full size. */}
      <Box position="fixed" left="-1250rem" top={0} aria-hidden="true" pointerEvents="none">
        <Poster pal={pal} innerRef={posterRef} />
      </Box>
    </Box>
  );
};
