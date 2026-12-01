import { useMemo } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { teamAccent, teamLogo, teamShort } from "../../game/export/exportData";
import { GptFieldGraph } from "./GptFieldGraph";
import { playerScoring } from "./fauxAiScoringModel";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Scoring Spotlight > Player Scoring Focus.
//
// Standing on one player inside the Scoring Spotlight:
//   - Top hero band puts the player's identity (photo if on roster, name, #, pos, class) right beside their
//     scoring totals and quarter distribution so the stage tells the full story without squinting at the remote.
//   - Scoring plays adapt to the count:
//       1 score   → full-stage feature with a detailed `GptFieldGraph` of the entire scoring drive + play.
//       2 scores  → 2×1 full-height split, each with its own `GptFieldGraph`.
//       3–4       → 2×2 full-height grid.
//       5+        → 3-column compact grid so every score fits with zero scroll.
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };
const CONTAINER = { containerType: "size" };

const lastOf = (name) => String(name ?? "").split(",")[0].trim() || "—";
const firstOf = (name) => (String(name ?? "").split(",")[1] ?? "").trim();
const qLabel = (q) => (q > 4 ? (q === 5 ? "OT" : `${q - 4}OT`) : `Q${q}`);
const clockLabel = (c) => String(c ?? "").replace(/^0(?=\d:)/, "");
const mmss = (secs) => `${Math.floor((Number(secs) || 0) / 60)}:${String(Math.round(Number(secs) || 0) % 60).padStart(2, "0")}`;
const involves = (r, s) => Object.values(r.people).some((p) => p && (typeof p === "string" ? String(s.name).split(",")[0].trim() === p : p.player_id === s.id || p.name === s.name));

const ScoringPlayCard = ({ r, h, role, drivePlays, tag, single, compact, onDrive }) => {
  const mineAfter = r.teamId === h.awayId ? r.awayScore : r.homeScore;
  const theirsAfter = r.teamId === h.awayId ? r.homeScore : r.awayScore;
  const fieldVariant = single ? "detailed" : compact ? "strip" : "standard";
  const yards = Number(r.play?.yards_gained);

  return (
    <Box
      as={r.drive ? "button" : "div"}
      type={r.drive ? "button" : undefined}
      onClick={r.drive ? () => onDrive(r.drive) : undefined}
      textAlign="left"
      w="100%"
      h="100%"
      minW={0}
      minH={0}
      bg="bg.secondary"
      border="0.125rem solid"
      borderColor="line.strong"
      borderRadius="0"
      cursor={r.drive ? "pointer" : "default"}
      overflow="hidden"
      transition="background 0.12s"
      _hover={r.drive ? { bg: "bg.card" } : undefined}
      _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.500", outlineOffset: "-0.1875rem" }}
      style={CONTAINER}
    >
      <Flex direction="column" h="100%" minH={0} p={single ? "3cqw" : "4cqw"} gap={single ? "2.4cqh" : "2.8cqh"}>
        {/* Top row: quarter/clock + role/yards + score swing */}
        <Flex align="center" justify="space-between" gap="2cqw" flexShrink={0} wrap="wrap">
          <Flex align="center" gap="2cqw">
            <Text {...heavy} fontSize={single ? "min(5.5cqh, 3.2cqw)" : compact ? "min(9cqh, 5.2cqw)" : "min(6.5cqh, 4.4cqw)"} color={teamAccent(r.teamId)} lineHeight={1} style={tab}>
              {qLabel(r.quarter)} · {clockLabel(r.clock)}
            </Text>
            <Box px="1.4cqw" py="0.6cqh" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong">
              <Text {...caps} fontSize={single ? "min(3.4cqh, 2cqw)" : compact ? "min(6.5cqh, 3.8cqw)" : "min(4.2cqh, 2.8cqw)"} color="text.primary" style={tab}>
                {role}{yards > 0 ? ` · ${yards} YDS` : ""}
              </Text>
            </Box>
          </Flex>

          <Flex align="baseline" gap="1.4cqw" flexShrink={0}>
            <Text {...heavy} fontSize={single ? "min(5cqh, 3cqw)" : compact ? "min(8.5cqh, 4.8cqw)" : "min(5.8cqh, 4cqw)"} color="text.muted" style={tab}>
              {r.before.mine}–{r.before.theirs}
            </Text>
            <Text fontSize={single ? "min(4cqh, 2.4cqw)" : "min(5cqh, 3.4cqw)"} color="text.muted">→</Text>
            <Text {...heavy} fontStyle="italic" fontSize={single ? "min(7cqh, 4.2cqw)" : compact ? "min(11cqh, 6.2cqw)" : "min(7.5cqh, 5.2cqw)"} color="text.primary" style={tab}>
              {mineAfter}–{theirsAfter}
            </Text>
            {r.wpa != null && r.wpa > 0 && (
              <Text {...heavy} fontSize={single ? "min(4.2cqh, 2.5cqw)" : "min(5cqh, 3.4cqw)"} color="brand.500" style={tab}>
                WPA +{Math.round(r.wpa * 100)}%
              </Text>
            )}
          </Flex>
        </Flex>

        {/* Headline + full play description */}
        <Box flexShrink={0}>
          <Text {...heavy} fontStyle="italic" fontSize={single ? "min(7.8cqh, 4.6cqw)" : compact ? "min(11cqh, 6.4cqw)" : "min(8cqh, 5.4cqw)"} textTransform="uppercase" lineHeight={1} color="text.primary">
            {r.line}
          </Text>
          {r.play?.description && !compact && (
            <Text fontSize={single ? "min(4cqh, 2.3cqw)" : "min(4.8cqh, 3.2cqw)"} fontWeight="700" color="text.secondary" lineHeight={1.25} mt="1.2cqh" lineClamp={2}>
              {r.play.description}
            </Text>
          )}
        </Box>

        {/* Reusable Field & Drive Graph — fills the center of the card */}
        {r.drive && (
          <Flex direction="column" flex="1" minH={compact ? "18cqh" : "30cqh"} gap="1.2cqh">
            <Box flex="1" minH={0} border="0.0625rem solid" borderColor="line.strong">
              <GptFieldGraph
                teamId={r.teamId}
                drive={r.drive}
                plays={drivePlays}
                highlightPlayId={r.play?.play_id ?? r.key}
                showRedZone={single}
                variant={fieldVariant}
              />
            </Box>
            <Flex align="center" justify="space-between" gap="2cqw" flexShrink={0}>
              <Text {...caps} fontSize={single ? "min(3.5cqh, 2.1cqw)" : compact ? "min(6.2cqh, 3.6cqw)" : "min(4.2cqh, 2.8cqw)"} color="text.secondary" style={tab}>
                {r.drive.plays} plays · {r.drive.yards} yds · {mmss(r.drive.seconds)}
              </Text>
              <Text {...caps} fontSize={single ? "min(3.4cqh, 2cqw)" : compact ? "min(6cqh, 3.5cqw)" : "min(4cqh, 2.7cqw)"} color="brand.500">
                Open drive →
              </Text>
            </Flex>
          </Flex>
        )}

        {/* Tags */}
        {r.tags?.length > 0 && (
          <Flex gap="1cqw" wrap="wrap" flexShrink={0}>
            {r.tags.slice(0, compact ? 3 : 6).map((t) => {
              const on = t.id === tag || t.id === "decider";
              return (
                <Box key={t.id} px="1.4cqw" py="0.5cqh" bg={on ? "brand.500" : "bg.raised"} color={on ? "white" : "text.secondary"} border="0.0625rem solid" borderColor={on ? "brand.500" : "line.strong"}>
                  <Text {...caps} fontSize={single ? "min(3cqh, 1.8cqw)" : compact ? "min(5.5cqh, 3.2cqw)" : "min(3.6cqh, 2.5cqw)"} whiteSpace="nowrap">
                    {t.label}
                  </Text>
                </Box>
              );
            })}
          </Flex>
        )}
      </Flex>
    </Box>
  );
};

export const FauxAiPlayerScoringFocus = ({ game, model, scopeScores, subject, roster, onDrive, tag }) => {
  const { h } = model;
  const mine = useMemo(() => scopeScores.filter((r) => involves(r, subject)), [scopeScores, subject]);
  const line = useMemo(() => playerScoring(mine, roster).find((p) => (subject.id ? p.id === subject.id : lastOf(p.name) === lastOf(subject.name))), [mine, roster, subject]);
  const byPlay = useMemo(() => new Map((game?.play_by_play ?? []).map((p) => [p.play_id, p])), [game]);
  const rosterEntry = subject.id ? roster.get(subject.id) : null;
  const photo = rosterEntry?.image_url || null;

  const teamPts = scopeScores.filter((r) => r.teamId === subject.teamId).reduce((s, r) => s + (Number(r.points) || 0), 0);
  const isMe = (person) => person && (person.player_id ? person.player_id === subject.id : lastOf(person.name) === lastOf(subject.name));
  const partners = new Map();
  mine.forEach((r) => {
    const other = isMe(r.people.receiver) ? r.people.passer : isMe(r.people.passer) ? r.people.receiver : null;
    if (other) partners.set(other.name, (partners.get(other.name) ?? 0) + 1);
  });

  const byQuarter = Array.from({ length: model.lastQ }, (_, i) => mine.filter((r) => r.quarter === i + 1).length);
  const parts = line ? [[line.rushTd, "Rush TD"], [line.recTd, "Rec TD"], [line.passTd, "Pass TD"], [line.retTd, "Return TD"], [line.fg, "FG"], [line.xp, "XP"]].filter(([v]) => v > 0) : [];
  const roleOn = (r) => (isMe(r.people.receiver) ? "Catch" : isMe(r.people.rusher) ? "Run" : isMe(r.people.passer) ? "Throw" : isMe(r.people.returner) ? "Return" : isMe(r.people.kicker) ? "Field goal" : "Extra point");
  const meta = [subject.number != null ? `#${subject.number}` : null, subject.position, subject.classYear, teamShort(subject.teamId)].filter(Boolean).join(" · ");

  const n = mine.length;
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : 3;
  const rows = Math.max(1, Math.ceil(n / cols));

  return (
    <Flex direction="column" flex="1" minH={0} gap="0" overflow="hidden">
      {/* Player identity + scoring summary bar */}
      <Flex
        align="center"
        justify="space-between"
        gap="2rem"
        px="1.5rem"
        py="1rem"
        bg="bg.secondary"
        border="0.125rem solid"
        borderColor="line.strong"
        flexShrink={0}
      >
        <Flex align="center" gap="1.15rem" minW={0}>
          <Box w="4.5rem" h="4.5rem" bg="bg.raised" border="0.125rem solid" borderColor="line.strong" overflow="hidden" flexShrink={0} display="flex" alignItems="center" justifyContent="center">
            {photo ? (
              <Image src={photo} alt="" w="full" h="full" objectFit="cover" objectPosition="top" />
            ) : (
              <Image src={teamLogo(subject.teamId)} alt="" w="3.2rem" h="3.2rem" objectFit="contain" />
            )}
          </Box>
          <Box minW={0}>
            <Flex align="baseline" gap="0.6rem" minW={0}>
              <Text {...heavy} fontStyle="italic" fontSize="2.4rem" textTransform="uppercase" lineHeight={0.95} whiteSpace="nowrap" color="text.primary">
                {lastOf(subject.name)}
              </Text>
              <Text fontSize="1.35rem" fontWeight="800" color="text.secondary" whiteSpace="nowrap">
                {firstOf(subject.name)}
              </Text>
            </Flex>
            <Flex align="center" gap="0.75rem" mt="0.25rem" wrap="wrap">
              <Text {...caps} fontSize="0.9rem" color="text.muted">{meta}</Text>
              {partners.size > 0 && [...partners.entries()].map(([name, c]) => (
                <Text key={name} {...caps} fontSize="0.85rem" color="brand.500">With {lastOf(name)} × {c}</Text>
              ))}
            </Flex>
          </Box>
        </Flex>

        <Flex align="center" gap="2.25rem" flexShrink={0}>
          {parts.map(([v, l]) => (
            <Box key={l} textAlign="center">
              <Text {...heavy} fontStyle="italic" fontSize="2.8rem" lineHeight={0.95} style={tab}>{v}</Text>
              <Text {...caps} fontSize="0.85rem" color="text.muted" mt="0.2rem">{l}</Text>
            </Box>
          ))}
          <Box textAlign="center">
            <Text {...heavy} fontStyle="italic" fontSize="2.8rem" lineHeight={0.95} style={tab}>{line?.points ?? 0}</Text>
            <Text {...caps} fontSize="0.85rem" color="text.muted" mt="0.2rem">Points</Text>
          </Box>
          {teamPts > 0 && line?.points > 0 && (
            <Box textAlign="center">
              <Text {...heavy} fontStyle="italic" fontSize="2.8rem" lineHeight={0.95} style={tab}>{Math.round((line.points / teamPts) * 100)}%</Text>
              <Text {...caps} fontSize="0.85rem" color="text.muted" mt="0.2rem">of {teamShort(subject.teamId)}&apos;s {teamPts}</Text>
            </Box>
          )}
          <Flex gap="0.3rem">
            {byQuarter.map((c, i) => (
              <Box key={i} textAlign="center" minW="2.8rem" px="0.45rem" py="0.3rem" bg={c ? "brand.500" : "bg.raised"} color={c ? "white" : "text.muted"} border="0.0625rem solid" borderColor={c ? "brand.500" : "line.strong"}>
                <Text {...caps} fontSize="0.72rem" lineHeight={1}>{qLabel(i + 1)}</Text>
                <Text {...heavy} fontSize="1.35rem" lineHeight={1.1} style={tab}>{c}</Text>
              </Box>
            ))}
          </Flex>
        </Flex>
      </Flex>

      {/* Adaptive scoring play cards filling 100% of remaining stage height */}
      {n > 0 ? (
        <Grid
          flex="1"
          minH={0}
          templateColumns={`repeat(${cols}, minmax(0, 1fr))`}
          templateRows={`repeat(${rows}, minmax(0, 1fr))`}
          gap="0"
          overflow="hidden"
        >
          {mine.map((r) => {
            const drivePlays = r.drive ? (r.drive.playIds ?? []).map((id) => byPlay.get(id)).filter(Boolean) : [];
            return (
              <ScoringPlayCard
                key={r.key}
                r={r}
                h={h}
                role={roleOn(r)}
                drivePlays={drivePlays}
                tag={tag}
                single={n === 1}
                compact={n >= 5}
                onDrive={onDrive}
              />
            );
          })}
        </Grid>
      ) : (
        <Flex flex="1" align="center" justify="center" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong">
          <Text {...heavy} fontSize="2rem" color="text.muted" textTransform="uppercase">No scoring in this scope</Text>
        </Flex>
      )}
    </Flex>
  );
};

export default FauxAiPlayerScoringFocus;
