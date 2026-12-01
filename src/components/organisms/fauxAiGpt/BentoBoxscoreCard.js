import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useMemo } from "react";
import { buildBoxscoreModel } from "./fauxAiBentoAdapter";
import { BentoCardChrome, BentoPillButton } from "./BentoChrome";

const UnitSection = ({ title, headers, rows, accent }) => (
  <Box
    bg="bg.secondary"
    border="1px solid"
    borderColor="line.strong"
    borderRadius="lg"
    p={2.5}
  >
    <Flex align="center" gap={1.5} pb={1.5} mb={1.5} borderBottom="1px solid" borderColor="line">
      <Box w="0.3rem" h="0.3rem" borderRadius="full" bg={accent} />
      <Text fontSize="0.65rem" fontWeight="950" color="text.secondary" textTransform="uppercase" letterSpacing="0.12em">
        {title}
      </Text>
    </Flex>

    <Grid templateColumns="minmax(6.5rem, 1.3fr) repeat(4, minmax(2.5rem, 1fr))" gap={1.5} pb={1} borderBottom="1px solid" borderColor="line">
      {headers.map((h, idx) => (
        <Text
          key={h}
          fontSize="0.55rem"
          fontWeight="900"
          color="text.muted"
          textTransform="uppercase"
          textAlign={idx === 0 ? "left" : "right"}
        >
          {h}
        </Text>
      ))}
    </Grid>

    {rows.length === 0 ? (
      <Text py={2} fontSize="0.65rem" color="text.muted">
        No stats recorded
      </Text>
    ) : (
      rows.map((r, i) => (
        <Grid
          key={`${r.name}-${i}`}
          templateColumns="minmax(6.5rem, 1.3fr) repeat(4, minmax(2.5rem, 1fr))"
          gap={1.5}
          py={1}
          borderTop={i > 0 ? "1px solid" : "none"}
          borderColor="line"
          alignItems="center"
        >
          <Text fontSize="0.72rem" fontWeight="900" color="text.primary" lineClamp={1}>
            {r.name}
          </Text>
          {r.cells.map((c, ci) => (
            <Text key={ci} fontSize="0.7rem" fontWeight="800" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.secondary" textAlign="right">
              {c}
            </Text>
          ))}
        </Grid>
      ))
    )}
  </Box>
);

export const BentoBoxscoreCard = ({
  game,
  view,
  isFocused = false,
  breadcrumb = [],
  onChangeTeam,
  onDrillInto,
  onFocusCard,
  onRemoveCard,
  onKeepView,
  onGoBack,
  onExitFocus,
  onJumpBreadcrumb,
}) => {
  const model = useMemo(() => buildBoxscoreModel(game, view), [game, view]);
  const { header, offenseTeamId, teams } = model;
  const { away, home } = header;

  return (
    <BentoCardChrome
      kicker={`${away.shortName} @ ${home.shortName} · Player Lines`}
      title={
        offenseTeamId
          ? `${teams[0]?.teamMeta?.name || ""} Player Boxscore`
          : "Player Boxscore & Unit Production"
      }
      subtitle="Passing, rushing, receiving, and defensive leaders. Click a team pill to isolate one side."
      header={header}
      view={view}
      isFocused={isFocused}
      supportsTeamFilter
      supportsPeriodFilter={false}
      onChangeTeam={onChangeTeam}
      onFocusCard={onFocusCard}
      onRemoveCard={onRemoveCard}
      onKeepView={onKeepView}
      onGoBack={onGoBack}
      onExitFocus={onExitFocus}
      breadcrumb={breadcrumb}
      onJumpBreadcrumb={onJumpBreadcrumb}
      headerRight={
        onDrillInto ? (
          <Flex align="center" gap={1.5}>
            <BentoPillButton
              size="xs"
              accent={home.accent}
              onClick={() =>
                onDrillInto({
                  kind: "drives",
                  gameId: header.gameId,
                  offenseTeamId: offenseTeamId ?? null,
                  period: "fullGame",
                })
              }
            >
              Drives ↗
            </BentoPillButton>
            <BentoPillButton
              size="xs"
              accent="#3B82F6"
              onClick={() =>
                onDrillInto({
                  kind: "thirdDowns",
                  gameId: header.gameId,
                  offenseTeamId: offenseTeamId ?? null,
                  period: "secondHalf",
                  situation: "thirdDown",
                })
              }
            >
              2H 3rd Downs ↗
            </BentoPillButton>
          </Flex>
        ) : null
      }
    >
      <Grid templateColumns={teams.length > 1 ? { base: "1fr", lg: "1fr 1fr" } : "1fr"} gap={4}>
        {teams.map(({ teamId, teamMeta, passing, rushing, receiving, defense }) => (
          <Flex key={teamId} direction="column" gap={2.5}>
            <Flex
              as="button"
              type="button"
              onClick={() => onChangeTeam && onChangeTeam(offenseTeamId === teamId ? null : teamId)}
              align="center"
              justify="space-between"
              px={3}
              py={2}
              borderRadius="lg"
              bg="bg.card"
              borderBottom="0.125rem solid"
              borderBottomColor={teamMeta.accent}
              cursor="pointer"
            >
              <Flex align="center" gap={2}>
                <Image src={teamMeta.logo} alt={teamMeta.name} w="1.5rem" h="1.5rem" objectFit="contain" />
                <Text fontSize="0.88rem" fontWeight="950" color="text.primary" textTransform="uppercase">
                  {teamMeta.name}
                </Text>
              </Flex>
              <Text fontSize="0.58rem" fontWeight="900" color="text.secondary" textTransform="uppercase">
                {offenseTeamId === teamId ? "Both Teams" : `${teamMeta.shortName} Only →`}
              </Text>
            </Flex>

            <UnitSection
              title="Passing"
              accent={teamMeta.accent}
              headers={["Player", "C/A", "Yds", "TD-INT", "EPA"]}
              rows={passing.map((p) => ({
                name: p.player || p.name || "—",
                cells: [
                  `${p.completions ?? 0}/${p.attempts ?? 0}`,
                  p.yards ?? 0,
                  `${p.touchdowns ?? 0}-${p.interceptions ?? 0}`,
                  typeof p.epa_total === "number" ? p.epa_total.toFixed(1) : "—",
                ],
              }))}
            />

            <UnitSection
              title="Rushing"
              accent={teamMeta.accent}
              headers={["Player", "Car", "Yds", "TD", "YPC"]}
              rows={rushing.map((p) => ({
                name: p.player || p.name || "—",
                cells: [
                  p.attempts ?? p.carries ?? 0,
                  p.yards ?? 0,
                  p.touchdowns ?? 0,
                  typeof p.yards_per_carry === "number" ? p.yards_per_carry.toFixed(1) : "—",
                ],
              }))}
            />

            <UnitSection
              title="Receiving"
              accent={teamMeta.accent}
              headers={["Player", "Rec/Tgt", "Yds", "TD", "Expl"]}
              rows={receiving.map((p) => ({
                name: p.player || p.name || "—",
                cells: [
                  `${p.receptions ?? 0}/${p.targets ?? 0}`,
                  p.yards ?? 0,
                  p.touchdowns ?? 0,
                  p.explosive_plays ?? 0,
                ],
              }))}
            />

            <UnitSection
              title="Defense & Havoc"
              accent={teamMeta.accent}
              headers={["Player", "Tkl", "TFL", "Sack", "Havoc"]}
              rows={defense.map((p) => ({
                name: p.player || p.name || "—",
                cells: [
                  p.tackles_total ?? p.tackles ?? 0,
                  p.tackles_for_loss ?? 0,
                  p.sacks ?? 0,
                  p.havoc_plays ?? 0,
                ],
              }))}
            />
          </Flex>
        ))}
      </Grid>
    </BentoCardChrome>
  );
};
