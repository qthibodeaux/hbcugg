import fixture from "../../../components/organisms/test/fauxAiBentoFixture.json";
import { interpretStagePrompt, findStageReplyChoice, resolveStageRequest, normalizeStagePrompt } from "./fauxAiStageConversation";

const played = { id: "played", gamePathId: "aamupvamu26", date: "2026-11-07", week: 10, isFinal: true, awayTeam: { teamId: "swacaamu" }, homeTeam: { teamId: "swacpvamu" } };
const upcoming = { id: "upcoming", date: "2026-11-21", week: 12, isFinal: false, route: "/game/preview/2026-11-21_swacasu_at_swacpvamu", awayTeam: { teamId: "swacasu" }, homeTeam: { teamId: "swacpvamu" } };
const context = { games: [played, upcoming], season: "2026", today: "2026-11-20" };

test.each(["weke preview", "wek preview", "week preveiw", "weke preveiw"])("%s opens the upcoming weekly slate", (prompt) => {
  expect(interpretStagePrompt(prompt, { ...context, activeGame: played })).toMatchObject({
    status: "ready", request: { intent: "week", weekMode: "preview" }, workspaceAction: { type: "week", week: 12 },
  });
});

test("a misspelled weekly recap still uses completed games", () => {
  expect(interpretStagePrompt("weke recap", context).workspaceAction).toEqual({ type: "week", week: 10 });
});

test("a preview of a completed week asks before switching to results", () => {
  const pending = interpretStagePrompt("weke 10 preview", context);
  expect(pending).toMatchObject({ status: "clarify", workspaceAction: null });
  expect(interpretStagePrompt("yes", context, pending).workspaceAction).toEqual({ type: "week", week: 10 });
});

test("weekly preview does not substitute a completed slate when no upcoming games exist", () => {
  expect(interpretStagePrompt("weke preview", { ...context, games: [played] })).toMatchObject({ status: "unavailable", workspaceAction: null });
});

test.each(["weak pass defense", "weakly correlated", "reason for the loss", "were they successful", "Alabama A&M Prairie View preview", "unrecognized topic", "weke"])("normalization preserves %s", (prompt) => {
  expect(normalizeStagePrompt(prompt)).toEqual({ text: prompt, corrections: [] });
});

test("normalization records a correction without changing the original input", () => {
  expect(normalizeStagePrompt("Weke preview")).toEqual({ text: "week preview", corrections: [{ input: "Weke", interpretedAs: "week" }] });
});

test("a completed-game preview asks in chat and offers scheduled alternatives", () => {
  const result = interpretStagePrompt("alabama a&m prairie view preview", context);
  expect(result).toMatchObject({ status: "clarify", workspaceAction: null });
  expect(result.request.teamIds.sort()).toEqual(["swacaamu", "swacpvamu"]);
  expect(result.choices.map((item) => item.id)).toEqual(expect.arrayContaining(["recap", "compare", "preview:upcoming", "another"]));
  expect(result.detail).toContain("2026-11-07");
  const fromFilteredView = interpretStagePrompt("AAMU PVAMU preview", { ...context, activeGame: played, focus: { period: "secondHalf" } });
  expect(fromFilteredView.request.period).toBe("fullGame");
});

test("typed State correction and the matching choice resolve identically", () => {
  const pending = interpretStagePrompt("AAMU PVAMU preview", context);
  const selected = findStageReplyChoice("I meant Alabama State", pending);
  expect(selected?.id).toBe("preview:upcoming");
  expect(findStageReplyChoice("I meant State", pending)?.id).toBe("preview:upcoming");
  expect(interpretStagePrompt("I meant Alabama State", context, pending)).toEqual(interpretStagePrompt(selected.label, context, pending, selected));
  expect(interpretStagePrompt(selected.label, context, pending, selected).workspaceAction).toEqual({ type: "route", route: upcoming.route });
});

test("recap and comparison are separate executable choices", () => {
  const pending = interpretStagePrompt("AAMU PVAMU preview", context);
  expect(interpretStagePrompt("recap", context, pending)).toMatchObject({ status: "ready", workspaceAction: { type: "game", game: played, section: "summary" } });
  const compare = interpretStagePrompt("compare", context, pending);
  expect(compare.workspaceAction.route).toContain("tab=matchup");
  expect(compare.workspaceAction.route).toContain("teamA=swacaamu");
  expect(compare.workspaceAction.route).toContain("teamB=swacpvamu");
});

test("an unknown request cannot inherit the fixture or the open view", () => {
  const result = interpretStagePrompt("tevin carter", { ...context, activeGame: played, focus: { activeView: { kind: "countingStats" } } });
  expect(result.status).toBe("clarify");
  expect(result.workspaceAction).toBeNull();
});

test("a stats request with no open game asks for its subject", () => {
  const result = interpretStagePrompt("show third downs after halftime", context);
  expect(result).toMatchObject({ status: "clarify", request: { kind: "thirdDowns", period: "secondHalf" }, workspaceAction: null });
  expect(result.choices[0].request.period).toBe("secondHalf");
});

test("a selected game retains the pending view and filter", () => {
  const pending = interpretStagePrompt("show third downs after halftime", context);
  const result = interpretStagePrompt(pending.choices[0].label, { ...context, gameData: { gameId: "aamupvamu26", data: fixture } }, pending, pending.choices[0]);
  expect(result).toMatchObject({ status: "ready", workspaceAction: { type: "board", view: { kind: "thirdDowns", period: "secondHalf", offenseTeamId: null } } });
});

test("two named teams stay a matchup instead of becoming a single-team filter", () => {
  const result = interpretStagePrompt("AAMU PVAMU counting stats", { ...context, gameData: { gameId: "aamupvamu26", data: fixture } });
  expect(result).toMatchObject({ status: "ready", workspaceAction: { view: { offenseTeamId: null } } });
});

test("a team before the topic can scope a view while its opponent identifies the game", () => {
  const result = interpretStagePrompt("add Alabama A&M drives against Prairie View", { ...context, gameData: { gameId: "aamupvamu26", data: fixture } });
  expect(result).toMatchObject({ status: "ready", workspaceAction: { add: true, view: { kind: "drives", offenseTeamId: "swacaamu" } } });
});

test("an explicit new matchup takes precedence over an open game", () => {
  const result = interpretStagePrompt("Alabama State Prairie View preview", { ...context, activeGame: played });
  expect(result.workspaceAction).toEqual({ type: "route", route: upcoming.route });
});

test("unsupported period coverage offers a full-game choice", () => {
  const result = resolveStageRequest({ intent: "view", kind: "boxscore", teamIds: ["swacaamu", "swacpvamu"], period: "secondHalf" }, { ...context, gameData: { gameId: "aamupvamu26", data: fixture } });
  expect(result).toMatchObject({ status: "clarify", workspaceAction: null });
  expect(result.choices[0].request.period).toBe("fullGame");
});

test("missing drive coverage offers available views without substituting one", () => {
  const result = resolveStageRequest({ intent: "view", kind: "drives", teamIds: ["swacaamu", "swacpvamu"] }, { ...context, gameData: { gameId: "aamupvamu26", data: { team_box: { away: {} } } } });
  expect(result).toMatchObject({ status: "unavailable", workspaceAction: null });
  expect(result.choices.some((item) => item.request.kind === "countingStats")).toBe(true);
});

test("a new week request replaces an unresolved matchup question", () => {
  const pending = interpretStagePrompt("AAMU PVAMU preview", context);
  expect(interpretStagePrompt("show week 10 results", context, pending)).toMatchObject({ status: "ready", workspaceAction: { type: "week", week: 10 } });
});

test.each(["week recap", "weekly recap", "last week's games", "latest results"])("%s overrides single-game context and pending questions", (input) => {
  const nextContext = { ...context, activeGame: played };
  const pending = interpretStagePrompt("AAMU PVAMU preview", context);
  expect(interpretStagePrompt(input, nextContext, pending)).toMatchObject({ status: "ready", workspaceAction: { type: "week", week: 10 } });
  const definition = interpretStagePrompt("success rate", context);
  expect(interpretStagePrompt(input, context, definition)).toMatchObject({ status: "ready", workspaceAction: { type: "week", week: 10 } });
});

test("a weekly recap chooses the latest played week and leaves future scheduled weeks alone", () => {
  const latest = { ...played, id: "latest", week: 11, date: "2026-11-14" };
  expect(interpretStagePrompt("week recap", { ...context, games: [played, latest, upcoming] })).toMatchObject({ workspaceAction: { type: "week", week: 11 } });
});

test("cancel clears the pending request without navigating", () => {
  expect(interpretStagePrompt("never mind", context, interpretStagePrompt("AAMU PVAMU preview", context))).toMatchObject({ status: "answer", request: null, workspaceAction: null });
});

test("a completed-game preview never offers an archived preview", () => {
  const result = interpretStagePrompt("AAMU PVAMU preview", { ...context, games: [played] });
  expect(result.choices.some((item) => item.request.intent === "preview")).toBe(false);
  const missingPreview = interpretStagePrompt("Alabama State Prairie View preview", { ...context, previewUnavailable: true });
  expect(missingPreview).toMatchObject({ status: "unavailable", workspaceAction: null });
  expect(missingPreview.choices[0].request.intent).toBe("compare");
});

test("schedule failure does not masquerade as missing game coverage", () => {
  expect(interpretStagePrompt("AAMU PVAMU recap", { ...context, gamesError: true })).toMatchObject({ status: "unavailable", detail: expect.stringContaining("could not be loaded"), workspaceAction: null });
});

test("a shared mascot asks which school instead of selecting the first alias", () => {
  const result = interpretStagePrompt("tigers passing", context);
  expect(result.status).toBe("clarify");
  expect(result.workspaceAction).toBeNull();
  expect(result.choices.map((item) => item.request.teamIds[0])).toEqual(expect.arrayContaining(["swacjsu", "swactsu", "swacgsu"]));
});

test("an unknown player plus a known topic cannot open a team-wide view", () => {
  expect(interpretStagePrompt("c peters passing", { ...context, activeGame: played })).toMatchObject({ status: "clarify", workspaceAction: null });
  expect(interpretStagePrompt("Alabama A&M c peters passing", { ...context, activeGame: played })).toMatchObject({ status: "clarify", workspaceAction: null });
});

test("recap follows the open game while an explicit week can change the subject", () => {
  expect(interpretStagePrompt("recap", { ...context, activeGame: played })).toMatchObject({ workspaceAction: { type: "game", game: played } });
  expect(interpretStagePrompt("week 10", { ...context, activeGame: played })).toMatchObject({ workspaceAction: { type: "week", week: 10 } });
});

test("a vague correction keeps the pending choices available", () => {
  const pending = interpretStagePrompt("AAMU PVAMU preview", context);
  expect(interpretStagePrompt("I meant the other one", context, pending)).toMatchObject({ status: "clarify", request: pending.request, choices: pending.choices, workspaceAction: null });
});

describe("head-to-head player and position-group comparison (section: compare)", () => {
  const gptContext = {
    ...context,
    activeGame: played,
    gameData: { gameId: "aamupvamu26", data: fixture },
    supportsCompareSection: true,
  };

  test.each([
    ["qb comparo", "qb", "QB Comparison"],
    ["qb comparison", "qb", "QB Comparison"],
    ["compare qbs", "qb", "QB Comparison"],
    ["rb comparison", "rb", "RB Comparison"],
    ["wr vs wr", "wr", "WR Comparison"],
    ["compare defense", "def", "Defense Comparison"],
    ["special teams comparison", "st", "Special Teams Comparison"],
  ])("%s opens section: compare with group %s", (prompt, group, label) => {
    const result = interpretStagePrompt(prompt, gptContext);
    expect(result).toMatchObject({
      status: "ready",
      workspaceAction: {
        type: "game",
        game: played,
        section: "compare",
        spot: { kind: "compare", group, awayKey: null, homeKey: null, label },
      },
    });
  });

  test("specific players on the active game resolve awayKey, homeKey and infer group", () => {
    const expected = {
      status: "ready",
      workspaceAction: {
        type: "game",
        game: played,
        section: "compare",
        spot: {
          kind: "compare",
          group: "qb",
          awayKey: "PERS_00000446",
          homeKey: "PERS_00012215",
          label: "QB Comparison",
        },
      },
    };
    expect(interpretStagePrompt("compare cornelious brown and tevin carter", gptContext)).toMatchObject(expected);
    expect(interpretStagePrompt("compare brown and carter qbs", gptContext)).toMatchObject(expected);
  });

  test("matchup comparison from outside a game loads the game then opens compare", () => {
    const outsideCtx = { ...context, supportsCompareSection: true };
    const loading = interpretStagePrompt("compare Alabama A&M and Prairie View qbs", outsideCtx);
    expect(loading).toMatchObject({
      status: "loading",
      workspaceAction: { type: "loadGame", game: played },
    });

    const ready = interpretStagePrompt(
      "compare Alabama A&M and Prairie View qbs",
      { ...outsideCtx, gameData: { gameId: "aamupvamu26", data: fixture } },
      null,
      { request: loading.request },
    );
    expect(ready).toMatchObject({
      status: "ready",
      workspaceAction: {
        type: "game",
        game: played,
        section: "compare",
        spot: { kind: "compare", group: "qb", awayKey: null, homeKey: null, label: "QB Comparison" },
      },
    });
  });

  test("team-only comparison still routes to team analytics matchup", () => {
    const result = interpretStagePrompt("compare Alabama A&M and Prairie View", { ...context, supportsCompareSection: true });
    expect(result).toMatchObject({
      status: "ready",
      workspaceAction: { type: "route", route: expect.stringContaining("tab=matchup") },
    });
  });

  test("stages without compare section support report unavailable instead of emitting a blank section", () => {
    const result = interpretStagePrompt("qb comparison", { ...gptContext, supportsCompareSection: false });
    expect(result).toMatchObject({ status: "unavailable", workspaceAction: null });
  });

  test("shared last name on one team asks for clarification instead of silently picking the first", () => {
    const dupGame = {
      ...fixture,
      individual_stats: {
        swacaamu: {
          rushing: [
            { player_key: "PERS_A1", name: "Smith,Alpha" },
            { player_key: "PERS_A2", name: "Smith,Beta" },
          ],
        },
        swacpvamu: {
          rushing: [{ player_key: "PERS_H1", name: "Jones,Gamma" }],
        },
      },
    };
    const dupCtx = { ...gptContext, gameData: { gameId: "aamupvamu26", data: dupGame } };
    const clarify = interpretStagePrompt("smith vs jones", dupCtx);
    expect(clarify).toMatchObject({ status: "clarify", workspaceAction: null });
    expect(clarify.choices.map((c) => c.label)).toEqual(["Alpha Smith", "Beta Smith"]);

    const resolved = interpretStagePrompt("Beta Smith", dupCtx, clarify);
    expect(resolved).toMatchObject({
      status: "ready",
      workspaceAction: {
        type: "game",
        section: "compare",
        spot: { kind: "compare", group: "rb", awayKey: "PERS_A2", homeKey: "PERS_H1" },
      },
    });
  });
});
