import { Box, Flex, Text } from "@chakra-ui/react";
import { useMemo, useReducer } from "react";
import PageShell from "../../layouts/PageShell";
import { buildGameHeaderModel } from "./fauxAiBentoAdapter";
import {
  bentoActions,
  createInitialBentoBoardState,
  fauxAiBentoReducer,
  getFocusedBentoContext,
} from "./fauxAiBentoState";
import { BentoGameBanner, BentoPillButton } from "./BentoChrome";
import { BentoCountingStatsCard } from "./BentoCountingStatsCard";
import { BentoDrivesCard } from "./BentoDrivesCard";
import { BentoDriveDetailCard } from "./BentoDriveDetailCard";
import { BentoThirdDownsCard } from "./BentoThirdDownsCard";
import { BentoBoxscoreCard } from "./BentoBoxscoreCard";
import { BentoSummaryCard } from "./BentoSummaryCard";

export const BentoViewRenderer = ({
  game,
  view,
  isFocused = false,
  breadcrumb = [],
  onChangeTeam,
  onChangePeriod,
  onChangeSituation,
  onChangeDrive,
  onDrillInto,
  onFocusCard,
  onRemoveCard,
  onKeepView,
  onGoBack,
  onExitFocus,
  onJumpBreadcrumb,
}) => {
  const commonProps = {
    game,
    view,
    isFocused,
    breadcrumb,
    onChangeTeam,
    onChangePeriod,
    onChangeSituation,
    onChangeDrive,
    onDrillInto,
    onFocusCard,
    onRemoveCard,
    onKeepView,
    onGoBack,
    onExitFocus,
    onJumpBreadcrumb,
  };

  switch (view?.kind) {
    case "summary":
      return <BentoSummaryCard {...commonProps} />;
    case "drives":
      return <BentoDrivesCard {...commonProps} />;
    case "driveDetail":
      return <BentoDriveDetailCard {...commonProps} />;
    case "thirdDowns":
      return <BentoThirdDownsCard {...commonProps} />;
    case "boxscore":
      return <BentoBoxscoreCard {...commonProps} />;
    case "countingStats":
    default:
      return <BentoCountingStatsCard {...commonProps} />;
  }
};

export const FauxAiBentoBoard = ({
  game,
  boardState: externalState,
  dispatch: externalDispatch,
  compact = false,
  banner = null,
}) => {
  const gameId = game?.game_path_id || game?.game_id || "aamupvamu26";
  const [internalState, internalDispatch] = useReducer(
    fauxAiBentoReducer,
    undefined,
    () => createInitialBentoBoardState({ gameId })
  );

  const state = externalState || internalState;
  const dispatch = externalDispatch || internalDispatch;

  const header = useMemo(() => buildGameHeaderModel(game), [game]);
  const focusContext = useMemo(() => getFocusedBentoContext(state), [state]);
  const { isFocused, activeView, breadcrumb } = focusContext;

  const handleQuickAdd = (view) => {
    dispatch(bentoActions.addCard(view));
  };

  const handleOpenView = (view) => {
    dispatch(bentoActions.openView(view));
  };

  const handleUndoRemove = () => {
    dispatch(bentoActions.undoRemoveCard());
  };

  const renderFocused = () => (
      <BentoViewRenderer
        game={game}
        view={activeView}
        isFocused
        breadcrumb={breadcrumb}
        onChangeTeam={(offenseTeamId) =>
          dispatch(
            bentoActions.drillInto({
              ...activeView,
              offenseTeamId,
            })
          )
        }
        onChangePeriod={(period) =>
          dispatch(
            bentoActions.drillInto({
              ...activeView,
              period,
            })
          )
        }
        onChangeSituation={(situation) =>
          dispatch(
            bentoActions.drillInto({
              ...activeView,
              kind: "thirdDowns",
              situation,
            })
          )
        }
        onChangeDrive={(driveId) =>
          dispatch(
            bentoActions.drillInto({
              ...activeView,
              kind: "driveDetail",
              driveId,
              playId: null,
            })
          )
        }
        onDrillInto={(nextView) => dispatch(bentoActions.drillInto(nextView))}
        onKeepView={() => dispatch(bentoActions.keepFocusedView())}
        onGoBack={() => dispatch(bentoActions.goBack())}
        onExitFocus={() => dispatch(bentoActions.exitFocus())}
        onJumpBreadcrumb={(idx) => dispatch(bentoActions.jumpBreadcrumb(idx))}
      />
  );

  // A focused Summary is a whole page of cards: it takes its natural height instead of a grid slot's.
  const summaryFocus = isFocused && activeView?.kind === "summary";

  return (
    <Box w="full" display="flex" flexDirection="column" gap={3}>
      {/* In a block wrapper: PageShell sizes by width containment, which collapses to nothing as a direct
          child of a flex column. */}
      {banner && <Box w="full">{banner}</Box>}
      {summaryFocus && <Box w="full">{renderFocused()}</Box>}
      {!summaryFocus && <Box w="full">
      <PageShell embedded bleed>
        {/* Top Game Header Slot (4x1): the stage passes its own compact banner, drawn above the grid. */}
        {!banner && (
          <PageShell.Slot cols={4} rows={1} overflow="visible">
            <BentoGameBanner
              header={header}
              boardState={state}
              onQuickAdd={handleQuickAdd}
              onOpenView={handleOpenView}
              onUndoRemove={handleUndoRemove}
            />
          </PageShell.Slot>
        )}

        {/* Focused View Stage OR Multi-Card Bento Grid */}
        {isFocused && activeView ? (
          <PageShell.Slot cols={4} rows={compact ? 3 : 2} overflow="visible">
            <Box w="full" minH="34rem">
              {renderFocused()}
            </Box>
          </PageShell.Slot>
        ) : state.cards.length === 0 ? (
          <PageShell.Slot cols={4} rows={1}>
            <Flex
              w="full"
              h="full"
              bg="bg.secondary"
              border="1px dashed"
              borderColor="line.strong"
              borderRadius="xl"
              direction="column"
              align="center"
              justify="center"
              p={6}
              gap={3}
            >
              <Text fontSize="0.85rem" fontWeight="900" color="text.secondary" textTransform="uppercase">
                No cards currently on the Bento board
              </Text>
              <Flex gap={2} wrap="wrap">
                <BentoPillButton
                  accent="brand.500"
                  onClick={() =>
                    handleQuickAdd({
                      kind: "countingStats",
                      gameId: header.gameId,
                      offenseTeamId: null,
                      period: "fullGame",
                    })
                  }
                >
                  + Add Counting Stats
                </BentoPillButton>
                {header.hasDrives && (
                  <BentoPillButton
                    accent={header.home.accent}
                    onClick={() =>
                      handleQuickAdd({
                        kind: "drives",
                        gameId: header.gameId,
                        offenseTeamId: null,
                        period: "fullGame",
                      })
                    }
                  >
                    + Add Drives (2-Col)
                  </BentoPillButton>
                )}
              </Flex>
            </Flex>
          </PageShell.Slot>
        ) : (
          state.cards.map((card) => {
            const cols = compact || state.cards.length === 1 ? 4 : card.cols || 2;
            const rows = card.rows || 2;
            return (
              <PageShell.Slot key={card.id} cols={cols} rows={rows}>
                <BentoViewRenderer
                  game={game}
                  view={card.view}
                  isFocused={false}
                  onChangeTeam={(offenseTeamId) =>
                    dispatch(bentoActions.configureCard(card.id, { offenseTeamId }))
                  }
                  onChangePeriod={(period) =>
                    dispatch(bentoActions.configureCard(card.id, { period }))
                  }
                  onChangeSituation={(situation) =>
                    dispatch(bentoActions.configureCard(card.id, { situation }))
                  }
                  onChangeDrive={(driveId) =>
                    dispatch(bentoActions.configureCard(card.id, { driveId, playId: null }))
                  }
                  onDrillInto={(nextView) =>
                    dispatch(bentoActions.drillInto(nextView, card.id))
                  }
                  onFocusCard={() => dispatch(bentoActions.focusCard(card.id))}
                  onRemoveCard={() => dispatch(bentoActions.removeCard(card.id))}
                />
              </PageShell.Slot>
            );
          })
        )}
      </PageShell>
      </Box>}
    </Box>
  );
};
