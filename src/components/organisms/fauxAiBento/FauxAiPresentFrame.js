import { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { FauxAiChatToolbar } from "./FauxAiStageShell";
import { FauxAiScaled } from "./FauxAiScaled";
import { FauxAiChatChoices } from "./FauxAiChatPane";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Present frame: the show in one 16:9 frame, for a live stream.
//
// The stage is the point. The host types a prompt, the audience watches the answer come up, big, so the
// content takes the frame edge to edge and the chat is only the host's controller: a narrow, quiet strip down
// the left side with small type. It is part of the frame but it is not meant to be read from the couch.
//
//   chat      a slim column: the conversation in small type, and the box to type in
//   content   everything else
//
// The frame is a size container (the shell sets `container-type: size`); lengths here are shares of its width
// or height (cqw, cqh), so it scales with the frame. No pixel or rem sizes. Flat, solid surfaces from the theme.
//
//   messages     [{ id, role: "user" | "agent", text }]   typing  true while a reply is on its way
//   suggestions  [{ id, label, text }]  shown until the first question has been asked
//   onSend(text)
// ─────────────────────────────────────────────────────────────────────────────

const CHAT_W = "15cqw";
const RAIL_W = "6.5cqw";
const DOTS_CSS = `
  @keyframes presentDot { 0%, 80%, 100% { opacity: 0.25; } 40% { opacity: 1; } }
  .present-dot { animation: presentDot 1.1s infinite ease-in-out; }
  .present-dot:nth-of-type(2) { animation-delay: 0.15s; }
  .present-dot:nth-of-type(3) { animation-delay: 0.3s; }
  @media (prefers-reduced-motion: reduce) { .present-dot { animation: none; opacity: 0.6; } }
`;

const Line = ({ m }) => {
  const mine = m.role === "user";
  return (
    <Flex direction="column" gap="0.7cqh">
      <Text fontSize="1.45cqh" fontWeight={mine ? "800" : "600"} lineHeight={1.3} color={mine ? "brand.400" : "text.secondary"} whiteSpace="pre-wrap">
        {mine ? "› " : ""}{m.text}
      </Text>
      {!mine && <FauxAiChatChoices actions={m.actions} compact />}
    </Flex>
  );
};

export const FauxAiPresentFrame = ({ messages = [], typing = false, suggestions = [], onSend, placeholder = "Ask…", scheme, onSchemeChange, rail = null, children }) => {
  const [draft, setDraft] = useState("");
  const asked = messages.some((m) => m.role === "user");

  const send = (text) => {
    const t = String(text ?? "").trim();
    if (!t || typing) return;
    onSend?.(t);
    setDraft("");
  };

  return (
    <Flex position="absolute" inset={0} bg="bg.primary" overflow="hidden">
      <style>{DOTS_CSS}</style>

      <Flex direction="column" flexShrink={0} h="100%" bg="bg.secondary" borderRight="1px solid" borderColor="line" style={{ width: CHAT_W }}>
        <FauxAiChatToolbar compact scheme={scheme} onSchemeChange={onSchemeChange} />
        {/* The list sticks to the latest message: the ref runs on every render. */}
        <Flex ref={(el) => { if (el) el.scrollTop = el.scrollHeight; }} direction="column" gap="1.2cqh" flex="1" minH={0} overflowY="auto" p="0.9cqw">
          {messages.map((m) => <Line key={m.id} m={m} />)}
          {typing && (
            <Flex gap="0.5cqh" align="center">
              {[0, 1, 2].map((i) => <Box key={i} className="present-dot" w="0.8cqh" h="0.8cqh" borderRadius="full" bg="text.muted" />)}
            </Flex>
          )}
          {!asked && suggestions.length > 0 && (
            <Flex direction="column" gap="0.6cqh" mt="0.6cqh">
              {suggestions.map((s) => (
                <Box key={s.id} as="button" type="button" onClick={() => send(s.text)} textAlign="left" border="1px solid" borderColor="line" borderRadius="0.5cqh" px="0.6cqw" py="0.6cqh" _hover={{ bg: "line" }}>
                  <Text fontSize="1.3cqh" fontWeight="700" color="text.muted">{s.label}</Text>
                </Box>
              ))}
            </Flex>
          )}
        </Flex>
        <Flex as="form" onSubmit={(e) => { e.preventDefault(); send(draft); }} gap="0.4cqw" align="center" p="0.7cqw" borderTop="1px solid" borderColor="line">
          <Box
            as="input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder}
            aria-label="Ask the agent"
            flex="1"
            minW={0}
            bg="bg.card"
            color="text.primary"
            border="1px solid"
            borderColor="line"
            borderRadius="0.5cqh"
            px="0.6cqw"
            fontWeight="600"
            _placeholder={{ color: "text.muted" }}
            _focus={{ outline: "none", borderColor: "brand.500" }}
            style={{ height: "3.6cqh", fontSize: "1.5cqh" }}
          />
          <Box as="button" type="submit" bg="brand.500" color="white" borderRadius="0.5cqh" fontWeight="900" textTransform="uppercase" letterSpacing="0.06em" _hover={{ bg: "brand.400" }} style={{ height: "3.6cqh", padding: "0 0.7cqw", fontSize: "1.2cqh" }}>Go</Box>
        </Flex>
      </Flex>

      {/* The path: a narrow column of steps, root to current, scaled to its width so it grows with the frame. */}
      {rail && (
        <Box flexShrink={0} h="100%" bg="bg.secondary" borderRight="1px solid" borderColor="line" overflowY="auto" style={{ width: RAIL_W }}>
          <FauxAiScaled base={5.5}>{rail}</FauxAiScaled>
        </Box>
      )}

      <Box flex="1" minW={0} h="100%" position="relative" overflowY="auto" overflowX="hidden">{children}</Box>
    </Flex>
  );
};

export default FauxAiPresentFrame;
