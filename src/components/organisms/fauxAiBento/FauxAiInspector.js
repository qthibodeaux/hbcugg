import { Box, Flex, Text } from "@chakra-ui/react";
import { useColorScheme } from "../../../theme/colorScheme";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI inspector: what the system understood, for the debug and split modes. The
// audience never sees it. One turn per entry, newest first.
//
// A trace (the shape the chat agent's engine can fill; see "Faux AI Bento Subject and
// Lens Model.md" section 9.4):
//
//   {
//     id, input,
//     matched:  [{ phrase, kind: "entity" | "lens" | "scope" | "peer" | "action", canonical }],
//     action:   "open" | "add" | "drill" | "step" | "swap" | "back" | "jump" | "exit" | "answer" | "ask",
//     subject:  { label, ref: { type, id }, source: "explicit" | "focused" | "rail" | "openGame" | "asked" } | null,
//     lens:     { id, label, why } | null,
//     scope:    [{ key, value, source }],
//     peers:    { set } | null,
//     data:     [{ field, status: "present" | "partial" | "missing", note? }],
//     coverage: "ok" | "zero" | "gap",       // an actual zero is not a coverage gap
//     reply:    "what the audience was told",
//     clarification: { question, options: [] } | null,
//   }
//
// Flat, solid surfaces; rem sizes.
// ─────────────────────────────────────────────────────────────────────────────

// Marker colors per scheme: brighter on the dark panels, deeper on the light ones so they read on both.
const INKS = {
  night: { entity: "#38B2AC", lens: "#A78BFA", scope: "#F6AD55", peer: "#63B3ED", action: "#68D391", present: "#68D391", partial: "#F6AD55", missing: "#FC8181", other: "#A0AEC0" },
  light: { entity: "#0E7C86", lens: "#7E22CE", scope: "#B45309", peer: "#1D4ED8", action: "#15803D", present: "#15803D", partial: "#B45309", missing: "#DC2626", other: "#52525B" },
};
const COVERAGE_LABEL = { ok: "Data covers it", zero: "Real zero (no events match)", gap: "Coverage gap (data missing)" };

const label = { fontSize: "0.6rem", fontWeight: "900", color: "text.muted", textTransform: "uppercase", letterSpacing: "0.12em" };

const Section = ({ title, children }) => (
  <Box mt="0.75rem">
    <Text mb="0.35rem" {...label}>{title}</Text>
    {children}
  </Box>
);

const Chip = ({ ink, children }) => (
  <Box as="span" display="inline-block" bg="bg.primary" borderLeft="0.1875rem solid" style={{ borderColor: ink }} px="0.5rem" py="0.2rem" mr="0.3rem" mb="0.3rem">
    <Text as="span" fontSize="0.72rem" fontWeight="800" color="text.primary">{children}</Text>
  </Box>
);

const Row = ({ k, v, note }) => (
  <Flex gap="0.6rem" py="0.25rem" borderBottom="1px solid" borderColor="line" align="baseline">
    <Text w="30%" flexShrink={0} fontSize="0.68rem" fontWeight="800" color="text.muted">{k}</Text>
    <Text flex="1" minW={0} fontSize="0.74rem" fontWeight="700" color="text.primary">{v}</Text>
    {note && <Text fontSize="0.62rem" fontWeight="800" color="text.muted" textTransform="uppercase" letterSpacing="0.06em">{note}</Text>}
  </Flex>
);

const Turn = ({ t, latest, ink }) => (
  <Box bg={latest ? "bg.card" : "bg.primary"} p="0.75rem" mb="0.5rem">
    <Flex justify="space-between" align="baseline" gap="0.5rem">
      <Text fontSize="0.9rem" fontWeight="900" color="text.primary" lineClamp={2}>“{t.input}”</Text>
      <Text fontSize="0.62rem" fontWeight="900" color="brand.500" textTransform="uppercase" letterSpacing="0.1em" flexShrink={0}>{t.action}</Text>
    </Flex>

    {t.matched?.length > 0 && (
      <Section title="Matched">
        <Box>
          {t.matched.map((m, i) => (
            <Chip key={`${m.phrase}-${i}`} ink={ink[m.kind] ?? ink.other}>{m.phrase} → {m.canonical}</Chip>
          ))}
        </Box>
      </Section>
    )}

    <Section title="Decision">
      <Row k="Subject" v={t.subject ? `${t.subject.label}` : "none"} note={t.subject?.source} />
      <Row k="Lens" v={t.lens ? t.lens.label : "none"} note={t.lens?.why} />
      {t.peers && <Row k="Peers" v={t.peers.set} />}
      {t.scope?.map((s) => <Row key={s.key} k={s.key} v={String(s.value)} note={s.source} />)}
    </Section>

    {t.data?.length > 0 && (
      <Section title="Data used">
        {t.data.map((d) => (
          <Flex key={d.field} align="center" gap="0.5rem" py="0.2rem">
            <Box w="0.5rem" h="0.5rem" borderRadius="full" flexShrink={0} style={{ background: ink[d.status] ?? ink.other }} />
            <Text fontSize="0.72rem" fontWeight="800" color="text.primary">{d.field}</Text>
            {d.note && <Text fontSize="0.66rem" fontWeight="700" color="text.muted">{d.note}</Text>}
          </Flex>
        ))}
        <Text mt="0.25rem" fontSize="0.66rem" fontWeight="900" color="text.secondary" textTransform="uppercase" letterSpacing="0.08em">{COVERAGE_LABEL[t.coverage] ?? t.coverage}</Text>
      </Section>
    )}

    {t.clarification && (
      <Section title="Asked">
        <Text fontSize="0.76rem" fontWeight="700" color="text.primary">{t.clarification.question}</Text>
        <Text fontSize="0.68rem" fontWeight="700" color="text.muted">{t.clarification.options?.join(" · ")}</Text>
      </Section>
    )}

    <Section title="Told the audience">
      <Text fontSize="0.76rem" fontWeight="600" color="text.secondary" whiteSpace="pre-wrap">{t.reply}</Text>
    </Section>
  </Box>
);

export const FauxAiInspector = ({ traces = [] }) => {
  const [scheme] = useColorScheme();
  const ink = INKS[scheme] ?? INKS.night;
  return (
  <Box p="0.75rem">
    <Text fontSize="0.7rem" fontWeight="900" color="text.secondary" textTransform="uppercase" letterSpacing="0.14em" mb="0.6rem">Inspector</Text>
    {traces.length === 0 ? (
      <Text fontSize="0.78rem" fontWeight="700" color="text.muted">Send a message or tap a prompt. Each turn lands here with what was matched, what was decided and what data it used.</Text>
    ) : (
      traces.map((t, i) => <Turn key={t.id} t={t} latest={i === 0} ink={ink} />)
    )}
  </Box>
  );
};

export default FauxAiInspector;
