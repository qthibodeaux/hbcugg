import { useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { ExportCardButton } from "../../stats/ExportCardButton";
import { paletteOf } from "../../../molecules/export/posterPalette";
import { useColorScheme } from "../../../../theme/colorScheme";
import { useLayoutDensity } from "../../../../hooks/useLayoutDensity";
import { DATA, POSTER_W_REM } from "./fsKit";
import { EPA_POSTERS, PLAYED_POSTERS } from "./teamPosters";
import { OFFENSE_POSTERS, DEFENSE_POSTERS, KEY_POSTERS, MOMENT_POSTERS, WINDOWS } from "./impactPosters";
import { UNIT_POSTERS } from "./unitPosters";
import { ENDING_POSTERS } from "./endingPosters";
import { LEADER_POSTERS } from "./leaderPosters";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Final Stretch: how every team finished, Weeks 8 to 12. Nine groups, a chip per poster (player
// boards also pick a window: the stretch, last 3 or last 2 games), a
// zoomed preview with Export, and the PNG comes off a hidden full size copy.
// ─────────────────────────────────────────────────────────────────────────────

const GROUPS = [
  { id: "endings", label: "How They Finished", posters: ENDING_POSTERS },
  { id: "epa", label: "Adjusted EPA", posters: EPA_POSTERS },
  { id: "played", label: "How They Played", posters: PLAYED_POSTERS },
  { id: "offense", label: "Players: Offense", posters: OFFENSE_POSTERS },
  { id: "defense", label: "Players: Defense", posters: DEFENSE_POSTERS },
  { id: "key", label: "Players: Key Plays", posters: KEY_POSTERS },
  { id: "moments", label: "Best Games and Plays", posters: MOMENT_POSTERS },
  { id: "units", label: "Finishes", posters: UNIT_POSTERS },
  { id: "leaders", label: "Leaderboards", posters: LEADER_POSTERS },
];

const Chip = ({ on, onClick, children, strong }) => (
  <Flex as="button" type="button" onClick={onClick} px={3.5} h="2.2rem" align="center" borderRadius="md" border="1px solid"
    borderColor={on ? "brand.500" : "line.strong"} bg={on ? (strong ? "brand.500" : "line") : "transparent"} _hover={{ bg: strong && on ? "brand.500" : "line" }}>
    <Text fontSize="sm" fontWeight={on ? "900" : "700"} color={on ? "text.primary" : "text.secondary"} whiteSpace="nowrap">{children}</Text>
  </Flex>
);

export const FinalStretch = () => {
  const [scheme] = useColorScheme();
  const pal = paletteOf(scheme);
  const { isMobile } = useLayoutDensity();
  const [groupId, setGroupId] = useState(GROUPS[0].id);
  const [posterId, setPosterId] = useState(GROUPS[0].posters[0].id);
  const [win, setWin] = useState(WINDOWS[0].id);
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
      <Flex align="center" justify="space-between" gap={3} mb={item.windows ? 3 : 4} wrap="wrap">
        <Flex gap={2} wrap="wrap">
          {group.posters.map((p) => <Chip key={p.id} on={p.id === item.id} onClick={() => setPosterId(p.id)}>{p.chip}</Chip>)}
        </Flex>
        <ExportCardButton target={posterRef} filename={() => `final-stretch-${DATA.season}-${item.id}${item.windows ? `-${win}` : ""}-${scheme}.png`} />
      </Flex>

      {item.windows && (
        <Flex gap={2} mb={4} wrap="wrap">
          {WINDOWS.map((w) => <Chip key={w.id} on={w.id === win} onClick={() => setWin(w.id)}>{w.label}</Chip>)}
        </Flex>
      )}

      <Box w="fit-content" boxShadow="0 1rem 3rem rgba(0,0,0,0.5)" style={{ zoom }}>
        <Poster pal={pal} win={win} />
      </Box>

      {/* Export source: off screen, full size. */}
      <Box position="fixed" left="-1250rem" top={0} aria-hidden="true" pointerEvents="none">
        <Poster pal={pal} innerRef={posterRef} win={win} />
      </Box>
    </Box>
  );
};
