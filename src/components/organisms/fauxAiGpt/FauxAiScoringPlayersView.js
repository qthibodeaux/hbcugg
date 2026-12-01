import { useMemo } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { teamLogo, teamShort, teamShortName } from "../../game/export/exportData";
import { playerScoring } from "./fauxAiScoringModel";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Scoring Spotlight > By Player view.
//
// Adapts to the remote filter:
//   - BOTH teams active  → side-by-side Away / Home scoring tables.
//   - One team active    → single full-width scoring table.
//
// Clean presentation table: container-responsive typography (zero px), big readable names/stats/points,
// no sparse 0-filled columns, and a clickable TD Passers footer for QBs with 0 individual points.
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };
const CONTAINER = { containerType: "size" };

const lastOf = (name) => String(name ?? "").split(",")[0].trim() || "—";
const firstOf = (name) => (String(name ?? "").split(",")[1] ?? "").trim();

// Points no player owns (a safety, an uncredited 2-pt try) go on a team row so the table sums cleanly.
const teamRemaindersFor = (shown, rows, teamId) => {
  const mine = shown.filter((r) => r.teamId === teamId);
  const scored = mine.reduce((s, r) => s + (Number(r.points) || 0), 0);
  const credited = rows.filter((p) => p.teamId === teamId).reduce((s, p) => s + p.points, 0);
  const left = scored - credited;
  if (left <= 0) return null;
  const what = [
    ...mine.filter((r) => /safety/i.test(r.typeLabel)).map(() => "Safety"),
    ...mine.filter((r) => r.people.twoPoint).map(() => "2 pt conversion"),
    ...mine.filter((r) => /defensive pat/i.test(r.typeLabel)).map(() => "Defensive 2 pt return"),
  ];
  const counted = what.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map());
  return {
    key: `team-${teamId}`,
    teamId,
    points: left,
    what: [...counted.entries()].map(([w, c]) => (c > 1 ? `${w} × ${c}` : w)).join(" · ") || "Team score",
  };
};

const scoringSummary = (p) => [
  p.rushTd > 0 && `${p.rushTd} Rush TD`,
  p.recTd > 0 && `${p.recTd} Rec TD`,
  p.retTd > 0 && `${p.retTd} Ret TD`,
  p.fg > 0 && `${p.fg} FG`,
  p.xp > 0 && `${p.xp} XP`,
  p.passTd > 0 && `${p.passTd} Pass TD`,
].filter(Boolean).join("  ·  ");

const TeamTable = ({ teamId, shown, allRows, onPlayer, single, label }) => {
  const teamRows = allRows.filter((p) => p.teamId === teamId);
  const scorers = teamRows.filter((p) => p.points > 0);
  const passersOnly = teamRows.filter((p) => p.points === 0 && p.passTd > 0);
  const remainder = teamRemaindersFor(shown, teamRows, teamId);
  const totalPts = shown.filter((r) => r.teamId === teamId).reduce((s, r) => s + (Number(r.points) || 0), 0);
  const rowCount = scorers.length + (remainder ? 1 : 0);

  // Scale smoothly with row count and container dimensions; cap row height so few-row quarters
  // stay crisp table rows instead of stretching into giant empty boxes.
  const dense = rowCount > 7;
  const cols = single
    ? "minmax(0, 1.35fr) 16cqw minmax(0, 1fr) 12cqw"
    : "minmax(0, 1.3fr) minmax(0, 0.95fr) 16cqw";
  const nameSize = dense ? "min(4.2cqh, 3.6cqw)" : "min(5.2cqh, 4.4cqw)";
  const firstSize = dense ? "min(2.8cqh, 2.4cqw)" : "min(3.4cqh, 2.9cqw)";
  const metaSize = dense ? "min(2.3cqh, 2cqw)" : "min(2.7cqh, 2.3cqw)";
  const statSize = dense ? "min(3.1cqh, 2.7cqw)" : "min(3.7cqh, 3.2cqw)";
  const ptsSize = dense ? "min(4.8cqh, 4.2cqw)" : "min(6cqh, 5.2cqw)";

  return (
    <Flex direction="column" minW={0} minH={0} h="100%" bg="bg.secondary" border="0.125rem solid" borderColor="line.strong" overflow="hidden" style={CONTAINER}>
      {/* Team header */}
      <Flex align="center" justify="space-between" gap="2cqw" px="3cqw" py="1.8cqh" bg="bg.raised" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
        <Flex align="center" gap="2cqw" minW={0}>
          <Image src={teamLogo(teamId)} alt="" w="min(6.5cqh, 6.5cqw)" h="min(6.5cqh, 6.5cqw)" objectFit="contain" flexShrink={0} />
          <Flex align="baseline" gap="2cqw" minW={0}>
            <Text {...heavy} fontStyle="italic" fontSize="min(5.8cqh, 5cqw)" textTransform="uppercase" lineHeight={0.95} whiteSpace="nowrap" color="text.primary">
              {teamShortName(teamId)}
            </Text>
            {label && (
              <Text {...caps} fontSize="min(2.6cqh, 2.2cqw)" color="brand.500" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                {label}
              </Text>
            )}
          </Flex>
        </Flex>
        <Text {...heavy} fontStyle="italic" fontSize="min(6.8cqh, 6cqw)" lineHeight={0.95} color="text.primary" flexShrink={0} style={tab}>
          {totalPts}
        </Text>
      </Flex>

      {/* Table column headers */}
      <Grid templateColumns={cols} alignItems="center" bg="bg.card" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
        <Text {...caps} fontSize="min(2.5cqh, 2.2cqw)" color="text.secondary" px="3cqw" py="1.3cqh">Player</Text>
        {single && <Text {...caps} fontSize="min(2.5cqh, 2.2cqw)" color="text.secondary" px="1.5cqw" py="1.3cqh">Pos</Text>}
        <Text {...caps} fontSize="min(2.5cqh, 2.2cqw)" color="text.secondary" px="2cqw" py="1.3cqh" textAlign="right">Scoring</Text>
        <Text {...caps} fontSize="min(2.5cqh, 2.2cqw)" color="text.secondary" px="2cqw" py="1.3cqh" textAlign="center" borderLeft="0.0625rem solid" borderColor="line.strong">Pts</Text>
      </Grid>

      {/* Table body */}
      <Flex direction="column" flex="1" minH={0} overflow="hidden">
        {scorers.map((p, idx) => {
          const meta = [p.number != null ? `#${p.number}` : null, p.position, p.classYear].filter(Boolean).join(" · ");
          const summary = scoringSummary(p);
          return (
            <Box
              key={p.key}
              as="button"
              type="button"
              onClick={() => onPlayer(p)}
              textAlign="left"
              w="100%"
              flex="1"
              maxH="16cqh"
              minH={0}
              cursor="pointer"
              borderBottom="0.0625rem solid"
              borderColor="line.strong"
              bg={idx % 2 === 1 ? "bg.card" : "bg.secondary"}
              transition="background 0.12s"
              _hover={{ bg: "bg.raised" }}
              _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.500", outlineOffset: "-0.1875rem" }}
            >
              <Grid templateColumns={cols} alignItems="stretch" h="100%">
                <Flex direction="column" justify="center" px="3cqw" py="1cqh" minW={0}>
                  <Flex align="baseline" gap="1.2cqw" minW={0}>
                    <Text {...heavy} fontStyle="italic" fontSize={nameSize} textTransform="uppercase" lineHeight={1} whiteSpace="nowrap" color="text.primary">
                      {lastOf(p.name)}
                    </Text>
                    <Text fontSize={firstSize} fontWeight="800" color="text.secondary" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                      {firstOf(p.name)}
                    </Text>
                  </Flex>
                  {!single && meta && (
                    <Text {...caps} fontSize={metaSize} color="text.muted" mt="0.4cqh" whiteSpace="nowrap">
                      {meta}
                    </Text>
                  )}
                </Flex>

                {single && (
                  <Flex align="center" px="1.5cqw" minW={0}>
                    <Text {...caps} fontSize={metaSize} color="text.secondary" whiteSpace="nowrap">
                      {meta || "—"}
                    </Text>
                  </Flex>
                )}

                <Flex align="center" justify="flex-end" px="2cqw" minW={0}>
                  <Text {...caps} fontSize={statSize} color="text.primary" textAlign="right" lineHeight={1.15} style={tab}>
                    {summary}
                  </Text>
                </Flex>

                <Flex align="center" justify="center" borderLeft="0.0625rem solid" borderColor="line.strong">
                  <Text {...heavy} fontStyle="italic" fontSize={ptsSize} lineHeight={1} color="text.primary" style={tab}>
                    {p.points}
                  </Text>
                </Flex>
              </Grid>
            </Box>
          );
        })}

        {remainder && (
          <Grid
            flex="1"
            maxH="16cqh"
            minH={0}
            templateColumns={cols}
            alignItems="stretch"
            borderBottom="0.0625rem solid"
            borderColor="line.strong"
            bg={scorers.length % 2 === 1 ? "bg.card" : "bg.secondary"}
          >
            <Flex align="center" px="3cqw" minW={0}>
              <Text {...heavy} fontStyle="italic" fontSize={nameSize} textTransform="uppercase" lineHeight={1} color="text.primary">
                {teamShort(teamId)} Team
              </Text>
            </Flex>
            {single && <Box />}
            <Flex align="center" justify="flex-end" px="2cqw" minW={0}>
              <Text {...caps} fontSize={statSize} color="text.primary" textAlign="right">{remainder.what}</Text>
            </Flex>
            <Flex align="center" justify="center" borderLeft="0.0625rem solid" borderColor="line.strong">
              <Text {...heavy} fontStyle="italic" fontSize={ptsSize} lineHeight={1} color="text.primary" style={tab}>
                {remainder.points}
              </Text>
            </Flex>
          </Grid>
        )}

        {rowCount === 0 && (
          <Flex flex="1" align="center" justify="center" px="3cqw">
            <Text {...heavy} fontSize="min(4.5cqh, 4cqw)" color="text.muted" textTransform="uppercase">No scoring</Text>
          </Flex>
        )}
      </Flex>

      {/* Clickable TD Passers footer for QBs with passing TDs and 0 individual points */}
      {passersOnly.length > 0 && (
        <Flex align="center" gap="2cqw" wrap="wrap" px="3cqw" py="1.5cqh" bg="bg.raised" borderTop="0.125rem solid" borderColor="line.strong" flexShrink={0}>
          <Text {...caps} fontSize="min(2.6cqh, 2.2cqw)" color="text.secondary" flexShrink={0}>TD Passers</Text>
          {passersOnly.map((p) => (
            <Box
              key={p.key}
              as="button"
              type="button"
              onClick={() => onPlayer(p)}
              display="inline-flex"
              alignItems="baseline"
              gap="1.2cqw"
              px="2cqw"
              py="0.7cqh"
              bg="bg.secondary"
              border="0.0625rem solid"
              borderColor="line.strong"
              borderRadius="0"
              cursor="pointer"
              _hover={{ borderColor: "brand.500" }}
              _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.500" }}
            >
              <Text {...heavy} fontStyle="italic" fontSize="min(3.4cqh, 2.9cqw)" textTransform="uppercase" color="text.primary">{lastOf(p.name)}</Text>
              <Text fontSize="min(2.6cqh, 2.2cqw)" fontWeight="800" color="text.secondary">{firstOf(p.name)}</Text>
              <Text {...caps} fontSize="min(2.7cqh, 2.3cqw)" color="brand.500" style={tab}>{p.passTd} Pass TD</Text>
            </Box>
          ))}
        </Flex>
      )}
    </Flex>
  );
};

export const FauxAiScoringPlayersView = ({ model, shown, scope, roster, onPlayer, label }) => {
  const allRows = useMemo(() => playerScoring(shown, roster), [shown, roster]);
  const teams = scope?.team ? [scope.team] : [model.h.awayId, model.h.homeId];
  const single = teams.length === 1;

  return (
    <Grid flex="1" minH={0} templateColumns={single ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 1fr)"} gap="0" overflow="hidden">
      {teams.map((id) => (
        <TeamTable
          key={id}
          teamId={id}
          shown={shown}
          allRows={allRows}
          onPlayer={onPlayer}
          single={single}
          label={label}
        />
      ))}
    </Grid>
  );
};

export default FauxAiScoringPlayersView;
