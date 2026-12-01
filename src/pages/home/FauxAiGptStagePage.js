import "../../components/organisms/fauxAiGpt/theme.css";
import { useMemo, useReducer, useRef, useState } from "react";
import { Box, Flex, Spinner, Text } from "@chakra-ui/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchGame } from "../game-center/GamePage";
import { useNavigate } from "react-router-dom";
import { interpretStagePrompt, findStageReplyChoice } from "./chat/fauxAiStageConversation";
import { getFauxMetricDefinition } from "./chat/fauxAiMetricRequest";
import HomeHero from "../../components/organisms/home/HomeHero";
import { useGamesHubData } from "../../hooks/useGamesHubData";
import { fetchPreviewFile } from "../../hooks/useGamePreview";
import { parsePreviewId } from "../../utils/gamePreview";
import { TEAM_ANALYTICS_BASE } from "../../hooks/useTeamAnalyticsData";
import { fetchJson } from "../../utils/gameCenterPayloads";
import { useHeroExtraFaces } from "../../components/organisms/home/hero/HeroExtraFaces";
import {
  FauxAiBentoBoard,
  FauxAiChatPane,
  FauxAiPresentFrame,
  FauxAiScaled,
  FauxAiGameScene,
  FauxAiDefinitionScene,
  DefinitionLinks,
  sectionLabel,
  WeekResultsView,
  groupByWeek,
  FauxAiInspector,
  FauxAiRail,
  FauxAiStageShell,
  bentoActions,
  buildGameHeaderModel,
  createInitialBentoBoardState,
  fauxAiBentoReducer,
  formatBentoViewLabel,
  getBentoTeamMeta,
  getFocusedBentoContext,
  FauxAiSegmented,
  SCHEME_OPTIONS,
} from "../../components/organisms/fauxAiGpt";
import { FauxAiPreviewScene, PREVIEW_CHAPTERS } from "../../components/organisms/fauxAiGpt/preview/FauxAiPreviewScene";
import { SWAC_CHAMP_PREVIEW_ID } from "../../components/organisms/fauxAiGpt/preview/swacChampDeepDiveData";
import fixture from "../../components/organisms/test/fauxAiBentoFixture.json";
import { useColorScheme } from "../../theme/colorScheme";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage page (route /lab/faux-ai-gpt): the home page as the Faux AI. Landing is the real home page
// (four rotating tiles, the Glory section) with the chat docked at the bottom; once something is asked, a wide
// chat can clarify the request before a resolved view opens the path rail and 16:9 stage.
// Published games and schedules supply the subjects for both scene and board renderers.
//
// ─────────────────────────────────────────────────────────────────────────────

const GAME_ID = "aamupvamu26";

// Definitions retain their source game through nested definition links.
const sceneGameId = (scene) => {
  for (let step = scene; step; step = step.from) {
    if (step.gameId) return step.gameId;
  }
  return null;
};

// GPT-fork helper: route SWAC Championship / Game Preview deep-dive prompts directly to FauxAiPreviewScene.
const parsePreviewPrompt = (rawText) => {
  const q = String(rawText ?? "").trim().toLowerCase();
  if (!/(swac\s*champ|championship|preview|aamu.*pvamu|pvamu.*aamu|18[\s-]*team|scatter|through\s+the\s+air|run\s+or\s+pass|mismatch\s*board|why\s+drives\s+die|game\s*plans?|drive\s*autops|red\s*team|prediction\s*ledger|watch\s*sheet|two[\s-]*voice\s*debate|scout\s*poster)/i.test(q)) {
    return null;
  }
  let chapter = "cover";
  let sub = null;
  if (/scatter|18[\s-]*team|landscape|conference\s+map/.test(q)) chapter = "scatter";
  else if (/tale\s+of|breaking\s+point|last\s*3|form/.test(q)) { chapter = "tape"; sub = /breaking/.test(q) ? "breaking" : /form|last\s*3/.test(q) ? "form" : "tape"; }
  else if (/through\s+the\s+air|deep\s+ball|adot|yac/.test(q)) chapter = "air";
  else if (/run\s+or\s+pass|mismatch|on\s+the\s+ground|special\s+teams/.test(q)) {
    chapter = "runpass";
    sub = /mismatch/.test(q) ? "board" : /ground/.test(q) ? "ground" : /special/.test(q) ? "special" : "tendency";
  } else if (/why\s+drives\s+die|autops|game\s*plan|coordinator|red\s*team/.test(q)) {
    chapter = "drives";
    sub = /plan|coordinator/.test(q) ? "plans" : /red\s*team/.test(q) ? "redteam" : "autopsy";
  } else if (/rematch|week\s*10|skill\s*or\s*luck|oct\s*12|intangible|common\s*opp|reality/.test(q)) {
    chapter = "rematch";
    sub = /common/.test(q) ? "common" : /oct\s*12|intangible/.test(q) ? "intangibles" : "reality";
  } else if (/people\s+to\s+watch|qb\s*duel|prediction|ledger|watch\s*sheet|three\s*paths|debate|scout\s*poster/.test(q)) {
    chapter = "gameday";
    sub = /people|qb\s*duel/.test(q) ? "people" : /watch|paths/.test(q) ? "paths" : /ledger|prediction/.test(q) ? "ledger" : /debate/.test(q) ? "debate" : /poster/.test(q) ? "poster" : "people";
  }
  const chLabel = PREVIEW_CHAPTERS.find((c) => c.id === chapter)?.label ?? "Preview";
  return { gameId: SWAC_CHAMP_PREVIEW_ID, chapter, sub, label: `SWAC Championship · ${chLabel}` };
};

const SUGGESTIONS = [
  { id: "s_prev", label: "SWAC Championship Preview", text: "show swac championship preview" },
  { id: "s0", label: "Last week's results", text: "show last week's results" },
  { id: "s1", label: "Third downs after halftime", text: "show Alabama A&M Prairie View third downs after halftime" },
  { id: "s2", label: "Add Alabama A&M drives", text: "add Alabama A&M drives against Prairie View" },
  { id: "s3", label: "Counting stats", text: "show Alabama A&M Prairie View counting stats" },
  { id: "s4", label: "Go back", text: "go back" },
];

const StageStatus = ({ children, loading = false }) => (
  <Flex role="status" direction="column" align="center" justify="center" gap="0.85rem" h="full" bg="bg.primary" p="1rem" textAlign="center">
    {loading && <Spinner aria-hidden="true" color="brand.500" size="lg" />}
    <Text color="text.primary" fontSize="clamp(0.8rem, 1.3vw, 1.2rem)" fontWeight="950" textTransform="uppercase" letterSpacing="0.08em">{children}</Text>
  </Flex>
);

const FauxAiGptStagePage = () => {
  const game = fixture;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const busy = useRef(false);
  const [pending, setPending] = useState(null);
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState("present");
  const [scene, setScene] = useState(null);
  const [matchupFilter, setMatchupFilter] = useState("all");
  const { allGames, season, isLoading: gamesLoading, isError: gamesError } = useGamesHubData();
  const weekInfo = useMemo(() => groupByWeek(allGames), [allGames]);
  const [scheme, setScheme] = useColorScheme();
  const [boardState, dispatch] = useReducer(fauxAiBentoReducer, undefined, () =>
    createInitialBentoBoardState({ gameId: GAME_ID, initialViews: [{ kind: "countingStats", gameId: GAME_ID, offenseTeamId: null, period: "fullGame" }] })
  );
  const [messages, setMessages] = useState([
    { id: "m0", role: "agent", text: "Ask for a weekly recap, name a matchup, or explore a team or game." },
  ]);
  const [typing, setTyping] = useState(false);
  const [traces, setTraces] = useState([]);

  // Fetch the resolved game for either renderer. The fixture stays internal until a real subject is chosen.
  const openedId = ["game", "board", "definition"].includes(scene?.type) ? sceneGameId(scene) : null;
  const { data: openedGame, isError: gameLoadFailed } = useQuery({ queryKey: ["game", openedId], queryFn: () => fetchGame(openedId), enabled: Boolean(openedId) });
  const boardGame = openedId ? openedGame ?? null : game;
  const header = useMemo(() => buildGameHeaderModel(boardGame ?? game), [boardGame, game]);
  const focus = useMemo(() => getFocusedBentoContext(boardState), [boardState]);

  const changeScene = (next) => setScene(next);

  const activeCatalogGame = ["game", "board"].includes(scene?.type)
    ? allGames.find((item) => item.gamePathId === scene.gameId) ?? null : null;
  const conversationContext = {
    games: allGames, gamesLoading, gamesError, season,
    today: new Date().toLocaleDateString("en-CA"),
    activeGame: activeCatalogGame,
    gameData: openedGame ? { gameId: openedId, data: openedGame } : null,
    header: activeCatalogGame ? header : null,
    focus: scene?.type === "board" ? focus : null,
    supportsCompareSection: true,
  };

  const applyWorkspaceAction = (action) => {
    if (!action) return;
    if (action.type === "route") { navigate(action.route); return; }
    setStarted(true);
    if (action.type === "week") setScene({ type: "weekResults", week: action.week });
    if (action.type === "game") setScene({ type: "game", gameId: action.game.gamePathId, section: action.section, spot: action.spot ?? null, label: [action.game.awayTeam?.shortName, action.game.homeTeam?.shortName].join(" at "), from: scene?.type === "weekResults" ? scene : scene?.from });
    if (action.type === "board") {
      if (boardState.gameId !== action.game.gamePathId) dispatch(bentoActions.openGame(action.game.gamePathId));
      dispatch(action.add ? bentoActions.addCard(action.view) : bentoActions.openView(action.view));
      setScene({ type: "board", gameId: action.game.gamePathId, from: scene?.type === "weekResults" ? scene : scene?.from });
    }
  };

  // A definition on the stage: its own scene, with whatever was on the stage one step back. Opened by a
  // definition request in Present mode, or by the Present button on a definition card in the basic chat.
  const presentDefinition = (definition) => {
    if (!definition) return;
    setStarted(true);
    setMode("present");
    setScene((prev) => ({ type: "definition", definition, from: prev?.type === "definition" ? prev.from : prev }));
  };

  // A linked term inside a definition ([[term-id]]): on the stage it opens over the same game; in the basic chat
  // it answers as a new definition reply.
  const openTerm = (id) => {
    const definition = getFauxMetricDefinition(id);
    if (!definition) return;
    if (started && mode === "present") { presentDefinition(definition); return; }
    setMessages((prev) => [...prev, { id: `def_${Date.now()}`, role: "agent", text: definition.explanation, request: { intent: "definition", metricId: id }, definition, choices: [] }]);
  };
  const definitionLinks = {
    has: (id) => Boolean(getFauxMetricDefinition(id)),
    open: openTerm,
    label: (id) => getFauxMetricDefinition(id)?.term?.toLowerCase(),
  };

  const onSend = async (text, selectedChoice = null) => {
    if (busy.current || !text.trim()) return;
    busy.current = true;
    const selection = selectedChoice ?? findStageReplyChoice(text, pending);
    const agentId = `a_${Date.now()}`;
    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, role: "user", text }]);
    setTyping(true);
    try {
      let result;
      if (!selection && /^(?:exit focus|close focus|back to (?:the )?board)$/i.test(text.trim()) && scene?.type === "board") {
        dispatch(bentoActions.exitFocus());
        result = { status: "answer", detail: "Back to the board.", choices: [] };
      } else if (!selection && /^(?:go )?back$|^undo$/i.test(text.trim()) && scene) {
        // In a game, a section steps back to the game's title screen first, then the title screen to the week.
        // A spotlight steps back to the Game Summary it was opened from.
        // Standing on a player or drive inside a spotlight steps back to the spotlight first.
        if (scene.type === "game" && scene.spot && scene.section !== "compare") setScene({ ...scene, spot: null });
        else if (scene.type === "game" && String(scene.section ?? "").startsWith("spot-")) setScene({ ...scene, section: "info" });
        else if (scene.type === "game" && (scene.section ?? "summary") !== "summary") setScene({ ...scene, section: "summary", spot: null });
        else if (scene.type === "preview" && scene.spot) setScene({ ...scene, spot: null });
        else if (scene.type === "preview" && (scene.chapter ?? "cover") !== "cover") setScene({ ...scene, chapter: "cover", sub: null, spot: null });
        else if (scene.from) setScene(scene.from);
        else if (scene.type === "definition" || scene.type === "preview") setScene(null);
        else if (scene.type === "board") dispatch(bentoActions.goBack());
        result = { status: "answer", detail: "Going back.", choices: [] };
      } else if (!selection && parsePreviewPrompt(text)) {
        const pv = parsePreviewPrompt(text);
        setStarted(true);
        setMode("present");
        setScene((prev) => ({
          type: "preview",
          gameId: pv.gameId,
          chapter: pv.chapter,
          sub: pv.sub,
          from: prev?.type === "preview" ? prev.from : prev,
        }));
        result = { status: "answer", detail: `Opening ${pv.label}.`, choices: [] };
      } else {
        result = interpretStagePrompt(text, conversationContext, pending, selection);
        if (result.workspaceAction?.type === "loadMetric") {
          const targetSeason = result.workspaceAction.season;
          try {
            const data = await queryClient.fetchQuery({ queryKey: ["team-analytics", "advanced", String(targetSeason)], queryFn: () => fetchJson(`${TEAM_ANALYTICS_BASE}/advanced_${targetSeason}.json`), staleTime: 5 * 60 * 1000, retry: false });
            result = interpretStagePrompt(text, { ...conversationContext, metricData: { season: targetSeason, data } }, pending, { request: result.request });
          } catch {
            result = { status: "unavailable", detail: "The metric data could not be loaded. You can try again.", request: result.request, choices: [{ id: "retryMetric", label: "Try again", aliases: ["retry"], request: result.request }] };
          }
        }
        if (result.workspaceAction?.type === "loadGame") {
          const gameId = result.workspaceAction.game.gamePathId;
          try {
            const data = await queryClient.fetchQuery({ queryKey: ["game", gameId], queryFn: () => fetchGame(gameId) });
            result = interpretStagePrompt(text, { ...conversationContext, gameData: { gameId, data } }, pending, { request: result.request });
          } catch {
            result = { status: "unavailable", detail: "Game details could not be loaded. Try again when the connection is restored.", request: result.request, choices: [{ id: "retry", label: "Try again", aliases: ["retry", "try again"], request: result.request }] };
          }
        }
        if (result.workspaceAction?.type === "route" && result.workspaceAction.route.startsWith("/game/preview/")) {
          const previewId = decodeURIComponent(result.workspaceAction.route.slice("/game/preview/".length));
          const preview = parsePreviewId(previewId);
          try {
            await queryClient.fetchQuery({ queryKey: ["game-preview", preview.season, previewId], queryFn: () => fetchPreviewFile(preview.season, previewId), staleTime: Infinity, retry: false });
          } catch {
            result = interpretStagePrompt(text, { ...conversationContext, previewUnavailable: true }, pending, { request: result.request });
          }
        }
      }
      setPending(result.status === "ready" || (result.status === "answer" && !result.choices?.length && !result.definition) ? null : { ...result, messageId: agentId });
      setMessages((prev) => [...prev, { id: agentId, role: "agent", text: result.detail, request: result.request ?? null, choices: result.choices ?? [], definition: result.definition ?? null, metricValue: result.metricValue ?? null }]);
      const request = result.request;
      const trace = {
        id: agentId,
        input: text,
        action: result.workspaceAction?.type ?? result.status,
        matched: (request?.teamIds ?? []).map((id) => ({ phrase: id, kind: "entity", canonical: getBentoTeamMeta(id).name })),
        lens: request?.intent ? { id: request.kind ?? request.intent, label: request.kind ?? request.intent, why: selection ? "clarification choice" : "request and current view" } : null,
        scope: ["season", "week", "period", "offenseTeamId"].filter((key) => request?.[key] != null)
          .map((key) => ({ key, value: String(request[key]), source: selection ? "clarification" : "request or current view" })),
        data: [],
        coverage: result.status === "unavailable" ? "gap" : "ok",
        reply: result.detail,
        clarification: result.status === "clarify" ? { question: result.detail, options: result.choices.map((item) => item.label) } : null,
      };
      setTraces((prev) => [trace, ...prev]);
      applyWorkspaceAction(result.workspaceAction);
      // Present mode only: a definition request puts the definition on the stage. The basic chat keeps it in chat.
      if (started && mode === "present" && result.request?.intent === "definition" && result.definition) presentDefinition(result.definition);
    } finally {
      busy.current = false;
      setTyping(false);
    }
  };

  const chatMessages = messages.map((message) => ({
    ...message,
    actions: message.id === pending?.messageId ? (message.choices ?? []).map((item) => ({ label: item.label, onSelect: () => onSend(item.label, item) })) : [],
  }));

  const sceneGames = useMemo(
    () => (scene?.type === "weekResults" ? [...(weekInfo.byWeek.get(scene.week) ?? [])].sort((a, b) => String(a.date).localeCompare(String(b.date))) : []),
    [scene, weekInfo]
  );
  // A game card opens that game on the stage: the board runs on its published file, under the themed game
  // banner, with the week it came from one step back. Buttons and typed requests go to the same views.
  const openGame = (g) => {
    setScene({ type: "game", gameId: g.gamePathId, section: "summary", label: `${g.awayTeam?.shortName ?? "Away"} at ${g.homeTeam?.shortName ?? "Home"}`, from: scene });
  };
  const sceneBack = scene?.type === "game" ? scene.from ?? null : null;
  const shownGame = boardGame ?? game;
  const board = <FauxAiBentoBoard game={shownGame} boardState={boardState} dispatch={dispatch} compact />;
  const sceneStage = scene?.type === "weekResults"
    ? (
      <WeekResultsView
        week={scene.week}
        games={sceneGames}
        onOpenGame={openGame}
        playedWeeks={weekInfo.playedWeeks}
        onSelectWeek={(week) => changeScene({ type: "weekResults", week })}
        matchupFilter={matchupFilter}
        onMatchupFilterChange={setMatchupFilter}
      />
    )
    : scene?.type === "game"
      ? (openedGame
        // A stat name on the slides opens its definition over this game, with this game's plays as examples.
        ? <FauxAiGameScene game={openedGame} header={header} section={scene.section ?? "summary"} onSection={(sec) => setScene({ ...scene, section: sec, spot: null })} getDefinition={getFauxMetricDefinition} onDefine={presentDefinition}
          spot={scene.spot ?? null} onSpot={(spot) => setScene((cur) => ({ ...cur, spot }))} />
        : gameLoadFailed
          ? <StageStatus>Game details are unavailable</StageStatus>
          : <StageStatus loading>Loading game</StageStatus>)
      : scene?.type === "preview"
        ? (
          <FauxAiPreviewScene
            gameId={scene.gameId}
            chapter={scene.chapter ?? "cover"}
            initialSub={scene.sub ?? null}
            onChapter={(nextChapter) => setScene((cur) => ({ ...cur, chapter: nextChapter, sub: null, spot: null }))}
            getDefinition={getFauxMetricDefinition}
            spot={scene.spot ?? null}
            onSpot={(spot) => setScene((cur) => ({ ...cur, spot }))}
          />
        )
        : scene?.type === "definition"
          // Only the source game's published plays; an unscoped definition has no demo-game fallback.
          ? <FauxAiDefinitionScene key={`${scene.definition.id}:${openedId ?? "unscoped"}`} definition={scene.definition} game={openedGame} />
          : null;
  const stage = typing && !pending ? <StageStatus loading>Preparing your view</StageStatus> : sceneStage;
  const showDemoBoard = !typing && scene?.type === "board";
  const idleStage = <StageStatus>Choose a recap or ask for game stats</StageStatus>;

  const boardSteps = [
    { id: "game", label: `${header.away.shortName} @ ${header.home.shortName}`, sub: scene?.type === "game" ? "Game" : undefined, active: !focus.isFocused, onSelect: () => dispatch(bentoActions.exitFocus()) },
    ...focus.breadcrumb.map((b, i) => {
      const [main, ...rest] = formatBentoViewLabel(b.view).split(" · ");
      const last = i === focus.breadcrumb.length - 1;
      return { id: `step_${i}`, label: main, sub: rest.join(" · "), active: last, onSelect: () => dispatch(bentoActions.jumpBreadcrumb(i)) };
    }),
  ];
  // The path, root to current: the week (when the game came from one), then the game and whatever is open in it.
  const steps = scene?.type === "weekResults"
    ? [{ id: "week", label: `W${scene.week}`, sub: "Results", active: true }]
    : scene?.type === "game"
      ? [
        ...(sceneBack ? [{ id: "week", label: `W${sceneBack.week}`, sub: "Results", onSelect: () => changeScene(sceneBack) }] : []),
        { id: "scene_game", label: scene.label, sub: "Game", active: (scene.section ?? "summary") === "summary", onSelect: () => setScene({ ...scene, section: "summary" }) },
        // A spotlight sits under the Game Summary it was opened from, so that step stays in the path and leads back.
        ...(String(scene.section ?? "").startsWith("spot-") ? [{ id: "scene_info", label: sectionLabel("info", header), onSelect: () => setScene({ ...scene, section: "info" }) }] : []),
        ...((scene.section ?? "summary") !== "summary" ? [{ id: "scene_section", label: sectionLabel(scene.section, header), active: !scene.spot, onSelect: scene.spot ? () => setScene({ ...scene, spot: null }) : undefined }] : []),
        // What the spotlight is standing on (a player or a drive) is its own step under the spotlight.
        ...(scene.spot ? [{
          id: "scene_spot",
          label: scene.spot.type === "player" ? String(scene.spot.name ?? "").split(",")[0] : `${scene.spot.teamId ? String(scene.spot.teamId).replace(/^(swac|meac)/, "").toUpperCase() : ""} drive`,
          sub: scene.spot.type === "player" ? [scene.spot.position, scene.spot.number != null ? `#${scene.spot.number}` : null].filter(Boolean).join(" ") || "Player" : `Q${scene.spot.quarter} ${String(scene.spot.clock ?? "").replace(/^0(?=\d:)/, "")}`,
          active: true,
        }] : []),
      ]
      : scene?.type === "board" ? [{ id: "week", label: `W${header.week}`, sub: "Slate", disabled: true }, ...boardSteps]
        : scene?.type === "preview"
          ? [
            ...(scene.from ? [{ id: "pv_from", label: scene.from.type === "weekResults" ? `W${scene.from.week}` : scene.from.label ?? "Back", sub: scene.from.type === "weekResults" ? "Results" : "Game", onSelect: () => changeScene(scene.from) }] : []),
            { id: "pv_root", label: "AAMU @ PVAMU", sub: "Preview", active: (scene.chapter ?? "cover") === "cover" && !scene.spot, onSelect: () => setScene((cur) => ({ ...cur, chapter: "cover", sub: null, spot: null })) },
            ...((scene.chapter ?? "cover") !== "cover" ? [{ id: "pv_ch", label: PREVIEW_CHAPTERS.find((c) => c.id === scene.chapter)?.label ?? scene.chapter, sub: "Deep Dive", active: !scene.spot, onSelect: scene.spot ? () => setScene((cur) => ({ ...cur, spot: null })) : undefined }] : []),
            ...(scene.spot?.kind === "previewTeam" ? [{ id: "pv_team", label: scene.spot.label ?? scene.spot.teamId, sub: "Team Profile", active: true }] : []),
          ]
          : scene?.type === "definition"
          ? [
            ...(scene.from ? [{ id: "def_from", label: scene.from.type === "weekResults" ? `W${scene.from.week}` : scene.from.label ?? "Back", sub: scene.from.type === "weekResults" ? "Results" : "Game", onSelect: () => changeScene(scene.from) }] : []),
            { id: "def", label: scene.definition.term, sub: "Definition", active: true },
          ]
          : [];
  const rail = <FauxAiRail steps={typing ? [] : steps} />;

  // The landing is the home page itself, cut down to two tiles that rotate through everything (the four tile
  // carousels, the Glory definition, the Glory team of the week, all 18 schools). Its brand bar is the way
  // into the regular site ("Enter here", web browse mode) and carries the Night / Light switch.
  const extras = useHeroExtraFaces();
  const home = (
    <Box pb="9rem">
      <HomeHero
        pair
        extras={extras}
        barKicker="Web browse mode"
        barAction={<FauxAiSegmented tone="onBrand" options={SCHEME_OPTIONS} value={scheme} onChange={setScheme} />}
      />
    </Box>
  );

  const pane = (variant) => (
    <FauxAiChatPane
      variant={variant}
      context={showDemoBoard || (!typing && openedGame) ? `${header.away.shortName} at ${header.home.shortName} · Week ${header.week}` : null}
      messages={chatMessages}
      typing={typing}
      suggestions={SUGGESTIONS}
      onSend={onSend}
      onPresentDefinition={presentDefinition}
    />
  );

  return (
    <Box className="faux-ai-gpt" w="full" bg="bg.primary" p="0.75rem" pt={started ? "calc(var(--app-header-height, 64px) + 0.75rem)" : "0.75rem"}>
      <DefinitionLinks.Provider value={definitionLinks}>
      <FauxAiStageShell
        started={started}
        mode={mode}
        onModeChange={setMode}
        scheme={scheme}
        onSchemeChange={setScheme}
        home={home}
        landing={pane("landing")}
        chat={pane("chat")}
        rail={rail}
        stage={stage ?? (showDemoBoard ? board : idleStage)}
        present={
          <FauxAiPresentFrame messages={chatMessages} typing={typing} suggestions={SUGGESTIONS} onSend={onSend} scheme={scheme} onSchemeChange={setScheme} rail={rail}>
            {stage ?? (showDemoBoard ? <FauxAiScaled base={80}>{board}</FauxAiScaled> : idleStage)}
          </FauxAiPresentFrame>
        }
        inspector={<FauxAiInspector traces={traces} />}
      />
      </DefinitionLinks.Provider>
    </Box>
  );
};

export default FauxAiGptStagePage;
