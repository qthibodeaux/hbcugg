import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { useMemo, useReducer, useState } from "react";
import {
  FauxAiBentoBoard,
  bentoActions,
  createInitialBentoBoardState,
  fauxAiBentoReducer,
  getFocusedBentoContext,
  BentoPillButton,
} from "../fauxAiBento";
import fixture from "./fauxAiBentoFixture.json";

export const FauxAiBentoLabA = () => {
  const [boardState, dispatch] = useReducer(
    fauxAiBentoReducer,
    undefined,
    () =>
      createInitialBentoBoardState({
        gameId: "aamupvamu26",
        initialViews: [
          { kind: "countingStats", gameId: "aamupvamu26", offenseTeamId: null, period: "fullGame" },
          { kind: "drives", gameId: "aamupvamu26", offenseTeamId: null, period: "fullGame" },
        ],
      })
  );

  const [thinDataMode, setThinDataMode] = useState(false);
  const [compactWidth, setCompactWidth] = useState(false);

  const activeGameData = useMemo(() => {
    if (!thinDataMode) return fixture;
    return {
      ...fixture,
      play_by_play: [],
    };
  }, [thinDataMode]);

  const focusedContext = useMemo(() => getFocusedBentoContext(boardState), [boardState]);

  const handleSetupIndependentInstances = () => {
    dispatch(
      bentoActions.openGame("aamupvamu26", [
        { kind: "drives", gameId: "aamupvamu26", offenseTeamId: null, period: "fullGame" },
        { kind: "drives", gameId: "aamupvamu26", offenseTeamId: "swacaamu", period: "secondHalf" },
      ])
    );
  };

  return (
    <Box w="full" h="full" overflowY="auto" bg="bg.primary" p={3}>
      {/* Rehearsal Control Strip */}
      <Box
        mb={3}
        p={3}
        bg="#121216"
        border="1px solid"
        borderColor="whiteAlpha.200"
        borderRadius="xl"
      >
        <Flex align="center" justify="space-between" wrap="wrap" gap={2} mb={2}>
          <Box>
            <Text fontSize="0.65rem" fontWeight="900" color="brand.400" textTransform="uppercase" letterSpacing="0.14em">
              FAUX AI BENTO · INTERACTIVE REHEARSAL STAGE (AAMU @ PVAMU · 2026 WK 10)
            </Text>
            <Text fontSize="0.72rem" color="text.secondary" fontWeight="600">
              Operate entirely by clicking inside the Bento cards, or use the seam rehearsal presets below.
            </Text>
          </Box>

          <Flex align="center" gap={1.5} wrap="wrap">
            <BentoPillButton
              size="xs"
              active={thinDataMode}
              accent="#F59E0B"
              onClick={() => setThinDataMode((prev) => !prev)}
            >
              {thinDataMode ? "Thin Data: Missing Play Detail (ON)" : "Test Missing Play Detail"}
            </BentoPillButton>
            <BentoPillButton
              size="xs"
              active={compactWidth}
              accent="#8B5CF6"
              onClick={() => setCompactWidth((prev) => !prev)}
            >
              {compactWidth ? "Width: Compact" : "Width: Normal"}
            </BentoPillButton>
          </Flex>
        </Flex>

        <Flex align="center" gap={1.5} wrap="wrap">
          <Text fontSize="0.6rem" fontWeight="900" color="text.muted" textTransform="uppercase" mr={1}>
            Seam Dispatches:
          </Text>
          <BentoPillButton
            size="xs"
            accent="#52525B"
            onClick={() =>
              dispatch(
                bentoActions.openGame("aamupvamu26", [
                  { kind: "countingStats", gameId: "aamupvamu26", offenseTeamId: null, period: "fullGame" },
                  { kind: "drives", gameId: "aamupvamu26", offenseTeamId: null, period: "fullGame" },
                ])
              )
            }
          >
            Reset Board (Stats + Drives)
          </BentoPillButton>

          <BentoPillButton
            size="xs"
            accent="#FFB81C"
            onClick={() =>
              dispatch(
                bentoActions.openView({
                  kind: "drives",
                  gameId: "aamupvamu26",
                  offenseTeamId: null,
                  period: "fullGame",
                })
              )
            }
          >
            1. Focus Drives (2-Col Export)
          </BentoPillButton>

          <BentoPillButton
            size="xs"
            accent="#FFB81C"
            onClick={() =>
              dispatch(
                bentoActions.drillInto({
                  kind: "drives",
                  gameId: "aamupvamu26",
                  offenseTeamId: "swacpvamu",
                  period: "fullGame",
                })
              )
            }
          >
            2. Home Team (PVAMU) Drives Only
          </BentoPillButton>

          <BentoPillButton
            size="xs"
            accent="#3B82F6"
            onClick={() =>
              dispatch(
                bentoActions.openView({
                  kind: "thirdDowns",
                  gameId: "aamupvamu26",
                  offenseTeamId: null,
                  period: "secondHalf",
                })
              )
            }
          >
            3. openView(2H 3rd Downs)
          </BentoPillButton>

          <BentoPillButton
            size="xs"
            accent="#E53E3E"
            onClick={() =>
              dispatch(
                bentoActions.drillInto({
                  kind: "driveDetail",
                  gameId: "aamupvamu26",
                  offenseTeamId: "swacaamu",
                  period: "secondHalf",
                  driveId: "AAMUPVAMU07112026_D013",
                })
              )
            }
          >
            4. AAMU Q3 TD Drive (D013)
          </BentoPillButton>

          <BentoPillButton
            size="xs"
            accent="#10B981"
            onClick={handleSetupIndependentInstances}
          >
            5. Two Independent Drives Cards
          </BentoPillButton>
        </Flex>
      </Box>

      {/* Main Bento Board Stage */}
      <Box maxW={compactWidth ? "680px" : "100%"} mx="auto">
        <FauxAiBentoBoard
          game={activeGameData}
          boardState={boardState}
          dispatch={dispatch}
          compact={compactWidth}
        />
      </Box>

      {/* Chat Agent Integration Seam Readout */}
      <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={3} mt={3}>
        <Box bg="#121216" border="1px solid" borderColor="whiteAlpha.150" borderRadius="xl" p={3}>
          <Text fontSize="0.6rem" fontWeight="900" color="brand.400" textTransform="uppercase" letterSpacing="0.12em" mb={1}>
            Active Focus Context (getFocusedBentoContext)
          </Text>
          <Box as="pre" fontSize="0.65rem" fontFamily="mono" color="text.secondary" overflowX="auto">
            {JSON.stringify(focusedContext, null, 2)}
          </Box>
        </Box>

        <Box bg="#121216" border="1px solid" borderColor="whiteAlpha.150" borderRadius="xl" p={3}>
          <Text fontSize="0.6rem" fontWeight="900" color="#4ADE80" textTransform="uppercase" letterSpacing="0.12em" mb={1}>
            Retained Board Card Instances ({boardState.cards.length})
          </Text>
          <Box as="pre" fontSize="0.65rem" fontFamily="mono" color="text.secondary" overflowX="auto">
            {JSON.stringify(
              boardState.cards.map((c) => ({ id: c.id, view: c.view })),
              null,
              2
            )}
          </Box>
        </Box>
      </Grid>
    </Box>
  );
};
