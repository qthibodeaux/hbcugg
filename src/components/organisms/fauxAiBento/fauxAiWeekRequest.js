// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > reading a week request. The weekly recap is the thing; a week number is one way to
// name it, not a requirement. All of these mean "show me a week's games":
//
//   week 11 · wk 11 · w11 · week eleven · week 11 recap · the week 11 results
//   recap · the weekly recap · weekend recap · saturday's scores · how'd everybody do · what happened
//   last week · last week's results · the latest scores · this week
//
// A request for something more specific is not one: a lens word ("week 10 third downs", "week 7 drives",
// "q3", "boxscore") or a team ("alabama a&m results") belongs to the game flow, so it is left to it.
//
// `readWeekRequest(text, { teamNamed })` returns null when it is not a week request, else
//   { week: number | null,   the week named, or null for "the latest finished week"
//     explicit: boolean,     a number was in the request
//     phrase: string }       what matched, for the inspector
// Pure and string only: the stage page and the chat agent can both call it.
// ─────────────────────────────────────────────────────────────────────────────

const NUMBER_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14,
};

const B = String.fromCharCode(92); // a backslash, so the patterns below read as plain strings
const rx = (src, flags = "") => new RegExp(src.split("<b>").join(`${B}b`).split("<s>").join(`${B}s`).split("<d>").join(`${B}d`), flags);

const WEEK_NUMBER = rx(`<b>(?:week|wk|w)<s>*[-#.]?<s>*(<d>{1,2}|${Object.keys(NUMBER_WORDS).join("|")})<b>`);
const RECAP_WORDS = rx("<b>(recap|re-?cap|round ?up|rundown|results?|scores?|scoreboard|slate|weekend|weekly|saturday|saturday's|games)<b>|how (did|d) .{0,24}(go|do)|how'?d .{0,24}(go|do)|what happened");
const LAST_WORDS = rx("<b>(last|latest|previous|prior|most recent|this)<b>");
const OTHER_LENS = rx("drive|down|stat|box|player|quarter|half|<b>q[1-4]<b>|play by play|pbp|series|penalt|turnover");

export const readWeekRequest = (input, { teamNamed = false } = {}) => {
  const text = String(input ?? "").toLowerCase().replace(/[?!.,]+$/g, "").trim();
  if (!text || OTHER_LENS.test(text)) return null;

  const num = text.match(WEEK_NUMBER);
  const preview = /\b(?:preview|pregame|pre-game)\b/.test(text);
  if (num) {
    const raw = num[1];
    const week = Number.isFinite(Number(raw)) ? Number(raw) : NUMBER_WORDS[raw];
    return { week, explicit: true, phrase: num[0], ...(preview ? { mode: "preview" } : {}) };
  }
  // No number: a recap word is enough, unless a team is named ("alabama a&m results" is the team's, not the week's).
  if (teamNamed) return null;
  if (preview && /\b(?:week|weekly|weekend)\b/.test(text)) return { week: null, explicit: false, phrase: "weekly preview", mode: "preview" };
  const recap = text.match(RECAP_WORDS);
  if (recap) return { week: null, explicit: false, phrase: recap[0] };
  const last = text.match(rx("<b>(last|latest|previous|prior|most recent|this) week<b>"));
  if (last) return { week: null, explicit: false, phrase: last[0] };
  return null;
};

// Kept for callers that only need to know the phrase carries a "latest" meaning.
export const hasLatestWord = (text) => LAST_WORDS.test(String(text ?? "").toLowerCase());
