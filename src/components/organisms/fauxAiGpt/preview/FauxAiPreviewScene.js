import { useMemo, useState } from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { WIDE_W } from "../../../game/export/PosterChrome";
import { matchupInks, teamLogo, teamShort, teamShortName } from "../../../game/export/exportData";
import { PosterTermContext } from "../../../game/export/posterTermContext";
import { useGamePreview } from "../../../../hooks/useGamePreview";
import { useGamePreviewScout } from "../../../../hooks/useGamePreviewScout";
import { useColorScheme } from "../../../../theme/colorScheme";
import { FauxAiFit } from "../FauxAiFit";
import { SLIDE_H } from "../FauxAiSummarySlide";
import { FauxAiGptDefinitionDrawer } from "../FauxAiGptDefinitionDrawer";
import { DefinitionLinks } from "../FauxAiDefinition";
import { getTeamTheme } from "../fauxAiTeamPlayersModel";
import { SWAC_CHAMP_DATA, SWAC_CHAMP_PREVIEW_ID } from "./swacChampDeepDiveData";
import { FauxAiPreviewTitle } from "./FauxAiPreviewTitle";
import {
  ScatterLandscapeSlide,
  PreviewTeamZoomSlide,
  TaleOfTapeSlide,
  ThroughTheAirSlide,
  RunOrPassSlide,
  WhyDrivesDieSlide,
  RematchRealitySlide,
  GameDayVerdictSlide,
} from "./FauxAiPreviewChapters";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Game Preview & Deep Dive Scene (`scene.type === "preview"`)
//
// - `cover`: Full-frame Deluxe Preview Title Screen (`FauxAiPreviewTitle`).
// - Inner slides: Slim top deck bar (`← Cover` · 7 presenter slides · `◀ / ▶`)
//   over full-bleed, sidebar-free visual presentation slides.
// - Supports clickable `<PosterTerm>` slide-over definitions AND clickable
//   team zoom (`spot: { kind: "previewTeam", teamId }`) with rail breadcrumbs.
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };

const ROW_TERMS = {
  sr: "success-rate",
  passSr: "success-rate",
  rushSr: "success-rate",
  epaTotal: "expected-points-added",
  epaPlay: "epa-play",
  expl: "explosive-play-rate",
  start: "average-start",
};

export const PREVIEW_CHAPTERS = [
  { id: "cover", label: "Cover" },
  { id: "scatter", label: "18-Team Map" },
  { id: "tape", label: "Tale of Tape" },
  { id: "air", label: "Through the Air" },
  { id: "runpass", label: "Run or Pass" },
  { id: "drives", label: "Why Drives Die" },
  { id: "rematch", label: "Rematch" },
  { id: "gameday", label: "Game Day" },
];

export const FauxAiPreviewScene = ({
  gameId = SWAC_CHAMP_PREVIEW_ID,
  chapter = "cover",
  initialSub = null,
  onChapter,
  getDefinition = null,
  spot = null,
  onSpot = null,
}) => {
  useColorScheme();
  const [subOverride, setSubOverride] = useState(initialSub);
  const [drawerDef, setDrawerDef] = useState(null);
  const { model: previewModel } = useGamePreview(gameId);
  const scout = useGamePreviewScout(previewModel);

  const terms = useMemo(() => {
    if (!getDefinition) return null;
    const lookup = (key) => (ROW_TERMS[key] ? getDefinition(ROW_TERMS[key]) : null);
    return { canDefine: (key) => Boolean(lookup(key)), define: (key) => { const d = lookup(key); if (d) setDrawerDef(d); } };
  }, [getDefinition]);

  const drawerLinks = useMemo(() => (getDefinition ? {
    has: (id) => Boolean(getDefinition(id)),
    open: (id) => { const d = getDefinition(id); if (d) setDrawerDef(d); },
    label: (id) => getDefinition(id)?.term?.toLowerCase(),
  } : null), [getDefinition]);

  const awayId = previewModel?.away?.team_id ?? SWAC_CHAMP_DATA.awayId;
  const homeId = previewModel?.home?.team_id ?? SWAC_CHAMP_DATA.homeId;
  const { away: awayInk, home: homeInk } = matchupInks(awayId, homeId);
  const awayTheme = useMemo(() => getTeamTheme(awayId, awayInk), [awayId, awayInk]);
  const homeTheme = useMemo(() => getTeamTheme(homeId, homeInk), [homeId, homeInk]);

  const idx = Math.max(0, PREVIEW_CHAPTERS.findIndex((c) => c.id === chapter));
  const activeId = PREVIEW_CHAPTERS[idx]?.id ?? "cover";

  const go = (nextChapter, nextSub = null) => {
    setDrawerDef(null);
    setSubOverride(nextSub);
    onSpot?.(null);
    onChapter?.(nextChapter);
  };

  const selectTeam = (teamId) => {
    setDrawerDef(null);
    onSpot?.({ kind: "previewTeam", teamId, label: teamShortName(teamId) });
  };

  // Full-frame Deluxe Preview Title Cover (when not zoomed into a team)
  if (activeId === "cover" && spot?.kind !== "previewTeam") {
    return (
      <FauxAiPreviewTitle
        awayId={awayId}
        homeId={homeId}
        awayTheme={awayTheme}
        homeTheme={homeTheme}
        onSelectSlide={(id) => go(id, null)}
      />
    );
  }

  const deckSlides = PREVIEW_CHAPTERS.filter((c) => c.id !== "cover");
  const slideIdx = Math.max(0, deckSlides.findIndex((c) => c.id === activeId));
  const prevSlide = () => go(slideIdx === 0 ? "cover" : deckSlides[slideIdx - 1].id, null);
  const nextSlide = () => go(deckSlides[(slideIdx + 1) % deckSlides.length].id, null);

  return (
    <PosterTermContext.Provider value={terms}>
      <Box position="relative" w="full" h="full" overflow="hidden">
        <FauxAiFit w={WIDE_W / 16} h={SLIDE_H + 5} fillHeight>
          <Flex data-gg-poster="" direction="column" w="full" h="full" bg="bg.primary" color="text.primary" overflow="hidden">
            {/* Slim Presenter Deck Bar */}
            <Flex align="center" justify="space-between" gap="0.75rem" px="1.25rem" py="0.45rem" bg="bg.raised" borderBottom="0.1875rem solid" borderColor="var(--gg-ink)" flexShrink={0}>
              <Flex align="center" gap="0.65rem" flexShrink={0}>
                <Box as="button" type="button" onClick={() => go("cover", null)} px="0.65rem" py="0.28rem" bg="bg.secondary" border="0.0625rem solid" borderColor="line.strong" cursor="pointer" _hover={{ bg: "bg.card" }}>
                  <Text {...caps} fontSize="0.76rem">← Cover</Text>
                </Box>
                <Flex align="center" gap="0.3rem">
                  <Box as="button" type="button" onClick={() => selectTeam(awayId)} display="inline-flex" alignItems="center" gap="0.3rem" px="0.35rem" py="0.12rem" cursor="pointer" _hover={{ bg: "bg.card" }}>
                    <Image src={teamLogo(awayId)} alt="" w="1.4rem" h="1.4rem" objectFit="contain" />
                    <Text {...heavy} fontSize="0.88rem" color={awayTheme.ink}>{teamShort(awayId)}</Text>
                  </Box>
                  <Text {...caps} fontSize="0.72rem" color="text.muted">vs</Text>
                  <Box as="button" type="button" onClick={() => selectTeam(homeId)} display="inline-flex" alignItems="center" gap="0.3rem" px="0.35rem" py="0.12rem" cursor="pointer" _hover={{ bg: "bg.card" }}>
                    <Text {...heavy} fontSize="0.88rem" color={homeTheme.ink}>{teamShort(homeId)}</Text>
                    <Image src={teamLogo(homeId)} alt="" w="1.4rem" h="1.4rem" objectFit="contain" />
                  </Box>
                </Flex>
              </Flex>

              <Flex align="center" gap="0.25rem" overflow="hidden">
                {deckSlides.map((c, i) => {
                  const on = c.id === activeId && spot?.kind !== "previewTeam";
                  return (
                    <Box
                      key={c.id}
                      as="button"
                      type="button"
                      onClick={() => go(c.id, null)}
                      aria-pressed={on}
                      px="0.72rem"
                      py="0.28rem"
                      bg={on ? "brand.500" : "bg.secondary"}
                      color={on ? "white" : "text.secondary"}
                      border="0.0625rem solid"
                      borderColor={on ? "brand.500" : "line.strong"}
                      cursor="pointer"
                      _hover={on ? undefined : { color: "text.primary" }}
                    >
                      <Text {...caps} fontSize="0.76rem" color={on ? "white" : undefined} whiteSpace="nowrap" style={tab}>
                        {i + 1}. {c.label}
                      </Text>
                    </Box>
                  );
                })}
              </Flex>

              <Flex align="center" gap="0.3rem" flexShrink={0}>
                <Text {...caps} fontSize="0.74rem" color="text.muted" mr="0.15rem" style={tab}>
                  {slideIdx + 1} / {deckSlides.length}
                </Text>
                <Box as="button" type="button" onClick={prevSlide} px="0.6rem" py="0.26rem" bg="bg.secondary" border="0.0625rem solid" borderColor="line.strong" cursor="pointer" _hover={{ bg: "bg.card" }}>
                  <Text {...caps} fontSize="0.76rem">◀</Text>
                </Box>
                <Box as="button" type="button" onClick={nextSlide} px="0.65rem" py="0.26rem" bg="brand.500" color="white" border="0.0625rem solid" borderColor="brand.500" cursor="pointer">
                  <Text {...caps} fontSize="0.76rem" color="white">Next ▶</Text>
                </Box>
              </Flex>
            </Flex>

            {/* Either Team Zoom Profile OR Full-Bleed Presenter Slide */}
            <Flex flex="1" minH={0} overflow="hidden">
              {spot?.kind === "previewTeam" ? (
                <PreviewTeamZoomSlide teamId={spot.teamId} onBack={() => onSpot?.(null)} />
              ) : (
                <>
                  {activeId === "scatter" && (
                    <ScatterLandscapeSlide awayId={awayId} homeId={homeId} awayTheme={awayTheme} homeTheme={homeTheme} onSelectTeam={selectTeam} />
                  )}
                  {activeId === "tape" && (
                    <TaleOfTapeSlide key={`tape-${subOverride ?? ""}`} awayId={awayId} homeId={homeId} awayTheme={awayTheme} homeTheme={homeTheme} initialSub={subOverride} onSelectTeam={selectTeam} />
                  )}
                  {activeId === "air" && (
                    <ThroughTheAirSlide awayId={awayId} homeId={homeId} awayTheme={awayTheme} homeTheme={homeTheme} />
                  )}
                  {activeId === "runpass" && (
                    <RunOrPassSlide key={`rp-${subOverride ?? ""}`} awayId={awayId} homeId={homeId} awayTheme={awayTheme} homeTheme={homeTheme} initialSub={subOverride} />
                  )}
                  {activeId === "drives" && (
                    <WhyDrivesDieSlide key={`dr-${subOverride ?? ""}`} awayId={awayId} homeId={homeId} awayTheme={awayTheme} homeTheme={homeTheme} initialSub={subOverride} />
                  )}
                  {activeId === "rematch" && (
                    <RematchRealitySlide key={`rm-${subOverride ?? ""}`} awayId={awayId} homeId={homeId} awayTheme={awayTheme} homeTheme={homeTheme} initialSub={subOverride} />
                  )}
                  {activeId === "gameday" && (
                    <GameDayVerdictSlide key={`gd-${subOverride ?? ""}`} awayId={awayId} homeId={homeId} awayTheme={awayTheme} homeTheme={homeTheme} previewModel={previewModel} scout={scout} initialSub={subOverride} />
                  )}
                </>
              )}
            </Flex>
          </Flex>
        </FauxAiFit>

        {/* Slide-Over Definition Drawer (same smooth right-edge overlay as GameScene!) */}
        {drawerDef && (
          <DefinitionLinks.Provider value={drawerLinks}>
            <FauxAiGptDefinitionDrawer
              definition={drawerDef}
              game={null}
              onClose={() => setDrawerDef(null)}
            />
          </DefinitionLinks.Provider>
        )}
      </Box>
    </PosterTermContext.Provider>
  );
};

export default FauxAiPreviewScene;
