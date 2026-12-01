import index from "../../../../public/data/93-FE Docs/game-center/games/index.json";
import { parseFauxAiQuery } from "./fauxAiEngine";
import { applyFauxReplyChoice, buildFauxChatReply, findFauxReplyChoice } from "./fauxAiConversation";

const games = index.filter((game) => game.game_stem === "sugsu25");
const parseTurn = ({ rawInput, ...options }) => parseFauxAiQuery(rawInput, { games, ...options });

test("accepts Bayou by typing or clicking and keeps the original year", () => {
    const turn = { rawInput: "Who won the Classic in 2025?" };
    const reply = buildFauxChatReply(parseTurn(turn));
    expect(reply).toMatchObject({ status: "clarify", detail: "Which Classic?", scope: "2025" });

    const button = reply.choices.find((choice) => choice.id === "bayou-classic");
    const typed = findFauxReplyChoice("Bayou", reply);
    expect(typed).toEqual(button);
    const resumed = applyFauxReplyChoice(turn, typed, "Bayou");
    expect(resumed).toMatchObject({ rawInput: turn.rawInput, followUps: ["Bayou"] });

    const answer = buildFauxChatReply(parseTurn(resumed));
    expect(answer).toMatchObject({
        status: "answer",
        scope: expect.stringContaining("2025 BAYOU CLASSIC"),
        source: "Game Center game index",
        tile: {
            teamA: { name: "Southern", score: 28 },
            teamB: { name: "Grambling State", score: 27 },
            actionPills: expect.arrayContaining([{ label: "Game Page", type: "ROUTE", route: "/game/sugsu25" }])
        }
    });
});

test("applies a year correction without repeating the prior edition's score", () => {
    const turn = { rawInput: "Who won the 2025 Bayou Classic?" };
    const parsed = parseTurn(turn);
    const choice = findFauxReplyChoice("2026 instead", buildFauxChatReply(parsed), parsed.matchedClassic);
    const revised = buildFauxChatReply(parseTurn(applyFauxReplyChoice(turn, choice)));
    expect(revised).toMatchObject({ status: "unavailable", scope: "Bayou Classic · 2026" });
    expect(revised.tile).toBeUndefined();
    expect(revised.choices).toEqual([expect.objectContaining({ type: "classicYear", id: 2025 })]);
});

test("allows an unrelated full question while a clarification is open", () => {
    const reply = buildFauxChatReply(parseTurn({ rawInput: "Who won the Classic?" }));
    const freshQuestion = "What is success rate?";
    expect(findFauxReplyChoice(freshQuestion, reply)).toBeNull();
    expect(buildFauxChatReply(parseTurn({ rawInput: freshQuestion }))).toMatchObject({
        status: "answer", tile: { variant: "GLOSSARY" }
    });
});
