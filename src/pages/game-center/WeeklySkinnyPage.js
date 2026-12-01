import { useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import { ArrowLeft, Download, X } from "lucide-react";
import { useGamesHubData } from "../../hooks/useGamesHubData";
import { pickWeeks } from "../../utils/gamesHubModel";
import { fetchJson, gameCenterPaths } from "../../utils/gameCenterPayloads";
import { GAME_CENTER_SEASONS } from "../../components/molecules/game/SeasonSelector";
import { SKINNY_H, SKINNY_W, WeeklySkinnyStrip, hasSkinnyCutout } from "../../components/game/export/WeeklySkinnyStrip";
import { WeeklySkinnyCollectorStrip } from "../../components/game/export/WeeklySkinnyCollectorStrip";
import { WeeklySkinnyW12CollectorStrip } from "../../components/game/export/WeeklySkinnyW12CollectorStrip";
import { downloadDataUrl } from "../../components/game/export/exportImage";

const COLOR_MODES = [
  { id: "conference", label: "MEAC Silver / SWAC Dark" },
  { id: "winner", label: "Winner Color" },
  { id: "dvd", label: "All Silver" },
  { id: "dark", label: "All Dark" },
];

const slugFor = (game) => {
  const away = (game?.away?.shortName || game?.away?.teamId || "away").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const home = (game?.home?.shortName || game?.home?.teamId || "home").toLowerCase().replace(/[^a-z0-9]+/g, "");
  return `${away}-at-${home}`;
};

const captureStrip = async (node, filename) => {
  if (!node) return;
  const { toPng } = await import("html-to-image");
  const url = await toPng(node, {
    pixelRatio: 2,
    cacheBust: true,
    width: SKINNY_W,
    height: SKINNY_H,
    style: { transform: "none" },
  });
  downloadDataUrl(url, filename);
};

const WeeklySkinnyPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { season, setSeason, availableWeeks, allGames, isLoading } = useGamesHubData();

  const initialWeekParam = searchParams.get("week");
  const [selectedWeek, setSelectedWeek] = useState(initialWeekParam ? Number(initialWeekParam) : null);
  const [colorMode, setColorMode] = useState("conference");
  const [activeItem, setActiveItem] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [downloadingAll, setDownloadingAll] = useState(false);

  const stripRefs = useRef({});
  const cutoutStripRefs = useRef({});
  const collectorStripRefs = useRef({});
  const modalRef = useRef(null);

  const defaultWeek = useMemo(() => pickWeeks(allGames).last?.week ?? availableWeeks[availableWeeks.length - 1] ?? null, [allGames, availableWeeks]);
  const activeWeek = selectedWeek ?? defaultWeek;

  const weekGames = useMemo(() => {
    if (!activeWeek) return [];
    return allGames.filter((g) => Number(g.week) === Number(activeWeek) && g.isFinal);
  }, [allGames, activeWeek]);

  const hasAnyCutouts = useMemo(() => weekGames.some((g) => hasSkinnyCutout(g)), [weekGames]);

  const detailQueries = useQueries({
    queries: weekGames
      .filter((g) => g.gamePathId)
      .map((g) => ({
        queryKey: ["game-file", season, g.gamePathId],
        queryFn: () => fetchJson(gameCenterPaths.gameFile(season, g.gamePathId)),
        staleTime: 5 * 60 * 1000,
      })),
  });

  const gameDetails = useMemo(() => {
    const map = {};
    const withPath = weekGames.filter((g) => g.gamePathId);
    withPath.forEach((g, idx) => {
      if (detailQueries[idx]?.data) map[g.id] = detailQueries[idx].data;
    });
    return map;
  }, [weekGames, detailQueries]);

  const handleSeasonChange = (nextSeason) => {
    setSeason(nextSeason);
    setSelectedWeek(null);
    setSearchParams({ season: String(nextSeason) });
  };

  const handleWeekChange = (nextWeek) => {
    setSelectedWeek(nextWeek);
    setSearchParams({ season: String(season), week: String(nextWeek) });
  };

  const refsForMode = (mode) => {
    if (mode === "collector") return collectorStripRefs.current;
    if (mode === "cutout") return cutoutStripRefs.current;
    return stripRefs.current;
  };

  const handleDownloadOne = async (game, mode) => {
    const refs = refsForMode(mode);
    const node = modalRef.current || refs[game.id];
    if (!node || busyId) return;
    setBusyId(game.id);
    try {
      const suffix = mode === "classic" ? "" : `-${mode}`;
      await captureStrip(node, `skinny-${season}-wk${activeWeek}-${slugFor(game)}${suffix}.png`);
    } finally {
      setBusyId(null);
    }
  };

  const handleDownloadAll = async (mode = "classic") => {
    if (downloadingAll || weekGames.length === 0) return;
    setDownloadingAll(true);
    const refs = refsForMode(mode);
    const suffix = mode === "classic" ? "" : `-${mode}`;
    try {
      for (const game of weekGames) {
        const node = refs[game.id];
        if (node) {
          await captureStrip(node, `skinny-${season}-wk${activeWeek}-${slugFor(game)}${suffix}.png`);
        }
      }
    } finally {
      setDownloadingAll(false);
    }
  };

  const thumbScale = 0.3;
  const thumbW = Math.round(SKINNY_W * thumbScale);
  const thumbH = Math.round(SKINNY_H * thumbScale);

  return (
    <Box minH="100vh" bg="bg.primary" pt="calc(var(--app-header-height) + 1.5rem)" pb={16} px={{ base: 4, md: 8 }}>
      <Flex maxW="1440px" mx="auto" direction="column" gap={6}>
        {/* Top Controls */}
        <Flex wrap="wrap" align="center" justify="space-between" gap={4} pb={4} borderBottom="1px solid" borderColor="line.strong">
          <Flex align="center" gap={4}>
            <Flex
              as="button"
              type="button"
              onClick={() => navigate("/game-center/games")}
              align="center"
              gap={2}
              px={3}
              py={2}
              borderRadius="md"
              border="1px solid"
              borderColor="line.strong"
              color="text.secondary"
              _hover={{ bg: "line", color: "text.primary" }}
            >
              <ArrowLeft size={14} />
              <Text fontSize="11px" fontWeight="900" textTransform="uppercase" letterSpacing="0.12em">
                Games
              </Text>
            </Flex>
            <Box>
              <Text fontSize="22px" fontWeight="950" color="text.primary" textTransform="uppercase" letterSpacing="-0.02em" lineHeight={1.1}>
                Weekly Skinny
              </Text>
              <Text fontSize="12px" color="text.secondary">
                {weekGames.length} played {weekGames.length === 1 ? "game" : "games"} · Click any strip to view or download
              </Text>
            </Box>
          </Flex>

          <Flex wrap="wrap" align="center" gap={3}>
            {/* Season selector */}
            <Flex as="select" value={season} onChange={(e) => handleSeasonChange(Number(e.target.value))} bg="bg.card" color="text.primary" border="1px solid" borderColor="line.strong" borderRadius="md" px={3} h="2.25rem" fontSize="12px" fontWeight="800">
              {GAME_CENTER_SEASONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Flex>

            {/* Week selector */}
            <Flex as="select" value={activeWeek ?? ""} onChange={(e) => handleWeekChange(Number(e.target.value))} bg="bg.card" color="text.primary" border="1px solid" borderColor="line.strong" borderRadius="md" px={3} h="2.25rem" fontSize="12px" fontWeight="800">
              {availableWeeks.map((w) => (
                <option key={w} value={w}>
                  Week {w}
                </option>
              ))}
            </Flex>

            {/* Color Mode */}
            <Flex bg="bg.card" p={1} borderRadius="md" border="1px solid" borderColor="line.strong" gap={1}>
              {COLOR_MODES.map((m) => (
                <Flex
                  key={m.id}
                  as="button"
                  type="button"
                  onClick={() => setColorMode(m.id)}
                  px={3}
                  py={1}
                  borderRadius="sm"
                  bg={colorMode === m.id ? "brand.500" : "transparent"}
                  color={colorMode === m.id ? "white" : "text.secondary"}
                  _hover={{ color: colorMode === m.id ? "white" : "text.primary" }}
                >
                  <Text fontSize="11px" fontWeight="900" textTransform="uppercase" letterSpacing="0.08em">
                    {m.label}
                  </Text>
                </Flex>
              ))}
            </Flex>

            {/* Download All */}
            <Flex
              as="button"
              type="button"
              onClick={() => handleDownloadAll("classic")}
              align="center"
              gap={2}
              px={4}
              h="2.25rem"
              borderRadius="md"
              bg="brand.500"
              color="white"
              _hover={{ bg: "brand.400" }}
              opacity={downloadingAll || weekGames.length === 0 ? 0.55 : 1}
            >
              <Download size={14} />
              <Text fontSize="11px" fontWeight="900" textTransform="uppercase" letterSpacing="0.12em">
                {downloadingAll ? "Downloading..." : "Download All"}
              </Text>
            </Flex>
          </Flex>
        </Flex>

        {/* Strips Shelf */}
        {isLoading ? (
          <Flex align="center" justify="center" minH="320px">
            <Spinner color="brand.500" size="lg" />
          </Flex>
        ) : weekGames.length === 0 ? (
          <Flex align="center" justify="center" minH="240px" bg="bg.secondary" borderRadius="lg" border="1px solid" borderColor="whiteAlpha.100">
            <Text fontSize="14px" color="text.secondary">
              No completed games found for Week {activeWeek ?? "—"}.
            </Text>
          </Flex>
        ) : (
          <Flex direction="column" gap={10}>
            {/* Section 1: Classic Spines */}
            <Flex wrap="wrap" gap={4} justify="flex-start" align="flex-start">
              {weekGames.map((game) => (
                <Box
                  key={game.id}
                  as="button"
                  type="button"
                  onClick={() => setActiveItem({ game, mode: "classic" })}
                  w={`${thumbW}px`}
                  h={`${thumbH}px`}
                  borderRadius="md"
                  overflow="hidden"
                  border="1px solid"
                  borderColor="whiteAlpha.200"
                  _hover={{ borderColor: "brand.500", transform: "translateY(-4px)" }}
                  transition="all 0.15s ease"
                  position="relative"
                  bg="bg.secondary"
                  flexShrink={0}
                >
                  <Box style={{ transform: `scale(${thumbScale})`, transformOrigin: "top left", width: `${SKINNY_W}px`, height: `${SKINNY_H}px` }} pointerEvents="none">
                    <WeeklySkinnyStrip game={game} colorMode={colorMode} showCutouts={false} />
                  </Box>
                </Box>
              ))}
            </Flex>

            {/* Section 2: Player Cutout Edition */}
            {hasAnyCutouts && (
              <Flex direction="column" gap={4} pt={6} borderTop="1px solid" borderColor="line.strong">
                <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
                  <Box>
                    <Text fontSize="16px" fontWeight="950" color="text.primary" textTransform="uppercase" letterSpacing="0.04em">
                      Player Cutout Edition
                    </Text>
                    <Text fontSize="12px" color="text.secondary">
                      DVD spines with Week {activeWeek} player cutouts at the bottom
                    </Text>
                  </Box>
                  <Flex
                    as="button"
                    type="button"
                    onClick={() => handleDownloadAll("cutout")}
                    align="center"
                    gap={2}
                    px={4}
                    h="2.1rem"
                    borderRadius="md"
                    border="1px solid"
                    borderColor="line.strong"
                    color="text.secondary"
                    _hover={{ bg: "line", color: "text.primary" }}
                    opacity={downloadingAll ? 0.55 : 1}
                  >
                    <Download size={13} />
                    <Text fontSize="11px" fontWeight="900" textTransform="uppercase" letterSpacing="0.1em">
                      {downloadingAll ? "Downloading..." : "Download All Cutouts"}
                    </Text>
                  </Flex>
                </Flex>

                <Flex wrap="wrap" gap={4} justify="flex-start" align="flex-start">
                  {weekGames.map((game) => (
                    <Box
                      key={`${game.id}-cutout`}
                      as="button"
                      type="button"
                      onClick={() => setActiveItem({ game, mode: "cutout" })}
                      w={`${thumbW}px`}
                      h={`${thumbH}px`}
                      borderRadius="md"
                      overflow="hidden"
                      border="1px solid"
                      borderColor="whiteAlpha.200"
                      _hover={{ borderColor: "brand.500", transform: "translateY(-4px)" }}
                      transition="all 0.15s ease"
                      position="relative"
                      bg="bg.secondary"
                      flexShrink={0}
                    >
                      <Box style={{ transform: `scale(${thumbScale})`, transformOrigin: "top left", width: `${SKINNY_W}px`, height: `${SKINNY_H}px` }} pointerEvents="none">
                        <WeeklySkinnyStrip game={game} colorMode={colorMode} showCutouts />
                      </Box>
                    </Box>
                  ))}
                </Flex>
              </Flex>
            )}

            {/* Section 3: Collector's Edition (Bespoke DVD / Steelbook / Criterion / VHS Spines) */}
            {hasAnyCutouts && (
              <Flex direction="column" gap={4} pt={6} borderTop="1px solid" borderColor="line.strong">
                <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
                  <Box>
                    <Text fontSize="16px" fontWeight="950" color="text.primary" textTransform="uppercase" letterSpacing="0.04em">
                      Collector&apos;s Edition
                    </Text>
                    <Text fontSize="12px" color="text.secondary">
                      Criterion, Steelbook, Swiss Grid, 90s VHS, Swatch &amp; Gold Foil spines with glossy case sheen
                    </Text>
                  </Box>
                  <Flex
                    as="button"
                    type="button"
                    onClick={() => handleDownloadAll("collector")}
                    align="center"
                    gap={2}
                    px={4}
                    h="2.1rem"
                    borderRadius="md"
                    border="1px solid"
                    borderColor="line.strong"
                    color="text.secondary"
                    _hover={{ bg: "line", color: "text.primary" }}
                    opacity={downloadingAll ? 0.55 : 1}
                  >
                    <Download size={13} />
                    <Text fontSize="11px" fontWeight="900" textTransform="uppercase" letterSpacing="0.1em">
                      {downloadingAll ? "Downloading..." : "Download All Collector"}
                    </Text>
                  </Flex>
                </Flex>

                <Flex wrap="wrap" gap={4} justify="flex-start" align="flex-start">
                  {weekGames.map((game, idx) => (
                    <Box
                      key={`${game.id}-collector`}
                      as="button"
                      type="button"
                      onClick={() => setActiveItem({ game, index: idx, mode: "collector" })}
                      w={`${thumbW}px`}
                      h={`${thumbH}px`}
                      borderRadius="md"
                      overflow="hidden"
                      border="1px solid"
                      borderColor="whiteAlpha.200"
                      _hover={{ borderColor: "brand.500", transform: "translateY(-4px)" }}
                      transition="all 0.15s ease"
                      position="relative"
                      bg="bg.secondary"
                      flexShrink={0}
                    >
                      <Box style={{ transform: `scale(${thumbScale})`, transformOrigin: "top left", width: `${SKINNY_W}px`, height: `${SKINNY_H}px` }} pointerEvents="none">
                        {Number(activeWeek) === 12 ? (
                          <WeeklySkinnyW12CollectorStrip game={game} index={idx} />
                        ) : (
                          <WeeklySkinnyCollectorStrip game={game} detail={gameDetails[game.id]} index={idx} />
                        )}
                      </Box>
                    </Box>
                  ))}
                </Flex>
              </Flex>
            )}
          </Flex>
        )}
      </Flex>

      {/* Off-screen full-size strips for crisp PNG export */}
      <Box position="fixed" left="-20000px" top={0} aria-hidden="true" pointerEvents="none">
        {weekGames.map((game) => (
          <WeeklySkinnyStrip
            key={game.id}
            game={game}
            colorMode={colorMode}
            showCutouts={false}
            innerRef={(el) => {
              if (el) stripRefs.current[game.id] = el;
            }}
          />
        ))}
        {hasAnyCutouts && weekGames.map((game) => (
          <WeeklySkinnyStrip
            key={`${game.id}-cutout`}
            game={game}
            colorMode={colorMode}
            showCutouts
            innerRef={(el) => {
              if (el) cutoutStripRefs.current[game.id] = el;
            }}
          />
        ))}
        {hasAnyCutouts && weekGames.map((game, idx) => (
          Number(activeWeek) === 12 ? (
            <WeeklySkinnyW12CollectorStrip
              key={`${game.id}-collector`}
              game={game}
              index={idx}
              innerRef={(el) => {
                if (el) collectorStripRefs.current[game.id] = el;
              }}
            />
          ) : (
            <WeeklySkinnyCollectorStrip
              key={`${game.id}-collector`}
              game={game}
              detail={gameDetails[game.id]}
              index={idx}
              innerRef={(el) => {
                if (el) collectorStripRefs.current[game.id] = el;
              }}
            />
          )
        ))}
      </Box>

      {/* Click-to-view Modal */}
      {activeItem && (
        <Box position="fixed" inset={0} zIndex={2000} bg="rgba(0,0,0,0.88)" overflowY="auto" onClick={() => setActiveItem(null)}>
          <Flex direction="column" align="center" py={6} gap={4} onClick={(e) => e.stopPropagation()}>
            <Flex gap={3}>
              <Flex
                as="button"
                type="button"
                onClick={() => handleDownloadOne(activeItem.game, activeItem.mode)}
                align="center"
                gap={2}
                px={4}
                h="2.4rem"
                borderRadius="md"
                bg="brand.500"
                color="white"
                _hover={{ bg: "brand.400" }}
                opacity={busyId === activeItem.game.id ? 0.6 : 1}
              >
                <Download size={15} />
                <Text fontSize="12px" fontWeight="900" textTransform="uppercase" letterSpacing="0.12em">
                  {busyId === activeItem.game.id ? "Saving..." : "Save PNG"}
                </Text>
              </Flex>
              <Flex as="button" type="button" onClick={() => setActiveItem(null)} align="center" gap={2} px={4} h="2.4rem" borderRadius="md" bg="whiteAlpha.200" color="white" _hover={{ bg: "whiteAlpha.300" }}>
                <X size={15} />
                <Text fontSize="12px" fontWeight="900" textTransform="uppercase" letterSpacing="0.12em">
                  Close
                </Text>
              </Flex>
            </Flex>
            <Box boxShadow="0 1rem 3rem rgba(0,0,0,0.6)" style={{ zoom: Math.min(0.65, (window.innerHeight - 120) / SKINNY_H) }}>
              {activeItem.mode === "collector" ? (
                Number(activeWeek) === 12 ? (
                  <WeeklySkinnyW12CollectorStrip game={activeItem.game} index={activeItem.index ?? 0} innerRef={modalRef} />
                ) : (
                  <WeeklySkinnyCollectorStrip game={activeItem.game} detail={gameDetails[activeItem.game.id]} index={activeItem.index ?? 0} innerRef={modalRef} />
                )
              ) : (
                <WeeklySkinnyStrip game={activeItem.game} colorMode={colorMode} showCutouts={activeItem.mode === "cutout"} innerRef={modalRef} />
              )}
            </Box>
          </Flex>
        </Box>
      )}
    </Box>
  );
};

export default WeeklySkinnyPage;
