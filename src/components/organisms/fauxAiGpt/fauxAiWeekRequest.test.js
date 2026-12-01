import { readWeekRequest } from "./fauxAiWeekRequest";

describe("readWeekRequest", () => {
  test.each([
    ["week 11", 11],
    ["Week 11?", 11],
    ["wk 11", 11],
    ["w11", 11],
    ["week eleven", 11],
    ["week 11 recap", 11],
    ["how did week 11 go", 11],
  ])("%s names week %i", (text, week) => {
    expect(readWeekRequest(text)).toMatchObject({ week, explicit: true });
  });

  test.each([
    "recap",
    "week recap",
    "the weekly recap",
    "weekend recap",
    "saturday scores",
    "how did everybody do",
    "what happened",
    "last week",
    "last week's results",
    "the latest scores",
    "this week",
    "results",
  ])("%s means the latest finished week", (text) => {
    expect(readWeekRequest(text)).toMatchObject({ week: null, explicit: false });
  });

  test.each([
    "week 10 third downs",
    "week 7 drives",
    "q3 stats",
    "boxscore",
    "show the counting stats",
    "tevin carter",
    "go back",
  ])("%s is not a week request", (text) => {
    expect(readWeekRequest(text)).toBeNull();
  });

  test("a team's own request is left to the game flow", () => {
    expect(readWeekRequest("alabama a&m results", { teamNamed: true })).toBeNull();
    expect(readWeekRequest("week 11 alabama a&m", { teamNamed: true })).toMatchObject({ week: 11 });
  });
});
