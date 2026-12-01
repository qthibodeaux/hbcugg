import game from "../../../../public/data/93-FE Docs/game-center/games/2026/aamupvamu26.json";
import index from "../../../../public/data/93-FE Docs/game-center/games/index.json";
import { parseFauxAiQuery } from "./fauxAiEngine";
import { buildFauxGameCatalog, getFauxGameAnswer } from "./fauxAiGameRequest";

const gameId = "aamupvamu26";
const games = buildFauxGameCatalog(index.filter((row) => row.game_stem === gameId), {
    2026: { teams: [{ games: [{
        date: game.date,
        home_team_id: game.home_team.team_id,
        away_team_id: game.away_team.team_id,
        week: game.week
    }] }] }
});
const activeClock = { season: 2026, week: 10 };
const parse = (text, options = {}) => parseFauxAiQuery(text, { games, activeClock, ...options });

test("uses the open game and resolves second-half third downs", () => {
    const { gameRequest, resolution } = parse("show 3rd downs after halftime", { gameContext: { gameId } });
    expect(resolution.responseMode).toBe("GAME_REQUEST");
    expect(gameRequest.view).toEqual({ kind: "thirdDowns", gameId, offenseTeamId: null, period: "secondHalf" });
    expect(parse("third downs after the break", { gameContext: { gameId } }).gameRequest.view).toEqual(gameRequest.view);
    expect(getFauxGameAnswer(gameRequest, game).detail).toBe("Alabama A&M 3-of-7 · Prairie View A&M 7-of-11");
});

test("asks for the game and carries the original filters into the choice", () => {
    const text = "pull up second-half third down attempts";
    const missing = parse(text).gameRequest;
    expect(missing.message).toBe("Which game?");
    expect(missing.choices.map((choice) => choice.game_stem)).toEqual([gameId]);
    expect(parse(text, { selectedGameId: gameId }).gameRequest.view.period).toBe("secondHalf");
});

test("uses a focused offense and allows an explicit override", () => {
    const options = { gameContext: { gameId, offenseTeamId: "swacaamu" } };
    expect(parse("show third downs", options).gameRequest.view.offenseTeamId).toBe("swacaamu");
    expect(parse("show both teams third downs", options).gameRequest.view.offenseTeamId).toBeNull();
    expect(parse("both offenses third downs after the break", options).gameRequest.view).toMatchObject({
        offenseTeamId: null, period: "secondHalf"
    });
    expect(parse("show Prairie View third downs", options).gameRequest.view.offenseTeamId).toBe("swacpvamu");
    expect(parse("what is AAMU's third down rate after halftime", options).gameRequest.action).toBe("answer");
});

test("jumps to a different matchup even while another game and offense are focused", () => {
    const otherGames = buildFauxGameCatalog(index.filter((row) => row.game_stem === "bcusu26"));
    const result = parse("Southern Bethune third downs after the break", {
        games: [...games, ...otherGames],
        gameContext: { gameId, offenseTeamId: "swacaamu" }
    }).gameRequest;
    expect(result.view).toEqual({ kind: "thirdDowns", gameId: "bcusu26", offenseTeamId: null, period: "secondHalf" });
});

test("resolves an explicit matchup and an offense-specific drive", () => {
    expect(parse("open AAMU vs PVAMU 2026 week 10").gameRequest.view.gameId).toBe(gameId);
    const request = parse("show AAMU Q3 touchdown drive vs Prairie View").gameRequest;
    const reply = getFauxGameAnswer(request, game);
    expect(reply.detail).toContain("3 plays, 17 yards");
    expect(reply.view).toMatchObject({ kind: "driveDetail", gameId, offenseTeamId: "swacaamu", driveId: "AAMUPVAMU07112026_D013" });
});

test("keeps add requests distinct and rejects unavailable game and evidence scopes", () => {
    const options = { gameContext: { gameId } };
    expect(parse("add AAMU drives after halftime", options).gameRequest.action).toBe("addCard");
    expect(parse("show third downs after halftime in 2031", options).gameRequest.status).toBe("unavailable");
    expect(parse("show third downs in Q3", options).gameRequest.status).toBe("unavailable");
    const { gameRequest } = parse("show third downs after halftime", options);
    expect(getFauxGameAnswer(gameRequest, { ...game, play_by_play: [] }).unavailable).toBe(true);
    expect(getFauxGameAnswer(gameRequest, { ...game, play_by_play: game.play_by_play.filter((play) => play.quarter >= 3) }).unavailable).toBe(true);
});

test("keeps glossary and Classic requests on the existing response path", () => {
    const glossary = parse("what is third down efficiency");
    const classic = parse("who won the 2025 Labor Day Classic");
    expect(glossary.gameRequest).toBeNull();
    expect(glossary.resolution.quickAnswer.variant).toBe("GLOSSARY");
    expect(classic.gameRequest).toBeNull();
    expect(classic.resolution.quickAnswer.variant).toBe("SCOREBOARD");
});
