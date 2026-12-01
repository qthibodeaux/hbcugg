import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useMemo } from "react";
import { SITUATION_OPTIONS } from "./fauxAiBentoCapabilities";
import { buildSituationalPlaysModel } from "./fauxAiBentoAdapter";
import { BentoCardChrome, BentoPillButton } from "./BentoChrome";

const OUTCOME_STYLE = {
  td: { bg: "#16A34A", border: "#22C55E", color: "#FFFFFF" },
  converted: { bg: "#15803D", border: "#15803D", color: "#FFFFFF" },
  turnover: { bg: "#DC2626", border: "#EF4444", color: "#FFFFFF" },
  penalty: { bg: "#B45309", border: "#B45309", color: "#FFFFFF" },
  stopped: { bg: "var(--gg-bg-raised)", border: "var(--gg-line-strong)", color: "var(--gg-text-secondary)" },
};

const SituationPlayRow = ({ play, away, home, onOpenDrive }) => {
  const badgeStyle = OUTCOME_STYLE[play.outcomeBadge.tier] || OUTCOME_STYLE.stopped;
  const ydsLabel =
    play.yardsGained == null
      ? "—"
      : play.yardsGained > 0
      ? `+${play.yardsGained} yds`
      : `${play.yardsGained} yds`;

  return (
    <Box
      p={2.5}
      borderRadius="lg"
      bg="bg.card"
      border="1px solid"
      borderColor={play.converted ? "#16A34A" : "line"}
      transition="all 0.15s"
      _hover={{ bg: "line", borderColor: "line.strong" }}
    >
      <Grid
        templateColumns={{
          base: "1fr",
          md: "5.2rem 5.2rem 6.8rem minmax(0, 1fr) 5.2rem 4rem 5.2rem auto",
        }}
        gap={2}
        alignItems="center"
      >
        {/* Offense Team */}
        <Flex align="center" gap={1.5} minW={0}>
          <Image src={play.teamMeta.logo} alt="" w="1.25rem" h="1.25rem" objectFit="contain" flexShrink={0} />
          <Text fontSize="0.72rem" fontWeight="950" color="text.primary" lineClamp={1}>
            {play.teamMeta.shortName}
          </Text>
        </Flex>

        {/* Quarter & Clock */}
        <Text fontSize="0.68rem" fontWeight="900" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.secondary">
          {play.quarterLabel} · {play.clock}
        </Text>

        {/* Down & Distance + Spot */}
        <Box minW={0}>
          <Text fontSize="0.72rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary" lineClamp={1}>
            {play.downDistanceLabel}
          </Text>
          <Text fontSize="0.58rem" fontWeight="800" color="text.muted" lineClamp={1}>
            @ {play.spotDisplay}
          </Text>
        </Box>

        {/* Play Description */}
        <Box minW={0}>
          <Text fontSize="0.76rem" fontWeight="700" color="text.primary" lineHeight={1.35}>
            {play.description}
          </Text>
        </Box>

        {/* Outcome Badge */}
        <Flex
          px={2}
          py={0.5}
          borderRadius="sm"
          align="center"
          justify="center"
          style={{
            background: badgeStyle.bg,
            border: `1px solid ${badgeStyle.border}`,
          }}
        >
          <Text fontSize="0.55rem" fontWeight="950" color={badgeStyle.color} textTransform="uppercase" whiteSpace="nowrap">
            {play.outcomeBadge.label}
          </Text>
        </Flex>

        {/* Yards Gained */}
        <Text
          fontSize="0.75rem"
          fontWeight="950"
          fontFamily="body" fontVariantNumeric="tabular-nums"
          textAlign="right"
          color={play.yardsGained > 0 ? "#16A34A" : play.yardsGained < 0 ? "#DC2626" : "text.secondary"}
        >
          {ydsLabel}
        </Text>

        {/* Running Score */}
        <Box textAlign="right">
          <Text fontSize="0.68rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary">
            {away.shortName} {play.awayScoreAfter ?? "—"} - {home.shortName} {play.homeScoreAfter ?? "—"}
          </Text>
          <Text fontSize="0.5rem" fontWeight="800" color="text.muted" textTransform="uppercase">
            SCORE
          </Text>
        </Box>

        {/* Open Parent Drive Action */}
        <Box>
          {play.driveId && onOpenDrive ? (
            <BentoPillButton
              size="xs"
              accent={play.teamMeta.accent}
              onClick={() => onOpenDrive(play)}
              title={`Open Drive ${play.driveId} with this play highlighted`}
            >
              Open Drive ↗
            </BentoPillButton>
          ) : (
            <Text fontSize="0.58rem" color="text.muted">
              —
            </Text>
          )}
        </Box>
      </Grid>
    </Box>
  );
};

export const BentoThirdDownsCard = ({
  game,
  view,
  isFocused = false,
  breadcrumb = [],
  onChangeTeam,
  onChangePeriod,
  onChangeSituation,
  onDrillInto,
  onFocusCard,
  onRemoveCard,
  onKeepView,
  onGoBack,
  onExitFocus,
  onJumpBreadcrumb,
}) => {
  const model = useMemo(() => buildSituationalPlaysModel(game, view), [game, view]);
  const {
    header,
    period,
    periodLabel,
    offenseTeamId,
    situation,
    situationLabel,
    playBreakdownAvailable,
    teamSummaries,
    plays,
  } = model;
  const { away, home } = header;

  const handleOpenDrive = (play) => {
    if (!onDrillInto || !play.driveId) return;
    onDrillInto({
      kind: "driveDetail",
      gameId: header.gameId,
      offenseTeamId: play.offenseTeamId,
      period,
      driveId: play.driveId,
      playId: play.playId,
    });
  };

  return (
    <BentoCardChrome
      kicker={`${away.shortName} @ ${home.shortName} · ${periodLabel}`}
      title={`${situationLabel} (${periodLabel})`}
      subtitle={`Showing ${
        offenseTeamId
          ? teamSummaries[0]?.meta?.name || offenseTeamId
          : `${away.name} & ${home.name}`
      } · ${teamSummaries.map((s) => `${s.meta.shortName} ${s.headline}`).join(" · ")}`}
      header={header}
      view={view}
      isFocused={isFocused}
      supportsTeamFilter
      supportsPeriodFilter
      onChangeTeam={onChangeTeam}
      onChangePeriod={onChangePeriod}
      onFocusCard={onFocusCard}
      onRemoveCard={onRemoveCard}
      onKeepView={onKeepView}
      onGoBack={onGoBack}
      onExitFocus={onExitFocus}
      breadcrumb={breadcrumb}
      onJumpBreadcrumb={onJumpBreadcrumb}
      headerRight={
        onDrillInto && header.hasDrives ? (
          <BentoPillButton
            size="xs"
            accent={home.accent}
            onClick={() =>
              onDrillInto({
                kind: "drives",
                gameId: header.gameId,
                offenseTeamId: offenseTeamId ?? null,
                period: period || "fullGame",
              })
            }
          >
            Open Drives ↗
          </BentoPillButton>
        ) : null
      }
    >
      <Flex direction="column" gap={3}>
        {/* Situational Lens Switcher */}
        {onChangeSituation && (
          <Flex
            align="center"
            gap={1}
            wrap="wrap"
            pb={2.5}
            borderBottom="1px solid"
            borderColor="line"
          >
            <Text fontSize="0.58rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.08em" mr={1}>
              Situation Lens:
            </Text>
            {SITUATION_OPTIONS.map((opt) => (
              <BentoPillButton
                key={opt.id}
                size="xs"
                active={situation === opt.id}
                accent="#3B82F6"
                onClick={() => onChangeSituation(opt.id)}
              >
                {opt.shortLabel}
              </BentoPillButton>
            ))}
          </Flex>
        )}

        {/* Team Conversion / Summary Cards */}
        <Grid
          templateColumns={teamSummaries.length > 1 ? { base: "1fr", md: "1fr 1fr" } : "1fr"}
          gap={3}
        >
          {teamSummaries.map((ts) => (
            <Box
              key={ts.teamId}
              as="button"
              type="button"
              onClick={() =>
                onChangeTeam &&
                onChangeTeam(offenseTeamId === ts.teamId ? null : ts.teamId)
              }
              textAlign="left"
              p={3}
              borderRadius="xl"
              bg="bg.card"
              borderLeftWidth="0.375rem"
              borderLeftColor={ts.meta.accent}
              border="1px solid"
              borderColor={offenseTeamId === ts.teamId ? ts.meta.accent : "line.strong"}
              cursor="pointer"
              transition="all 0.15s"
              _hover={{ borderColor: ts.meta.accent }}
            >
              <Flex align="center" justify="space-between" gap={3}>
                <Flex align="center" gap={2.5}>
                  <Image src={ts.meta.logo} alt={ts.meta.name} w="2rem" h="2rem" objectFit="contain" />
                  <Box>
                    <Text fontSize="0.6rem" fontWeight="900" color="text.secondary" textTransform="uppercase" letterSpacing="0.1em">
                      {ts.meta.name} · {periodLabel}
                    </Text>
                    <Text fontSize="1.35rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary" lineHeight={1.1}>
                      {ts.headline}
                    </Text>
                    <Text fontSize="0.65rem" fontWeight="800" color="text.secondary" mt={0.5}>
                      {ts.subline}
                    </Text>
                  </Box>
                </Flex>
                <Box
                  px={2}
                  py={1}
                  borderRadius="md"
                  bg="bg.card"
                  border="1px solid"
                  borderColor="line.strong"
                >
                  <Text fontSize="0.56rem" fontWeight="900" color="text.primary" textTransform="uppercase">
                    {offenseTeamId === ts.teamId ? "Show Both Teams" : `${ts.meta.shortName} Only`}
                  </Text>
                </Box>
              </Flex>
            </Box>
          ))}
        </Grid>

        {/* Play Breakdown or Unavailable Notice */}
        {!playBreakdownAvailable ? (
          <Box
            p={4}
            borderRadius="lg"
            bg="bg.card"
            border="1px solid" borderColor="#D97706"
          >
            <Text fontSize="0.78rem" fontWeight="900" color="#B45309" textTransform="uppercase">
              Play Breakdown Unavailable
            </Text>
            <Text fontSize="0.72rem" color="text.secondary" mt={1}>
              Published team conversion totals ({teamSummaries.map((s) => `${s.meta.shortName} ${s.headline}`).join(", ")}) are available from the box score, but play-by-play rows are not included in this game payload.
            </Text>
          </Box>
        ) : plays.length === 0 ? (
          <Box p={4} borderRadius="lg" bg="line" border="1px solid" borderColor="line">
            <Text fontSize="0.75rem" fontWeight="800" color="text.muted" textTransform="uppercase">
              No {situationLabel.toLowerCase()} recorded for this team and period filter.
            </Text>
          </Box>
        ) : (
          <Box>
            <Flex align="center" justify="space-between" mb={2}>
              <Text fontSize="0.64rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.14em">
                Qualifying Plays ({plays.length}) · Click &quot;Open Drive&quot; on any snap to view its full possession
              </Text>
            </Flex>
            <Flex direction="column" gap={2}>
              {plays.map((p) => (
                <SituationPlayRow
                  key={p.playId}
                  play={p}
                  away={away}
                  home={home}
                  onOpenDrive={handleOpenDrive}
                />
              ))}
            </Flex>
          </Box>
        )}
      </Flex>
    </BentoCardChrome>
  );
};
