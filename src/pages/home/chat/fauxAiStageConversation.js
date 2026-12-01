import { SCHOOL_WEB } from "./fauxAiDictionary";
import { levenshteinDistance, matchSchools, normalizeAndTokenize } from "./fauxAiEngine";
import { BENTO_VIEW_CAPABILITIES, PERIOD_OPTIONS, SITUATION_OPTIONS } from "../../../components/organisms/fauxAiBento/fauxAiBentoCapabilities";
import { readGameSection } from "../../../components/organisms/fauxAiBento/fauxAiGameSection";
import { readWeekRequest } from "../../../components/organisms/fauxAiBento/fauxAiWeekRequest";
import { interpretFauxMetricPrompt, resolveFauxMetricRequest } from "./fauxAiMetricRequest";
import { readSelectedWorkspaceContext } from "./fauxAiSelectedContext";
import { COMPARE_GROUPS, detectCompareGroup, isPlayerCompareCue, resolveCompareSpot } from "./fauxAiPlayerCompareRequest";

// Chat choices and typed follow-ups carry the same request. Only a ready result
// supplies a workspace action. Context is supplied by the caller, never inferred
// from the rehearsal fixture that happens to be mounted behind the chat.
const clean = (value) => normalizeAndTokenize(value).cleanedText;
const teamId = (team) => team.v5TeamId;
const school = (id) => SCHOOL_WEB.find((team) => teamId(team) === id);
const name = (id) => school(id)?.name ?? id;
const idsOf = (game) => [game.awayTeam?.teamId, game.homeTeam?.teamId];
const gameLabel = (game) => idsOf(game).map(name).join(" at ");
const gameKey = (game) => game.id ?? game.scheduleGameId ?? game.gamePathId;
const choice = (id, label, request, aliases = []) => ({ id, label, request, aliases });
const reply = (status, detail, request, choices = [], workspaceAction = null) => ({ status, detail, request, choices, workspaceAction });
const SCOPE_WORDS = ["week", "weekly", "season", "quarter", "halftime", "preview", "recap"];
const PRESERVED_WORDS = new Set(["weak", "weakly", "were", "seek", "peek", "weed", "reason", ...SCHOOL_WEB.flatMap((team) => team.aliases.flatMap((alias) => clean(alias).split(" ")))]);

// Correct only known routing vocabulary with a unique single-edit match.
// Preserve identity words and plausible ordinary words; keep the submitted chat text intact.
export function normalizeStagePrompt(input) {
  const corrections = [];
  const original = String(input ?? "");
  const hasScopeContext = /\b(?:preview|preveiw|recap|results?|games?|this|last|next|upcoming|\d{1,2})\b/i.test(original);
  const text = original.replace(/\b[a-z]{3,}\b/gi, (word) => {
    const token = word.toLowerCase();
    if (SCOPE_WORDS.includes(token) || PRESERVED_WORDS.has(token)) return word;
    const candidates = SCOPE_WORDS.filter((candidate) => levenshteinDistance(token, candidate) === 1);
    if (candidates.length !== 1 || (candidates[0] === "week" && !hasScopeContext)) return word;
    corrections.push({ input: word, interpretedAs: candidates[0] });
    return candidates[0];
  });
  return { text, corrections };
}
const REQUEST_WORDS = /\b(?:show|me|the|a|an|and|at|vs|versus|against|between|during|over|for|of|in|on|to|their|his|her|them|this|that|those|both|teams?|offenses?|sides?|away|home|please|can|could|you|give|get|pull|up|open|add|keep|put|i|meant|mean|instead|preview|pregame|pre|game|before|after|kickoff|compare|comparison|matchup|match|counting|stats?|numbers|players?|boxscore|box|score|passing|rushing|turnovers?|penalties|explosive|plays?|red|zone|all|third|3rd|fourth|4th|downs?|drives?|recap|summary|overview|results?|weekly|week|wk|first|1st|second|2nd|half|halftime|break|quarter|full|whole|last|latest|next|weekend|saturday|advanced|epa|metrics|scoring|q[1-4]|\d+)\b/g;

function readTeams(text) {
  let remaining = text;
  const exact = [];
  const ambiguous = new Map();
  const aliases = SCHOOL_WEB.flatMap((team) => team.aliases.map((alias) => ({ team, alias: clean(alias) })))
    .filter(({ alias }) => alias.length >= 2).sort((a, b) => b.alias.length - a.alias.length);
  for (const { team, alias } of aliases) {
    const pattern = new RegExp(`\\b${alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?\\b`, "g");
    if (!pattern.test(remaining)) continue;
    const owners = aliases.filter((item) => item.alias === alias);
    if (owners.length > 1) owners.forEach((item) => ambiguous.set(teamId(item.team), item.team));
    else if (!exact.includes(teamId(team))) exact.push(teamId(team));
    remaining = remaining.replace(pattern, " ");
  }
  remaining = remaining.replace(REQUEST_WORDS, " ").replace(/\s+/g, " ").trim();
  const tokens = normalizeAndTokenize(remaining);
  remaining = tokens.meaningfulTokens.join(" ");
  const fuzzy = matchSchools(tokens.cleanedText, tokens.meaningfulTokens).matchedSchools
    .filter((team) => !exact.includes(teamId(team)));
  return { exact, remaining, fuzzy: exact.length >= 2 ? [] : exact.length ? fuzzy : [...ambiguous.values(), ...fuzzy].filter((team, index, list) => list.findIndex((item) => teamId(item) === teamId(team)) === index) };
}

function readTopic(text) {
  if (/\b(?:preview|pregame|pre game|before kickoff)\b/.test(text)) return { intent: "preview" };
  if (/\b(?:compare|comparison|matchup|match up)\b/.test(text)) return { intent: "compare" };
  if (/\b(?:advanced|win probability|epa|success rate)\b/.test(text)) return { intent: "section", section: "advanced" };
  if (/\b(?:scoring plays|scoring summary)\b/.test(text)) return { intent: "section", section: "scoring" };
  if (/\b(?:third|3rd|fourth|4th) downs?\b/.test(text)) return { intent: "view", kind: "thirdDowns", situation: /\b(?:fourth|4th)\b/.test(text) ? "fourthDown" : "thirdDown" };
  if (/\b(?:passing|rushing|turnovers|penalties|explosive plays|red zone|all plays)\b/.test(text)) {
    const situation = SITUATION_OPTIONS.find((item) => clean(item.label) === text.replace(/^(?:show|add) (?:the )?/, ""))?.id
      ?? (/rushing/.test(text) ? "rushing" : /passing/.test(text) ? "passing" : /turnovers/.test(text) ? "turnovers" : /penalties/.test(text) ? "penalties" : /red zone/.test(text) ? "redZone" : /explosive/.test(text) ? "explosive" : "allPlays");
    return { intent: "view", kind: "thirdDowns", situation };
  }
  if (/\bdrives?\b/.test(text)) return { intent: "view", kind: "drives" };
  if (/\b(?:players|player stats|box ?score)\b/.test(text)) return { intent: "view", kind: "boxscore" };
  if (/\b(?:counting|team stats|stats|numbers)\b/.test(text)) return { intent: "view", kind: "countingStats" };
  if (/\b(?:recap|summary|overview|result|score|open game)\b/.test(text)) return { intent: "recap" };
  return null;
}

const readPeriod = (text) => {
  const quarter = text.match(/\bq([1-4])\b|\b(first|second|third|fourth|1st|2nd|3rd|4th) quarter\b/);
  if (quarter) return `Q${quarter[1] ?? ({ first: 1, second: 2, third: 3, fourth: 4, "1st": 1, "2nd": 2, "3rd": 3, "4th": 4 })[quarter[2]]}`;
  if (/after (?:the )?(?:half ?time|half|break)|(?:second|2nd) half/.test(text)) return "secondHalf";
  if (/before half ?time|(?:first|1st) half/.test(text)) return "firstHalf";
  if (/\b(?:full game|whole game|all quarters)\b/.test(text)) return "fullGame";
  return null;
};

export function findStageReplyChoice(input, pending) {
  const value = clean(input).replace(/^(?:i meant|i mean|the|show me|show) /, "").replace(/ please$/, "");
  const matches = (pending?.choices ?? []).filter((item) => [item.label, ...(item.aliases ?? [])].some((alias) => clean(alias) === value));
  return matches.length === 1 ? matches[0] : null;
}

function gameChoices(games, request) {
  return [...games].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 6)
    .map((game) => choice(`game:${gameKey(game)}`, `${gameLabel(game)} · ${game.date}`, { ...request, gameKey: gameKey(game) }, [game.date, gameLabel(game)]));
}

const matchupChoice = (request) => choice("compare", `Compare ${request.teamIds.map(name).join(" and ")}`, { ...request, intent: "compare", gameKey: null }, ["compare", "comparison", "matchup", "compare them"]);

function correctionAliases(game, original) {
  const replaced = idsOf(original).find((id) => !idsOf(game).includes(id));
  const replacement = idsOf(game).find((id) => !idsOf(original).includes(id));
  if (!replacement) return [];
  const oldWords = clean(name(replaced)).split(" ");
  const newWords = clean(name(replacement)).split(" ");
  const sharesName = newWords.some((word) => word.length > 3 && oldWords.includes(word));
  const correction = sharesName ? newWords.filter((word) => !oldWords.includes(word)).join(" ") : "";
  return [name(replacement), ...(school(replacement)?.aliases ?? []), correction].filter(Boolean);
}

export function resolveStageRequest(request, context) {
  if (["definition", "metricValue"].includes(request.intent)) return resolveFauxMetricRequest(request, context);
  const { games = [], gamesLoading, gamesError, season, activeGame, gameData } = context;
  if (request.intent === "chooseMatchup") return reply("clarify", "Which teams or game would you like? You can name both teams and a season or week.", { teamIds: [], season: request.season }, []);
  if (gamesLoading) return reply("unavailable", "The game schedule is still loading. Try your request again in a moment.", request);
  if (gamesError) return reply("unavailable", "The game schedule could not be loaded. Try again when the connection is restored.", request);
  if (request.season && Number(request.season) !== Number(season)) return reply("unavailable", `This stage currently has the ${season} schedule. Which matchup would you like from that season?`, request);
  if (request.intent === "week") {
    const preview = request.weekMode === "preview";
    const eligibleGames = games.filter((game) => preview ? !game.isFinal && game.date >= context.today : game.isFinal);
    const weeks = [...new Set(eligibleGames.map((game) => game.week))].filter(Number.isFinite);
    const week = request.week ?? (weeks.length ? (preview ? Math.min(...weeks) : Math.max(...weeks)) : null);
    const matches = games.filter((game) => game.week === week);
    if (!matches.length) return reply("unavailable", week == null ? preview ? "I don't have upcoming games in the loaded schedule." : "I don't have a completed week to show yet." : `I don't have games for Week ${week}.`, request);
    if (preview && matches.every((game) => game.isFinal)) return reply("clarify", `Week ${week} has already been played. Would you like its results?`, request, [choice("weekResults", `Week ${week} results`, { ...request, week, weekMode: "recap" }, ["yes", "results", "recap"])]);
    return reply("ready", `Here are the Week ${week} ${preview ? "upcoming games" : "games"}.`, request, [], { type: "week", week });
  }
  if (request.intent === "compare") {
    if (request.teamIds.length !== 2) return reply("clarify", "Which two teams would you like to compare?", request);
    if (!request.teamIds.every(school)) return reply("unavailable", "The matchup comparison currently covers the 18 SWAC and MEAC programs. Which covered teams would you like?", request);
    const params = new URLSearchParams({ tab: "matchup", teamA: request.teamIds[0], teamB: request.teamIds[1], season: String(request.season ?? season) });
    return reply("ready", `Opening the ${request.teamIds.map(name).join(" and ")} matchup comparison.`, request, [], { type: "route", route: `/team-analytics?${params}` });
  }
  if (request.intent === "playerCompare" && !context.supportsCompareSection) {
    return reply("unavailable", "Head-to-head player comparison isn't available on this stage yet.", request);
  }
  const matches = games.filter((game) => request.teamIds.every((id) => idsOf(game).includes(id)) && (request.week == null || game.week === request.week));
  let game = games.find((item) => request.gameKey === gameKey(item) && matches.includes(item));
  if (!game && activeGame && (matches.includes(activeGame) || (!request.teamIds.length && request.week == null)) && request.teamIds.length < 2) game = activeGame;
  if (!game && request.teamIds.length && matches.length === 1) [game] = matches;
  if (!game) {
    const candidates = request.intent === "preview" ? matches.filter((item) => !item.isFinal) : matches.filter((item) => item.isFinal);
    return reply("clarify", request.teamIds.length ? "Which game do you mean? You can also give an opponent, week, or date." : "Which game should I use? Name the teams, or choose a game.", request,
      [...gameChoices(candidates.length ? candidates : matches, request), ...(request.teamIds.length === 2 ? [matchupChoice(request)] : [])]);
  }
  const resolved = { ...request, gameKey: gameKey(game) };
  if (request.intent === "playerCompare") {
    if (!game.isFinal || !game.gamePathId) return reply("unavailable", `I don't have published player stats for ${gameLabel(game)}.`, resolved, [matchupChoice({ ...resolved, teamIds: idsOf(game) })]);
    if (!gameData || gameData.gameId !== game.gamePathId) {
      return reply("loading", `Checking player comparison for ${gameLabel(game)}…`, resolved, [], { type: "loadGame", game });
    }
    const awayId = game.awayTeam?.teamId ?? gameData.data?.away_team?.team_id;
    const homeId = game.homeTeam?.teamId ?? gameData.data?.home_team?.team_id;
    const compare = resolveCompareSpot(request.rawText, gameData.data, awayId, homeId, {
      explicitGroup: request.compareGroup ?? null,
      awayKey: request.awayKey ?? null,
      homeKey: request.homeKey ?? null,
    });
    if (compare.status === "ambiguous") {
      const sideTeamId = compare.side === "away" ? awayId : homeId;
      return reply("clarify", `Which ${name(sideTeamId)} player did you mean?`, resolved, compare.candidates.slice(0, 6).map((p) => choice(
        `player:${p.key}`,
        p.name,
        { ...resolved, [compare.side === "away" ? "awayKey" : "homeKey"]: p.key },
        [p.name, ...p.lastTokens],
      )));
    }
    if (compare.status === "none") {
      return reply("clarify", `I couldn't find those players in ${gameLabel(game)}. Which group would you like to compare?`, resolved,
        Object.values(COMPARE_GROUPS).map((g) => choice(`cmp:${g.id}`, g.label, { ...resolved, compareGroup: g.id }, [g.id, g.label])));
    }
    return reply("ready", `Opening ${compare.spot.label} for ${gameLabel(game)}.`, resolved, [], {
      type: "game",
      game,
      section: "compare",
      spot: compare.spot,
    });
  }
  if (!request.intent) return reply("clarify", `What would you like for ${gameLabel(game)}?`, resolved, [
    choice("overview", game.isFinal ? "Game recap" : "Game preview", { ...resolved, intent: game.isFinal ? "recap" : "preview" }, ["recap", "preview", "overview"]),
    matchupChoice({ ...resolved, teamIds: idsOf(game) }),
  ]);
  if (request.intent === "preview" && game.isFinal) {
    const related = games.filter((item) => !item.isFinal && item.date >= context.today && idsOf(item).some((id) => idsOf(game).includes(id)) && item.route?.startsWith("/game/preview/"))
      .sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(0, 3);
    return reply("clarify", `${gameLabel(game)} was played on ${game.date}. Did you mean the recap, a team comparison, or an upcoming matchup?`, resolved, [
      choice("recap", "Game recap", { ...resolved, intent: "recap" }, ["recap", "that game", "the completed game"]),
      matchupChoice({ ...resolved, teamIds: idsOf(game) }),
      ...related.map((item) => choice(`preview:${gameKey(item)}`, `${gameLabel(item)} · ${item.date} · Preview`, { ...resolved, intent: "preview", teamIds: idsOf(item), gameKey: gameKey(item) }, correctionAliases(item, game))),
      choice("another", "Another matchup", { intent: "chooseMatchup", teamIds: [], season: request.season }, ["another", "another matchup", "different teams"]),
    ]);
  }
  if (request.intent === "preview") {
    if (context.previewUnavailable) return reply("unavailable", `I couldn't load a published preview for ${gameLabel(game)}. You can still compare the teams.`, resolved, [matchupChoice({ ...resolved, teamIds: idsOf(game) })]);
    if (!game.route?.startsWith("/game/preview/")) return reply("unavailable", `I have the scheduled game for ${gameLabel(game)}, but no preview link is available.`, resolved, [matchupChoice({ ...resolved, teamIds: idsOf(game) })]);
    return reply("ready", `Opening the preview for ${gameLabel(game)}.`, resolved, [], { type: "route", route: game.route });
  }
  if (!game.isFinal || !game.gamePathId) return reply("unavailable", `I don't have published game details for ${gameLabel(game)}.`, resolved, [matchupChoice({ ...resolved, teamIds: idsOf(game) })]);
  if (request.intent === "recap" || request.intent === "section") {
    if (request.period && request.period !== "fullGame") return reply("clarify", "This overview covers the full game. Would you like it, or a filtered stats view?", resolved, [
      choice("fullGame", "Full game overview", { ...resolved, period: "fullGame" }, ["full game", "overview"]),
      choice("filteredStats", "Stats for that period", { ...resolved, intent: "view", kind: "countingStats" }, ["stats"]),
    ]);
    return reply("ready", `Opening ${request.intent === "recap" ? "the recap" : "the requested game view"} for ${gameLabel(game)}.`, resolved, [], { type: "game", game, section: request.intent === "recap" ? "summary" : request.section });
  }
  const capability = BENTO_VIEW_CAPABILITIES[request.kind];
  if (!capability) return reply("clarify", "Which view would you like to filter?", resolved, Object.values(BENTO_VIEW_CAPABILITIES)
    .filter((item) => item.supportsPeriodFilter).map((item) => choice(`view:${item.kind}`, item.shortLabel, { ...resolved, intent: "view", kind: item.kind }, [item.shortLabel])));
  if (!gameData || gameData.gameId !== game.gamePathId) return reply("loading", `Checking ${capability.shortLabel.toLowerCase()} for ${gameLabel(game)}…`, resolved, [], { type: "loadGame", game });
  if (!capability.isAvailable(gameData.data)) {
    const choices = Object.values(BENTO_VIEW_CAPABILITIES).filter((item) => item.kind !== "driveDetail" && item.isAvailable(gameData.data))
      .map((item) => choice(`view:${item.kind}`, item.shortLabel, { ...resolved, kind: item.kind, intent: item.kind === "summary" ? "recap" : "view" }, [item.shortLabel]));
    return reply("unavailable", `${capability.shortLabel} isn't available for this game. Here are the views its data supports.`, resolved, choices);
  }
  const period = request.period ?? "fullGame";
  if (!capability.supportsPeriodFilter && period !== "fullGame") return reply("clarify", `${capability.shortLabel} is available for the full game. Would you like that view?`, resolved, [choice("fullGame", "Full game", { ...resolved, period: "fullGame" }, ["yes", "full game"])]);
  const view = { kind: request.kind, gameId: game.gamePathId, offenseTeamId: request.offenseTeamId ?? null, period, situation: request.situation ?? null };
  const scope = [gameLabel(game), view.offenseTeamId ? name(view.offenseTeamId) : "Both teams", PERIOD_OPTIONS.find((item) => item.id === period)?.label].join(" · ");
  return reply("ready", `${capability.shortLabel} · ${scope}`, resolved, [], { type: "board", game, view, add: request.action === "add" });
}

function parseSlotReplacement(text, exact) {
  const insteadOf = text.match(/^(.*?)\binstead of\b(.*)$/);
  if (insteadOf) {
    const replacement = readTeams(insteadOf[1]).exact[0] ?? null;
    const target = readTeams(insteadOf[2]).exact[0] ?? null;
    return { replacementTeamId: replacement ?? exact[0] ?? null, targetTeamId: target };
  }
  const replaceWith = text.match(/\b(?:replace|swap)\b(.*?)\b(?:with|for)\b(.*)$/);
  if (replaceWith) {
    const target = readTeams(replaceWith[1]).exact[0] ?? null;
    const replacement = readTeams(replaceWith[2]).exact[0] ?? null;
    return { replacementTeamId: replacement ?? exact[0] ?? null, targetTeamId: target };
  }
  return { replacementTeamId: exact[0] ?? null, targetTeamId: null };
}

export function interpretStagePrompt(input, context, pending = null, selectedChoice = null) {
  const selected = selectedChoice ?? findStageReplyChoice(input, pending);
  if (selected) return resolveStageRequest(selected.request, context);
  const interpretedInput = normalizeStagePrompt(input).text;
  const text = clean(interpretedInput);
  if (/^(?:cancel|never mind|nevermind|forget it)$/.test(text)) return reply("answer", "Okay. What would you like to explore?", null);
  const selectedContext = readSelectedWorkspaceContext(context);
  const { exact, fuzzy, remaining } = readTeams(text);
  const topic = readTopic(text);
  const period = readPeriod(text);
  const week = text.match(/\b(?:week|wk)\s*(\d+)\b/);
  const season = text.match(/\b20\d{2}\b/);
  const namedWeekRequest = readWeekRequest(interpretedInput, { teamNamed: exact.length > 0 });
  const namesWeeklyScope = /\b(?:week|weekly|weekend|wk|w\d{1,2}|saturday|latest|last|previous|prior|most recent)\b/.test(text);
  // Explicit weekly scope overrides the open game and any pending question.
  // readWeekRequest leaves narrower requests such as "week 10 drives" alone.
  if (namedWeekRequest && !exact.length && namesWeeklyScope) {
    return resolveStageRequest({ intent: "week", teamIds: [], week: namedWeekRequest.week, weekMode: namedWeekRequest.mode ?? "recap", season: season ? Number(season[0]) : null }, context);
  }
  const metric = interpretFauxMetricPrompt(interpretedInput, {
    teamIds: exact,
    hasScope: Boolean(period || week || season || /\b(?:this season|this game|season|game)\b/.test(text)),
    pendingMetricId: readWeekRequest(interpretedInput, { teamNamed: exact.length > 0 }) ? null : pending?.request?.metricId,
    hasSelectedTeam: Boolean(selectedContext.teamId || context.activeGame),
  });
  if (metric) {
    const priorMetric = pending?.request?.metricId === metric.metricId ? pending.request : null;
    const replacement = metric.comparisonOp === "replaceSlot" ? parseSlotReplacement(text, exact) : {};
    const metricRequest = {
      ...metric,
      teamIds: metric.comparisonOp
        ? (priorMetric?.teamIds ?? [])
        : exact.length ? exact : metric.intent === "definition" ? [] : priorMetric?.teamIds ?? [],
      slots: metric.comparisonOp ? (priorMetric?.slots ?? null) : null,
      origin: priorMetric?.origin ?? selectedContext.origin ?? null,
      addedTeamIds: metric.comparisonOp === "addSubject" ? exact : null,
      replacementTeamId: replacement.replacementTeamId ?? null,
      targetTeamId: replacement.targetTeamId ?? null,
      season: season ? Number(season[0]) : metric.intent === "definition" ? null : priorMetric?.season ?? null,
      week: week ? Number(week[1]) : null,
      period: period ?? "fullGame",
      metricSide: /\b(?:defense|defensive|allowed)\b/.test(text) ? "defense" : priorMetric?.metricSide ?? "offense",
      metricScope: metric.metricScope ?? (/\bseason\b/.test(text) || season ? "season" : /\bgame\b/.test(text) ? "game" : priorMetric?.metricScope),
    };
    if (metric.intent === "metricValue" && fuzzy.length) {
      return reply("clarify", "Which team did you mean?", metricRequest, fuzzy.slice(0, 4).map((team) => {
        const nextId = teamId(team);
        const choiceReq = metric.comparisonOp === "addSubject"
          ? { ...metricRequest, addedTeamIds: [...exact, nextId] }
          : metric.comparisonOp === "replaceSlot"
            ? { ...metricRequest, replacementTeamId: nextId }
            : { ...metricRequest, teamIds: [...exact, nextId] };
        return choice(`team:${nextId}`, team.name, choiceReq, team.aliases);
      }));
    }
    return resolveStageRequest(metricRequest, context);
  }
  if (isPlayerCompareCue(interpretedInput)) {
    const compareGroup = detectCompareGroup(interpretedInput);
    const hasLoadedActiveGame = Boolean(context.activeGame && context.gameData?.gameId === context.activeGame.gamePathId);
    const activePlayerHit = !compareGroup && hasLoadedActiveGame
      && resolveCompareSpot(interpretedInput, context.gameData.data, context.activeGame.awayTeam?.teamId, context.activeGame.homeTeam?.teamId).status !== "none";
    const possiblePlayersOnActiveGame = !compareGroup && Boolean(context.activeGame) && !exact.length && Boolean(remaining);
    if (compareGroup || activePlayerHit || possiblePlayersOnActiveGame) {
      const compareRequest = {
        intent: "playerCompare",
        teamIds: exact,
        season: season ? Number(season[0]) : null,
        week: week ? Number(week[1]) : null,
        compareGroup,
        rawText: interpretedInput,
        awayKey: null,
        homeKey: null,
      };
      if (fuzzy.length && !activePlayerHit && !possiblePlayersOnActiveGame) {
        return reply("clarify", "Which team did you mean?", compareRequest, fuzzy.slice(0, 4).map((team) => choice(
          `team:${teamId(team)}`,
          team.name,
          { ...compareRequest, teamIds: [...exact, teamId(team)] },
          team.aliases,
        )));
      }
      return resolveStageRequest(compareRequest, context);
    }
  }
  if (pending?.choices?.length && /^(?:i meant|i mean|the other|no )/.test(text) && !exact.length && !fuzzy.length) {
    return reply("clarify", "Which option did you mean? You can choose one or give the full team or matchup name.", pending.request, pending.choices);
  }
  const startsNewWeek = week && !exact.length && /\b(?:results|recap|games|scores|slate)\b/.test(text);
  const followsPending = !startsNewWeek && pending?.request && (exact.length || topic || period || week || season)
    && !/^\b(?:what is|define|who is)\b/.test(text);
  const base = followsPending && !pending.request.metricId ? pending.request : {};
  const hasContext = Boolean(context.activeGame);
  const scopeOnly = !topic && (period || /\b(?:both teams|both offenses|away|home)\b/.test(text));
  const inheritedPeriod = hasContext && (topic?.intent === "view" || scopeOnly) ? selectedContext.period : null;
  const request = {
    ...base,
    ...(topic ?? (scopeOnly && hasContext ? { intent: "view", kind: context.focus?.activeView?.kind, situation: selectedContext.situation } : {})),
    teamIds: exact.length ? exact : base.teamIds ?? [],
    season: season ? Number(season[0]) : base.season ?? null,
    week: week ? Number(week[1]) : base.week ?? null,
    period: period ?? base.period ?? inheritedPeriod ?? "fullGame",
    action: /^(?:add|keep|put)\b/.test(text) ? "add" : base.action ?? "open",
  };
  if (exact.length) request.gameKey = null;
  if (fuzzy.length) return reply("clarify", "Which team did you mean?", request, fuzzy.slice(0, 4).map((team) => choice(`team:${teamId(team)}`, team.name, { ...request, teamIds: [...exact, teamId(team)] }, team.aliases)));
  if (remaining && topic) return reply("clarify", `I need more detail about “${remaining}” before opening that view. Which subject or filter do you mean?`, request);
  const weekRequest = readWeekRequest(interpretedInput, { teamNamed: request.teamIds.length > 0 || Boolean(pending) || hasContext || /\b(?:preview|compare|comparison)\b/.test(text) });
  if (weekRequest && !request.teamIds.length) return resolveStageRequest({ ...request, intent: "week", week: weekRequest.week }, context);
  if (hasContext && !request.teamIds.length && request.intent === "recap" && !pending) request.gameKey = gameKey(context.activeGame);
  const topicIndex = text.search(/\b(?:third|3rd|fourth|4th|drives?|players?|counting|stats|passing|rushing)\b/);
  const beforeTopic = topicIndex > 0 ? readTeams(text.slice(0, topicIndex)).exact : [];
  if (/\bboth (?:teams|offenses|sides)\b/.test(text)) request.offenseTeamId = null;
  else if (request.intent === "view" && (request.teamIds.length === 1 || (request.kind !== "countingStats" && beforeTopic.length === 1))) request.offenseTeamId = beforeTopic[0] ?? request.teamIds[0];
  else if (request.teamIds.length >= 2) request.offenseTeamId = null;
  else request.offenseTeamId = base.offenseTeamId ?? (hasContext ? selectedContext.teamId : null) ?? null;
  // Section parsing is restricted to the active game after resolving named entities.
  const namedElsewhere = request.teamIds.some((id) => !idsOf(context.activeGame ?? {}).includes(id));
  if (hasContext && !namedElsewhere && !pending && !period && request.action !== "add" && request.kind !== "boxscore" && !["preview", "compare"].includes(request.intent)
    && !/\b(?:third|3rd|fourth|4th|turnovers|penalties|rushing|passing)\b/.test(text)) {
    const section = readGameSection(interpretedInput, context.header);
    if (section) return reply("ready", `Opening ${section === "summary" ? "the game overview" : "the requested game view"}.`, request, [], { type: "game", game: context.activeGame, section });
  }
  if (!topic && !request.intent && !request.teamIds.length && !scopeOnly) return reply("clarify", "What would you like to explore? You can name a player or team, give a matchup, or ask for a weekly recap. Add a team, season, or topic to help me narrow it down.", null);
  return resolveStageRequest(request, context);
}
