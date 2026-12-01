import { Box, Flex, Grid, Text } from "@chakra-ui/react";

// Counting tabs fill a 4x1 slot. The trailing tile can fill a spare cell.
export const CountingTabGrid = ({ tabs, value, onChange, columns = 5, rows = 2, trailing = null }) => (
  <Box h="100%" w="100%" containerType="size">
    <Grid
      role="tablist"
      templateColumns={`repeat(${columns}, minmax(0, 1fr))`}
      templateRows={`repeat(${rows}, minmax(0, 1fr))`}
      gap="1.5cqmin"
      h="100%"
      w="100%"
    >
      {tabs.map((t) => {
        const active = t.id === value;
        return (
          <Flex
            key={t.id}
            as="button"
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.id)}
            minW={0}
            minH={0}
            align="center"
            justify="center"
            px="2cqmin"
            borderRadius="md"
            border="1px solid"
            borderColor={active ? "brand.500" : "whiteAlpha.100"}
            bg={active ? "brand.500" : "#141416"}
            _hover={{ bg: active ? "brand.500" : "#1C1C20", borderColor: active ? "brand.500" : "whiteAlpha.300" }}
            transition="background 0.15s, border-color 0.15s"
          >
            <Text
              fontSize="4.6cqmin"
              fontWeight="black"
              color={active ? "white" : "rgba(255,255,255,0.7)"}
              textTransform="uppercase"
              letterSpacing="0.08em"
              lineHeight={1}
              lineClamp={1}
            >
              {t.label}
            </Text>
          </Flex>
        );
      })}
      {trailing}
    </Grid>
  </Box>
);
