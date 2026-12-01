import { useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { ExportCardButton } from "../../stats/ExportCardButton";
import { paletteOf } from "../../../molecules/export/posterPalette";
import { useColorScheme } from "../../../../theme/colorScheme";
import { useLayoutDensity } from "../../../../hooks/useLayoutDensity";
import { POSTER_W_REM, nameOf } from "./pmKit";
import { PM_TEAMS, PM_POSTERS } from "./pmTeams";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Post Mortems: a chip per team, a chip per infographic, a zoomed preview with Export; the PNG
// comes off a hidden full size copy.
// ─────────────────────────────────────────────────────────────────────────────

const Chip = ({ on, onClick, children, strong }) => (
  <Flex as="button" type="button" onClick={onClick} px={3.5} h="2.2rem" align="center" borderRadius="md" border="1px solid"
    borderColor={on ? "brand.500" : "line.strong"} bg={on ? (strong ? "brand.500" : "line") : "transparent"} _hover={{ bg: strong && on ? "brand.500" : "line" }}>
    <Text fontSize="sm" fontWeight={on ? "900" : "700"} color={on ? "text.primary" : "text.secondary"} whiteSpace="nowrap">{children}</Text>
  </Flex>
);

export const PostMortemDive = () => {
  const [scheme] = useColorScheme();
  const pal = paletteOf(scheme);
  const { isMobile } = useLayoutDensity();
  const [teamId, setTeamId] = useState(PM_TEAMS[0].id);
  const [posterId, setPosterId] = useState(PM_POSTERS[0].id);
  const team = PM_TEAMS.find((t) => t.id === teamId) ?? PM_TEAMS[0];
  // Each team's own pages, in its order.
  const pages = (team.pages ?? PM_POSTERS.map((p) => p.id)).map((id) => PM_POSTERS.find((p) => p.id === id)).filter(Boolean);
  const item = pages.find((p) => p.id === posterId) ?? pages[0];
  const posterRef = useRef(null);
  const { Poster } = item;
  const posterPx = POSTER_W_REM * 16;
  const zoom = isMobile ? (window.innerWidth - 24) / posterPx : Math.max(0.35, Math.min(0.75, (window.innerWidth - 520) / posterPx));

  return (
    <Box>
      <Flex gap={2} mb={3} wrap="wrap">
        {PM_TEAMS.map((t) => <Chip key={t.id} strong on={t.id === team.id} onClick={() => setTeamId(t.id)}>{nameOf(t.id)}</Chip>)}
      </Flex>
      <Flex align="center" justify="space-between" gap={3} mb={4} wrap="wrap">
        <Flex gap={2} wrap="wrap">
          {pages.map((p) => <Chip key={p.id} on={p.id === item.id} onClick={() => setPosterId(p.id)}>{p.chip}</Chip>)}
        </Flex>
        <ExportCardButton target={posterRef} filename={() => `post-mortem-${team.data.season}-${team.id}-${item.id}-${scheme}.png`} />
      </Flex>

      <Box w="fit-content" boxShadow="0 1rem 3rem rgba(0,0,0,0.5)" style={{ zoom }}>
        <Poster pal={pal} d={team.data} cfg={team.cfg} />
      </Box>

      {/* Export source: off screen, full size. */}
      <Box position="fixed" left="-1250rem" top={0} aria-hidden="true" pointerEvents="none">
        <Poster pal={pal} d={team.data} cfg={team.cfg} innerRef={posterRef} />
      </Box>
    </Box>
  );
};
