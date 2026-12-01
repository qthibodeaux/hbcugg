import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useMemo } from "react";
import { DriveFieldStrip } from "../../game/page/drives/DriveFieldStrip";
import { buildDriveDetailModel } from "./fauxAiBentoAdapter";
import { BentoCardChrome, BentoPillButton } from "./BentoChrome";

const PlayLogRow = ({ play, away, home }) => {
  const isSpecial = play.isSpecialTeamsEntry;
  const highlighted = play.isHighlighted;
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
      bg={
        highlighted
          ? "bg.raised"
          : play.isTouchdown
          ? "bg.card"
          : isSpecial
          ? "bg.card"
          : "bg.card"
      }
      border="1px solid"
      borderColor={
        highlighted
          ? "#3B82F6"
          : play.isTouchdown
          ? "#16A34A"
          : isSpecial
          ? "#D97706"
          : "line"
      }
    >
      <Grid
        templateColumns={{
          base: "1fr",
          md: "6.5rem 7.5rem minmax(0, 1fr) 4.5rem 3.8rem 4.8rem",
        }}
        gap={2.5}
        alignItems="center"
      >
        {/* Snap / Entry Type + Clock */}
        <Box>
          <Flex align="center" gap={1.5}>
            <Box
              px={1.5}
              py={0.5}
              borderRadius="xs"
              bg={isSpecial ? "#D97706" : "bg.raised"}
            >
              <Text
                fontSize="0.55rem"
                fontWeight="950"
                color={isSpecial ? "#FFFFFF" : "text.primary"}
                textTransform="uppercase"
                letterSpacing="0.06em"
              >
                {play.entryTypeLabel}
              </Text>
            </Box>
            {highlighted && (
              <Box px={1.5} py={0.5} borderRadius="xs" bg="#3B82F6">
                <Text fontSize="0.5rem" fontWeight="950" color="white" textTransform="uppercase">
                  SELECTED
                </Text>
              </Box>
            )}
          </Flex>
          <Text fontSize="0.68rem" fontWeight="900" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.secondary" mt={0.5}>
            {play.quarterLabel} · {play.clock}
          </Text>
        </Box>

        {/* Down & Distance @ Spot */}
        <Box>
          <Text fontSize="0.72rem" fontWeight="950" color="text.primary" fontFamily="body" fontVariantNumeric="tabular-nums">
            {play.downDistanceLabel}
          </Text>
          <Text fontSize="0.6rem" fontWeight="800" color="text.muted">
            @ {play.spotDisplay}
          </Text>
        </Box>

        {/* Play Description + Outcome Badges */}
        <Box minW={0}>
          <Flex align="center" gap={1.5} wrap="wrap" mb={0.5}>
            <Box px={1.5} py={0.2} borderRadius="xs" bg="bg.card">
              <Text fontSize="0.54rem" fontWeight="900" color="text.secondary" textTransform="uppercase">
                {play.playType}
              </Text>
            </Box>
            {play.isTouchdown && (
              <Box px={1.5} py={0.2} borderRadius="xs" bg="#16A34A">
                <Text fontSize="0.54rem" fontWeight="950" color="white" textTransform="uppercase">
                  TOUCHDOWN
                </Text>
              </Box>
            )}
            {play.isPat && (
              <Box px={1.5} py={0.2} borderRadius="xs" bg="#D97706">
                <Text fontSize="0.54rem" fontWeight="950" color="white" textTransform="uppercase">
                  EXTRA POINT PLAY-LOG ENTRY
                </Text>
              </Box>
            )}
            {play.isFirstDown && !play.isTouchdown && (
              <Box px={1.5} py={0.2} borderRadius="xs" bg="#15803D">
                <Text fontSize="0.54rem" fontWeight="950" color="white" textTransform="uppercase">
                  1ST DOWN
                </Text>
              </Box>
            )}
            {play.isTurnover && (
              <Box px={1.5} py={0.2} borderRadius="xs" bg="#DC2626">
                <Text fontSize="0.54rem" fontWeight="950" color="white" textTransform="uppercase">
                  TURNOVER
                </Text>
              </Box>
            )}
          </Flex>
          <Text fontSize="0.78rem" fontWeight="700" color="text.primary" lineHeight={1.35}>
            {play.description}
          </Text>
        </Box>

        {/* Yards Gained */}
        <Box textAlign="right">
          <Text
            fontSize="0.78rem"
            fontWeight="950"
            fontFamily="body" fontVariantNumeric="tabular-nums"
            color={
              play.yardsGained > 0
                ? "#16A34A"
                : play.yardsGained < 0
                ? "#DC2626"
                : "text.secondary"
            }
          >
            {ydsLabel}
          </Text>
        </Box>

        {/* EPA */}
        <Box textAlign="right">
          <Text
            fontSize="0.72rem"
            fontWeight="900"
            fontFamily="body" fontVariantNumeric="tabular-nums"
            color={play.epa == null ? "text.muted" : play.epa >= 0 ? "#16A34A" : "#DC2626"}
          >
            {play.epa == null ? "—" : `${play.epa > 0 ? "+" : ""}${play.epa.toFixed(2)}`}
          </Text>
          <Text fontSize="0.5rem" fontWeight="800" color="text.muted" textTransform="uppercase">
            EPA
          </Text>
        </Box>

        {/* Score After Snap */}
        <Box textAlign="right">
          <Text fontSize="0.72rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary">
            {away.shortName} {play.awayScoreAfter ?? "—"} - {home.shortName} {play.homeScoreAfter ?? "—"}
          </Text>
          <Text fontSize="0.5rem" fontWeight="800" color="text.muted" textTransform="uppercase">
            SCORE
          </Text>
        </Box>
      </Grid>
    </Box>
  );
};

export const BentoDriveDetailCard = ({
  game,
  view,
  isFocused = false,
  breadcrumb = [],
  onChangeDrive,
  onDrillInto,
  onFocusCard,
  onRemoveCard,
  onKeepView,
  onGoBack,
  onExitFocus,
  onJumpBreadcrumb,
}) => {
  const model = useMemo(() => buildDriveDetailModel(game, view), [game, view]);
  const {
    header,
    drive,
    offensivePlays,
    specialTeamsPlays,
    hasPlayByPlay,
    prevDriveId,
    nextDriveId,
    teamDrives,
  } = model;
  const { away, home } = header;

  if (!drive) {
    return (
      <BentoCardChrome
        kicker={`${away.shortName} @ ${home.shortName}`}
        title="Drive Detail"
        header={header}
        view={view}
        isFocused={isFocused}
        supportsTeamFilter={false}
        supportsPeriodFilter={false}
        onFocusCard={onFocusCard}
        onRemoveCard={onRemoveCard}
        onKeepView={onKeepView}
        onGoBack={onGoBack}
        onExitFocus={onExitFocus}
        breadcrumb={breadcrumb}
        onJumpBreadcrumb={onJumpBreadcrumb}
      >
        <Text fontSize="0.8rem" color="text.secondary">
          No drive found for this selection.
        </Text>
      </BentoCardChrome>
    );
  }

  const teamMeta = drive.teamMeta;
  const headlineSummary = `${drive.plays ?? 0} plays, ${drive.yards ?? 0} yards · ${drive.resultLabel}`;

  return (
    <BentoCardChrome
      kicker={`${teamMeta.name} Possession · ${drive.driveId}`}
      title={`${teamMeta.shortName} ${drive.quarter} Drive — ${headlineSummary}`}
      subtitle={`Started at ${drive.startSpot} (${drive.startTime}) via ${drive.obtained} · Ended at ${drive.endSpot} (${drive.endTime})`}
      header={header}
      view={view}
      isFocused={isFocused}
      supportsTeamFilter={false}
      supportsPeriodFilter={false}
      onFocusCard={onFocusCard}
      onRemoveCard={onRemoveCard}
      onKeepView={onKeepView}
      onGoBack={onGoBack}
      onExitFocus={onExitFocus}
      breadcrumb={breadcrumb}
      onJumpBreadcrumb={onJumpBreadcrumb}
      headerRight={
        <Flex align="center" gap={1.5} wrap="wrap">
          {prevDriveId && onChangeDrive && (
            <BentoPillButton size="xs" accent="#52525B" onClick={() => onChangeDrive(prevDriveId)}>
              ← Prev Drive
            </BentoPillButton>
          )}
          {nextDriveId && onChangeDrive && (
            <BentoPillButton size="xs" accent="#52525B" onClick={() => onChangeDrive(nextDriveId)}>
              Next Drive →
            </BentoPillButton>
          )}
          {onDrillInto && (
            <BentoPillButton
              size="xs"
              accent={teamMeta.accent}
              onClick={() =>
                onDrillInto({
                  kind: "drives",
                  gameId: header.gameId,
                  offenseTeamId: teamMeta.id,
                  period: "fullGame",
                })
              }
            >
              All {teamMeta.shortName} Drives ↗
            </BentoPillButton>
          )}
        </Flex>
      }
    >
      <Flex direction="column" gap={3.5}>
        {/* Drive Summary Hero Box */}
        <Box
          p={3.5}
          borderRadius="xl"
          bg="bg.card"
          borderLeftWidth="0.375rem"
          borderLeftColor={teamMeta.accent}
          border="1px solid"
          borderColor={teamMeta.accent}
        >
          <Flex align="center" justify="space-between" wrap="wrap" gap={3} mb={3}>
            <Flex align="center" gap={3}>
              <Image src={teamMeta.logo} alt={teamMeta.name} w="2.5rem" h="2.5rem" objectFit="contain" />
              <Box>
                <Text fontSize="0.62rem" fontWeight="900" color="text.secondary" textTransform="uppercase" letterSpacing="0.12em">
                  DRIVE #{drive.driveNumber} ({teamMeta.shortName} DRIVE #{drive.teamDriveNumber}) · {drive.quarter} ({drive.startTime} – {drive.endTime})
                </Text>
                <Text fontSize={{ base: "1.1rem", md: "1.35rem" }} fontWeight="950" color="text.primary" textTransform="uppercase">
                  {drive.plays ?? 0} Plays, {drive.yards ?? 0} Yards · {drive.resultLabel}
                </Text>
              </Box>
            </Flex>

            {/* Score After Drive Box */}
            <Flex
              align="center"
              gap={2.5}
              px={3}
              py={1.5}
              borderRadius="lg"
              bg="bg.primary"
              border="1px solid"
              borderColor="line.strong"
            >
              <Text fontSize="0.6rem" fontWeight="900" color="text.muted" textTransform="uppercase">
                Score After Drive:
              </Text>
              <Text fontSize="0.95rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary">
                {away.shortName} {drive.awayScore ?? "—"} · {home.shortName} {drive.homeScore ?? "—"}
              </Text>
            </Flex>
          </Flex>

          {/* Drive Field Strip */}
          <DriveFieldStrip
            startYard={drive.startYard ?? 0}
            endYard={drive.endYard ?? 0}
            plays={drive.plays ?? 1}
            team={drive.team}
            awayColor={away.accent}
            homeColor={home.accent}
            awayLabel={away.shortName}
            homeLabel={home.shortName}
            height="2.35rem"
            showLabels
          />

          {/* Quick Team Drive Switcher */}
          {teamDrives.length > 1 && onChangeDrive && (
            <Flex align="center" gap={1} wrap="wrap" mt={3} pt={2.5} borderTop="1px solid" borderColor="line.strong">
              <Text fontSize="0.58rem" fontWeight="900" color="text.muted" textTransform="uppercase" mr={1}>
                {teamMeta.shortName} Drives:
              </Text>
              {teamDrives.map((td) => (
                <BentoPillButton
                  key={td.driveId}
                  size="xs"
                  active={td.driveId === drive.driveId}
                  accent={teamMeta.accent}
                  onClick={() => onChangeDrive(td.driveId)}
                >
                  {td.quarter} · {td.plays}p/{td.yards}y ({td.resultLabel})
                </BentoPillButton>
              ))}
            </Flex>
          )}
        </Box>

        {/* Play Log Section */}
        {!hasPlayByPlay ? (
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
              Official drive summary ({drive.plays} plays, {drive.yards} yards, {drive.resultLabel}) is recorded, but individual snap rows are not available in this payload.
            </Text>
          </Box>
        ) : (
          <>
            {/* Offensive Snaps */}
            <Box>
              <Flex align="center" justify="space-between" mb={2}>
                <Text fontSize="0.65rem" fontWeight="900" color="text.secondary" textTransform="uppercase" letterSpacing="0.14em">
                  Offensive Snaps ({offensivePlays.length} of {drive.plays} official plays)
                </Text>
                <Text fontSize="0.6rem" fontWeight="800" color="text.muted">
                  Canonical Drive ID: {drive.driveId}
                </Text>
              </Flex>
              <Flex direction="column" gap={2}>
                {offensivePlays.map((p) => (
                  <PlayLogRow key={p.playId} play={p} away={away} home={home} />
                ))}
              </Flex>
            </Box>

            {/* Separate Extra Point / Special Teams Entry */}
            {specialTeamsPlays.length > 0 && (
              <Box pt={2} borderTop="1px dashed" borderColor="line.strong">
                <Text fontSize="0.65rem" fontWeight="900" color="#B45309" textTransform="uppercase" letterSpacing="0.14em" mb={2}>
                  Post-Touchdown / Special Teams Play-Log Entry (Counted Separately from {drive.plays} Offensive Snaps)
                </Text>
                <Flex direction="column" gap={2}>
                  {specialTeamsPlays.map((p) => (
                    <PlayLogRow key={p.playId} play={p} away={away} home={home} />
                  ))}
                </Flex>
              </Box>
            )}
          </>
        )}
      </Flex>
    </BentoCardChrome>
  );
};
