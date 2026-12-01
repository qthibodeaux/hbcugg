import { Flex, Text } from "@chakra-ui/react";
import { Mark, Micro } from "../../../molecules/home/LiveTile";

// Home Games collage matchup and spare-week cells.

export const CollageCell = ({ game }) => (
  <Flex
    direction="column"
    justify="center"
    gap="1cqmin"
    minW={0}
    minH={0}
    px="2cqmin"
    py="1.4cqmin"
    borderRadius="lg"
    border="1px solid"
    borderColor="line"
    bg="bg.card"
    borderLeftWidth="0.8cqmin"
    borderLeftColor={game.away?.primary ?? "line"}
    borderRightWidth="0.8cqmin"
    borderRightColor={game.home?.primary ?? "line"}
  >
    {[game.away, game.home].map((side) => {
      const won = game.winnerTeamId && side.teamId === game.winnerTeamId;
      return (
        <Flex key={side.teamId} align="center" justify="space-between" gap="1.2cqmin" minW={0}>
          <Flex align="center" gap="1.4cqmin" minW={0}>
            <Mark logo={side.logo} label={side.label} size={6.4} />
            <Text fontSize="3cqmin" fontWeight="black" textTransform="uppercase" letterSpacing="0.04em" color={won ? "text.primary" : "text.secondary"} lineClamp={1}>
              {side.label}
            </Text>
          </Flex>
          <Text fontSize="6.4cqmin" fontWeight="black" fontStyle="italic" lineHeight={1} fontVariantNumeric="tabular-nums" color={won ? "text.primary" : "text.muted"}>
            {side.score}
          </Text>
        </Flex>
      );
    })}
  </Flex>
);

export const WeekCell = ({ label, fallback }) => (
  <Flex direction="column" justify="center" align="center" minW={0} minH={0} borderRadius="lg" border="1px dashed" borderColor="line.strong">
    <Micro size={2.6} color="rgba(var(--gg-fg), 0.4)">{fallback ? label.season : "Week"}</Micro>
    <Text fontSize="9cqmin" fontWeight="black" fontStyle="italic" lineHeight={1} color="text.primary" fontVariantNumeric="tabular-nums">
      {fallback ? `Wk ${label.week}` : label.week}
    </Text>
  </Flex>
);
