import {
  BENTO_VIEW_CAPABILITIES,
  isSameBentoView,
  normalizeBentoView,
} from "./fauxAiBentoCapabilities";
import { getBentoTeamMeta, getPeriodLabel, getSituationLabel } from "./fauxAiBentoAdapter";

export const FAUX_AI_BENTO_ACTIONS = {
  OPEN_GAME: "OPEN_GAME",
  OPEN_VIEW: "OPEN_VIEW",
  ADD_CARD: "ADD_CARD",
  FOCUS_CARD: "FOCUS_CARD",
  CONFIGURE_CARD: "CONFIGURE_CARD",
  DRILL_INTO: "DRILL_INTO",
  GO_BACK: "GO_BACK",
  JUMP_BREADCRUMB: "JUMP_BREADCRUMB",
  EXIT_FOCUS: "EXIT_FOCUS",
  KEEP_FOCUSED_VIEW: "KEEP_FOCUSED_VIEW",
  REMOVE_CARD: "REMOVE_CARD",
  UNDO_REMOVE_CARD: "UNDO_REMOVE_CARD",
};

const defaultSlotForKind = (kind) =>
  BENTO_VIEW_CAPABILITIES[kind]?.defaultSlot || { cols: 2, rows: 2 };

export const createInitialBentoBoardState = ({
  gameId = "aamupvamu26",
  initialViews = [
    { kind: "countingStats", gameId, offenseTeamId: null, period: "fullGame" },
  ],
  focusedView = null,
} = {}) => {
  const cards = initialViews.map((v, idx) => {
    const normalized = normalizeBentoView(v, gameId);
    const slot = v.cols && v.rows ? { cols: v.cols, rows: v.rows } : defaultSlotForKind(normalized.kind);
    return {
      id: v.id || `bento_card_${idx + 1}`,
      view: normalized,
      cols: slot.cols,
      rows: slot.rows,
    };
  });

  const normalizedFocus = focusedView ? normalizeBentoView(focusedView, gameId) : null;
  const matchingCard = normalizedFocus
    ? cards.find((c) => isSameBentoView(c.view, normalizedFocus))
    : null;

  return {
    gameId,
    nextCardSeq: cards.length + 1,
    cards,
    focusedCardId: matchingCard ? matchingCard.id : null,
    focusStack: normalizedFocus ? [normalizedFocus] : [],
    lastRemovedCard: null,
  };
};

const isChildStillValid = (parentView, childView) => {
  if (!childView) return false;
  if (parentView.gameId !== childView.gameId) return false;
  // If parent narrowed to one offenseTeamId and child was for the other team, invalidate child
  if (
    parentView.offenseTeamId &&
    childView.offenseTeamId &&
    parentView.offenseTeamId !== childView.offenseTeamId
  ) {
    return false;
  }
  return true;
};

export function fauxAiBentoReducer(state, action) {
  if (!action || !action.type) return state;

  switch (action.type) {
    case FAUX_AI_BENTO_ACTIONS.OPEN_GAME: {
      const nextGameId = action.gameId || state.gameId || "aamupvamu26";
      return createInitialBentoBoardState({
        gameId: nextGameId,
        initialViews: action.initialViews || [
          { kind: "countingStats", gameId: nextGameId, offenseTeamId: null, period: "fullGame" },
        ],
      });
    }

    case FAUX_AI_BENTO_ACTIONS.OPEN_VIEW: {
      const view = normalizeBentoView(action.view, state.gameId);
      const nextGameId = view.gameId || state.gameId;
      const existingCard = state.cards.find((c) => isSameBentoView(c.view, view));
      if (existingCard) {
        return {
          ...state,
          gameId: nextGameId,
          focusedCardId: existingCard.id,
          focusStack: [existingCard.view],
        };
      }
      return {
        ...state,
        gameId: nextGameId,
        focusedCardId: null,
        focusStack: [view],
      };
    }

    case FAUX_AI_BENTO_ACTIONS.ADD_CARD: {
      const view = normalizeBentoView(action.view, state.gameId);
      const slot =
        action.cols && action.rows
          ? { cols: action.cols, rows: action.rows }
          : defaultSlotForKind(view.kind);
      const newCardId = action.cardId || `bento_card_${state.nextCardSeq}`;
      const newCard = {
        id: newCardId,
        view,
        cols: slot.cols,
        rows: slot.rows,
      };
      const focusAfterAdd = Boolean(action.focusAfterAdd);
      return {
        ...state,
        gameId: view.gameId || state.gameId,
        nextCardSeq: state.nextCardSeq + 1,
        cards: [...state.cards, newCard],
        focusedCardId: focusAfterAdd ? newCardId : state.focusedCardId,
        focusStack: focusAfterAdd ? [view] : state.focusStack,
      };
    }

    case FAUX_AI_BENTO_ACTIONS.FOCUS_CARD: {
      const target = state.cards.find((c) => c.id === action.cardId);
      if (!target) return state;
      return {
        ...state,
        focusedCardId: target.id,
        focusStack: [target.view],
      };
    }

    case FAUX_AI_BENTO_ACTIONS.CONFIGURE_CARD: {
      const { cardId, settings } = action;
      const target = state.cards.find((c) => c.id === cardId);
      if (!target) return state;

      const updatedView = normalizeBentoView(
        {
          ...target.view,
          ...settings,
          // If changing kind away from driveDetail, clear driveId/playId unless explicitly set
          driveId:
            settings.driveId !== undefined
              ? settings.driveId
              : (settings.kind || target.view.kind) === "driveDetail"
              ? target.view.driveId
              : null,
          playId: settings.playId !== undefined ? settings.playId : null,
        },
        state.gameId
      );

      const nextCards = state.cards.map((c) =>
        c.id === cardId ? { ...c, view: updatedView } : c
      );

      if (state.focusedCardId !== cardId) {
        return {
          ...state,
          cards: nextCards,
        };
      }

      // If this card is currently focused, check whether child steps remain valid
      const currentChild =
        state.focusStack.length > 1 ? state.focusStack[state.focusStack.length - 1] : null;
      const keepChildren =
        currentChild &&
        !settings.resetDrill &&
        isChildStillValid(updatedView, currentChild);

      return {
        ...state,
        cards: nextCards,
        focusStack: keepChildren ? [updatedView, ...state.focusStack.slice(1)] : [updatedView],
      };
    }

    case FAUX_AI_BENTO_ACTIONS.DRILL_INTO: {
      const currentTop =
        state.focusStack.length > 0
          ? state.focusStack[state.focusStack.length - 1]
          : action.fromCardId
          ? state.cards.find((c) => c.id === action.fromCardId)?.view
          : null;

      const merged = normalizeBentoView(
        {
          gameId: currentTop?.gameId || state.gameId,
          offenseTeamId:
            action.view?.offenseTeamId !== undefined
              ? action.view.offenseTeamId
              : currentTop?.offenseTeamId ?? null,
          period: action.view?.period || currentTop?.period || "fullGame",
          ...action.view,
        },
        state.gameId
      );

      // Avoid pushing an identical consecutive step
      if (currentTop && isSameBentoView(currentTop, merged)) {
        return state;
      }

      const baseStack =
        state.focusStack.length > 0
          ? state.focusStack
          : currentTop
          ? [currentTop]
          : [];

      return {
        ...state,
        focusedCardId: action.fromCardId ?? state.focusedCardId,
        focusStack: [...baseStack, merged],
      };
    }

    case FAUX_AI_BENTO_ACTIONS.JUMP_BREADCRUMB: {
      const idx = Number(action.index);
      if (!Number.isInteger(idx) || idx < 0 || idx >= state.focusStack.length) {
        return state;
      }
      return {
        ...state,
        focusStack: state.focusStack.slice(0, idx + 1),
      };
    }

    case FAUX_AI_BENTO_ACTIONS.GO_BACK: {
      if (state.focusStack.length > 1) {
        return {
          ...state,
          focusStack: state.focusStack.slice(0, -1),
        };
      }
      return {
        ...state,
        focusedCardId: null,
        focusStack: [],
      };
    }

    case FAUX_AI_BENTO_ACTIONS.EXIT_FOCUS: {
      return {
        ...state,
        focusedCardId: null,
        focusStack: [],
      };
    }

    case FAUX_AI_BENTO_ACTIONS.KEEP_FOCUSED_VIEW: {
      const activeView =
        state.focusStack.length > 0 ? state.focusStack[state.focusStack.length - 1] : null;
      if (!activeView) return state;

      const existing = state.cards.find((c) => isSameBentoView(c.view, activeView));
      if (existing && !action.forceDuplicate) {
        return {
          ...state,
          focusedCardId: existing.id,
          focusStack: [existing.view],
        };
      }

      const slot = defaultSlotForKind(activeView.kind);
      const newCardId = `bento_card_${state.nextCardSeq}`;
      const newCard = {
        id: newCardId,
        view: activeView,
        cols: slot.cols,
        rows: slot.rows,
      };
      return {
        ...state,
        nextCardSeq: state.nextCardSeq + 1,
        cards: [...state.cards, newCard],
        focusedCardId: newCardId,
      };
    }

    case FAUX_AI_BENTO_ACTIONS.REMOVE_CARD: {
      const idx = state.cards.findIndex((c) => c.id === action.cardId);
      if (idx === -1) return state;
      const removed = state.cards[idx];
      const nextCards = state.cards.filter((c) => c.id !== action.cardId);
      const wasFocused = state.focusedCardId === action.cardId;
      return {
        ...state,
        cards: nextCards,
        focusedCardId: wasFocused ? null : state.focusedCardId,
        focusStack: wasFocused ? [] : state.focusStack,
        lastRemovedCard: { card: removed, index: idx },
      };
    }

    case FAUX_AI_BENTO_ACTIONS.UNDO_REMOVE_CARD: {
      if (!state.lastRemovedCard) return state;
      const { card, index } = state.lastRemovedCard;
      const nextCards = [...state.cards];
      nextCards.splice(Math.min(index, nextCards.length), 0, card);
      return {
        ...state,
        cards: nextCards,
        lastRemovedCard: null,
      };
    }

    default:
      return state;
  }
}

export const bentoActions = {
  openGame: (gameId, initialViews) => ({
    type: FAUX_AI_BENTO_ACTIONS.OPEN_GAME,
    gameId,
    initialViews,
  }),
  openView: (view) => ({
    type: FAUX_AI_BENTO_ACTIONS.OPEN_VIEW,
    view,
  }),
  addCard: (view, options = {}) => ({
    type: FAUX_AI_BENTO_ACTIONS.ADD_CARD,
    view,
    ...options,
  }),
  focusCard: (cardId) => ({
    type: FAUX_AI_BENTO_ACTIONS.FOCUS_CARD,
    cardId,
  }),
  configureCard: (cardId, settings) => ({
    type: FAUX_AI_BENTO_ACTIONS.CONFIGURE_CARD,
    cardId,
    settings,
  }),
  drillInto: (view, fromCardId = null) => ({
    type: FAUX_AI_BENTO_ACTIONS.DRILL_INTO,
    view,
    fromCardId,
  }),
  jumpBreadcrumb: (index) => ({
    type: FAUX_AI_BENTO_ACTIONS.JUMP_BREADCRUMB,
    index,
  }),
  goBack: () => ({
    type: FAUX_AI_BENTO_ACTIONS.GO_BACK,
  }),
  exitFocus: () => ({
    type: FAUX_AI_BENTO_ACTIONS.EXIT_FOCUS,
  }),
  keepFocusedView: (forceDuplicate = false) => ({
    type: FAUX_AI_BENTO_ACTIONS.KEEP_FOCUSED_VIEW,
    forceDuplicate,
  }),
  removeCard: (cardId) => ({
    type: FAUX_AI_BENTO_ACTIONS.REMOVE_CARD,
    cardId,
  }),
  undoRemoveCard: () => ({
    type: FAUX_AI_BENTO_ACTIONS.UNDO_REMOVE_CARD,
  }),
};

export const formatBentoViewLabel = (view) => {
  if (!view) return "Board";
  if (view.kind === "summary") return "Summary";
  const cap = BENTO_VIEW_CAPABILITIES[view.kind];
  const baseLabel =
    view.kind === "thirdDowns"
      ? getSituationLabel(view.situation || "thirdDown")
      : view.kind === "driveDetail"
      ? view.driveId
        ? `Drive ${String(view.driveId).split("_").pop()}`
        : "Drive Detail"
      : cap?.shortLabel || view.kind;

  const teamPart = view.offenseTeamId ? getBentoTeamMeta(view.offenseTeamId).shortName : "Both Teams";
  const periodPart =
    view.kind === "driveDetail" ? null : getPeriodLabel(view.period || "fullGame");

  return [baseLabel, teamPart, periodPart].filter(Boolean).join(" · ");
};

export const getFocusedBentoContext = (state) => {
  if (!state) {
    return {
      gameId: null,
      isFocused: false,
      focusedCardId: null,
      activeView: null,
      offenseTeamId: null,
      period: "fullGame",
      situation: null,
      driveId: null,
      playId: null,
      breadcrumb: [],
    };
  }
  const activeView =
    state.focusStack.length > 0
      ? state.focusStack[state.focusStack.length - 1]
      : state.cards[0]?.view || null;

  return {
    gameId: activeView?.gameId || state.gameId || null,
    isFocused: state.focusStack.length > 0,
    focusedCardId: state.focusedCardId,
    activeView,
    offenseTeamId: activeView?.offenseTeamId ?? null,
    period: activeView?.period || "fullGame",
    situation: activeView?.situation || (activeView?.kind === "thirdDowns" ? "thirdDown" : null),
    driveId: activeView?.driveId ?? null,
    playId: activeView?.playId ?? null,
    breadcrumb: state.focusStack.map((step, index) => ({
      index,
      label: formatBentoViewLabel(step),
      view: step,
    })),
  };
};
