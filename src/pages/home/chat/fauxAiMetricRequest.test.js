import advanced from "../../../../public/data/93-FE Docs/stats/team-analytics/advanced_2026.json";
import fixture from "../../../components/organisms/test/fauxAiBentoFixture.json";
import { interpretStagePrompt } from "./fauxAiStageConversation";
import { getFauxMetricDefinition } from "./fauxAiMetricRequest";

const context = { games: [], season: 2026, today: "2026-11-21", gameData: null, activeGame: null };

test("EPA carries the explanation and optional teaching topics without requesting presentation", () => {
  const result = interpretStagePrompt("epa", context);
  expect(result).toMatchObject({ status: "answer", workspaceAction: null, request: { intent: "definition", metricId: "expected-points-added" }, definition: { short: "EPA" } });
  expect(result.definition.explanation).toContain("scoring outlook");
  expect(result.definition.learnMore.map((item) => item.id)).toEqual(["baseline", "gains", "defense", "limits"]);
});

test.each(["success rate", "success rates", "what is success rate", "define success rate", "explain success rate", "what does success rate mean", "how is success rate calculated", "how do you calculate success rate", "sucess rate", "SR%"])("%s requests a definition without opening a view", (input) => {
  const result = interpretStagePrompt(input, context);
  expect(result).toMatchObject({ status: "answer", request: { intent: "definition", metricId: "success-rate" }, workspaceAction: null, definition: { term: "Success Rate" } });
  expect(result.definition.explanation).toContain("70%");
  expect(result.definition.explanation).not.toContain("positive EPA");
});

test("net success rate keeps its own definition and percentage-point example", () => {
  const result = interpretStagePrompt("what is net success rate", context);
  expect(result.request.metricId).toBe("net-success-rate");
  expect(result.definition.examples[0]).toContain("+7 percentage points");
});

test.each(["what is PVAMU's net success rate", "what is pvamus net success rate", "PVAMU net success rate"])("%s requests a value with the correct team and metric", (input) => {
  expect(interpretStagePrompt(input, context)).toMatchObject({ status: "loading", request: { intent: "metricValue", metricId: "net-success-rate", teamIds: ["swacpvamu"] }, workspaceAction: { type: "loadMetric", season: 2026 } });
});

test("explicit meaning words take precedence over a named team", () => {
  expect(interpretStagePrompt("what does PVAMU net success rate mean", context)).toMatchObject({ status: "answer", request: { intent: "definition" }, workspaceAction: null });
});

test("a season value uses the published rates, date cutoff, and percentage-point units", () => {
  const result = interpretStagePrompt("what is PVAMUs net success rate", { ...context, metricData: { season: 2026, data: advanced } });
  const team = advanced.teams.find((item) => item.team_id === "swacpvamu");
  expect(result).toMatchObject({ status: "answer", workspaceAction: null, metricValue: { metricId: "net-success-rate", unit: "percentagePoints", scope: { type: "season", season: 2026, throughWeek: advanced.through_week } } });
  expect(result.metricValue.values[0].value).toBeCloseTo((team.offense.success_rate - team.defense.success_rate) * 100);
});

test("the open game supplies scope for a team value without opening another view", () => {
  const activeGame = { gamePathId: "aamupvamu26", date: "2026-11-07", week: 10, awayTeam: { teamId: "swacaamu" }, homeTeam: { teamId: "swacpvamu" } };
  const result = interpretStagePrompt("PVAMU net success rate", { ...context, activeGame, gameData: { gameId: activeGame.gamePathId, data: fixture } });
  expect(result).toMatchObject({ status: "answer", workspaceAction: null, metricValue: { scope: { type: "game", gameId: "aamupvamu26" } } });
  expect(result.metricValue.values[0].value).toBeCloseTo((fixture.advanced_team.swacpvamu.success_rate - fixture.advanced_team.swacaamu.success_rate) * 100);
});

test("a bare definition is independent of schedule loading and pending clarification", () => {
  const pending = { request: { intent: "preview", teamIds: ["swacaamu", "swacpvamu"] }, choices: [] };
  expect(interpretStagePrompt("what is success rate", { ...context, gamesLoading: true }, pending)).toMatchObject({ status: "answer", request: { teamIds: [], intent: "definition" } });
});

test("a team follow-up can turn a definition into a value request", () => {
  const pending = interpretStagePrompt("net success rate", context);
  expect(interpretStagePrompt("PVAMU", context, pending)).toMatchObject({ request: { intent: "metricValue", metricId: "net-success-rate", teamIds: ["swacpvamu"] } });
});

test("an unsupported value lookup offers its definition instead of unrelated stats", () => {
  const result = interpretStagePrompt("PVAMU havoc rate", context);
  expect(result).toMatchObject({ status: "unavailable", request: { intent: "metricValue" }, workspaceAction: null });
  expect(result.choices[0].request.intent).toBe("definition");
});

test("missing metric values remain missing and true zero remains zero", () => {
  const requestContext = { ...context, metricData: { season: 2026, data: { teams: [{ team_id: "swacpvamu", offense: { success_rate: 0 }, defense: { success_rate: 0 } }] } } };
  expect(interpretStagePrompt("PVAMU net success rate", requestContext).metricValue.values[0].value).toBe(0);
  requestContext.metricData.data.teams[0].defense.success_rate = null;
  expect(interpretStagePrompt("PVAMU net success rate", requestContext)).toMatchObject({ status: "unavailable", metricValue: { values: [{ value: null }] } });
});

test("definition payloads have stable IDs for the UI", () => {
  expect(getFauxMetricDefinition("net-success-rate")).toMatchObject({ id: "net-success-rate", term: "Net Success Rate", explanation: expect.any(String), formula: expect.any(String), examples: expect.any(Array), source: expect.any(String) });
});

test("explosiveness and explosive play rate have distinct published meanings", () => {
  const explosiveness = interpretStagePrompt("explosiveness", context);
  const explosiveRate = interpretStagePrompt("explosive play rate", context);
  expect(explosiveness.definition.explanation).toContain("Average expected points added");
  expect(explosiveRate.definition.explanation).toContain("12 yards");
  expect(interpretStagePrompt("havoc rate", context).definition.explanation).toContain("counts once");
});

test("an explicit unknown definition is reported without inventing its meaning", () => {
  expect(interpretStagePrompt("define imaginary metric", context)).toMatchObject({ status: "unavailable", request: { intent: "definition" }, workspaceAction: null, definition: null });
});

test("a fresh weekly recap can replace a definition follow-up", () => {
  const pending = interpretStagePrompt("success rate", context);
  const nextContext = { ...context, games: [{ id: "game", week: 10, isFinal: true }] };
  expect(interpretStagePrompt("week 10 results", nextContext, pending)).toMatchObject({ status: "ready", workspaceAction: { type: "week", week: 10 } });
});

test("a defensive metric request reads the defensive side", () => {
  const result = interpretStagePrompt("PVAMU defensive success rate", { ...context, metricData: { season: 2026, data: advanced } });
  const team = advanced.teams.find((item) => item.team_id === "swacpvamu");
  expect(result.metricValue.side).toBe("defense");
  expect(result.metricValue.values[0].value).toBeCloseTo(team.defense.success_rate * 100);
});

test("success rate exposes short pill and dash-free reader examples", () => {
  const def = getFauxMetricDefinition("success-rate");
  expect(def.short).toBe("SR%");
  expect(def.examples.join(" ")).toContain("1st and 10");
  expect(def.examples.join(" ")).not.toContain("first-and-10");
});

describe("metric comparison, scope, peer-set and selected-context follow-ups", () => {
  const activeGame = { gamePathId: "aamupvamu26", date: "2026-11-07", week: 10, awayTeam: { teamId: "swacaamu" }, homeTeam: { teamId: "swacpvamu" } };
  const richContext = {
    ...context,
    activeGame,
    gameData: { gameId: activeGame.gamePathId, data: fixture },
    metricData: { season: 2026, data: advanced },
  };

  test("compare that with their season adds a season baseline alongside the game value", () => {
    const gameTurn = interpretStagePrompt("PVAMU net success rate", richContext);
    const compared = interpretStagePrompt("Compare that with their season", richContext, gameTurn);
    expect(compared.status).toBe("answer");
    expect(compared.metricValue.mixedScopes).toBe(true);
    expect(compared.metricValue.origin).toEqual({ type: "game", gameId: "aamupvamu26" });
    expect(compared.metricValue.values).toHaveLength(2);
    expect(compared.metricValue.values[0].scope.type).toBe("game");
    expect(compared.metricValue.values[1].scope.type).toBe("season");
    expect(compared.detail).toContain("Mixed scopes");
  });

  test("show season numbers instead switches scope while retaining the originating game", () => {
    const gameTurn = interpretStagePrompt("PVAMU net success rate", richContext);
    const switched = interpretStagePrompt("Show season numbers instead", richContext, gameTurn);
    expect(switched.status).toBe("answer");
    expect(switched.metricValue.mixedScopes).toBe(false);
    expect(switched.metricValue.scope.type).toBe("season");
    expect(switched.metricValue.origin).toEqual({ type: "game", gameId: "aamupvamu26" });
    expect(switched.metricValue.values).toHaveLength(1);
    expect(switched.metricValue.values[0].teamId).toBe("swacpvamu");
  });

  test("where do they rank among the 18 reads published ranks and never derives a missing net rank", () => {
    const srTurn = interpretStagePrompt("PVAMU success rate", richContext);
    const srRank = interpretStagePrompt("Where do they rank among the 18?", richContext, srTurn);
    const pvRow = advanced.teams.find((item) => item.team_id === "swacpvamu");
    expect(srRank.status).toBe("answer");
    expect(srRank.metricValue.peerSet).toEqual({ set: "all18", count: 18 });
    expect(srRank.metricValue.publishedRankAvailable).toBe(true);
    expect(srRank.metricValue.values[0].rank).toBe(pvRow.ranks.offense.success_rate);

    const netTurn = interpretStagePrompt("PVAMU net success rate", richContext);
    const netRank = interpretStagePrompt("Where do they rank among the 18?", richContext, netTurn);
    expect(netRank.status).toBe("answer");
    expect(netRank.metricValue.publishedRankAvailable).toBe(false);
    expect(netRank.metricValue.values[0].componentRanks.offense).toBe(pvRow.ranks.offense.success_rate);
    expect(netRank.metricValue.values[0].componentRanks.defense).toBe(pvRow.ranks.defense.success_rate);
    expect(netRank.detail).toContain("isn't in the 2026 season file yet");
  });

  test("put Jackson State beside them adds a non-participant on its own season scope", () => {
    const gameTurn = interpretStagePrompt("PVAMU net success rate", richContext);
    const added = interpretStagePrompt("Put Jackson State beside them", richContext, gameTurn);
    expect(added.status).toBe("answer");
    expect(added.metricValue.mixedScopes).toBe(true);
    expect(added.metricValue.values.map((v) => [v.teamId, v.scope.type])).toEqual([
      ["swacpvamu", "game"],
      ["swacjsu", "season"],
    ]);
    expect(added.detail).toContain("Jackson State Net Success Rate (2026 season");
    expect(added.detail).not.toContain("Jackson State Net Success Rate (Game on");
  });

  test("use Jackson State instead of Prairie View replaces the slot with season scope", () => {
    const gameTurn = interpretStagePrompt("PVAMU net success rate", richContext);
    const swapped = interpretStagePrompt("Use Jackson State instead of Prairie View", richContext, gameTurn);
    expect(swapped.status).toBe("answer");
    expect(swapped.metricValue.values).toHaveLength(1);
    expect(swapped.metricValue.values[0].teamId).toBe("swacjsu");
    expect(swapped.metricValue.values[0].scope.type).toBe("season");
    expect(swapped.metricValue.origin).toEqual({ type: "game", gameId: "aamupvamu26" });
  });

  test("selectedContext supplies team scope and refuses to silently interpret Q1 as season totals", () => {
    const q1Context = {
      ...richContext,
      selectedContext: {
        gameId: "aamupvamu26",
        section: "spot-scoring",
        teamId: "swacpvamu",
        period: 1,
        unit: "offense",
        view: "race",
        hover: { team: "swacaamu", period: 4 },
      },
    };
    const q1Ask = interpretStagePrompt("what is their net success rate", q1Context);
    expect(q1Ask.status).toBe("clarify");
    expect(q1Ask.detail).toContain("Q1");
    expect(q1Ask.choices[0].request.ignoreSelectedPeriod).toBe(true);

    const confirmed = interpretStagePrompt("yes", q1Context, q1Ask);
    expect(confirmed.status).toBe("answer");
    expect(confirmed.metricValue.values).toHaveLength(1);
    expect(confirmed.metricValue.values[0].teamId).toBe("swacpvamu");

    const seasonFromQ1 = interpretStagePrompt("Show season numbers instead", q1Context, confirmed);
    expect(seasonFromQ1.status).toBe("clarify");
    expect(seasonFromQ1.detail).toContain("not Q1");
  });
});
