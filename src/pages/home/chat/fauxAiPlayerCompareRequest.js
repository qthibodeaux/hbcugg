// Pure head-to-head player & position-group comparison parser and resolver.
// Reads published game.individual_stats and game.special_teams_individual
// without coupling chat interpretation to any stage visual fork.

export const COMPARE_GROUPS = {
  qb: { id: "qb", label: "QB Comparison" },
  rb: { id: "rb", label: "RB Comparison" },
  wr: { id: "wr", label: "WR Comparison" },
  def: { id: "def", label: "Defense Comparison" },
  st: { id: "st", label: "Special Teams Comparison" },
};

const COMPARE_CUE = /\b(?:compar(?:e|o|ison)|head[\s-]*to[\s-]*head|vs\.?|versus|matchup)\b/i;

export function detectCompareGroup(input) {
  const q = String(input ?? "").toLowerCase();
  if (/\b(?:qb|qbs|quarterbacks?|pass|passing|passers?)\b/.test(q)) return "qb";
  if (/\b(?:rb|rbs|running\s*backs?|rush|rushing|rushers?|backs)\b/.test(q)) return "rb";
  if (/\b(?:wr|wrs|receivers?|receiving|te|tight\s*ends?|pass\s*catchers?)\b/.test(q)) return "wr";
  if (/\b(?:def|defense|defensive|defenders?|tacklers?|pass\s*rush|havoc|dl|lb|db)\b/.test(q)) return "def";
  if (/\b(?:st|special\s*teams?|kickers?|punters?|returners?)\b/.test(q)) return "st";
  return null;
}

export function isPlayerCompareCue(input) {
  return COMPARE_CUE.test(String(input ?? ""));
}

const formatPlayerName = (raw) => {
  if (!raw || typeof raw !== "string") return "";
  const s = raw.trim();
  if (!s.includes(",")) return s;
  const [last, first] = s.split(",").map((part) => part.trim());
  return first ? `${first} ${last}` : last;
};

const normalizeName = (value) =>
  String(value ?? "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9-]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

const lastNameTokens = (raw) => {
  const full = formatPlayerName(raw);
  const parts = full.split(/\s+/).filter(Boolean);
  if (!parts.length) return [];
  let tail = parts[parts.length - 1];
  if (/^(?:jr\.?|sr\.?|ii|iii|iv|v)$/i.test(tail) && parts.length >= 2) {
    tail = parts[parts.length - 2];
  }
  const cleanTail = normalizeName(tail);
  const out = cleanTail ? [cleanTail] : [];
  if (cleanTail.includes("-")) {
    cleanTail.split("-").forEach((seg) => {
      if (seg.length >= 3 && !out.includes(seg)) out.push(seg);
    });
  }
  return out;
};

const ROLE_PRIORITY = ["qb", "rb", "wr", "def", "st"];

const primaryGroupFor = (roles) => ROLE_PRIORITY.find((g) => roles.has(g)) ?? "st";

const asArray = (bucket) => {
  if (Array.isArray(bucket)) return bucket;
  if (bucket && typeof bucket === "object") return Object.values(bucket);
  return [];
};

export function extractGameTeamPlayers(game, teamId) {
  if (!game || !teamId) return [];
  const byKey = new Map();
  const add = (entry, group) => {
    if (!entry || typeof entry !== "object") return;
    const rawName = entry.name || entry.player_name || "";
    const key = entry.player_key || entry.player_id || rawName;
    if (!key) return;
    if (!byKey.has(key)) {
      const displayName = formatPlayerName(rawName || key);
      byKey.set(key, {
        key,
        teamId,
        rawName: rawName || key,
        name: displayName,
        fullNorm: normalizeName(displayName),
        lastTokens: lastNameTokens(rawName || key),
        roles: new Set(),
      });
    }
    byKey.get(key).roles.add(group);
  };

  const ind = game.individual_stats?.[teamId] ?? {};
  asArray(ind.passing).forEach((p) => add(p, "qb"));
  asArray(ind.rushing).forEach((p) => add(p, "rb"));
  asArray(ind.receiving).forEach((p) => add(p, "wr"));
  asArray(ind.defense).forEach((p) => add(p, "def"));
  asArray(ind.returns).forEach((p) => add(p, "st"));

  const sti = game.special_teams_individual?.[teamId] ?? {};
  Object.values(sti).forEach((bucket) => {
    asArray(bucket).forEach((p) => add(p, "st"));
  });

  return [...byKey.values()].map((p) => ({
    ...p,
    primaryGroup: primaryGroupFor(p.roles),
  }));
}

const escapeRx = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function matchPlayersInText(rawText, players, explicitGroup) {
  const norm = normalizeName(rawText);
  if (!norm || !players.length) return [];

  const fullHits = players.filter((p) => p.fullNorm.length >= 5 && new RegExp(`\\b${escapeRx(p.fullNorm)}\\b`, "i").test(norm));
  if (fullHits.length) return fullHits;

  const lastHits = players.filter((p) =>
    p.lastTokens.some((tok) => tok.length >= 3 && new RegExp(`\\b${escapeRx(tok)}\\b`, "i").test(norm))
  );
  if (lastHits.length <= 1 || !explicitGroup) return lastHits;

  const inGroup = lastHits.filter((p) => p.roles.has(explicitGroup));
  return inGroup.length ? inGroup : lastHits;
}

export function resolveCompareSpot(rawText, game, awayId, homeId, { explicitGroup = null, awayKey = null, homeKey = null } = {}) {
  const group = explicitGroup ?? detectCompareGroup(rawText);
  const awayPlayers = extractGameTeamPlayers(game, awayId);
  const homePlayers = extractGameTeamPlayers(game, homeId);

  const awaySelected = awayKey ? awayPlayers.filter((p) => p.key === awayKey) : matchPlayersInText(rawText, awayPlayers, group);
  const homeSelected = homeKey ? homePlayers.filter((p) => p.key === homeKey) : matchPlayersInText(rawText, homePlayers, group);

  if (awaySelected.length > 1) {
    return { status: "ambiguous", side: "away", candidates: awaySelected, group };
  }
  if (homeSelected.length > 1) {
    return { status: "ambiguous", side: "home", candidates: homeSelected, group };
  }

  const awayHit = awaySelected[0] ?? null;
  const homeHit = homeSelected[0] ?? null;

  if (!group && !awayHit && !homeHit) {
    return { status: "none" };
  }

  const resolvedGroup = group ?? awayHit?.primaryGroup ?? homeHit?.primaryGroup ?? "qb";
  const label = COMPARE_GROUPS[resolvedGroup]?.label ?? "Player Comparison";

  return {
    status: "ready",
    spot: {
      kind: "compare",
      group: resolvedGroup,
      awayKey: awayHit?.key ?? null,
      homeKey: homeHit?.key ?? null,
      label,
    },
  };
}
