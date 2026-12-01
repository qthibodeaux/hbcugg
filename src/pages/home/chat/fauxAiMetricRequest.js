import { GLOSSARY, ordinal } from "../../analytics/metricGlossary";
import { teamAxes } from "../../analytics/scatter/baseAxes";
import { getFauxGameTeamName } from "./fauxAiGameRequest";
import { readSelectedWorkspaceContext } from "./fauxAiSelectedContext";

const normalize = (value) => String(value ?? "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9%]+/g, " ").trim().replace(/\s+/g, " ");
const metricId = (entry) => normalize(entry.term).replace(/ /g, "-");
const entries = GLOSSARY.map((entry) => ({ ...entry, id: metricId(entry) }));
const aliases = entries.flatMap((entry) => [entry.term, ...entry.aliases].map((alias) => ({ entry, alias: normalize(alias) })))
  .sort((a, b) => b.alias.length - a.alias.length);

export function getFauxMetricDefinition(id) {
  const entry = entries.find((item) => item.id === id);
  if (!entry) return null;
  return {
    id: entry.id,
    term: entry.term,
    explanation: entry.def,
    short: entry.short,
    learnMore: entry.learnMore,
    formula: entry.formula ?? entry.math?.expr ?? (entry.math?.num ? `${entry.math.num} / ${entry.math.den}` : null),
    math: entry.math,
    examples: entry.examples ?? [],
    source: entry.definitionSource ?? "Site metric glossary",
    valueAvailability: entry.status === "mock" ? "unavailable" : "checkScope",
  };
}

function detectMetricFollowUp(text, teamIds) {
  const hasRank = /\b(?:rank|ranked|ranking|where do (?:they|we) rank|among (?:the )?18|out of 18|in the 18|in the league)\b/.test(text);
  if (hasRank) return { comparisonOp: "rank", peerSet: "all18" };
  const addSeason = /\b(?:compare|vs|versus|against|beside|alongside|with|add)\b/.test(text) && /\bseason\b/.test(text) && !/\binstead\b/.test(text);
  if (addSeason) return { comparisonOp: "addSeasonBaseline" };
  const replaceSlot = /\b(?:instead of|replace|swap)\b/.test(text) || (/\binstead\b/.test(text) && teamIds.length > 0 && !/\b(?:season|game)\b/.test(text));
  if (replaceSlot && teamIds.length > 0) return { comparisonOp: "replaceSlot" };
  const addSubject = (/\b(?:beside|alongside|next to)\b/.test(text) || /^(?:add|put|compare with)\b/.test(text)) && teamIds.length > 0;
  if (addSubject) return { comparisonOp: "addSubject" };
  const switchToSeason = /\bseason\b/.test(text) && (/\b(?:instead|numbers|totals|only)\b/.test(text) || /^season$/.test(text) || /^what about (?:their |the )?season$/.test(text));
  if (switchToSeason) return { comparisonOp: "switchScope", metricScope: "season" };
  const switchToGame = /\bgame\b/.test(text) && /\b(?:instead|numbers|only|back to)\b/.test(text);
  if (switchToGame) return { comparisonOp: "switchScope", metricScope: "game" };
  return null;
}

// Meaning words take precedence over team mentions. A bare term means a
// definition. A subject, explicit scope, or value verb requests a measurement.
export function interpretFauxMetricPrompt(input, { teamIds = [], hasScope = false, pendingMetricId = null, hasSelectedTeam = false } = {}) {
  const text = normalize(input).replace(/\brates\b/g, "rate");
  const hit = aliases.find(({ alias }) => ` ${text} `.includes(` ${alias} `));
  const explicitDefinition = /\b(?:define|definition|meaning|explain)\b|\bwhat (?:does|do) .+ mean\b|\bhow (?:is|are|do you) .+ (?:calculated|calculate|work)\b/.test(text)
    || (/^how\b/.test(text) && /\b(?:calculate|calculated|compute|computed|measure)\b/.test(text));
  if (!hit && !pendingMetricId && explicitDefinition) return { intent: "definition", metricId: null };

  const followUp = pendingMetricId ? detectMetricFollowUp(text, teamIds) : null;
  if (!hit && followUp && !explicitDefinition) {
    return { intent: "metricValue", metricId: pendingMetricId, ...followUp };
  }
  if (!hit && !(pendingMetricId && (teamIds.length || hasScope || explicitDefinition))) return null;

  const id = hit?.entry.id ?? pendingMetricId;
  const remainder = hit ? text.replace(hit.alias, "").replace(/\b(?:what|whats|is|are|a|an|the|please|can|could|you|tell|me|about|s)\b/g, "").trim() : text;
  const bareDefinition = hit && !teamIds.length && !hasScope && !remainder;
  const isDefinition = explicitDefinition || bareDefinition;
  if (!isDefinition && !followUp && /\b(?:preview|recap|drives?|box ?score|add|focus|open|compare)\b/.test(text)) return null;
  const pronounRef = hasSelectedTeam && /\b(?:their|this teams?)\b/.test(text);
  const valueRequest = teamIds.length > 0 || hasScope || pronounRef || Boolean(followUp)
    || /\b(?:show|give|find|rank|compare|value|how many|how much|what was|what were)\b/.test(text);
  if (!isDefinition && !valueRequest) return null;
  return { intent: isDefinition ? "definition" : "metricValue", metricId: id, ...(followUp ?? {}) };
}

const measurementFields = {
  "success-rate": { field: "success_rate", unit: "percent", publishedRankKey: "success_rate" },
  "net-success-rate": { field: "net_success", unit: "percentagePoints", publishedRankKey: null },
};

const formatMetricNumber = (value, unit) => {
  if (value == null) return "unavailable";
  const prefix = value > 0 && unit === "percentagePoints" ? "+" : "";
  const suffix = unit === "percent" ? "%" : " percentage points";
  return `${prefix}${value.toFixed(1)}${suffix}`;
};

const formatRankPhrase = (rank, tied, total) => {
  if (!Number.isFinite(rank)) return null;
  const ord = ordinal(rank);
  return tied ? `Tied for ${ord} of ${total}` : `${ord} of ${total}`;
};

const dedupeSlots = (slots) => slots.filter((slot, index, list) =>
  list.findIndex((item) => item.teamId === slot.teamId && item.scope === slot.scope) === index
);

function buildComparisonSlots(request, context, selected) {
  const activeGameTeams = context.activeGame
    ? [context.activeGame.awayTeam?.teamId, context.activeGame.homeTeam?.teamId].filter(Boolean)
    : [];
  const inActiveGame = (id) => Boolean(context.activeGame && activeGameTeams.includes(id));
  const defaultScope = (id) => (request.metricScope === "season" || request.season ? "season" : inActiveGame(id) ? "game" : "season");

  const priorSlots = Array.isArray(request.slots) && request.slots.length
    ? request.slots
    : (request.teamIds ?? []).map((id) => ({ teamId: id, scope: defaultScope(id) }));

  if (request.comparisonOp === "addSeasonBaseline") {
    const base = priorSlots.length ? priorSlots : (selected.teamId ? [{ teamId: selected.teamId, scope: defaultScope(selected.teamId) }] : activeGameTeams.map((id) => ({ teamId: id, scope: "game" })));
    const next = [];
    for (const slot of base) {
      next.push(slot);
      if (slot.scope === "game") next.push({ teamId: slot.teamId, scope: "season" });
    }
    return { slots: dedupeSlots(next) };
  }

  if (request.comparisonOp === "switchScope") {
    const targetScope = request.metricScope === "game" ? "game" : "season";
    const base = priorSlots.length ? priorSlots : (selected.teamId ? [{ teamId: selected.teamId, scope: targetScope }] : activeGameTeams.map((id) => ({ teamId: id, scope: targetScope })));
    if (targetScope === "game" && !context.activeGame) {
      return { clarify: "Which game should I use? Open a game or name its matchup first." };
    }
    return {
      slots: dedupeSlots(base.map((slot) => ({
        teamId: slot.teamId,
        scope: targetScope === "game" && inActiveGame(slot.teamId) ? "game" : "season",
      }))),
    };
  }

  if (request.comparisonOp === "addSubject") {
    const added = request.addedTeamIds?.length ? request.addedTeamIds : [];
    const base = priorSlots.length ? priorSlots : (selected.teamId ? [{ teamId: selected.teamId, scope: defaultScope(selected.teamId) }] : []);
    const allGame = base.length > 0 && base.every((slot) => slot.scope === "game");
    const additions = added.map((id) => ({ teamId: id, scope: allGame && inActiveGame(id) ? "game" : "season" }));
    return { slots: dedupeSlots([...base, ...additions]) };
  }

  if (request.comparisonOp === "replaceSlot") {
    const replacementId = request.replacementTeamId;
    if (!replacementId) return { clarify: "Which team would you like to use instead?" };
    if (!priorSlots.length) return { slots: [{ teamId: replacementId, scope: defaultScope(replacementId) }] };
    let targetIndex = -1;
    if (request.targetTeamId) {
      targetIndex = priorSlots.findIndex((slot) => slot.teamId === request.targetTeamId);
    } else if (priorSlots.length === 1) {
      targetIndex = 0;
    } else {
      return {
        clarify: `Which team should I replace with ${getFauxGameTeamName(replacementId)}?`,
        slotChoices: priorSlots,
      };
    }
    if (targetIndex === -1) targetIndex = priorSlots.length - 1;
    const replaced = priorSlots[targetIndex];
    const nextScope = replaced.scope === "game" && inActiveGame(replacementId) ? "game" : "season";
    const updated = priorSlots.map((slot, index) => (index === targetIndex ? { teamId: replacementId, scope: nextScope } : slot));
    return { slots: dedupeSlots(updated) };
  }

  if (request.comparisonOp === "rank") {
    const base = priorSlots.length ? priorSlots : (selected.teamId ? [{ teamId: selected.teamId, scope: "season" }] : activeGameTeams.map((id) => ({ teamId: id, scope: "season" })));
    return { slots: dedupeSlots(base.map((slot) => ({ teamId: slot.teamId, scope: "season" }))) };
  }

  const ids = request.teamIds?.length
    ? request.teamIds
    : selected.teamId
      ? [selected.teamId]
      : activeGameTeams;
  return { slots: ids.map((id) => ({ teamId: id, scope: defaultScope(id) })) };
}

export function resolveFauxMetricRequest(request, context) {
  const selected = readSelectedWorkspaceContext(context);
  const definition = getFauxMetricDefinition(request.metricId);
  const result = (status, detail, choices = [], workspaceAction = null, metricValue = null, nextRequest = request) => ({
    status, detail, request: nextRequest, definition, metricValue, choices, workspaceAction,
  });
  if (!definition) return result("unavailable", "I don't have a definition for that metric yet.");
  const defineChoice = { id: `define:${definition.id}`, label: `Define ${definition.term}`, aliases: ["define it", "definition", "what does it mean"], request: { ...request, intent: "definition" } };
  if (request.intent === "definition") {
    return result("answer", `${definition.term}: ${definition.explanation}`);
  }

  const origin = request.origin ?? selected.origin ?? (context.activeGame?.gamePathId ? { type: "game", gameId: context.activeGame.gamePathId } : null);
  const built = buildComparisonSlots(request, context, selected);
  if (built.clarify) {
    const slotChoices = (built.slotChoices ?? []).map((slot) => ({
      id: `replace:${slot.teamId}`,
      label: `Replace ${getFauxGameTeamName(slot.teamId)}`,
      aliases: [getFauxGameTeamName(slot.teamId)],
      request: { ...request, targetTeamId: slot.teamId },
    }));
    return result("clarify", built.clarify, [...slotChoices, defineChoice]);
  }

  const slots = built.slots ?? [];
  if (!slots.length) return result("clarify", `Whose ${definition.term.toLowerCase()} would you like? Name a team, or open a game.`, [defineChoice]);
  if (!measurementFields[definition.id]) return result("unavailable", `I can explain ${definition.term.toLowerCase()}. A value lookup for this metric is still being connected.`, [defineChoice]);

  const effectivePeriod = request.ignoreSelectedPeriod
    ? "fullGame"
    : (request.period && request.period !== "fullGame" ? request.period : selected.period);
  if (effectivePeriod && effectivePeriod !== "fullGame") {
    const hasSeasonSlot = slots.some((slot) => slot.scope === "season");
    const periodMsg = hasSeasonSlot
      ? `Season totals cover the full season, not ${effectivePeriod} of this game. Would you like full-season numbers?`
      : `This metric lookup currently covers the full game or season, not ${effectivePeriod}. Would you like that scope?`;
    return result("clarify", periodMsg, [
      { id: "metric:full", label: hasSeasonSlot ? "Full season" : "Full game or season", aliases: ["yes", "full game", "full season"], request: { ...request, period: "fullGame", ignoreSelectedPeriod: true, origin } },
      defineChoice,
    ]);
  }

  const season = request.season ?? Number(context.season);
  if (request.week != null && context.activeGame?.week !== request.week) return result("clarify", `Which game in Week ${request.week} should I use? Open the game, then ask for this metric.`, [defineChoice]);
  if (request.metricScope === "game" && !context.activeGame) return result("clarify", "Which game should I use? Open a game or name its matchup first.", [defineChoice]);

  const needsGame = slots.some((slot) => slot.scope === "game");
  const needsSeason = slots.some((slot) => slot.scope === "season") || request.comparisonOp === "rank";
  const gameData = context.gameData && context.activeGame && context.gameData.gameId === context.activeGame.gamePathId ? context.gameData.data : null;
  const seasonData = context.metricData?.season === season ? context.metricData.data : null;

  const resolvedRequest = {
    ...request,
    teamIds: [...new Set(slots.map((slot) => slot.teamId))],
    slots,
    origin,
    period: "fullGame",
    comparisonOp: null,
    addedTeamIds: null,
    replacementTeamId: null,
    targetTeamId: null,
  };

  if (needsSeason && !seasonData) {
    return result("loading", `Looking up ${definition.term.toLowerCase()}…`, [], { type: "loadMetric", season }, null, { ...request, slots, origin });
  }
  if (needsGame && !gameData) {
    return result("loading", `Looking up ${definition.term.toLowerCase()}…`, [], { type: "loadGame", game: context.activeGame }, null, { ...request, slots, origin });
  }

  const field = measurementFields[definition.id];
  const opponentId = (id) => [context.activeGame?.awayTeam?.teamId, context.activeGame?.homeTeam?.teamId].find((other) => other !== id);
  const gameScopeObj = context.activeGame ? { type: "game", gameId: context.activeGame.gamePathId, date: context.activeGame.date } : null;
  const seasonScopeObj = seasonData ? { type: "season", season, throughWeek: seasonData.through_week ?? null, coverage: "Games between covered teams with play-by-play" } : null;
  const gameScopeLabel = gameScopeObj ? `Game on ${gameScopeObj.date}` : "Game";
  const seasonScopeLabel = seasonScopeObj ? `${season} season${seasonScopeObj.throughWeek == null ? "" : ` through Week ${seasonScopeObj.throughWeek}`}` : `${season} season`;
  const totalTeams = seasonData?.teams?.length ?? 18;
  const isRankQuery = request.comparisonOp === "rank";

  const values = slots.map((slot) => {
    const isGame = slot.scope === "game";
    const row = isGame ? null : seasonData?.teams?.find((team) => team.team_id === slot.teamId);
    const offense = isGame ? gameData?.advanced_team?.[slot.teamId] : row?.offense;
    const defense = isGame ? gameData?.advanced_team?.[opponentId(slot.teamId)] : row?.defense;
    const side = request.metricSide === "defense" ? defense : offense;
    const rawValue = definition.id === "net-success-rate" ? teamAxes({ advanced: { offense, defense } }).net_success : side?.success_rate;
    const value = typeof rawValue === "number" && Number.isFinite(rawValue) ? rawValue * 100 : null;
    const slotScope = isGame ? gameScopeObj : seasonScopeObj;
    const slotScopeLabel = isGame ? gameScopeLabel : seasonScopeLabel;
    const rankInfo = isRankQuery && row ? {
      rank: field.publishedRankKey ? (row.ranks?.[request.metricSide === "defense" ? "defense" : "offense"]?.[field.publishedRankKey] ?? null) : null,
      tied: field.publishedRankKey ? Boolean(row.ranks_tied?.[request.metricSide === "defense" ? "defense" : "offense"]?.[field.publishedRankKey]) : false,
      componentRanks: definition.id === "net-success-rate" ? {
        offense: row.ranks?.offense?.success_rate ?? null,
        offenseTied: Boolean(row.ranks_tied?.offense?.success_rate),
        defense: row.ranks?.defense?.success_rate ?? null,
        defenseTied: Boolean(row.ranks_tied?.defense?.success_rate),
      } : null,
    } : null;

    return {
      teamId: slot.teamId,
      value,
      scope: slotScope,
      scopeLabel: slotScopeLabel,
      ...(rankInfo ?? {}),
    };
  });

  const mixedScopes = needsGame && needsSeason;
  const primaryScope = mixedScopes
    ? { type: "mixed", scopes: [gameScopeObj, seasonScopeObj].filter(Boolean) }
    : (needsGame ? gameScopeObj : seasonScopeObj);
  const label = `${request.metricSide === "defense" && definition.id === "success-rate" ? "Defensive " : ""}${definition.term}`;

  let detail;
  if (isRankQuery) {
    const lines = values.map((item) => {
      const teamName = getFauxGameTeamName(item.teamId);
      const formatted = formatMetricNumber(item.value, field.unit);
      if (field.publishedRankKey) {
        const rankText = formatRankPhrase(item.rank, item.tied, totalTeams);
        return `${teamName} ${label}: ${formatted}${rankText ? ` · Ranked ${rankText}` : " · League rank unavailable"}`;
      }
      const offRank = formatRankPhrase(item.componentRanks?.offense, item.componentRanks?.offenseTied, totalTeams);
      const defRank = formatRankPhrase(item.componentRanks?.defense, item.componentRanks?.defenseTied, totalTeams);
      const parts = [offRank && `Offense Success Rate: ${offRank}`, defRank && `Defense Success Rate allowed: ${defRank}`].filter(Boolean);
      return `${teamName} ${label}: ${formatted} (${parts.length ? parts.join(" · ") : "component ranks unavailable"})`;
    });
    const note = field.publishedRankKey
      ? `${seasonScopeLabel}. Published ranks among ${totalTeams} covered teams.`
      : `A published league rank for ${definition.term} isn't in the ${season} season file yet. ${seasonScopeLabel}.`;
    detail = `${lines.join("\n")}\n${note}`;
  } else {
    const lines = values.map((item) => {
      const scopeTag = mixedScopes ? ` (${item.scopeLabel})` : "";
      return `${getFauxGameTeamName(item.teamId)} ${label}${scopeTag}: ${formatMetricNumber(item.value, field.unit)}`;
    });
    const footer = mixedScopes
      ? `Mixed scopes: ${gameScopeLabel} vs ${seasonScopeLabel}. Season data covers games between covered teams with play-by-play.`
      : `${needsGame ? gameScopeLabel : seasonScopeLabel}${needsGame ? "" : ". Games between covered teams with play-by-play."}`;
    detail = `${lines.join("\n")}\n${footer}`;
  }

  const source = mixedScopes
    ? "Published game advanced_team and Team Analytics advanced season data"
    : needsGame
      ? "Published game advanced_team"
      : "Published Team Analytics advanced season data";

  return result(
    values.every((item) => item.value == null) ? "unavailable" : "answer",
    detail,
    [defineChoice],
    null,
    {
      metricId: definition.id,
      term: definition.term,
      side: request.metricSide ?? "offense",
      unit: field.unit,
      values,
      scope: primaryScope,
      mixedScopes,
      origin,
      ...(isRankQuery ? { peerSet: { set: "all18", count: totalTeams }, publishedRankAvailable: Boolean(field.publishedRankKey) } : {}),
      source,
    },
    resolvedRequest,
  );
}
