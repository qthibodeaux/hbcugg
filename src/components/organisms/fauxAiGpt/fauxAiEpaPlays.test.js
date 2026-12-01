import fixture from "../test/fauxAiBentoFixture.json";
import { pickEpaPlays } from "./fauxAiEpaPlays";

test("selects comparable published gains with opposite EPA from the same game", () => {
  const [positive, negative] = pickEpaPlays(fixture);
  expect(positive.yards_gained).toBe(negative.yards_gained);
  expect(positive.epa).toBeGreaterThan(0);
  expect(negative.epa).toBeLessThan(0);
  expect(positive.first_down).toBe(true);
  expect(negative.first_down).toBe(false);
  expect(fixture.play_by_play).toContain(positive);
  expect(fixture.play_by_play).toContain(negative);
});

test("missing data or a missing teaching case does not invent a play", () => {
  expect(pickEpaPlays(null)).toEqual([]);
  expect(pickEpaPlays({ play_by_play: fixture.play_by_play.filter((p) => p.epa >= 0) })).toEqual([]);
});

test("null EPA, nullified plays and penalties are excluded", () => {
  const [positive, negative] = pickEpaPlays(fixture);
  for (const overrides of [{ epa: null }, { no_play: true }, { nullified: true }, { penalties: [{}] }, { turnover: true }]) {
    expect(pickEpaPlays({ play_by_play: [positive, { ...negative, ...overrides }] })).toEqual([]);
  }
});
