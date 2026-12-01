import fixture from "../test/fauxAiBentoFixture.json";
import {
  buildCountingStatsModel,
  buildDriveDetailModel,
  buildDrivesModel,
  buildSituationalPlaysModel,
} from "./fauxAiBentoAdapter";
import {
  bentoActions,
  createInitialBentoBoardState,
  fauxAiBentoReducer,
  getFocusedBentoContext,
} from "./fauxAiBentoState";

describe("Faux AI Bento — Flexible Game Review State, Adapters & Pivots", () => {
  test("Reconciles full-game and second-half third-down counts and supports general situations", () => {
    const fullGameModel = buildSituationalPlaysModel(fixture, {
      kind: "thirdDowns",
      gameId: "aamupvamu26",
      offenseTeamId: null,
      period: "fullGame",
      situation: "thirdDown",
    });

    const aamuFull = fullGameModel.teamSummaries.find((t) => t.teamId === "swacaamu");
    const pvamuFull = fullGameModel.teamSummaries.find((t) => t.teamId === "swacpvamu");

    expect(aamuFull.conversions).toBe(4);
    expect(aamuFull.attempts).toBe(13);
    expect(aamuFull.headline).toBe("4-of-13");

    expect(pvamuFull.conversions).toBe(10);
    expect(pvamuFull.attempts).toBe(16);
    expect(pvamuFull.headline).toBe("10-of-16");
    expect(fullGameModel.plays).toHaveLength(29);

    const secondHalfModel = buildSituationalPlaysModel(fixture, {
      kind: "thirdDowns",
      gameId: "aamupvamu26",
      offenseTeamId: null,
      period: "secondHalf",
      situation: "thirdDown",
    });

    const aamu2H = secondHalfModel.teamSummaries.find((t) => t.teamId === "swacaamu");
    const pvamu2H = secondHalfModel.teamSummaries.find((t) => t.teamId === "swacpvamu");

    expect(aamu2H.conversions).toBe(3);
    expect(aamu2H.attempts).toBe(7);
    expect(aamu2H.headline).toBe("3-of-7");

    expect(pvamu2H.conversions).toBe(7);
    expect(pvamu2H.attempts).toBe(11);
    expect(pvamu2H.headline).toBe("7-of-11");
    expect(secondHalfModel.plays).toHaveLength(18);

    // Also supports pivoting to other situations (e.g. Rushing in Q4 for Prairie View)
    const pvamuQ4Rush = buildSituationalPlaysModel(fixture, {
      kind: "thirdDowns",
      gameId: "aamupvamu26",
      offenseTeamId: "swacpvamu",
      period: "Q4",
      situation: "rushing",
    });
    expect(pvamuQ4Rush.plays.length).toBeGreaterThan(0);
    expect(pvamuQ4Rush.teamSummaries).toHaveLength(1);
    expect(pvamuQ4Rush.teamSummaries[0].teamId).toBe("swacpvamu");
  });

  test("Drives model supports 2-column Both Teams view and Single-Team isolated view", () => {
    const bothTeamsDrives = buildDrivesModel(fixture, {
      kind: "drives",
      gameId: "aamupvamu26",
      offenseTeamId: null,
      period: "fullGame",
    });

    expect(bothTeamsDrives.isSingleTeam).toBe(false);
    expect(bothTeamsDrives.awayDrives.length).toBe(12);
    expect(bothTeamsDrives.homeDrives.length).toBe(11);

    // Isolate Home Team (Prairie View A&M) drives
    const homeOnlyDrives = buildDrivesModel(fixture, {
      kind: "drives",
      gameId: "aamupvamu26",
      offenseTeamId: "swacpvamu",
      period: "fullGame",
    });

    expect(homeOnlyDrives.isSingleTeam).toBe(true);
    expect(homeOnlyDrives.drives).toHaveLength(11);
    expect(homeOnlyDrives.drives.every((d) => d.offenseTeamId === "swacpvamu")).toBe(true);
  });

  test("Drive Detail for AAMU Q3 TD drive (AAMUPVAMU07112026_D013) shows 3 plays, 17 yards, TD and separate PAT row", () => {
    const detail = buildDriveDetailModel(fixture, {
      kind: "driveDetail",
      gameId: "aamupvamu26",
      offenseTeamId: "swacaamu",
      driveId: "AAMUPVAMU07112026_D013",
      playId: "AAMUPVAMU07112026-131",
    });

    expect(detail.drive).not.toBeNull();
    expect(detail.drive.driveId).toBe("AAMUPVAMU07112026_D013");
    expect(detail.drive.plays).toBe(3);
    expect(detail.drive.yards).toBe(17);
    expect(detail.drive.result).toBe("TD");

    // 3 offensive snaps + 1 separate PAT entry
    expect(detail.offensivePlays).toHaveLength(3);
    expect(detail.specialTeamsPlays).toHaveLength(1);
    expect(detail.specialTeamsPlays[0].isPat).toBe(true);
    expect(detail.specialTeamsPlays[0].entryTypeLabel).toBe("EXTRA POINT (PAT)");

    // Highlighted play works
    const highlighted = detail.offensivePlays.find((p) => p.playId === "AAMUPVAMU07112026-131");
    expect(highlighted.isHighlighted).toBe(true);
  });

  test("Flexible pivot flow: Game Review -> Drives (Both) -> Home Team Drives -> 2H 3rd Downs -> Back -> Exit Focus", () => {
    let state = createInitialBentoBoardState({
      gameId: "aamupvamu26",
      initialViews: [
        { kind: "countingStats", gameId: "aamupvamu26", offenseTeamId: null, period: "fullGame" },
        { kind: "drives", gameId: "aamupvamu26", offenseTeamId: null, period: "fullGame" },
      ],
    });

    // 1. Focus Drives card (2-column both teams)
    const drivesCardId = state.cards[1].id;
    state = fauxAiBentoReducer(state, bentoActions.focusCard(drivesCardId));
    expect(getFocusedBentoContext(state).activeView).toMatchObject({
      kind: "drives",
      offenseTeamId: null,
      period: "fullGame",
    });

    // 2. Click Home Team (Prairie View) header -> now viewing Home Team's drives only
    state = fauxAiBentoReducer(
      state,
      bentoActions.drillInto({
        kind: "drives",
        gameId: "aamupvamu26",
        offenseTeamId: "swacpvamu",
        period: "fullGame",
      })
    );
    expect(getFocusedBentoContext(state).activeView).toMatchObject({
      kind: "drives",
      offenseTeamId: "swacpvamu",
      period: "fullGame",
    });

    // 3. Pivot to 3rd Downs after Halftime
    state = fauxAiBentoReducer(
      state,
      bentoActions.drillInto({
        kind: "thirdDowns",
        gameId: "aamupvamu26",
        offenseTeamId: "swacpvamu",
        period: "secondHalf",
        situation: "thirdDown",
      })
    );
    expect(getFocusedBentoContext(state).activeView).toMatchObject({
      kind: "thirdDowns",
      offenseTeamId: "swacpvamu",
      period: "secondHalf",
      situation: "thirdDown",
    });

    // 4. Dispatched openView reaches the same view state
    const directOpenState = fauxAiBentoReducer(
      state,
      bentoActions.openView({
        kind: "thirdDowns",
        gameId: "aamupvamu26",
        offenseTeamId: "swacpvamu",
        period: "secondHalf",
      })
    );
    expect(getFocusedBentoContext(directOpenState).activeView).toMatchObject({
      kind: "thirdDowns",
      offenseTeamId: "swacpvamu",
      period: "secondHalf",
      situation: "thirdDown",
    });

    // 5. Back restores prior step (PVAMU Drives Full Game)
    state = fauxAiBentoReducer(state, bentoActions.goBack());
    expect(getFocusedBentoContext(state).activeView).toMatchObject({
      kind: "drives",
      offenseTeamId: "swacpvamu",
      period: "fullGame",
    });

    // 6. Exit focus returns to the multi-card board
    state = fauxAiBentoReducer(state, bentoActions.exitFocus());
    expect(getFocusedBentoContext(state).isFocused).toBe(false);
    expect(state.cards).toHaveLength(2);
  });

  test("Independent card instances retain separate settings and support keep/remove", () => {
    let state = createInitialBentoBoardState({
      gameId: "aamupvamu26",
      initialViews: [
        { kind: "drives", gameId: "aamupvamu26", offenseTeamId: null, period: "fullGame" },
        { kind: "drives", gameId: "aamupvamu26", offenseTeamId: "swacaamu", period: "secondHalf" },
      ],
    });

    const [card1, card2] = state.cards;

    // Change period on card1 to firstHalf; verify card2 retains secondHalf & swacaamu
    state = fauxAiBentoReducer(
      state,
      bentoActions.configureCard(card1.id, { period: "firstHalf" })
    );

    expect(state.cards[0].view.period).toBe("firstHalf");
    expect(state.cards[0].view.offenseTeamId).toBeNull();
    expect(state.cards[1].view.period).toBe("secondHalf");
    expect(state.cards[1].view.offenseTeamId).toBe("swacaamu");

    // Remove card1; verify card2 remains intact
    state = fauxAiBentoReducer(state, bentoActions.removeCard(card1.id));
    expect(state.cards).toHaveLength(1);
    expect(state.cards[0].id).toBe(card2.id);

    // Undo remove restores card1
    state = fauxAiBentoReducer(state, bentoActions.undoRemoveCard());
    expect(state.cards).toHaveLength(2);
  });

  test("Handles missing play detail gracefully while keeping published box totals readable", () => {
    const thinGame = { ...fixture, play_by_play: [] };
    const thirdDownsThin = buildSituationalPlaysModel(thinGame, {
      kind: "thirdDowns",
      gameId: "aamupvamu26",
      offenseTeamId: null,
      period: "fullGame",
      situation: "thirdDown",
    });

    expect(thirdDownsThin.playBreakdownAvailable).toBe(false);
    expect(thirdDownsThin.teamSummaries[0].headline).toBe("4-of-13");
    expect(thirdDownsThin.teamSummaries[1].headline).toBe("10-of-16");
    expect(thirdDownsThin.plays).toHaveLength(0);

    const counting2HThin = buildCountingStatsModel(thinGame, {
      kind: "countingStats",
      gameId: "aamupvamu26",
      offenseTeamId: null,
      period: "secondHalf",
    });
    expect(counting2HThin.periodUnavailable).toBe(true);
  });
});
