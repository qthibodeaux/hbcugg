import { useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { ExportCardButton } from "../../stats/ExportCardButton";
import { paletteOf } from "../../../molecules/export/posterPalette";
import { useColorScheme } from "../../../../theme/colorScheme";
import { useLayoutDensity } from "../../../../hooks/useLayoutDensity";
import { DATA, POSTER_W_REM, nameOf } from "./stKit";
import { FG_POSTERS } from "./fieldGoalPosters";
import { KO_POSTERS, KR_POSTERS } from "./kickoffPosters";
import { PUNT_POSTERS, PCOV_POSTERS, PRET_POSTERS } from "./puntingPosters";
import { ALL_POSTERS, LEDGER_TEAMS } from "./wholeUnitPosters";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Special Teams: the backend's seven sections as groups, a chip per poster, a
// zoomed preview with Export, and the PNG comes off a hidden full size copy. The team ledger poster
// gets a team picker. Tweet copy (the backend's tidbits) stays off the page.
// ─────────────────────────────────────────────────────────────────────────────

const GROUPS = [
  { id: "fg", label: "Field Goals", posters: FG_POSTERS },
  { id: "ko", label: "Kickoff Coverage", posters: KO_POSTERS },
  { id: "kr", label: "Kick Return", posters: KR_POSTERS },
  { id: "punt", label: "Punting", posters: PUNT_POSTERS },
  { id: "pcov", label: "Punt Coverage", posters: PCOV_POSTERS },
  { id: "pret", label: "Punt Return", posters: PRET_POSTERS },
  { id: "all", label: "All Units", posters: ALL_POSTERS },
];

const Chip = ({ on, onClick, children, strong }) => (
  <Flex as="button" type="button" onClick={onClick} px={3.5} h="2.2rem" align="center" borderRadius="md" border="1px solid"
    borderColor={on ? "brand.500" : "line.strong"} bg={on ? (strong ? "brand.500" : "line") : "transparent"} _hover={{ bg: strong && on ? "brand.500" : "line" }}>
    <Text fontSize="sm" fontWeight={on ? "900" : "700"} color={on ? "text.primary" : "text.secondary"} whiteSpace="nowrap">{children}</Text>
  </Flex>
);

export const SpecialTeams = () => {
  const [scheme] = useColorScheme();
  const pal = paletteOf(scheme);
  const { isMobile } = useLayoutDensity();
  const [groupId, setGroupId] = useState(GROUPS[0].id);
  const [posterId, setPosterId] = useState(GROUPS[0].posters[0].id);
  const [team, setTeam] = useState(LEDGER_TEAMS[0]);
  const group = GROUPS.find((g) => g.id === groupId) ?? GROUPS[0];
  const item = group.posters.find((p) => p.id === posterId) ?? group.posters[0];
  const posterRef = useRef(null);
  const { Poster } = item;
  const posterPx = POSTER_W_REM * 16;
  const zoom = isMobile ? (window.innerWidth - 24) / posterPx : Math.max(0.35, Math.min(0.75, (window.innerWidth - 520) / posterPx));
  const suffix = item.teamPicker ? `-${team}` : "";

  return (
    <Box>
      <Flex gap={2} mb={3} wrap="wrap">
        {GROUPS.map((g) => <Chip key={g.id} strong on={g.id === group.id} onClick={() => { setGroupId(g.id); setPosterId(g.posters[0].id); }}>{g.label}</Chip>)}
      </Flex>
      <Flex align="center" justify="space-between" gap={3} mb={item.teamPicker ? 3 : 4} wrap="wrap">
        <Flex gap={2} wrap="wrap">
          {group.posters.map((p) => <Chip key={p.id} on={p.id === item.id} onClick={() => setPosterId(p.id)}>{p.chip}</Chip>)}
        </Flex>
        <ExportCardButton target={posterRef} filename={() => `special-teams-${DATA.season}-w${DATA.week}-${item.id}${suffix}-${scheme}.png`} />
      </Flex>
      {item.teamPicker && (
        <Flex gap={2} mb={4} wrap="wrap">
          {LEDGER_TEAMS.map((t) => <Chip key={t} on={t === team} onClick={() => setTeam(t)}>{nameOf(t)}</Chip>)}
        </Flex>
      )}

      <Box w="fit-content" boxShadow="0 1rem 3rem rgba(0,0,0,0.5)" style={{ zoom }}>
        <Poster pal={pal} team={team} />
      </Box>

      {/* Export source: off screen, full size. */}
      <Box position="fixed" left="-1250rem" top={0} aria-hidden="true" pointerEvents="none">
        <Poster pal={pal} innerRef={posterRef} team={team} />
      </Box>
    </Box>
  );
};
