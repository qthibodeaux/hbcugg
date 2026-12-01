import { Box, Flex, Text } from "@chakra-ui/react";
import { RushingPlot } from "./RushingPlot";
import { RushingDirectionPlot } from "./RushingDirectionPlot";
import { RushingDumbbell } from "./RushingDumbbell";
import { RushingLine } from "./RushingLine";
import { SUBTITLE } from "./rushingModel";

const BRAND = "#A855F7";
const POSTER = 1200;

export const RushingChart = ({ item, hover, setHover, srcsFor, poster }) => {
  if (item.kind === "scatter" || item.kind === "bubble") {
    return <RushingPlot id={item.id} chart={item.chart} hover={hover} setHover={setHover} srcsFor={srcsFor} />;
  }
  if (item.kind === "dot_plot") return <RushingDirectionPlot chart={item.chart} />;
  if (item.kind === "dumbbell") return <RushingDumbbell chart={item.chart} leaders={item.slide.leaders} srcsFor={srcsFor} faces={!poster} />;
  if (item.kind === "line") return <RushingLine tidbit={item.tidbit} teamId={item.teamId} />;
  return null;
};

export const RushingPoster = ({ item, posterRef }) => (
  <Flex ref={posterRef} direction="column" w={`${POSTER}px`} h={`${POSTER}px`} bg="var(--gg-bg-primary)" color="var(--gg-ink)" px="48px" pt="44px" pb="44px" fontFamily="inherit">
    <Flex align="center" gap="12px" mb="8px">
      <Box w="8px" h="28px" bg={BRAND} />
      <Text fontSize="20px" fontWeight="900" letterSpacing="0.24em" textTransform="uppercase">HBCU GRIDIRON <Text as="span" color={BRAND}>GLORY</Text></Text>
    </Flex>
    <Text fontSize="64px" fontWeight="900" fontStyle="italic" textTransform="uppercase" letterSpacing="-0.035em" lineHeight={0.95}>{item.title}</Text>
    <Text fontSize="22px" fontWeight="800" color="text.secondary" mt="12px">{SUBTITLE}</Text>
    <Box flex={1} minH={0} mt="22px" w="1104px">
      <RushingChart item={item} hover={null} setHover={null} srcsFor={() => []} poster />
    </Box>
  </Flex>
);
