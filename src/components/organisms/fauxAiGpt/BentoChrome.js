import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { PERIOD_OPTIONS } from "./fauxAiBentoCapabilities";

/** Black or white, whichever reads on a solid fill of this hex color. */
export const readableInk = (hex) => {
  const raw = String(hex || "").replace("#", "");
  if (raw.length < 6) return "#FFFFFF";
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16));
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? "#111114" : "#FFFFFF";
};

export const BentoPillButton = ({
  active = false,
  accent = "brand.500",
  onClick,
  children,
  title,
  disabled = false,
  size = "sm",
}) => {
  const padX = size === "xs" ? "0.45rem" : "0.65rem";
  const padY = size === "xs" ? "0.2rem" : "0.3rem";
  const fSize = size === "xs" ? "0.62rem" : "0.68rem";

  return (
    <Box
      as="button"
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      px={padX}
      py={padY}
      borderRadius="md"
      bg={active ? accent : "bg.card"}
      color={active ? "#FFFFFF" : "text.secondary"}
      border="1px solid"
      borderColor={active ? accent : "line.strong"}
      fontSize={fSize}
      fontWeight="900"
      letterSpacing="0.06em"
      textTransform="uppercase"
      whiteSpace="nowrap"
      cursor={disabled ? "not-allowed" : "pointer"}
      opacity={disabled ? 0.45 : 1}
      transition="all 0.15s"
      _hover={
        disabled
          ? undefined
          : {
              borderColor: accent,
              color: active ? "#FFFFFF" : "text.primary",
              bg: active ? accent : "bg.raised",
            }
      }
    >
      {children}
    </Box>
  );
};

export const BentoGameBanner = ({
  header,
  boardState,
  onQuickAdd,
  onOpenView,
  onUndoRemove,
}) => {
  const { away, home, awayScore, homeScore, weekLabel, date, venue, quarterLabels, awayByQuarter, homeByQuarter } =
    header;
  const awayWon = awayScore != null && homeScore != null && awayScore > homeScore;
  const homeWon = awayScore != null && homeScore != null && homeScore > awayScore;

  return (
    <Box
      w="full"
      h="full"
      bg="bg.secondary"
      border="1px solid"
      borderColor="line.strong"
      borderRadius="xl"
      overflow="hidden"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      position="relative"
      p={{ base: 3, md: 4 }}
    >
      {/* The two teams, as two solid bars across the top */}
      <Flex position="absolute" top={0} left={0} right={0} h="0.375rem" aria-hidden="true">
        <Box flex="1" bg={away.accent} />
        <Box flex="1" bg={home.accent} />
      </Flex>
      {/* Top Row: Matchup Kicker + Quick Add Bar */}
      <Flex align="center" justify="space-between" wrap="wrap" gap={2} mb={2.5}>
        <Flex align="center" gap={2} wrap="wrap">
          <Box w="0.25rem" h="0.9rem" bg="brand.500" borderRadius="full" />
          <Text fontSize="0.65rem" fontWeight="900" letterSpacing="0.16em" textTransform="uppercase" color="brand.400">
            GAME REVIEW BENTO
          </Text>
          <Text fontSize="0.65rem" fontWeight="800" color="text.secondary" letterSpacing="0.06em" textTransform="uppercase">
            · {weekLabel} {date ? `· ${date}` : ""} {venue ? `· ${venue}` : ""}
          </Text>
        </Flex>

        {/* Always-reachable Quick Adds & View Launchers */}
        <Flex align="center" gap={1.5} wrap="wrap">
          <Text fontSize="0.6rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.1em" mr={1}>
            Quick Add / Open:
          </Text>
          <BentoPillButton
            size="xs"
            accent="brand.500"
            onClick={() =>
              onQuickAdd({
                kind: "countingStats",
                gameId: header.gameId,
                offenseTeamId: null,
                period: "fullGame",
              })
            }
          >
            + Counting Stats
          </BentoPillButton>
          {header.hasDrives && (
            <>
              <BentoPillButton
                size="xs"
                accent={home.accent}
                onClick={() =>
                  onQuickAdd({
                    kind: "drives",
                    gameId: header.gameId,
                    offenseTeamId: null,
                    period: "fullGame",
                  })
                }
              >
                + Drives (2-Col)
              </BentoPillButton>
              <BentoPillButton
                size="xs"
                accent={away.accent}
                onClick={() =>
                  onOpenView({
                    kind: "drives",
                    gameId: header.gameId,
                    offenseTeamId: null,
                    period: "fullGame",
                  })
                }
              >
                Focus Drives ↗
              </BentoPillButton>
            </>
          )}
          <BentoPillButton
            size="xs"
            accent="#3B82F6"
            onClick={() =>
              onQuickAdd({
                kind: "thirdDowns",
                gameId: header.gameId,
                offenseTeamId: null,
                period: "secondHalf",
                situation: "thirdDown",
              })
            }
          >
            + 2H 3rd Downs
          </BentoPillButton>
          {header.hasBoxscore && (
            <BentoPillButton
              size="xs"
              accent="#10B981"
              onClick={() =>
                onQuickAdd({
                  kind: "boxscore",
                  gameId: header.gameId,
                  offenseTeamId: null,
                  period: "fullGame",
                })
              }
            >
              + Player Boxscore
            </BentoPillButton>
          )}
          {boardState?.lastRemovedCard && (
            <BentoPillButton size="xs" accent="#F59E0B" onClick={onUndoRemove}>
              ↺ Undo Remove
            </BentoPillButton>
          )}
        </Flex>
      </Flex>

      {/* Main Scoreboard + Line Score Row */}
      <Grid templateColumns={{ base: "1fr", lg: "1fr auto 1fr auto" }} gap={4} alignItems="center">
        {/* Away Team */}
        <Flex align="center" justify="space-between" gap={3} minW={0}>
          <Flex align="center" gap={2.5} minW={0}>
            <Image src={away.logo} alt={away.name} w="2.5rem" h="2.5rem" objectFit="contain" flexShrink={0} />
            <Box minW={0}>
              <Text fontSize="0.6rem" fontWeight="800" color="text.secondary" textTransform="uppercase" letterSpacing="0.1em">
                AWAY {header.awayRecord ? `· ${header.awayRecord}` : ""}
              </Text>
              <Text fontSize={{ base: "1rem", md: "1.25rem" }} fontWeight="950" color="text.primary" textTransform="uppercase" letterSpacing="-0.02em" lineClamp={1}>
                {away.name}
              </Text>
            </Box>
          </Flex>
          <Text
            fontSize={{ base: "1.75rem", md: "2.25rem" }}
            fontWeight="950"
            fontFamily="body" fontVariantNumeric="tabular-nums"
            lineHeight={1}
            color={awayWon ? "text.primary" : "text.muted"}
          >
            {awayScore ?? "—"}
          </Text>
        </Flex>

        {/* Final Pill */}
        <Flex direction="column" align="center" px={2}>
          <Box px={2.5} py={0.5} borderRadius="full" bg="line" border="1px solid" borderColor="line.strong">
            <Text fontSize="0.6rem" fontWeight="900" letterSpacing="0.14em" color="text.secondary" textTransform="uppercase">
              FINAL
            </Text>
          </Box>
        </Flex>

        {/* Home Team */}
        <Flex align="center" justify="space-between" gap={3} minW={0}>
          <Text
            fontSize={{ base: "1.75rem", md: "2.25rem" }}
            fontWeight="950"
            fontFamily="body" fontVariantNumeric="tabular-nums"
            lineHeight={1}
            color={homeWon ? "text.primary" : "text.muted"}
          >
            {homeScore ?? "—"}
          </Text>
          <Flex align="center" gap={2.5} minW={0} justify="flex-end">
            <Box minW={0} textAlign="right">
              <Text fontSize="0.6rem" fontWeight="800" color="text.secondary" textTransform="uppercase" letterSpacing="0.1em">
                HOME {header.homeRecord ? `· ${header.homeRecord}` : ""}
              </Text>
              <Text fontSize={{ base: "1rem", md: "1.25rem" }} fontWeight="950" color="text.primary" textTransform="uppercase" letterSpacing="-0.02em" lineClamp={1}>
                {home.name}
              </Text>
            </Box>
            <Image src={home.logo} alt={home.name} w="2.5rem" h="2.5rem" objectFit="contain" flexShrink={0} />
          </Flex>
        </Flex>

        {/* Compact Quarter Progression Table */}
        <Box
          bg="bg.primary"
          border="1px solid"
          borderColor="line"
          borderRadius="lg"
          px={3}
          py={1.5}
        >
          <Grid templateColumns={`3.5rem repeat(${quarterLabels.length}, 1.75rem) 2.25rem`} gap={1} alignItems="center">
            <Box />
            {quarterLabels.map((q) => (
              <Text key={q} fontSize="0.58rem" fontWeight="900" color="text.muted" textAlign="center">
                {q}
              </Text>
            ))}
            <Text fontSize="0.58rem" fontWeight="900" color="brand.400" textAlign="center">
              T
            </Text>

            <Text fontSize="0.68rem" fontWeight="900" color="text.secondary">
              {away.shortName}
            </Text>
            {quarterLabels.map((q, idx) => (
              <Text key={`a-${q}`} fontSize="0.68rem" fontFamily="body" fontVariantNumeric="tabular-nums" fontWeight="800" color="text.secondary" textAlign="center">
                {awayByQuarter[idx] ?? "—"}
              </Text>
            ))}
            <Text fontSize="0.75rem" fontFamily="body" fontVariantNumeric="tabular-nums" fontWeight="950" color={awayWon ? "text.primary" : "text.secondary"} textAlign="center">
              {awayScore ?? "—"}
            </Text>

            <Text fontSize="0.68rem" fontWeight="900" color="text.primary">
              {home.shortName}
            </Text>
            {quarterLabels.map((q, idx) => (
              <Text key={`h-${q}`} fontSize="0.68rem" fontFamily="body" fontVariantNumeric="tabular-nums" fontWeight="800" color="text.secondary" textAlign="center">
                {homeByQuarter[idx] ?? "—"}
              </Text>
            ))}
            <Text fontSize="0.75rem" fontFamily="body" fontVariantNumeric="tabular-nums" fontWeight="950" color={homeWon ? home.accent : "text.secondary"} textAlign="center">
              {homeScore ?? "—"}
            </Text>
          </Grid>
        </Box>
      </Grid>
    </Box>
  );
};

export const BentoCardChrome = ({
  kicker,
  title,
  subtitle,
  header,
  view,
  isFocused = false,
  supportsTeamFilter = true,
  supportsPeriodFilter = true,
  onChangeTeam,
  onChangePeriod,
  onFocusCard,
  onRemoveCard,
  onKeepView,
  onGoBack,
  onExitFocus,
  breadcrumb = [],
  onJumpBreadcrumb,
  headerRight = null,
  children,
}) => {
  const { away, home, awayScore, homeScore } = header;
  const activeTeamId = view?.offenseTeamId || null;
  const activePeriod = view?.period || "fullGame";

  const activeAccent =
    activeTeamId === away.id
      ? away.accent
      : activeTeamId === home.id
      ? home.accent
      : "brand.500";

  return (
    <Box
      w="full"
      h="full"
      bg="bg.secondary"
      border="1px solid"
      borderColor={isFocused ? "line.strong" : "line.strong"}
      borderRadius="xl"
      overflow="hidden"
      display="flex"
      flexDirection="column"
      minH={0}
    >
      {/* Focused Breadcrumb & Score Context Bar */}
      {isFocused && (
        <Flex
          px={3.5}
          py={2}
          bg="bg.primary"
          borderBottom="1px solid"
          borderColor="line.strong"
          align="center"
          justify="space-between"
          wrap="wrap"
          gap={2}
          flexShrink={0}
        >
          <Flex align="center" gap={1.5} wrap="wrap">
            <BentoPillButton size="xs" accent="brand.500" onClick={onGoBack}>
              ← Back
            </BentoPillButton>
            <BentoPillButton size="xs" accent="#52525B" onClick={onExitFocus}>
              ⊞ Exit Focus to Board
            </BentoPillButton>

            {/* Local Breadcrumb Trail */}
            <Flex align="center" gap={1} ml={1} wrap="wrap">
              {breadcrumb.map((step, idx) => {
                const isLast = idx === breadcrumb.length - 1;
                return (
                  <Flex key={`${step.label}-${idx}`} align="center" gap={1}>
                    {idx > 0 && (
                      <Text fontSize="0.65rem" color="text.muted" fontWeight="900">
                        /
                      </Text>
                    )}
                    <Box
                      as="button"
                      type="button"
                      onClick={() => !isLast && onJumpBreadcrumb && onJumpBreadcrumb(idx)}
                      px={2}
                      py={0.5}
                      borderRadius="sm"
                      bg={isLast ? "bg.raised" : "transparent"}
                      color={isLast ? "text.primary" : "text.secondary"}
                      fontSize="0.62rem"
                      fontWeight={isLast ? "900" : "700"}
                      cursor={isLast ? "default" : "pointer"}
                      _hover={isLast ? undefined : { color: "text.primary", bg: "bg.card" }}
                    >
                      {step.label}
                    </Box>
                  </Flex>
                );
              })}
            </Flex>
          </Flex>

          {/* Visible Game & Score Pill + Keep as Card */}
          <Flex align="center" gap={2} wrap="wrap">
            <Flex
              align="center"
              gap={2}
              px={2.5}
              py={1}
              borderRadius="md"
              bg="bg.card"
              border="1px solid"
              borderColor="line.strong"
            >
              <Image src={away.logo} alt="" w="1rem" h="1rem" objectFit="contain" />
              <Text fontSize="0.68rem" fontWeight="900" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary">
                {away.shortName} {awayScore}
              </Text>
              <Text fontSize="0.6rem" color="text.muted" fontWeight="900">
                @
              </Text>
              <Image src={home.logo} alt="" w="1rem" h="1rem" objectFit="contain" />
              <Text fontSize="0.68rem" fontWeight="900" fontFamily="body" fontVariantNumeric="tabular-nums" color="text.primary">
                {home.shortName} {homeScore}
              </Text>
            </Flex>

            {onKeepView && (
              <BentoPillButton size="xs" accent="#10B981" onClick={onKeepView}>
                + Keep View as Card
              </BentoPillButton>
            )}
          </Flex>
        </Flex>
      )}

      {/* Card Header + Scope Controls */}
      <Box
        px={3.5}
        py={2.5}
        borderBottom="1px solid"
        borderColor="line"
        bg="bg.card"
        flexShrink={0}
      >
        <Flex align="center" justify="space-between" wrap="wrap" gap={2}>
          <Flex align="center" gap={2} minW={0}>
            <Box w="0.25rem" h="1.1rem" bg={activeAccent} borderRadius="full" flexShrink={0} />
            <Box minW={0}>
              {kicker && (
                <Text
                  fontSize="0.58rem"
                  fontWeight="900"
                  letterSpacing="0.14em"
                  textTransform="uppercase"
                  color="text.muted"
                  lineHeight={1.1}
                >
                  {kicker}
                </Text>
              )}
              <Text
                fontSize={{ base: "0.85rem", md: "0.95rem" }}
                fontWeight="950"
                textTransform="uppercase"
                letterSpacing="-0.01em"
                color="text.primary"
                lineClamp={1}
              >
                {title}
              </Text>
            </Box>
          </Flex>

          <Flex align="center" gap={1.5} wrap="wrap">
            {headerRight}
            {!isFocused && onFocusCard && (
              <BentoPillButton size="xs" accent={activeAccent} onClick={onFocusCard}>
                Focus ⤢
              </BentoPillButton>
            )}
            {!isFocused && onRemoveCard && (
              <BentoPillButton size="xs" accent="#71717A" onClick={onRemoveCard} title="Remove card from board">
                ✕ Remove
              </BentoPillButton>
            )}
          </Flex>
        </Flex>

        {subtitle && (
          <Text fontSize="0.68rem" color="text.secondary" fontWeight="700" mt={1}>
            {subtitle}
          </Text>
        )}

        {/* Team & Period Filter Strip */}
        {(supportsTeamFilter || supportsPeriodFilter) && (
          <Flex align="center" justify="space-between" wrap="wrap" gap={2} mt={2} pt={2} borderTop="1px solid" borderColor="line">
            {supportsTeamFilter && onChangeTeam ? (
              <Flex align="center" gap={1} wrap="wrap">
                <Text fontSize="0.58rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.08em" mr={1}>
                  Team:
                </Text>
                <BentoPillButton
                  size="xs"
                  active={activeTeamId === null}
                  accent="brand.500"
                  onClick={() => onChangeTeam(null)}
                >
                  Both Teams
                </BentoPillButton>
                <BentoPillButton
                  size="xs"
                  active={activeTeamId === away.id}
                  accent={away.accent}
                  onClick={() => onChangeTeam(away.id)}
                >
                  {away.shortName} (Away)
                </BentoPillButton>
                <BentoPillButton
                  size="xs"
                  active={activeTeamId === home.id}
                  accent={home.accent}
                  onClick={() => onChangeTeam(home.id)}
                >
                  {home.shortName} (Home)
                </BentoPillButton>
              </Flex>
            ) : (
              <Box />
            )}

            {supportsPeriodFilter && onChangePeriod && (
              <Flex align="center" gap={1} wrap="wrap">
                <Text fontSize="0.58rem" fontWeight="900" color="text.muted" textTransform="uppercase" letterSpacing="0.08em" mr={1}>
                  Period:
                </Text>
                {PERIOD_OPTIONS.map((p) => (
                  <BentoPillButton
                    key={p.id}
                    size="xs"
                    active={activePeriod === p.id}
                    accent={activeAccent}
                    onClick={() => onChangePeriod(p.id)}
                  >
                    {p.shortLabel}
                  </BentoPillButton>
                ))}
              </Flex>
            )}
          </Flex>
        )}
      </Box>

      {/* Scrollable Card Body */}
      <Box flex="1" minH={0} overflowY="auto" p={3.5}>
        {children}
      </Box>
    </Box>
  );
};
