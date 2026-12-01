import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useMemo } from "react";
import { buildCountingStatsModel } from "./fauxAiBentoAdapter";
import { BentoCardChrome, BentoPillButton, readableInk } from "./BentoChrome";

const StatComparisonRow = ({
  row,
  away,
  home,
  selectedTeamId,
  onDrillRow,
}) => {
  const aNum = typeof row.awayVal === "number" && Number.isFinite(row.awayVal) ? Math.max(0, row.awayVal) : 0;
  const hNum = typeof row.homeVal === "number" && Number.isFinite(row.homeVal) ? Math.max(0, row.homeVal) : 0;
  const total = aNum + hNum;
  const awayPct = total > 0 ? (aNum / total) * 100 : 50;

  const tie = row.awayVal == null || row.homeVal == null || row.awayVal === row.homeVal;
  const awayWins = !tie && (row.lowerIsBetter ? row.awayVal < row.homeVal : row.awayVal > row.homeVal);
  const homeWins = !tie && !awayWins;

  const isInteractive = Boolean(row.situation && onDrillRow);
  const dimAway = selectedTeamId && selectedTeamId !== away.id;
  const dimHome = selectedTeamId && selectedTeamId !== home.id;

  return (
    <Box
      as={isInteractive ? "button" : "div"}
      type={isInteractive ? "button" : undefined}
      onClick={isInteractive ? () => onDrillRow(row) : undefined}
      w="full"
      textAlign="left"
      py={2}
      px={2.5}
      borderRadius="lg"
      border="1px solid"
      borderColor={row.isPrimaryDrill ? "brand.500" : "transparent"}
      bg={row.isPrimaryDrill ? "bg.raised" : "transparent"}
      cursor={isInteractive ? "pointer" : "default"}
      transition="all 0.15s"
      _hover={
        isInteractive
          ? {
              bg: "bg.card",
              borderColor: "line.strong",
            }
          : undefined
      }
    >
      <Grid templateColumns="minmax(4.5rem, 1fr) auto minmax(4.5rem, 1fr)" gap={2} alignItems="baseline" mb={1.5}>
        {/* Away Value */}
        <Box opacity={dimAway ? 0.45 : 1}>
          <Text
            fontSize="0.88rem"
            fontWeight="950"
            fontFamily="body" fontVariantNumeric="tabular-nums"
            color={awayWins ? "text.primary" : "text.secondary"}
            lineHeight={1.1}
          >
            {row.awayDisplay}
          </Text>
          {row.awaySub && (
            <Text fontSize="0.6rem" fontWeight="800" color="text.muted">
              {row.awaySub}
            </Text>
          )}
        </Box>

        {/* Center Stat Label + Drill Indicator */}
        <Flex direction="column" align="center" px={2}>
          <Flex align="center" gap={1}>
            <Text
              fontSize="0.68rem"
              fontWeight="900"
              textTransform="uppercase"
              letterSpacing="0.08em"
              color={row.isPrimaryDrill ? "brand.400" : "text.primary"}
              textAlign="center"
            >
              {row.label}
            </Text>
            {isInteractive && (
              <Text fontSize="0.6rem" fontWeight="900" color="brand.400">
                ↗
              </Text>
            )}
          </Flex>
        </Flex>

        {/* Home Value */}
        <Box textAlign="right" opacity={dimHome ? 0.45 : 1}>
          <Text
            fontSize="0.88rem"
            fontWeight="950"
            fontFamily="body" fontVariantNumeric="tabular-nums"
            color={homeWins ? "text.primary" : "text.secondary"}
            lineHeight={1.1}
          >
            {row.homeDisplay}
          </Text>
          {row.homeSub && (
            <Text fontSize="0.6rem" fontWeight="800" color="text.muted">
              {row.homeSub}
            </Text>
          )}
        </Box>
      </Grid>

      {/* Dual Proportional Bar */}
      <Flex h="0.35rem" borderRadius="full" overflow="hidden" bg="bg.card" gap="0.125rem">
        <Box
          flex={`0 0 calc(${awayPct}% - 1px)`}
          bg={awayWins || tie ? away.accent : "bg.raised"}
          opacity={dimAway ? 0.35 : 1}
          borderRadius="full"
        />
        <Box
          flex={`0 0 calc(${100 - awayPct}% - 1px)`}
          bg={homeWins || tie ? home.accent : "bg.raised"}
          opacity={dimHome ? 0.35 : 1}
          borderRadius="full"
        />
      </Flex>
    </Box>
  );
};

export const BentoCountingStatsCard = ({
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
  const model = useMemo(() => buildCountingStatsModel(game, view), [game, view]);
  const { header, period, periodLabel, offenseTeamId, periodUnavailable, countingRows, advancedRows } = model;
  const { away, home } = header;

  const handleDrillRow = (row) => {
    if (!onDrillInto || !row.situation) return;
    onDrillInto({
      kind: "thirdDowns",
      gameId: header.gameId,
      offenseTeamId: offenseTeamId ?? null,
      period: period || "fullGame",
      situation: row.situation,
    });
  };

  return (
    <BentoCardChrome
      kicker={`${header.away.shortName} @ ${header.home.shortName} · ${periodLabel}`}
      title="Counting & Efficiency Stats"
      subtitle="Click any stat row (e.g. 3rd Down Efficiency, Rushing, Passing, Turnovers) to inspect the plays behind the number."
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
        header.hasDrives && onDrillInto ? (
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
      {/* Team Header Strip — Click either team to scope or open its drives */}
      <Grid
        templateColumns="1fr auto 1fr"
        gap={2}
        alignItems="center"
        pb={2.5}
        mb={2}
        borderBottom="1px solid"
        borderColor="line"
      >
        <Flex
          as="button"
          type="button"
          onClick={() => onChangeTeam && onChangeTeam(offenseTeamId === away.id ? null : away.id)}
          align="center"
          gap={2}
          px={2}
          py={1.5}
          borderRadius="md"
          bg={offenseTeamId === away.id ? away.accent : "bg.card"}
          border="1px solid"
          borderColor={offenseTeamId === away.id ? away.accent : "line"}
          _hover={{ borderColor: away.accent }}
        >
          <Image src={away.logo} alt={away.name} w="1.35rem" h="1.35rem" objectFit="contain" />
          <Box textAlign="left">
            <Text fontSize="0.72rem" fontWeight="950" color={offenseTeamId === away.id ? readableInk(away.accent) : "text.primary"} textTransform="uppercase">
              {away.name}
            </Text>
            <Text fontSize="0.56rem" fontWeight="800" color="text.muted" textTransform="uppercase">
              {offenseTeamId === away.id ? "Scoped · Click to reset" : "Click to scope"}
            </Text>
          </Box>
        </Flex>

        <Text fontSize="0.6rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.1em">
          VS
        </Text>

        <Flex
          as="button"
          type="button"
          onClick={() => onChangeTeam && onChangeTeam(offenseTeamId === home.id ? null : home.id)}
          align="center"
          justify="flex-end"
          gap={2}
          px={2}
          py={1.5}
          borderRadius="md"
          bg={offenseTeamId === home.id ? home.accent : "bg.card"}
          border="1px solid"
          borderColor={offenseTeamId === home.id ? home.accent : "line"}
          _hover={{ borderColor: home.accent }}
        >
          <Box textAlign="right">
            <Text fontSize="0.72rem" fontWeight="950" color={offenseTeamId === home.id ? readableInk(home.accent) : "text.primary"} textTransform="uppercase">
              {home.name}
            </Text>
            <Text fontSize="0.56rem" fontWeight="800" color="text.muted" textTransform="uppercase">
              {offenseTeamId === home.id ? "Scoped · Click to reset" : "Click to scope"}
            </Text>
          </Box>
          <Image src={home.logo} alt={home.name} w="1.35rem" h="1.35rem" objectFit="contain" />
        </Flex>
      </Grid>

      {periodUnavailable ? (
        <Box
          p={4}
          borderRadius="lg"
          bg="bg.card"
          border="1px solid" borderColor="#D97706"
        >
          <Text fontSize="0.78rem" fontWeight="900" color="#B45309" textTransform="uppercase">
            Period Split Unavailable
          </Text>
          <Text fontSize="0.72rem" color="text.secondary" mt={1}>
            Play-by-play data is not present on this game payload to compute {periodLabel} splits. Switch back to Full Game to view the published box score totals.
          </Text>
          <Box mt={2.5}>
            <BentoPillButton size="xs" accent="#F59E0B" onClick={() => onChangePeriod && onChangePeriod("fullGame")}>
              Return to Full Game Totals
            </BentoPillButton>
          </Box>
        </Box>
      ) : (
        <Grid templateColumns={isFocused && advancedRows.length > 0 ? { base: "1fr", lg: "1.2fr 0.8fr" } : "1fr"} gap={4}>
          {/* Counting Rows */}
          <Flex direction="column" gap={1}>
            <Text fontSize="0.62rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.14em" mb={1}>
              Counting & Situational Totals ({periodLabel})
            </Text>
            {countingRows.map((row) => (
              <StatComparisonRow
                key={row.key}
                row={row}
                away={away}
                home={home}
                selectedTeamId={offenseTeamId}
                onDrillRow={handleDrillRow}
              />
            ))}
          </Flex>

          {/* Advanced Splits */}
          {advancedRows.length > 0 && (
            <Flex direction="column" gap={1}>
              <Text fontSize="0.62rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.14em" mb={1}>
                Efficiency & EPA Splits ({periodLabel})
              </Text>
              {advancedRows.map((row) => (
                <StatComparisonRow
                  key={row.key}
                  row={row}
                  away={away}
                  home={home}
                  selectedTeamId={offenseTeamId}
                  onDrillRow={handleDrillRow}
                />
              ))}
            </Flex>
          )}
        </Grid>
      )}
    </BentoCardChrome>
  );
};
