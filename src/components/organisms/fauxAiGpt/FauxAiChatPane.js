import { useState } from "react";
import { Box, Flex, Text } from "@chakra-ui/react";
import { FauxAiDefinitionCard } from "./FauxAiDefinition";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI chat pane: what the audience reads. It has to read like a conversation with an
// agent: replies arrive after a short typing indicator, the agent speaks in plain sentences,
// and nothing on it names a tier, a keyword or a data contract (that all lives in the
// inspector). Purely presentational: the caller owns the messages and what sending does.
//
//   messages     [{ id, role: "user" | "agent", text, actions?: [{ label, onSelect }] }]
//   typing       true while the agent's reply is on its way
//   suggestions  [{ id, label, text }]  one tap sends `text`
//   onSend(text)
//   onPresentDefinition(definition)  optional: a definition card's Present button
//
// Flat, solid surfaces from the palette tokens; rem sizes.
// ─────────────────────────────────────────────────────────────────────────────

const TYPING_CSS = `
  @keyframes fauxAiDot { 0%, 80%, 100% { opacity: 0.25; } 40% { opacity: 1; } }
  .faux-ai-dot { animation: fauxAiDot 1.1s infinite ease-in-out; }
  .faux-ai-dot:nth-of-type(2) { animation-delay: 0.15s; }
  .faux-ai-dot:nth-of-type(3) { animation-delay: 0.3s; }
  @media (prefers-reduced-motion: reduce) { .faux-ai-dot { animation: none; opacity: 0.6; } }
`;

export const FauxAiChatChoices = ({ actions = [], compact = false }) => (
  <Flex gap={compact ? "0.6cqh" : "0.35rem"} wrap="wrap" w="full">
    {actions.map((action) => (
      <Box key={action.label} as="button" type="button" onClick={action.onSelect} textAlign="left" bg="bg.primary" color="text.primary" border="1px solid" borderColor="line.strong" px={compact ? "0.6cqw" : "0.6rem"} py={compact ? "0.6cqh" : "0.45rem"} fontSize={compact ? "1.35cqh" : "0.75rem"} fontWeight="800" lineHeight={1.3} _hover={{ borderColor: "brand.500" }} _focusVisible={{ outline: "2px solid", outlineColor: "brand.500" }}>
        {action.label}
      </Box>
    ))}
  </Flex>
);

// A definition request answers with the dictionary card in place of the plain reply. A metric value that only
// carries a definition as support keeps its plain reply.
const Message = ({ m, onPresentDefinition }) => {
  const mine = m.role === "user";
  const definition = !mine && m.definition && m.request?.intent === "definition" ? m.definition : null;
  return (
    <Flex direction="column" align={mine ? "flex-end" : "flex-start"} gap="0.4rem">
      {definition ? <FauxAiDefinitionCard definition={definition} onPresent={onPresentDefinition} /> : <Box
        maxW="88%"
        bg={mine ? "brand.500" : "bg.card"}
        color={mine ? "white" : "text.primary"}
        borderRadius="0.5rem"
        px="0.8rem"
        py="0.55rem"
      >
        <Text fontSize="0.85rem" fontWeight="600" lineHeight={1.4} whiteSpace="pre-wrap">{m.text}</Text>
      </Box>}
      {!mine && m.actions?.length > 0 && (
        <FauxAiChatChoices actions={m.actions} />
      )}
    </Flex>
  );
};

export const FauxAiChatPane = ({
  agentName = "SWAC Desk",
  context = null,
  messages = [],
  typing = false,
  suggestions = [],
  onSend,
  onPresentDefinition = null,
  placeholder = "Ask about a game, team or player",
  variant = "chat",
  prompt = "Or ask me anything",
}) => {
  const [draft, setDraft] = useState("");
  const send = (text) => {
    const t = String(text ?? "").trim();
    if (!t || typing) return;
    onSend?.(t);
    setDraft("");
  };

  // Landing: nothing asked yet. A compact composer meant to be docked under the home page: one line of
  // prompt, the input, and the suggestions.
  if (variant === "landing") {
    return (
      <Flex direction="column" gap="0.6rem">
        {messages.length > 1 && (
          <Flex ref={(element) => { if (element) element.scrollTop = element.scrollHeight; }} direction="column" gap="0.7rem" maxH="40vh" overflowY="auto" role="log" aria-label="Conversation">
            {messages.slice(1).map((message) => <Message key={message.id} m={message} onPresentDefinition={onPresentDefinition} />)}
          </Flex>
        )}
        {typing && <Text role="status" fontSize="0.8rem" color="text.secondary">Checking your request…</Text>}
        <Text fontSize="0.8rem" fontWeight="900" color="text.secondary" textTransform="uppercase" letterSpacing="0.12em">{prompt}</Text>
        <Flex w="full" gap="0.5rem" bg="bg.primary" border="1px solid" borderColor="line.strong" borderRadius="0.5rem" p="0.35rem">
          <Box
            as="input"
            type="text"
            value={draft}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") send(draft); }}
            flex="1"
            minW={0}
            bg="transparent"
            color="text.primary"
            px="0.6rem"
            py="0.5rem"
            fontSize="0.95rem"
            fontWeight="600"
            _focus={{ outline: "none" }}
          />
          <Box as="button" type="button" onClick={() => send(draft)} bg="brand.500" color="white" borderRadius="0.375rem" px="1.1rem" _hover={{ bg: "brand.400" }}>
            <Text fontSize="0.75rem" fontWeight="900" textTransform="uppercase" letterSpacing="0.08em">Ask</Text>
          </Box>
        </Flex>
        <Flex gap="0.4rem" wrap="wrap">
          {suggestions.map((s2) => (
            <Box key={s2.id} as="button" type="button" onClick={() => send(s2.text)} bg="bg.primary" border="1px solid" borderColor="line.strong" borderRadius="full" px="0.8rem" py="0.3rem" _hover={{ bg: "bg.raised" }}>
              <Text fontSize="0.74rem" fontWeight="800" color="text.secondary">{s2.label}</Text>
            </Box>
          ))}
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex direction="column" h="full" minH={0}>
      <style>{TYPING_CSS}</style>
      <Flex align="center" gap="0.6rem" px="0.8rem" py="0.65rem" borderBottom="1px solid" borderColor="line" flexShrink={0}>
        <Flex w="1.9rem" h="1.9rem" borderRadius="0.375rem" bg="brand.500" align="center" justify="center" flexShrink={0}>
          <Text fontSize="0.8rem" fontWeight="950" color="white">SD</Text>
        </Flex>
        <Box minW={0}>
          <Text fontSize="0.85rem" fontWeight="900" color="text.primary" lineHeight={1.1}>{agentName}</Text>
          {context && <Text fontSize="0.62rem" fontWeight="800" color="text.muted" textTransform="uppercase" letterSpacing="0.08em" lineClamp={1}>{context}</Text>}
        </Box>
      </Flex>

      <Flex direction="column" gap="0.7rem" flex="1" minH={0} overflowY="auto" px="0.8rem" py="0.8rem">
        {messages.map((m) => <Message key={m.id} m={m} onPresentDefinition={onPresentDefinition} />)}
        {typing && (
          <Flex align="center" gap="0.3rem" bg="bg.card" borderRadius="0.5rem" px="0.8rem" py="0.7rem" alignSelf="flex-start" aria-label="Typing">
            {[0, 1, 2].map((i) => <Box key={i} as="span" className="faux-ai-dot" w="0.4rem" h="0.4rem" borderRadius="full" bg="text.secondary" />)}
          </Flex>
        )}
      </Flex>

      {suggestions.length > 0 && (
        <Flex gap="0.35rem" wrap="nowrap" overflowX="auto" px="0.8rem" pb="0.5rem" flexShrink={0}>
          {suggestions.map((s) => (
            <Box
              key={s.id}
              as="button"
              type="button"
              onClick={() => send(s.text)}
              flexShrink={0}
              bg="bg.primary"
              border="1px solid"
              borderColor="line.strong"
              borderRadius="full"
              px="0.7rem"
              py="0.3rem"
              _hover={{ bg: "line" }}
            >
              <Text fontSize="0.7rem" fontWeight="800" color="text.secondary" whiteSpace="nowrap">{s.label}</Text>
            </Box>
          ))}
        </Flex>
      )}

      <Flex gap="0.5rem" p="0.6rem" borderTop="1px solid" borderColor="line" flexShrink={0}>
        <Box
          as="input"
          type="text"
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(draft); }}
          flex="1"
          minW={0}
          bg="bg.primary"
          color="text.primary"
          border="1px solid"
          borderColor="line.strong"
          borderRadius="0.375rem"
          px="0.75rem"
          py="0.55rem"
          fontSize="0.85rem"
          fontWeight="600"
          _focus={{ outline: "none", borderColor: "brand.500" }}
        />
        <Box
          as="button"
          type="button"
          onClick={() => send(draft)}
          bg="brand.500"
          color="white"
          borderRadius="0.375rem"
          px="0.9rem"
          _hover={{ bg: "brand.400" }}
        >
          <Text fontSize="0.72rem" fontWeight="900" textTransform="uppercase" letterSpacing="0.08em">Send</Text>
        </Box>
      </Flex>
    </Flex>
  );
};

export default FauxAiChatPane;
