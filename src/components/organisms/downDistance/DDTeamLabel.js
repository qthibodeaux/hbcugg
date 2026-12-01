import { Flex, Image, Text } from "@chakra-ui/react";
import { TEAM_BY_V5, shortOf } from "./ddModel";

export const DDTeamLabel = ({ teamId }) => (
  <Flex align="center" gap="10px" minW={0}>
    <Image src={TEAM_BY_V5[teamId]?.logo} alt="" w="34px" h="34px" objectFit="contain" flexShrink={0} />
    <Text fontSize="19px" fontWeight="900" color="var(--gg-ink)" textTransform="uppercase" whiteSpace="nowrap">
      {shortOf(teamId)}
    </Text>
  </Flex>
);
