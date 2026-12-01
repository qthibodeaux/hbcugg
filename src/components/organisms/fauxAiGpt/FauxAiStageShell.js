import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Moon, Sun } from "lucide-react";
import { Link } from "react-router-dom";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage shell: the layout around the Bento board. Two phases.
//
//   landing   Nothing asked yet. The page is the home page itself (`home`: the four rotating tiles, the
//             Glory section), fully visible and clickable: a visitor can enter a section from a tile.
//             The chat is docked at the bottom of the screen the whole time (`landing`), so asking
//             is always one click away and never covers the page for good.
//   started   The first message has gone out. The chat takes a wide column on the left at the full height of
//             the screen, a narrow rail shows the path, and the stage is a 16:9 frame centered in the rest.
//
//   chat    the conversation
//   rail    the path (breadcrumb) as a column of steps; the last one is on the stage
//   stage   the persistent game banner and the current view (the Bento board), 16:9
//   inspector   what the system understood for each turn (see FauxAiInspector)
//
// Modes, one switch (lab and debug only, after the first message):
//   user    chat, rail and stage. What the audience sees. Nothing reads as a lab.
//   debug   chat and inspector.
//   split   chat, rail, stage and inspector together, for working a prompt live.
//
// The shell owns layout and the switches only; the caller supplies every pane, so the route and
// the lab mount the same shell. Surfaces are flat and solid (palette tokens, hairline borders),
// with no transparency or blur on the panes. Sizes are rem, apart from the 16:9 ratio itself.
// ─────────────────────────────────────────────────────────────────────────────

export const SCHEME_OPTIONS = [
  { id: "night", label: "Night" },
  { id: "light", label: "Light" },
];

const CHAT_SCHEME_OPTIONS = SCHEME_OPTIONS.map((option) => ({
  ...option,
  icon: option.id === "night" ? Moon : Sun,
}));

export const STAGE_MODES = [
  { id: "present", label: "Present" },
  { id: "user", label: "End user" },
  { id: "debug", label: "Debug" },
  { id: "split", label: "Split" },
];

const COLUMNS = {
  user: "minmax(22rem, 34rem) 5.5rem minmax(0, 1fr)",
  debug: "minmax(22rem, 34rem) minmax(0, 1fr)",
  split: "minmax(20rem, 28rem) 5rem minmax(0, 1fr) minmax(18rem, 24rem)",
};

// `tone="onBrand"` is for sitting on a brand colored bar: the active option is the dark page color.
export const FauxAiSegmented = ({ options, value, onChange, tone = "default", compact = false }) => (
  <Flex gap="0.0625rem" flexShrink={0}>
    {options.map((m, i) => {
      const on = m.id === value;
      const Icon = m.icon;
      const background = on ? (tone === "onBrand" ? "bg.primary" : "brand.500") : "bg.card";
      const foreground = on ? (tone === "onBrand" ? "text.primary" : "white") : "text.secondary";
      return (
        <Box
          key={m.id}
          as="button"
          type="button"
          onClick={() => onChange?.(m.id)}
          aria-pressed={on}
          aria-label={Icon ? `${m.label} theme` : undefined}
          title={Icon ? `${m.label} theme` : undefined}
          px={compact ? "0.35cqw" : "0.9rem"}
          py={compact ? "0.45cqh" : "0.4rem"}
          bg={Icon ? (on ? "gray.950" : "brand.50") : background}
          color={Icon ? (on ? "white" : "gray.700") : foreground}
          borderRadius={i === 0 ? "0.375rem 0 0 0.375rem" : i === options.length - 1 ? "0 0.375rem 0.375rem 0" : 0}
          _hover={on ? undefined : { bg: Icon ? "brand.200" : "line" }}
          _focusVisible={Icon ? { outline: "2px solid white", outlineOffset: "2px" } : undefined}
        >
          {Icon ? (
            <Box as={Icon} display="block" w={compact ? "1.35cqh" : "1rem"} h={compact ? "1.35cqh" : "1rem"} aria-hidden="true" />
          ) : (
            <Text fontSize={compact ? "1.05cqh" : "0.68rem"} fontWeight="900" textTransform="uppercase" letterSpacing="0.1em">{m.label}</Text>
          )}
        </Box>
      );
    })}
  </Flex>
);

export const FauxAiChatToolbar = ({ browseTo = "/game-center", scheme, onSchemeChange, compact = false }) => (
  <Flex
    as="nav"
    aria-label="Chat controls"
    align="center"
    justify="space-between"
    wrap={compact ? "nowrap" : "wrap"}
    flexShrink={0}
    gap={compact ? "0.5cqw" : "0.5rem"}
    px={compact ? "0.6cqw" : "0.75rem"}
    py={compact ? "0.8cqh" : "0.375rem"}
    bg="brand.700"
  >
    <Text
      as={Link}
      to={browseTo}
      fontSize={compact ? "1.1cqh" : "0.75rem"}
      fontWeight="900"
      lineHeight="1.25"
      whiteSpace="nowrap"
      textTransform="uppercase"
      color="brand.50"
      _hover={{ textDecoration: "underline" }}
    >
      Enter browser mode
    </Text>
    {scheme && <FauxAiSegmented compact={compact} tone="onBrand" options={CHAT_SCHEME_OPTIONS} value={scheme} onChange={onSchemeChange} />}
  </Flex>
);

/**
 * `steps`: [{ id, label, sub, active, disabled, onSelect }], root to current. The current step is
 * the subject on the stage; earlier steps take you back to them.
 */
export const FauxAiRail = ({ steps = [] }) => (
  <Flex direction="column" gap="0.375rem" bg="bg.secondary" p="0.375rem" h="full" minH={0} overflowY="auto" aria-label="Path">
    {steps.map((s) => (
      <Box
        key={s.id}
        as="button"
        type="button"
        onClick={s.disabled ? undefined : s.onSelect}
        aria-current={s.active ? "step" : undefined}
        disabled={s.disabled}
        textAlign="left"
        bg={s.active ? "bg.card" : "bg.primary"}
        borderLeft="0.1875rem solid"
        borderColor={s.active ? "brand.500" : "transparent"}
        px="0.5rem"
        py="0.55rem"
        cursor={s.disabled ? "default" : "pointer"}
        _hover={s.disabled || s.active ? undefined : { bg: "bg.card" }}
      >
        <Text fontSize="0.72rem" fontWeight="900" color={s.active ? "text.primary" : "text.secondary"} textTransform="uppercase" letterSpacing="0.04em" lineHeight={1.15}>{s.label}</Text>
        {s.sub && <Text mt="0.15rem" fontSize="0.58rem" fontWeight="800" color="text.muted" textTransform="uppercase" letterSpacing="0.06em" lineHeight={1.2}>{s.sub}</Text>}
      </Box>
    ))}
  </Flex>
);

// A pane that fills its grid cell exactly and scrolls inside it, so a long chat or inspector
// never stretches the row that the 16:9 stage sets.
const Pane = ({ bg, header, children }) => (
  <Flex direction="column" minW={0} minH={0} bg={bg}>
    {header}
    <Box position="relative" flex="1" minH={0}>
      <Box position="absolute" inset={0} overflowY="auto">{children}</Box>
    </Box>
  </Flex>
);

export const FauxAiStageShell = ({
  started = true,
  mode = "user",
  onModeChange,
  showModeSwitch = true,
  scheme = null,
  onSchemeChange,
  browseTo = "/game-center",
  home = null,
  landing = null,
  chat,
  rail,
  stage,
  inspector,
  present = null,
}) => {
  if (!started) {
    return (
      <Box position="relative">
        {home}
        {/* The chat, docked to the bottom of the screen while the page scrolls beneath it. */}
        <Box position="sticky" bottom="1rem" zIndex={5} px="1rem" pt="1rem" pointerEvents="none">
          <Box mx="auto" w="full" maxW="44rem" bg="bg.card" border="1px solid" borderColor="line.strong" borderRadius="0.75rem" p="0.75rem" pointerEvents="auto">
            {landing}
          </Box>
        </Box>
      </Box>
    );
  }

  const switches = showModeSwitch && (
    <Flex justify="flex-end" gap="0.75rem">
      <FauxAiSegmented options={STAGE_MODES} value={mode} onChange={onModeChange} />
    </Flex>
  );
  const shellHeight = "calc(100vh - var(--app-header-height, 4.5rem) - 3.5rem)";

  // Present: one 16:9 frame as large as the screen allows. The caller fills it (content and a chat dock inside
  // it); the frame is a size container, so everything in it can be sized as a share of the frame.
  if (mode === "present" && present) {
    return (
      <Box mx="auto" px="0.5rem" style={{ "--shell-h": shellHeight }}>
        {switches && <Box mb="0.5rem">{switches}</Box>}
        <Flex justify="center">
          <Box position="relative" bg="bg.primary" border="1px solid" borderColor="line" style={{ aspectRatio: "16 / 9", width: "min(100%, calc(var(--shell-h) * 16 / 9))", containerType: "size" }}>
            {present}
          </Box>
        </Flex>
      </Box>
    );
  }

  // The shell is as tall as the screen under the site header: the chat runs the full height, and the stage is
  // a 16:9 frame centered in what is left, so it never stretches taller than it is wide.
  return (
    <Box maxW="135rem" mx="auto" px="1rem" style={{ "--shell-h": shellHeight }}>
      {switches && <Box mb="0.5rem">{switches}</Box>}
      <Grid templateColumns={COLUMNS[mode] ?? COLUMNS.user} gap="0.5rem" alignItems="stretch" style={{ height: "var(--shell-h)", minHeight: "30rem" }}>
        <Pane bg="bg.secondary" header={<FauxAiChatToolbar browseTo={browseTo} scheme={scheme} onSchemeChange={onSchemeChange} />}>{chat}</Pane>
        {mode !== "debug" && <Pane>{rail}</Pane>}
        {mode !== "debug" && (
          <Flex minW={0} minH={0} align="center" justify="center">
            <Box
              position="relative"
              bg="bg.primary"
              border="1px solid"
              borderColor="line"
              style={{ aspectRatio: "16 / 9", width: "min(100%, calc(var(--shell-h) * 16 / 9))" }}
            >
              <Box position="absolute" inset={0} overflowY="auto">{stage}</Box>
            </Box>
          </Flex>
        )}
        {mode !== "user" && <Pane bg="bg.secondary">{inspector}</Pane>}
      </Grid>
    </Box>
  );
};

export default FauxAiStageShell;
