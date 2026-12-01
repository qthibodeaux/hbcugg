import { CLASSICS_CATALOG } from "./fauxAiDictionary";
import { getFauxGameTeamName } from "./fauxAiGameRequest";

const normalizeChoice = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const classicYear = (classic) => Number(classic.season ?? (classic.date ?? classic.date2025)?.slice(0, 4));

export function resolvePublishedClassicResult(classic, games) {
    if (!classic) return null;
    const season = classicYear(classic);
    const game = games?.find((item) => item.date === (classic.date ?? classic.date2025)
        && classic.teamIds?.includes(item.away_team_id) && classic.teamIds.includes(item.home_team_id));
    if (!game || game.home_score === game.away_score) return { ...classic, season };

    const homeWon = game.home_score > game.away_score;
    return {
        ...classic, season,
        route: `/game/${game.game_stem}`,
        winnerExportId: homeWon ? game.home_team_id : game.away_team_id,
        winnerScore: homeWon ? game.home_score : game.away_score,
        loserScore: homeWon ? game.away_score : game.home_score,
        verifiedSource: "Game Center game index"
    };
}

export function getClassicConversation(tokenInfo, matchedClassic, seasonOverride) {
    const text = tokenInfo.cleanedText;
    const requestedYear = seasonOverride ?? (Number(text.match(/\b20\d{2}\b/)?.[0]) || null);
    if (matchedClassic) {
        const availableYear = classicYear(matchedClassic);
        if (requestedYear && requestedYear !== availableYear) {
            return {
                status: "unavailable",
                detail: `I don't have a verified result for the ${requestedYear} ${matchedClassic.name}.`,
                scope: `${matchedClassic.name} · ${requestedYear}`,
                choices: availableYear ? [{ type: "classicYear", id: availableYear, label: `Show ${availableYear}`, aliases: [String(availableYear)] }] : []
            };
        }
        return null;
    }

    if (!/^(?:who won|what was the score (?:of|in)|show(?: me)?(?: the score (?:of|in))?) (?:the )?classic(?: (?:in )?20\d{2})?$/.test(text)
        && !/^who won the 20\d{2} classic$/.test(text)) return null;

    return {
        status: "clarify",
        detail: "Which Classic?",
        scope: requestedYear ? String(requestedYear) : null,
        choices: CLASSICS_CATALOG.filter((classic) => classic.aliases.some((alias) => alias.endsWith(" classic")))
            .map((classic) => ({
                type: "classic",
                id: classic.id,
                label: classic.name,
                aliases: classic.aliases.flatMap((alias) => [alias, alias.replace(/^(?:the )?(.+) classic$/, "$1")])
            }))
    };
}

export function buildFauxChatReply(message, gameReply) {
    if (message.conversationReply) return message.conversationReply;

    const request = message.gameRequest;
    if (request) {
        const game = request.game;
        const view = gameReply?.view === undefined ? request.view : gameReply.view;
        const status = gameReply?.pending ? "loading"
            : gameReply?.unavailable ? "unavailable"
                : gameReply?.driveChoices ? "clarify" : request.status;
        return {
            status,
            detail: gameReply?.detail ?? request.message,
            scope: game ? [game.label, game.date, request.period === "secondHalf" ? "Second half" : null].filter(Boolean).join(" · ")
                : request.period === "secondHalf" ? "Second half" : null,
            view: status === "ready" ? view : null,
            source: status === "ready" ? request.kind === "countingStats" ? "Game Center game index" : "Published game export" : null,
            choices: request.choices?.map((choice) => ({
                type: "game",
                id: choice.game_stem,
                label: `${choice.label} · ${choice.date}`,
                aliases: [choice.label]
            })) ?? gameReply?.driveChoices?.map((drive) => ({
                type: "drive",
                id: drive.drive_id,
                label: `${getFauxGameTeamName(drive.offense_team)} · Q${drive.quarter_start} ${drive.clock_start}`
            })) ?? [],
            actions: status === "ready" && game ? [{ label: "Game page", route: `/game/${game.game_stem}` }] : []
        };
    }

    const { quickAnswer, conversationalSummary, primaryIntent } = message.resolution;
    return {
        status: quickAnswer ? "answer" : "view",
        detail: quickAnswer?.headline ?? conversationalSummary,
        scope: quickAnswer?.kicker,
        source: quickAnswer?.verifiedSource,
        tile: quickAnswer,
        choices: [],
        actions: !quickAnswer && primaryIntent?.resolvedRoute
            ? [{ label: `Open ${primaryIntent.hub}`, route: primaryIntent.resolvedRoute }] : []
    };
}

export function findFauxReplyChoice(text, reply, matchedClassic) {
    const value = normalizeChoice(text);
    const year = value.match(/^(?:in )?(20\d{2})(?: instead)?$/)?.[1];
    if (matchedClassic && year) return { type: "classicYear", id: Number(year), label: year };
    if (reply?.status !== "clarify") return null;
    const matches = reply.choices.filter((choice) => [choice.label, ...(choice.aliases ?? [])]
        .some((alias) => normalizeChoice(alias) === value));
    return matches.length === 1 ? matches[0] : null;
}

export function applyFauxReplyChoice(turn, choice, wording = choice.label) {
    const field = {
        game: "selectedGameId",
        drive: "selectedDriveId",
        classic: "selectedClassicId",
        classicYear: "classicSeasonOverride"
    }[choice.type];
    return { ...turn, [field]: choice.id, followUps: [...(turn.followUps ?? []), wording] };
}
