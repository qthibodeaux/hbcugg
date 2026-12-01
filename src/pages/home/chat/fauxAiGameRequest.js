import teamsData from "../../../data/teams.json";

const teamsById = new Map(teamsData.teams.map((team) => [team.exportId.replace(/25$/, ""), team]));
const THIRD_DOWNS = /\b(?:3rd|third)[ -]+downs?\b/;
const GAME_OVERVIEW = /\b(?:counting stats|box score|game overview)\b/;
const DRIVE = /\bdrives?\b/;
const SECOND_HALF = /\b(?:after half[ -]?time|after the (?:half|break)|(?:second|2nd)[ -]+half|q3 and q4)\b/;
const QUARTER = /\b(?:q([1-4])|([1-4])(?:st|nd|rd|th)[ -]+quarter|(first|second|third|fourth)[ -]+quarter)\b/;
const QUARTER_NAMES = ["first", "second", "third", "fourth"];
const SNAP_TYPES = new Set(["RUSH", "PASS", "SACK", "KNEEL", "SPIKE"]);

export const getFauxGameTeamName = (teamId) => teamsById.get(teamId)?.name ?? teamId;

const gameTeamIds = (game) => [game.away_team_id, game.home_team_id];
const matchupKey = (game) => [game.date, ...gameTeamIds(game).sort()].join("|");

export function buildFauxGameCatalog(index, schedulesBySeason) {
    const weeksByMatchup = new Map();
    for (const schedule of Object.values(schedulesBySeason ?? {})) {
        for (const team of schedule?.teams ?? []) {
            for (const game of team.games ?? []) {
                if (Number.isInteger(game.week)) weeksByMatchup.set(matchupKey(game), game.week);
            }
        }
    }

    return (index ?? [])
        .filter((game) => game.game_stem && Number.isFinite(game.home_score) && Number.isFinite(game.away_score))
        .map((game) => ({
            ...game,
            week: weeksByMatchup.get(matchupKey(game)) ?? null,
            label: gameTeamIds(game).map(getFauxGameTeamName).join(" at ")
        }))
        .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function getNamedTeams(text, schools) {
    let remaining = text;
    const ids = [];
    // The longest aliases are already first. Consume Texas Southern before checking Southern.
    for (const school of schools) {
        if (school.matchType !== "EXACT_ALIAS") continue;
        const alias = school.matchedTerm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const pattern = new RegExp(`\\b${alias}\\b`, "g");
        if (!pattern.test(remaining)) continue;
        ids.push(school.v5TeamId);
        remaining = remaining.replace(pattern, " ");
    }
    return { ids, remaining };
}

export function resolveFauxGameRequest(tokenInfo, schools, options) {
    const text = tokenInfo.cleanedText;
    if (/\b(?:define|definition|meaning|mean|compare|leaderboard|leaders)\b|^explain\b/.test(text)) return null;

    const { ids: teamIds, remaining } = getNamedTeams(text, schools);
    const quarterMatch = text.match(QUARTER);
    const quarter = quarterMatch
        ? Number(quarterMatch[1] || quarterMatch[2] || QUARTER_NAMES.indexOf(quarterMatch[3]) + 1)
        : null;
    const secondHalf = SECOND_HALF.test(text);
    if (/^what (?:is|are|does|do)\b/.test(text)
        && !teamIds.length && !secondHalf && !quarter && tokenInfo.detectedWeek === null
        && !/\b(?:rate|percent|percentage|attempts)\b/.test(text)) return null;
    const yards = Number(text.match(/\b(\d+)[ -]*yard\b/)?.[1]) || null;
    const touchdown = /\b(?:touchdown|td)\b/.test(text);
    const isDriveDetail = /\bdrive\b/.test(text) && (touchdown || yards !== null);
    const matchup = teamIds.length === 2 && !remaining
        .replace(/\b(?:week|wk)\s*\d{1,2}\b|\b20\d{2}\b/g, " ")
        .replace(/\b(?:open|show|pull up|who won|the|game|score|vs|versus|at|in)\b/g, " ")
        .trim();
    const kind = THIRD_DOWNS.test(text) ? "thirdDowns"
        : isDriveDetail ? "driveDetail"
            : DRIVE.test(text) ? "drives"
                : GAME_OVERVIEW.test(text) || matchup ? "countingStats" : null;
    if (!kind || (kind === "drives" && /\b(?:next game|next opponent|per game|per possession|this season)\b/.test(text))) return null;

    const action = /^(?:(?:can|could) you )?add\b/.test(text) ? "addCard"
        : /^(?:how many|how often|did|what (?:is|are|was|were)|who)\b/.test(text) ? "answer" : "openView";
    const request = {
        kind, action, teamIds, quarter, yards, touchdown,
        period: secondHalf || (kind === "driveDetail" && quarter >= 3) ? "secondHalf" : "fullGame",
        season: Number(text.match(/\b20\d{2}\b/)?.[0]) || null,
        week: tokenInfo.detectedWeek
    };
    const unsupported = /\b(?:first|1st)[ -]+half\b|\b(?:before half[ -]?time|overtime|ot|last (?:two|2) minutes)\b/.test(text)
        || (quarter !== null && kind !== "driveDetail" && !/\bq3 and q4\b/.test(text))
        || (secondHalf && kind === "countingStats")
        || (kind === "thirdDowns" && /\b(?:third|3rd)[ -]+(?:and\b|&)|\b(?:only conversions|in the red zone)\b/.test(text))
        || (kind === "drives" && /\b(?:scoring|explosive|red zone|longest|shortest|touchdown) drives\b/.test(text));
    if (unsupported) return { ...request, status: "unavailable", message: "That filter isn't available for this view yet." };
    if (options.gamesLoading) return { ...request, status: "loading", message: "Looking up game coverage…" };
    if (options.gamesError) return { ...request, status: "unavailable", message: "Game coverage could not be loaded." };

    const games = options.games ?? [];
    const context = options.gameContext ?? {};
    const currentGame = games.find((game) => game.game_stem === context.gameId);
    const chosenGame = games.find((game) => game.game_stem === options.selectedGameId);
    const matchesRequest = (game) => teamIds.every((id) => gameTeamIds(game).includes(id))
        && (request.season === null || game.season === request.season)
        && (request.week === null || game.week === request.week);
    const fits = games.filter(matchesRequest);
    const clock = options.gameClock ?? options.activeClock;
    const clockSeason = request.season ?? clock?.season;
    const clockWeek = request.week ?? clock?.week;
    const useClockWeek = request.week !== null || teamIds.length < 2;
    const slate = fits.filter((game) => game.season === clockSeason
        && (useClockWeek ? game.week === clockWeek : true));

    let game;
    let gameOrigin;
    if (chosenGame && matchesRequest(chosenGame)) {
        game = chosenGame;
        gameOrigin = "Clarification choice";
    } else if (currentGame && matchesRequest(currentGame)) {
        game = currentGame;
        gameOrigin = "Open game";
    } else if (teamIds.length > 0 && slate.length === 1) {
        game = slate[0];
        gameOrigin = "Matched teams and slate";
    } else if (teamIds.length === 2 && fits.length === 1) {
        game = fits[0];
        gameOrigin = "Matched teams";
    }

    if (!game) {
        if (!fits.length) return { ...request, status: "unavailable", message: "I couldn't find a published game for that matchup and period." };
        return {
            ...request, status: "clarify", message: "Which game?",
            choices: (slate.length ? slate : fits).slice(0, 6)
        };
    }

    const topicIndex = text.search(kind === "thirdDowns" ? THIRD_DOWNS : DRIVE);
    const teamsBeforeTopic = topicIndex > 0 ? getNamedTeams(text.slice(0, topicIndex), schools).ids : [];
    const namedOffense = teamIds.length === 1 ? teamIds[0]
        : teamsBeforeTopic.length === 1 && kind !== "countingStats" ? teamsBeforeTopic[0] : null;
    const bothTeams = /\bboth (?:teams|offenses|sides)\b/.test(text) || (teamIds.length === 2 && !namedOffense);
    const focusedTeam = game.game_stem === context.gameId && gameTeamIds(game).includes(context.offenseTeamId)
        ? context.offenseTeamId : null;
    const offenseTeamId = bothTeams ? null : namedOffense ?? focusedTeam;
    return {
        ...request, status: "ready", game, gameOrigin,
        offenseOrigin: bothTeams || teamIds.length ? "Prompt" : focusedTeam ? "Focused team" : "Both teams",
        view: { kind, gameId: game.game_stem, offenseTeamId, period: request.period }
    };
}

export function getFauxGameAnswer(request, game) {
    const { view } = request;
    if (view.kind === "countingStats") {
        const { away_team_id, home_team_id, away_score, home_score } = request.game;
        return { detail: `${getFauxGameTeamName(away_team_id)} ${away_score}, ${getFauxGameTeamName(home_team_id)} ${home_score} · Final` };
    }

    const teamIds = view.offenseTeamId ? [view.offenseTeamId] : gameTeamIds(request.game);
    const inPeriod = (quarter) => view.period === "fullGame" || quarter === 3 || quarter === 4;
    if (view.kind === "thirdDowns") {
        const plays = game.play_by_play;
        const rows = teamIds.map((teamId) => {
            const box = game.team_box?.[teamId];
            if (view.period === "fullGame" && Number.isInteger(box?.third_down_attempts) && Number.isInteger(box?.third_down_conversions)) {
                return `${getFauxGameTeamName(teamId)} ${box.third_down_conversions}-of-${box.third_down_attempts}`;
            }
            if (!plays?.length || !plays.some((play) => play.offense_team === teamId && inPeriod(play.quarter) && SNAP_TYPES.has(play.play_type))) {
                return null;
            }
            const attempts = plays.filter((play) => play.offense_team === teamId
                && play.down === 3 && !play.no_play && !play.nullified && SNAP_TYPES.has(play.play_type));
            const converted = (play) => !play.turnover && (play.first_down || play.scoring_type === "TD");
            if (Number.isInteger(box?.third_down_attempts) && Number.isInteger(box?.third_down_conversions)
                && (attempts.length !== box.third_down_attempts || attempts.filter(converted).length !== box.third_down_conversions)) {
                return null;
            }
            const scoped = attempts.filter((play) => inPeriod(play.quarter));
            return `${getFauxGameTeamName(teamId)} ${scoped.filter(converted).length}-of-${scoped.length}`;
        });
        return rows.every(Boolean)
            ? { detail: rows.join(" · ") }
            : { detail: "Third-down counts are unavailable for this scope.", unavailable: true };
    }

    if (!game.drive_summary?.length) return { detail: "Drive detail is unavailable for this game.", unavailable: true };
    const drives = game.drive_summary.filter((drive) => drive.counts_as_drive !== false
        && teamIds.includes(drive.offense_team) && inPeriod(drive.quarter_start));
    if (view.kind === "drives") {
        return { detail: teamIds.map((id) => `${getFauxGameTeamName(id)} ${drives.filter((drive) => drive.offense_team === id).length} drives`).join(" · ") };
    }

    const matchingDrives = drives.filter((drive) => (!request.touchdown || drive.result === "TD")
        && (!request.quarter || drive.quarter_start === request.quarter)
        && (!request.yards || drive.yards_net === request.yards));
    const drive = matchingDrives.find((item) => item.drive_id && item.drive_id === request.selectedDriveId)
        ?? (matchingDrives.length === 1 ? matchingDrives[0] : null);
    if (!drive) {
        return matchingDrives.length
            ? { detail: "Which drive?", driveChoices: matchingDrives.filter((item) => item.drive_id) }
            : { detail: "No drive matches those filters.", unavailable: true };
    }
    return {
        detail: `${getFauxGameTeamName(drive.offense_team)} · Q${drive.quarter_start} ${drive.clock_start} · ${drive.plays_total} plays, ${drive.yards_net} yards · ${drive.result}`,
        view: drive.drive_id ? { ...view, offenseTeamId: drive.offense_team, driveId: drive.drive_id } : null
    };
}
