import { useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { ExportCardButton } from "../../stats/ExportCardButton";
import { paletteOf } from "../../../molecules/export/posterPalette";
import { useColorScheme } from "../../../../theme/colorScheme";
import { useLayoutDensity } from "../../../../hooks/useLayoutDensity";
import { DATA, POSTER_W_REM } from "./bayouKit";
import { BAYOU_GROUPS } from "./bayouPosters";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Bayou Classic: Grambling vs Southern, the series since 2019, the finishes, the players and this
// year's matchup. A chip per poster, a zoomed preview with Export, and the PNG comes off a hidden full size copy.
// ─────────────────────────────────────────────────────────────────────────────

const Chip = ({ on, onClick, children, strong }) => (
  <Flex as="button" type="button" onClick={onClick} px={3.5} h="2.2rem" align="center" borderRadius="md" border="1px solid"
    borderColor={on ? "brand.500" : "line.strong"} bg={on ? (strong ? "brand.500" : "line") : "transparent"} _hover={{ bg: strong && on ? "brand.500" : "line" }}>
    <Text fontSize="sm" fontWeight={on ? "900" : "700"} color={on ? "text.primary" : "text.secondary"} whiteSpace="nowrap">{children}</Text>
  </Flex>
);

// `groups` and `slug` let the 2026 recap use the same frame: <BayouDive groups={RECAP_GROUPS} slug="bayou-classic-recap" />.
export const BayouDive = ({ groups: GROUPS = BAYOU_GROUPS, slug = "bayou-classic" }) => {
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
        <ExportCardButton target={posterRef} filename={() => `${slug}-${DATA.season}-${item.id}-${scheme}.png`} />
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
