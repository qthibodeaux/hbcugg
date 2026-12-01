import { useMemo, useRef, useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { Check, Link2, Maximize2, Moon, Sun } from "lucide-react";
import { ExportCardButton } from "../../stats/ExportCardButton";
import { paletteOf } from "../../../molecules/export/posterPalette";
import { useColorScheme } from "../../../../theme/colorScheme";
import { useLayoutDensity } from "../../../../hooks/useLayoutDensity";
import { IS_DEMO } from "../../../../config/demo";
import { POSTER_W_REM, fgOf, caps } from "./champV2Kit";
import { POSTER_NOTES } from "./champV2Data";
import { CHAMP_V2_GROUPS } from "./index";
import { ChampV2Story } from "./ChampV2Story";
import { ChampV2Presentation } from "./ChampV2Presentation";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > SWAC Championship V2:
// Top stage shows the 16 exportable posters with group/poster chips, full-page
// Presentation Mode, Copy Link, and PNG export. Below sits the written breakdown
// (ChampV2Story) with jump links back up to any matching poster.
// ─────────────────────────────────────────────────────────────────────────────

const Chip = ({ on, onClick, children, strong }) => (
  <Flex
    as="button"
    type="button"
    onClick={onClick}
    px={3.5}
    h="2.2rem"
    align="center"
    gap={1.5}
    borderRadius="md"
    border="1px solid"
    borderColor={on ? "brand.500" : "line.strong"}
    bg={on ? (strong ? "brand.500" : "line") : "transparent"}
    _hover={{ bg: strong && on ? "brand.500" : "line" }}
  >
    <Text fontSize="sm" fontWeight={on ? "900" : "700"} color={on ? "text.primary" : "text.secondary"} whiteSpace="nowrap" display="flex" alignItems="center" gap="0.4rem">
      {children}
    </Text>
  </Flex>
);

export const ChampV2Dive = () => {
  const [scheme, setScheme] = useColorScheme();
  const pal = paletteOf(scheme);
  const toggleScheme = () => setScheme(scheme === "light" ? "night" : "light");
  const { isMobile } = useLayoutDensity();
  const [groupId, setGroupId] = useState(CHAMP_V2_GROUPS[0].id);
  const [posterId, setPosterId] = useState(CHAMP_V2_GROUPS[0].posters[0].id);
  const [presenting, setPresenting] = useState(false);
  const [copied, setCopied] = useState(false);

  const slides = useMemo(
    () => CHAMP_V2_GROUPS.flatMap((g) => g.posters.map((p) => ({ ...p, groupId: g.id, groupLabel: g.label }))),
    [],
  );

  const group = CHAMP_V2_GROUPS.find((g) => g.id === groupId) ?? CHAMP_V2_GROUPS[0];
  const item = group.posters.find((p) => p.id === posterId) ?? group.posters[0];
  const slideIndex = Math.max(0, slides.findIndex((s) => s.id === item.id));

  const posterRef = useRef(null);
  const stageRef = useRef(null);
  const storyRef = useRef(null);
  const { Poster } = item;
  const note = POSTER_NOTES[item.id];
  const fg = fgOf(pal);
  const posterPx = POSTER_W_REM * 16;
  const zoom = isMobile ? (window.innerWidth - 24) / posterPx : Math.max(0.35, Math.min(0.75, (window.innerWidth - 520) / posterPx));

  const setSlideIndex = (nextIdx) => {
    const target = slides[nextIdx];
    if (!target) return;
    setGroupId(target.groupId);
    setPosterId(target.id);
  };

  const jumpToPoster = (gId, pId) => {
    setGroupId(gId);
    setPosterId(pId);
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const jumpToStory = () => {
    storyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const copyShareLink = () => {
    const sharePath = "/swac-championship";
    const url = IS_DEMO
      ? `${window.location.origin}${window.location.pathname}#${sharePath}`
      : `${window.location.origin}${sharePath}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <Box ref={stageRef}>
      <Flex gap={2} mb={3} wrap="wrap" align="center" justify="space-between">
        <Flex gap={2} wrap="wrap">
          {CHAMP_V2_GROUPS.map((g) => (
            <Chip
              key={g.id}
              strong
              on={g.id === group.id}
              onClick={() => {
                setGroupId(g.id);
                setPosterId(g.posters[0].id);
              }}
            >
              {g.label}
            </Chip>
          ))}
        </Flex>
        <Flex gap={2} wrap="wrap">
          <Chip on={false} onClick={jumpToStory}>Read breakdown ↓</Chip>
          <Chip on={copied} onClick={copyShareLink}>
            {copied ? <Check size={14} /> : <Link2 size={14} />}
            {copied ? "Link copied" : "Copy link"}
          </Chip>
        </Flex>
      </Flex>

      <Flex align="center" justify="space-between" gap={3} mb={4} wrap="wrap">
        <Flex gap={2} wrap="wrap">
          {group.posters.map((p) => (
            <Chip key={p.id} on={p.id === item.id} onClick={() => setPosterId(p.id)}>
              {p.chip}
            </Chip>
          ))}
        </Flex>
        <Flex align="center" gap={2} wrap="wrap">
          <Chip on={false} onClick={toggleScheme}>
            {scheme === "light" ? <Moon size={14} /> : <Sun size={14} />}
            {scheme === "light" ? "Night" : "Light"}
          </Chip>
          <Chip on={false} onClick={() => setPresenting(true)}>
            <Maximize2 size={14} />
            Present
          </Chip>
          <ExportCardButton target={posterRef} filename={() => `swac-championship-v2-2026-${item.id}-${scheme}.png`} />
        </Flex>
      </Flex>

      <Box w="fit-content" boxShadow="0 1rem 3rem rgba(0,0,0,0.5)" style={{ zoom }}>
        <Poster pal={pal} />
      </Box>

      {/* Per-slide plain-English companion tidbit (never included in PNG export) */}
      {note && (
        <Box
          mt={5}
          maxW="66rem"
          bg={pal.panel}
          color={pal.ink}
          border={`0.0625rem solid ${fg(0.14)}`}
          borderLeft={`0.3rem solid ${pal.brand}`}
          px="1.35rem"
          py="1.1rem"
        >
          <Flex direction={{ base: "column", md: "row" }} gap={{ base: "0.75rem", md: "2rem" }}>
            <Box flex={1}>
              <Text fontSize="0.78rem" fontWeight="950" color={fg(0.55)} mb="0.25rem" {...caps}>What you are looking at</Text>
              <Text fontSize="0.98rem" fontWeight="700" lineHeight={1.5} color={fg(0.85)}>{note.what}</Text>
            </Box>
            <Box flex={1} borderLeft={{ base: "none", md: `0.0625rem solid ${fg(0.12)}` }} pl={{ base: 0, md: "1.5rem" }}>
              <Text fontSize="0.78rem" fontWeight="950" color={pal.brand} mb="0.25rem" {...caps}>Why it matters</Text>
              <Text fontSize="0.98rem" fontWeight="800" lineHeight={1.5}>{note.why}</Text>
            </Box>
          </Flex>
        </Box>
      )}

      {/* Export source: off screen, full size. Never includes the written story below. */}
      <Box position="fixed" left="-1250rem" top={0} aria-hidden="true" pointerEvents="none">
        <Poster pal={pal} innerRef={posterRef} />
      </Box>

      {/* Full-page presentation overlay */}
      {presenting && (
        <ChampV2Presentation
          pal={pal}
          scheme={scheme}
          onToggleScheme={toggleScheme}
          slides={slides}
          index={slideIndex}
          onIndex={setSlideIndex}
          onClose={() => setPresenting(false)}
        />
      )}

      {/* Written editorial breakdown below the poster stage */}
      <Box ref={storyRef}>
        <ChampV2Story pal={pal} onJump={jumpToPoster} />
      </Box>
    </Box>
  );
};
