import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useMemo } from "react";
import { DriveFieldStrip } from "../../game/page/drives/DriveFieldStrip";
import { buildDrivesModel } from "./fauxAiBentoAdapter";
import { BentoCardChrome, BentoPillButton, readableInk } from "./BentoChrome";

const RESULT_FILL = {
  TD: "#1F7A3F",
  FG: "#0E7C86",
  Punt: "#CC5500",
  INT: "brand.500",
  FUMB: "brand.500",
  Downs: "brand.500",
  MissedFG: "brand.500",
  BlockedFG: "brand.500",
  "BLK PUNT": "brand.500",
  INT_TD: "#991B1B",
  FUMB_TD: "#991B1B",
  SAFETY: "#991B1B",
  EndHalf: "#3F3F46",
  EndGame: "#3F3F46",
};

const ScoreBoxes = ({ d, away, home }) => {
  if (d.awayScore == null || d.homeScore == null) return <Box />;
  const awayAhead = d.awayScore > d.homeScore;
  const homeAhead = d.homeScore > d.awayScore;

  return (
    <Flex gap="0.125rem" flexShrink={0}>
      <Flex
        w="1.45rem"
        h="1.9rem"
        align="center"
        justify="center"
        borderRadius="xs"
        bg={awayAhead ? away.accent : "bg.raised"}
        color={awayAhead ? readableInk(away.accent) : "text.primary"}
      >
        <Text fontSize="0.72rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" lineHeight={1}>
          {d.awayScore}
        </Text>
      </Flex>
      <Flex
        w="1.45rem"
        h="1.9rem"
        align="center"
        justify="center"
        borderRadius="xs"
        bg={homeAhead ? home.accent : "bg.raised"}
        color={homeAhead ? readableInk(home.accent) : "text.primary"}
      >
        <Text fontSize="0.72rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" lineHeight={1}>
          {d.homeScore}
        </Text>
      </Flex>
    </Flex>
  );
};

// Game Export Page 2 style compact row for the 2-column Both-Teams chart
const ExportStyleDriveRow = ({ d, away, home, onSelectDrive }) => {
  const isAltQuarter = d.quarter === "Q2" || d.quarter === "Q4";
  const resultBg = RESULT_FILL[d.result] || "#3F3F46";
  const epaStr =
    typeof d.epa === "number" ? `${d.epa > 0 ? "+" : ""}${d.epa.toFixed(1)}` : "—";

  return (
    <Grid
      as="button"
      type="button"
      onClick={() => onSelectDrive(d)}
      w="full"
      textAlign="left"
      templateColumns="5.1rem 3.1rem 3rem minmax(0, 1fr)"
      columnGap="0.4rem"
      alignItems="center"
      py="0.35rem"
      px="0.5rem"
      borderTop="1px solid"
      borderColor="line"
      bg={isAltQuarter ? "bg.card" : "transparent"}
      cursor="pointer"
      transition="background 0.15s"
      _hover={{ bg: "bg.raised" }}
    >
      {/* Quarter + Clock + Plays/Yds */}
      <Box minW={0}>
        <Text fontSize="0.65rem" fontWeight="900" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.secondary" lineHeight={1.15} whiteSpace="nowrap">
          {d.quarter} {d.startTime}
        </Text>
        <Text fontSize="0.68rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary" lineHeight={1.15} whiteSpace="nowrap">
          {d.plays ?? "—"}
          <Text as="span" color="text.muted"> PL</Text> · {d.yards ?? "—"}
          <Text as="span" color="text.muted"> YD</Text>
        </Text>
      </Box>

      {/* Result Badge + EPA */}
      <Flex direction="column" gap="0.125rem">
        <Flex
          h="1.05rem"
          px={1}
          align="center"
          justify="center"
          borderRadius="xs"
          style={{ background: resultBg }}
        >
          <Text fontSize="0.56rem" fontWeight="950" color="white" textTransform="uppercase" lineHeight={1} whiteSpace="nowrap">
            {d.resultLabel}
          </Text>
        </Flex>
        <Text
          fontSize="0.62rem"
          fontWeight="900"
          fontFamily="body" fontVariantNumeric="tabular-nums"
          textAlign="center"
          color={d.epa == null ? "text.muted" : d.epa >= 0 ? "#16A34A" : "#DC2626"}
        >
          {epaStr}
        </Text>
      </Flex>

      {/* Score After Drive */}
      <ScoreBoxes d={d} away={away} home={home} />

      {/* Field Strip */}
      <Box minW={0}>
        <DriveFieldStrip
          startYard={d.startYard ?? 0}
          endYard={d.endYard ?? 0}
          plays={d.plays ?? 1}
          team={d.team}
          awayColor={away.accent}
          homeColor={home.accent}
          awayLabel={away.shortName}
          homeLabel={home.shortName}
          height="1.9rem"
          showLabels={false}
        />
      </Box>
    </Grid>
  );
};

// Expanded Single-Team Drive Row when a specific team is selected
const SingleTeamDriveRow = ({ d, away, home, onSelectDrive }) => {
  const resultBg = RESULT_FILL[d.result] || "#3F3F46";
  const epaStr =
    typeof d.epa === "number" ? `${d.epa > 0 ? "+" : ""}${d.epa.toFixed(1)}` : "—";

  return (
    <Box
      as="button"
      type="button"
      onClick={() => onSelectDrive(d)}
      w="full"
      textAlign="left"
      p={2.5}
      borderRadius="lg"
      bg="bg.card"
      border="1px solid"
      borderColor={d.isTouchdown ? "#16A34A" : "line"}
      cursor="pointer"
      transition="all 0.15s"
      _hover={{ bg: "line", borderColor: "line.strong" }}
    >
      <Grid
        templateColumns={{
          base: "auto 1fr auto",
          md: "2.2rem 5.5rem 7.5rem 5.5rem 4.2rem 3.5rem 3.5rem minmax(8rem, 1fr)",
        }}
        gap={2.5}
        alignItems="center"
      >
        {/* Drive # */}
        <Text fontSize="0.72rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.muted">
          #{d.teamDriveNumber}
        </Text>

        {/* Quarter & Clock */}
        <Box minW={0}>
          <Text fontSize="0.72rem" fontWeight="950" color="text.primary" fontFamily="body" fontVariantNumeric="tabular-nums">
            {d.quarter} · {d.startTime}
          </Text>
          <Text fontSize="0.58rem" fontWeight="800" color="text.muted" textTransform="uppercase">
            TOP {d.top ?? "—"}
          </Text>
        </Box>

        {/* Field Position Start -> End */}
        <Box minW={0}>
          <Text fontSize="0.68rem" fontWeight="900" color="text.primary" lineClamp={1}>
            {d.startSpot} → {d.endSpot}
          </Text>
          <Text fontSize="0.56rem" fontWeight="800" color="text.muted" textTransform="uppercase">
            Via {d.obtained}
          </Text>
        </Box>

        {/* Plays & Yards */}
        <Box minW={0}>
          <Text fontSize="0.78rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary">
            {d.plays ?? 0} plays, {d.yards ?? 0} yds
          </Text>
          <Text fontSize="0.58rem" fontWeight="800" color="text.muted">
            3rd: {d.thirdDown}
          </Text>
        </Box>

        {/* Result Pill */}
        <Flex
          px={2}
          py={1}
          align="center"
          justify="center"
          borderRadius="sm"
          style={{ background: resultBg }}
        >
          <Text fontSize="0.62rem" fontWeight="950" color="white" textTransform="uppercase" whiteSpace="nowrap">
            {d.resultLabel}
          </Text>
        </Flex>

        {/* EPA */}
        <Box textAlign="center">
          <Text
            fontSize="0.72rem"
            fontWeight="950"
            fontFamily="body" fontVariantNumeric="tabular-nums"
            color={d.epa == null ? "text.muted" : d.epa >= 0 ? "#16A34A" : "#DC2626"}
          >
            {epaStr}
          </Text>
          <Text fontSize="0.52rem" fontWeight="800" color="text.muted" textTransform="uppercase">
            EPA
          </Text>
        </Box>

        {/* Score After */}
        <ScoreBoxes d={d} away={away} home={home} />

        {/* Field Strip */}
        <Box minW={0}>
          <DriveFieldStrip
            startYard={d.startYard ?? 0}
            endYard={d.endYard ?? 0}
            plays={d.plays ?? 1}
            team={d.team}
            awayColor={away.accent}
            homeColor={home.accent}
            awayLabel={away.shortName}
            homeLabel={home.shortName}
            height="1.75rem"
            showLabels={false}
          />
        </Box>
      </Grid>
    </Box>
  );
};

export const BentoDrivesCard = ({
  game,
  view,
  isFocused = false,
  breadcrumb = [],
  onChangeTeam,
  onChangePeriod,
  onDrillInto,
  onFocusCard,
  onRemoveCard,
  onKeepView,
  onGoBack,
  onExitFocus,
  onJumpBreadcrumb,
}) => {
  const model = useMemo(() => buildDrivesModel(game, view), [game, view]);
  const {
    header,
    period,
    periodLabel,
    offenseTeamId,
    isSingleTeam,
    selectedTeamMeta,
    drives,
    awayDrives,
    homeDrives,
    awaySummary,
    homeSummary,
    selectedSummary,
  } = model;
  const { away, home } = header;

  const handleSelectDrive = (drive) => {
    if (!onDrillInto) return;
    onDrillInto({
      kind: "driveDetail",
      gameId: header.gameId,
      offenseTeamId: drive.offenseTeamId,
      period,
      driveId: drive.driveId,
    });
  };

  return (
    <BentoCardChrome
      kicker={`${away.shortName} @ ${home.shortName} · ${periodLabel}`}
      title={
        isSingleTeam
          ? `${selectedTeamMeta.name} Drives (${drives.length})`
          : "Drives & Series (2-Column Export View)"
      }
      subtitle={
        isSingleTeam
          ? `Showing ${selectedTeamMeta.name} possessions only. Click any drive to inspect its snaps, or pivot to 3rd Downs.`
          : "Game Export Page 2 layout: click a team header to isolate that team's drives, or click any drive row to open its snaps."
      }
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
        onDrillInto ? (
          <Flex align="center" gap={1.5} wrap="wrap">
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
            <BentoPillButton
              size="xs"
              accent="brand.500"
              onClick={() =>
                onDrillInto({
                  kind: "thirdDowns",
                  gameId: header.gameId,
                  offenseTeamId: offenseTeamId ?? null,
                  period: period || "fullGame",
                  situation: "thirdDown",
                })
              }
            >
              3rd Downs ({period === "fullGame" ? "Full" : periodLabel}) ↗
            </BentoPillButton>
          </Flex>
        ) : null
      }
    >
      {!isSingleTeam ? (
        /* =====================================================================
           TWO-TEAM SIDE-BY-SIDE VIEW (Game Export Page 2 / DrivesPoster Style)
           ===================================================================== */
        <Grid templateColumns={{ base: "1fr", md: "minmax(0, 1fr) minmax(0, 1fr)" }} gap={3.5} alignItems="start">
          {[
            { side: "away", meta: away, list: awayDrives, summary: awaySummary },
            { side: "home", meta: home, list: homeDrives, summary: homeSummary },
          ].map(({ side, meta, list, summary }) => (
            <Box
              key={side}
              bg="bg.secondary"
              border="1px solid"
              borderColor="line.strong"
              borderRadius="xl"
              overflow="hidden"
            >
              {/* Clickable Team Column Header -> Filters Bento to this Team's Drives only */}
              <Box
                as="button"
                type="button"
                onClick={() => onChangeTeam && onChangeTeam(meta.id)}
                w="full"
                textAlign="left"
                px={3}
                py={2.5}
                borderBottom="0.1875rem solid"
                borderBottomColor={meta.accent}
                bg="bg.card"
                cursor="pointer"
                transition="background 0.15s"
                _hover={{ bg: "bg.raised" }}
              >
                <Flex align="center" justify="space-between" gap={2}>
                  <Flex align="center" gap={2} minW={0}>
                    <Image src={meta.logo} alt={meta.name} w="1.5rem" h="1.5rem" objectFit="contain" flexShrink={0} />
                    <Box minW={0}>
                      <Text fontSize="0.9rem" fontWeight="950" color="text.primary" textTransform="uppercase" lineClamp={1}>
                        {meta.name}
                      </Text>
                      <Text fontSize="0.58rem" fontWeight="800" color="text.secondary" textTransform="uppercase">
                        {summary.count} drives · {summary.totalYards} yds · {summary.tds} TD · {summary.fgs} FG
                      </Text>
                    </Box>
                  </Flex>
                  <Box
                    px={2}
                    py={0.5}
                    borderRadius="sm"
                    bg="bg.raised"
                    border="1px solid"
                    borderColor="line.strong"
                    flexShrink={0}
                  >
                    <Text fontSize="0.56rem" fontWeight="900" color="text.primary" textTransform="uppercase" letterSpacing="0.06em">
                      {meta.shortName} Only →
                    </Text>
                  </Box>
                </Flex>
              </Box>

              {list.length === 0 ? (
                <Text p={4} fontSize="0.72rem" color="text.muted" fontWeight="800" textTransform="uppercase">
                  No drives in {periodLabel}
                </Text>
              ) : (
                <Flex direction="column">
                  {list.map((d) => (
                    <ExportStyleDriveRow
                      key={d.driveId}
                      d={d}
                      away={away}
                      home={home}
                      onSelectDrive={handleSelectDrive}
                    />
                  ))}
                </Flex>
              )}
            </Box>
          ))}
        </Grid>
      ) : (
        /* =====================================================================
           SINGLE-TEAM DRIVES VIEW (After clicking Away or Home Team)
           ===================================================================== */
        <Flex direction="column" gap={3}>
          {/* Single Team Summary Banner + Pivot Controls */}
          <Box
            p={3}
            borderRadius="xl"
            bg="bg.card"
            borderLeftWidth="0.375rem"
            borderLeftColor={selectedTeamMeta.accent}
            border="1px solid"
            borderColor={selectedTeamMeta.accent}
          >
            <Flex align="center" justify="space-between" wrap="wrap" gap={3}>
              <Flex align="center" gap={2.5}>
                <Image src={selectedTeamMeta.logo} alt={selectedTeamMeta.name} w="2.2rem" h="2.2rem" objectFit="contain" />
                <Box>
                  <Text fontSize="0.6rem" fontWeight="900" color="text.secondary" textTransform="uppercase" letterSpacing="0.12em">
                    SINGLE-TEAM DRIVE LOG · {periodLabel.toUpperCase()}
                  </Text>
                  <Text fontSize="1.05rem" fontWeight="950" color="text.primary" textTransform="uppercase">
                    {selectedTeamMeta.name} Possessions
                  </Text>
                </Box>
              </Flex>

              <Flex align="center" gap={1.5} wrap="wrap">
                <BentoPillButton size="xs" accent="#52525B" onClick={() => onChangeTeam && onChangeTeam(null)}>
                  ← Both Teams (2-Col)
                </BentoPillButton>
                {onDrillInto && (
                  <>
                    <BentoPillButton
                      size="xs"
                      accent={selectedTeamMeta.accent}
                      onClick={() =>
                        onDrillInto({
                          kind: "thirdDowns",
                          gameId: header.gameId,
                          offenseTeamId: selectedTeamMeta.id,
                          period: "secondHalf",
                          situation: "thirdDown",
                        })
                      }
                    >
                      {selectedTeamMeta.shortName} 2H 3rd Downs ↗
                    </BentoPillButton>
                    <BentoPillButton
                      size="xs"
                      accent="#3B82F6"
                      onClick={() =>
                        onDrillInto({
                          kind: "thirdDowns",
                          gameId: header.gameId,
                          offenseTeamId: selectedTeamMeta.id,
                          period: period || "fullGame",
                          situation: "rushing",
                        })
                      }
                    >
                      {selectedTeamMeta.shortName} Rushing Snaps ↗
                    </BentoPillButton>
                  </>
                )}
              </Flex>
            </Flex>

            {/* Summary KPI Strip */}
            {selectedSummary && (
              <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap={2} mt={3} pt={2.5} borderTop="1px solid" borderColor="line.strong">
                {[
                  { label: "Drives", value: selectedSummary.count },
                  { label: "Off. Plays", value: selectedSummary.totalPlays },
                  { label: "Net Yards", value: selectedSummary.totalYards },
                  { label: "Yds / Drive", value: selectedSummary.ydsPerDrive },
                  { label: "Scoring", value: `${selectedSummary.tds} TD · ${selectedSummary.fgs} FG` },
                  { label: "Turnovers", value: selectedSummary.turnovers },
                ].map((kpi) => (
                  <Box key={kpi.label} textAlign="center">
                    <Text fontSize="0.85rem" fontWeight="950" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary">
                      {kpi.value}
                    </Text>
                    <Text fontSize="0.54rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.08em">
                      {kpi.label}
                    </Text>
                  </Box>
                ))}
              </Grid>
            )}
          </Box>

          {/* Drive List */}
          {drives.length === 0 ? (
            <Text p={4} fontSize="0.75rem" color="text.muted" fontWeight="800" textTransform="uppercase">
              No drives for {selectedTeamMeta.name} in {periodLabel}.
            </Text>
          ) : (
            <Flex direction="column" gap={2}>
              {drives.map((d) => (
                <SingleTeamDriveRow
                  key={d.driveId}
                  d={d}
                  away={away}
                  home={home}
                  onSelectDrive={handleSelectDrive}
                />
              ))}
            </Flex>
          )}
        </Flex>
      )}
    </BentoCardChrome>
  );
};
