import { useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { ExportCardButton } from "../../stats/ExportCardButton";
import { paletteOf } from "../../../molecules/export/posterPalette";
import { useColorScheme } from "../../../../theme/colorScheme";
import { useLayoutDensity } from "../../../../hooks/useLayoutDensity";
import { POSTER_W_REM } from "../specialTeams/stKit";
import { SPOTLIGHT_POSTERS as BASE } from "./spotlightPosters";
import { PROFILE_POSTERS } from "./profilePosters";

// Order: the trio, the profile pictures, then the one stacked bar, the team share scatter.
const pick = (ids) => ids.map((id) => [...BASE, ...PROFILE_POSTERS].find((p) => p.id === id));
const SPOTLIGHT_POSTERS = pick(["bama-state", "parker-map", "frye", "brown-lanes", "pryor", "volume", "sifford", "sacks", "two-dbs", "brown-holly", "robinson-bean", "parker-tolbert", "far-from-home", "all-purpose", "teams"]);

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Player Spotlight: one chip per poster, a zoomed preview with Export, and the
// PNG comes off a hidden full size copy. Series so far: Impact Freshmen.
// ─────────────────────────────────────────────────────────────────────────────

const Chip = ({ on, onClick, children }) => (
  <Flex as="button" type="button" onClick={onClick} px={3.5} h="2.2rem" align="center" borderRadius="md" border="1px solid"
    borderColor={on ? "brand.500" : "line.strong"} bg={on ? "line" : "transparent"} _hover={{ bg: "line" }}>
    <Text fontSize="sm" fontWeight={on ? "900" : "700"} color={on ? "text.primary" : "text.secondary"} whiteSpace="nowrap">{children}</Text>
  </Flex>
);

export const PlayerSpotlight = () => {
  const [scheme] = useColorScheme();
  const pal = paletteOf(scheme);
  const { isMobile } = useLayoutDensity();
  const [posterId, setPosterId] = useState(SPOTLIGHT_POSTERS[0].id);
  const item = SPOTLIGHT_POSTERS.find((p) => p.id === posterId) ?? SPOTLIGHT_POSTERS[0];
  const posterRef = useRef(null);
  const { Poster } = item;
  const posterPx = POSTER_W_REM * 16;
  const zoom = isMobile ? (window.innerWidth - 24) / posterPx : Math.max(0.35, Math.min(0.75, (window.innerWidth - 520) / posterPx));

  return (
    <Box>
      <Flex align="center" justify="space-between" gap={3} mb={4} wrap="wrap">
        <Flex gap={2} wrap="wrap">
          {SPOTLIGHT_POSTERS.map((p) => <Chip key={p.id} on={p.id === item.id} onClick={() => setPosterId(p.id)}>{p.chip}</Chip>)}
        </Flex>
        <ExportCardButton target={posterRef} filename={() => `player-spotlight-impact-freshmen-${item.id}-${scheme}.png`} />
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
