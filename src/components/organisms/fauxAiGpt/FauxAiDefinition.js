import { createContext, useContext, useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { SERIF } from "../home/gloryTeam/gloryContent";
import { teamLogo, teamShort } from "../../game/export/exportData";
import { FauxAiFit } from "./FauxAiFit";
import { pickExplosivePlays, pickSuccessRatePlays } from "./fauxAiDefinitionPlays";
import { EpaDefinitionGraphic, EpaFurtherExplanation } from "./FauxAiEpaExplanation";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI definitions: one glossary `definition`, two presentations.
//
//   FauxAiDefinitionCard    Basic (landing and browser chat): a small dictionary card in the reply. Headword,
//                           the explanation, formula and examples behind a toggle, and a way to present it.
//   FauxAiDefinitionScene   Present (the 16:9 stage): the full dictionary entry, then whatever clarifies this
//                           term. Drawn at 120rem by 67.5rem and shown with `FauxAiFit`.
//
// `definition` is the chat side's object: { id, term, explanation, formula, math, examples, source }. Optional
// fields drawn when present: pos, short, sides, origin, senses [{ def, example }], illustration, body.
//
// Rich text, written by the words side, read here:
//   **text**              emphasis: heavier, in the secondary green
//   [[term-id]]           a link to another definition, underlined; [[term-id|shown text]] to word it
//   body                  [ "a paragraph", { list: [ "a bullet", { label: "1st down", text: "**50%** of the yards to go" } ] } ]
//                         used in place of `explanation` when present; a list with labels is a tiered rule
// The markup works in `explanation`, `body`, `senses` and `examples`.
// The data is the template (AgentDesignBible 1d): a term gets a picture only when one clarifies it. Today one
// exists, `downDistanceField` for success rate (real plays from the open game on a field). Without one, the
// entry is followed by its formula and examples, set large.
// ─────────────────────────────────────────────────────────────────────────────

const POS = "var(--gg-pos)";
const NEG = "var(--gg-neg)";
const TURF = "#1F4F2B";
const TURF_NEED = "#2F6F3F";
const LOS_INK = "#3B82F6";
const GAIN_LINE = "#FACC15";
const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };
const ORD = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" };

// Pictures the UI owns, by term. A definition can name one itself with `illustration`.
const ILLUSTRATIONS = {
  "success-rate": "downDistanceField",
  "expected-points-added": "epaValue",
  "explosive-play-rate": "explosiveField",
};
const illustrationOf = (d) => (d?.illustration !== undefined ? d.illustration : ILLUSTRATIONS[d?.id] ?? null);

// Dictionary headwords are lower case, except a term built on an acronym ("EPA / Play" stays as is).
const headword = (term) => (/[A-Z]{2}/.test(String(term ?? "")) ? term : String(term ?? "").toLowerCase());
const yd = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

// The term set in italics wherever an example names it.
const WithTerm = ({ text, term }) => {
  const s = String(text ?? "");
  const i = s.toLowerCase().indexOf(String(term ?? "").toLowerCase());
  if (!term || i < 0) return s;
  return <>{s.slice(0, i)}<Box as="span" fontStyle="italic">{s.slice(i, i + term.length)}</Box>{s.slice(i + term.length)}</>;
};

// ── Rich text ──

/** Links between definitions: { has(id) → boolean, open(id), label?(id) → string }. The stage page provides it. */
export const DefinitionLinks = createContext(null);

// Emphasis in the secondary green: Shamrock on Night, Hunter on Light.
const HI_CSS = `.faux-def-hi { color: #5A9F68; } :root[data-theme="light"] .faux-def-hi { color: #3A5A40; }`;
const TOKEN = /\*\*(.+?)\*\*|\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

const RichInline = ({ text, term }) => {
  const links = useContext(DefinitionLinks);
  const s = String(text ?? "");
  const out = [];
  const re = new RegExp(TOKEN.source, "g");
  let last = 0;
  let m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(<WithTerm key={`t${last}`} text={s.slice(last, m.index)} term={term} />);
    if (m[1] != null) {
      out.push(<Box as="span" key={`e${m.index}`} className="faux-def-hi" fontWeight="900">{m[1]}</Box>);
    } else {
      const id = m[2];
      const label = m[3] ?? links?.label?.(id) ?? id.replace(/-/g, " ");
      out.push(links?.has(id)
        ? (
          <Box as="button" type="button" key={`l${m.index}`} onClick={(e) => { e.stopPropagation(); links.open(id); }} display="inline" fontSize="inherit" fontFamily="inherit" fontWeight="inherit" color="inherit" textAlign="inherit" textDecoration="underline" textDecorationColor="brand.400" textDecorationThickness="0.08em" textUnderlineOffset="0.18em" cursor="pointer" _hover={{ color: "brand.300" }}>
            {label}
          </Box>
        )
        : <Box as="span" key={`l${m.index}`}>{label}</Box>);
    }
    last = re.lastIndex;
  }
  if (last < s.length) out.push(<WithTerm key={`t${last}`} text={s.slice(last)} term={term} />);
  return <>{out}</>;
};

const hasList = (d) => (d?.body ?? []).some((b) => b && typeof b === "object" && Array.isArray(b.list));

// The definition's body: paragraphs and lists. `size` is the paragraph size in rem.
const RichBody = ({ d, size, color = "text.primary" }) => {
  const blocks = d.body?.length ? d.body : [d.explanation];
  return (
    <Flex direction="column" gap={`${size * 0.55}rem`} minW={0}>
      {blocks.map((block, i) => {
        if (block && typeof block === "object" && Array.isArray(block.list)) {
          const tiered = block.list.some((it) => it && typeof it === "object");
          return (
            <Grid key={i} templateColumns={tiered ? "max-content minmax(0, 1fr)" : "auto minmax(0, 1fr)"} columnGap={`${size * 0.7}rem`} rowGap={`${size * 0.35}rem`} alignItems="baseline" pl={`${size * 0.2}rem`}>
              {block.list.map((it, j) => (
                tiered ? (
                  <Box key={j} display="contents">
                    <Text {...heavy} fontSize={`${size}rem`} letterSpacing="0.02em" color="text.primary" whiteSpace="nowrap" style={tab}>{typeof it === "object" ? it.label : ""}</Text>
                    <Text fontFamily={SERIF} fontSize={`${size}rem`} color={color} lineHeight={1.3}><RichInline text={typeof it === "object" ? it.text : it} term={d.term} /></Text>
                  </Box>
                ) : (
                  <Box key={j} display="contents">
                    <Box w={`${size * 0.32}rem`} h={`${size * 0.32}rem`} borderRadius="full" bg="brand.400" transform={`translateY(-${size * 0.12}rem)`} />
                    <Text fontFamily={SERIF} fontSize={`${size}rem`} color={color} lineHeight={1.3}><RichInline text={it} term={d.term} /></Text>
                  </Box>
                )
              ))}
            </Grid>
          );
        }
        return <Text key={i} fontFamily={SERIF} fontSize={`${size}rem`} color={color} lineHeight={1.3}><RichInline text={block} term={d.term} /></Text>;
      })}
    </Flex>
  );
};

// ── Formula: a fraction when it has a top and a bottom, one line otherwise ──
const Formula = ({ d, size = 1.5 }) => {
  if (d.math?.num) {
    return (
      <Flex align="center" gap={`${size * 0.8}rem`} wrap="wrap">
        <Text fontFamily={SERIF} fontSize={`${size * 1.25}rem`} fontWeight="700" color="text.primary" whiteSpace="nowrap">{headword(d.term)} =</Text>
        <Box textAlign="center">
          <Text fontFamily={SERIF} fontSize={`${size}rem`} color="text.primary" lineHeight={1.2} pb={`${size * 0.2}rem`}>{d.math.num}</Text>
          <Box h="0.125rem" bg="text.primary" />
          <Text fontFamily={SERIF} fontSize={`${size}rem`} color="text.primary" lineHeight={1.2} pt={`${size * 0.2}rem`}>{d.math.den}</Text>
        </Box>
      </Flex>
    );
  }
  const line = d.math?.expr ?? d.formula;
  if (!line) return null;
  return <Text fontFamily={SERIF} fontSize={`${size * 1.15}rem`} color="text.primary" lineHeight={1.3}>{d.math?.expr ? `${headword(d.term)} = ${line}` : line}</Text>;
};

// ── Basic: the chat card ──
export const FauxAiDefinitionCard = ({ definition: d, onPresent }) => {
  const [open, setOpen] = useState(false);
  const more = Boolean(d.math || d.formula || d.examples?.length);
  return (
    <Box maxW="88%" bg="bg.card" border="1px solid" borderColor="line" borderRadius="0.5rem" px="1rem" py="0.85rem">
      <style>{HI_CSS}</style>
      <Flex align="baseline" gap="0.5rem" wrap="wrap">
        <Text fontFamily={SERIF} fontSize="1.6rem" fontWeight="700" color="text.primary" lineHeight={1}>{headword(d.term)}</Text>
        <Text fontFamily={SERIF} fontSize="0.95rem" fontWeight="700" color="brand.300">{d.pos ?? "stat"}</Text>
        {d.short && (
          <Box border="1px solid" borderColor="line.strong" borderRadius="full" px="0.55rem">
            <Text fontFamily={SERIF} fontSize="0.8rem" fontWeight="700" color="brand.200">{d.short}</Text>
          </Box>
        )}
      </Flex>
      <Box mt="0.5rem"><RichBody d={d} size={1} /></Box>
      {open && (
        <Flex direction="column" gap="0.6rem" mt="0.75rem" pt="0.75rem" borderTop="1px solid" borderColor="line">
          <Formula d={d} size={0.9} />
          {(d.examples ?? []).map((ex) => (
            <Flex key={ex}>
              <Box w="0.125rem" bg="line.strong" flexShrink={0} />
              <Text pl="0.75rem" fontFamily={SERIF} fontSize="0.9rem" color="text.secondary" lineHeight={1.35}><RichInline text={ex} term={d.term} /></Text>
            </Flex>
          ))}
        </Flex>
      )}
      {(more || onPresent) && (
        <Flex gap="0.5rem" mt="0.75rem" wrap="wrap">
          {more && (
            <Box as="button" type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} border="1px solid" borderColor="line.strong" borderRadius="0.375rem" px="0.7rem" py="0.35rem" _hover={{ borderColor: "brand.500" }}>
              <Text fontSize="0.72rem" fontWeight="900" letterSpacing="0.06em" textTransform="uppercase" color="text.secondary">{open ? "Less" : d.id === "expected-points-added" ? "How does that work?" : "Formula and examples"}</Text>
            </Box>
          )}
          {onPresent && (
            <Box as="button" type="button" onClick={() => onPresent(d)} bg="brand.500" borderRadius="0.375rem" px="0.7rem" py="0.35rem" _hover={{ bg: "brand.400" }}>
              <Text fontSize="0.72rem" fontWeight="900" letterSpacing="0.06em" textTransform="uppercase" color="white">Present</Text>
            </Box>
          )}
        </Flex>
      )}
      {d.learnMore?.length > 0 && <Box mt="0.75rem"><EpaFurtherExplanation lessons={d.learnMore} compact /></Box>}
    </Box>
  );
};

// ── Present: the entry ──
const headSize = (term) => `${Math.min(7.5, 62 / (Math.max(String(term).length, 4) * 0.55))}rem`;

const Headword = ({ d }) => (
  <Box minW={0}>
    <Flex align="baseline" gap="1.5rem" wrap="wrap">
      <Text fontFamily={SERIF} fontSize={headSize(d.term)} fontWeight="700" color="text.primary" lineHeight={0.95}>{headword(d.term)}</Text>
      <Text fontFamily={SERIF} fontSize="2.6rem" fontWeight="700" color="brand.300">{d.pos ?? "stat"}</Text>
    </Flex>
    {d.short && (
      <Flex mt="1rem">
        <Box border="0.0625rem solid" borderColor="line.strong" borderRadius="full" px="1.1rem" py="0.1rem">
          <Text fontFamily={SERIF} fontSize="1.75rem" fontWeight="700" color="brand.200">{d.short}</Text>
        </Box>
      </Flex>
    )}
    {d.sides && (
      <Flex align="center" gap="0.9rem" mt="0.85rem" wrap="wrap">
        <Box bg="bg.raised" borderRadius="0.25rem" px="0.7rem" py="0.15rem">
          <Text fontFamily={SERIF} fontSize="1.25rem" fontWeight="700" color="text.secondary">sides</Text>
        </Box>
        <Text fontFamily={SERIF} fontSize="1.6rem" fontWeight="700" color="text.primary">{d.sides}</Text>
      </Flex>
    )}
    {d.origin && <Text fontFamily={SERIF} fontStyle="italic" fontSize="1.2rem" color="text.muted" mt="0.9rem">Origin: {d.origin}</Text>}
  </Box>
);

// One meaning: the body (paragraphs and lists). Several: lettered senses, each with its example.
const Senses = ({ d }) => {
  if (!d.senses?.length) return <RichBody d={d} size={hasList(d) ? 2.1 : 2.5} />;
  return (
    <Flex direction="column" gap="1.5rem" minW={0}>
      {d.senses.map((s, i) => (
        <Box key={s.def}>
          <Text fontFamily={SERIF} fontSize="2.1rem" color="text.primary" lineHeight={1.25}>
            {d.senses.length > 1 && <Box as="span" fontWeight="900" mr="0.75rem">{"abc"[i]} :</Box>}
            <RichInline text={s.def} term={d.term} />
          </Text>
          {s.example && (
            <Flex mt="0.5rem" ml="0.25rem">
              <Box w="0.125rem" bg="line.strong" flexShrink={0} />
              <Text pl="1rem" fontFamily={SERIF} fontSize="1.6rem" color="text.secondary" lineHeight={1.3}><RichInline text={s.example} term={d.term} /></Text>
            </Flex>
          )}
        </Box>
      ))}
    </Flex>
  );
};

// ── Success rate: the rule, then real plays on a field ──
// The down leads, as big as its share; under them, a down and distance and the yards it needs.
const RULE = [
  { down: "1st", share: "50%", dd: "1st & 10", needs: "5" },
  { down: "2nd", share: "70%", dd: "2nd & 10", needs: "7" },
  { down: "3rd/4th", share: "100%", dd: "3rd & 4", needs: "4" },
];

const Field = ({ p, lo, hi }) => {
  const at = (y) => `${((y - lo) / (hi - lo)) * 100}%`;
  const ink = p.success ? POS : NEG;
  return (
    <Box position="relative" h="100%" bg={TURF} borderRadius="0.375rem" overflow="hidden">
      {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((y) => (
        <Box key={y} position="absolute" left={at(y)} bottom={0} w="0.0625rem" h={y % 5 === 0 ? "100%" : "18%"} bg="rgba(255,255,255,0.18)" />
      ))}
      <Box position="absolute" top={0} bottom={0} left={at(0)} style={{ width: `calc(${at(p.need)} - ${at(0)})` }} bg={TURF_NEED} />
      <Box position="absolute" top={0} bottom={0} left={at(p.need)} borderLeft="0.1875rem dashed white" />
      <Text position="absolute" top="0.35rem" {...(p.need > (hi - lo) * 0.55 + lo ? { right: `calc(100% - ${at(p.need)})`, mr: "0.45rem" } : { left: at(p.need), ml: "0.45rem" })} {...heavy} fontSize="0.95rem" color="white" letterSpacing="0.06em" whiteSpace="nowrap">NEEDS {yd(p.need)}</Text>
      <Box position="absolute" top={0} bottom={0} left={at(p.distance)} w="0.25rem" ml="-0.125rem" bg={GAIN_LINE} />
      <Box position="absolute" top={0} bottom={0} left={at(0)} w="0.25rem" ml="-0.125rem" bg={LOS_INK} />
      {p.gained > 0 && <Box position="absolute" top="62%" left={at(0)} h="0.75rem" style={{ width: `calc(${at(p.gained)} - ${at(0)})` }} bg={ink} borderRadius="full" transform="translateY(-50%)" />}
      <Box position="absolute" top="62%" left={at(p.gained)} w={0} h={0} transform="translate(-30%, -50%)" borderTop="0.9rem solid transparent" borderBottom="0.9rem solid transparent" borderLeft="1.2rem solid" borderLeftColor={ink} />
    </Box>
  );
};

const PlayRow = ({ p, lo, hi }) => {
  const short = Math.round((p.need - p.gained) * 10) / 10;
  const ink = p.success ? POS : NEG;
  return (
    <Grid templateColumns="18.5rem minmax(0, 1fr) 17.5rem" columnGap="1.75rem" alignItems="center" minH={0}>
      <Box minW={0}>
        <Text {...heavy} fontSize="2.4rem" color="text.primary" lineHeight={1} whiteSpace="nowrap" style={tab}>{ORD[p.down]} &amp; {p.distance}</Text>
        <Flex align="center" gap="0.5rem" mt="0.4rem">
          <Image src={teamLogo(p.team)} alt="" w="1.4rem" h="1.4rem" objectFit="contain" />
          <Text {...heavy} fontSize="0.95rem" letterSpacing="0.06em" color="text.secondary" whiteSpace="nowrap">{teamShort(p.team)} · {p.when}</Text>
        </Flex>
        <Text fontSize="1.18rem" fontWeight="800" color="text.primary" mt="0.25rem" lineHeight={1.2}>{p.who}</Text>
      </Box>
      <Box h="4.75rem"><Field p={p} lo={lo} hi={hi} /></Box>
      <Box textAlign="right">
        <Text {...heavy} fontSize="2.4rem" color={ink} lineHeight={1} whiteSpace="nowrap" style={tab}>+{p.gained} yds</Text>
        <Text {...heavy} fontSize="1.15rem" letterSpacing="0.08em" color={ink} mt="0.3rem" textTransform="uppercase">
          {p.success ? "Success" : `Failed · ${yd(short)} short`}
        </Text>
        <Text fontSize="1rem" fontWeight="800" color="text.secondary" mt="0.2rem" whiteSpace="nowrap" style={tab}>
          Needed {yd(p.need)} · Gained {p.gained}
        </Text>
      </Box>
    </Grid>
  );
};

const DownDistanceField = ({ d, game }) => {
  const plays = useMemo(() => pickSuccessRatePlays(game), [game]);
  // One yard scale for every play, so they read against each other.
  const lo = -3;
  const hi = Math.max(17, ...plays.map((p) => Math.max(p.distance, p.gained) + 2));
  // When the words already list the rule by down, the picture keeps only the formula.
  const rule = hasList(d) ? [] : RULE;
  return (
    <>
      <Grid templateColumns={rule.length ? "minmax(0, 1.15fr) repeat(3, minmax(0, 1fr))" : "minmax(0, 1fr)"} borderTop="0.0625rem solid" borderBottom="0.0625rem solid" borderColor="line" py="1.5rem" columnGap="2.5rem" alignItems="center">
        <Formula d={d} />
        {rule.map((r) => (
          <Box key={r.down} borderLeft="0.0625rem solid" borderColor="line" pl="2rem" minW={0}>
            <Flex align="baseline" justify="space-between" gap="0.75rem">
              <Flex align="baseline" gap="0.4rem" minW={0}>
                <Text {...heavy} fontSize={r.down.length > 4 ? "2.5rem" : "3.25rem"} color="text.primary" lineHeight={1} whiteSpace="nowrap">{r.down}</Text>
                <Text {...heavy} fontSize="1.2rem" letterSpacing="0.08em" textTransform="uppercase" color="text.secondary">down</Text>
              </Flex>
              <Text {...heavy} className="faux-def-hi" fontSize="3.1rem" lineHeight={1} flexShrink={0} style={tab}>{r.share}</Text>
            </Flex>
            <Text {...heavy} fontSize="1rem" letterSpacing="0.1em" textTransform="uppercase" color="text.muted" mt="0.4rem" textAlign="right">of the yards to go</Text>
            <Flex align="baseline" gap="0.75rem" mt="0.9rem" bg="bg.secondary" border="0.0625rem solid" borderColor="line" borderRadius="0.375rem" px="0.9rem" py="0.45rem" w="fit-content">
              <Text {...heavy} fontSize="1.9rem" color="text.primary" lineHeight={1} whiteSpace="nowrap" style={tab}>{r.dd}</Text>
              <Text {...heavy} fontSize="1rem" letterSpacing="0.1em" textTransform="uppercase" color="text.muted">needs</Text>
              <Text {...heavy} className="faux-def-hi" fontSize="1.9rem" lineHeight={1} style={tab}>{r.needs}</Text>
            </Flex>
          </Box>
        ))}
      </Grid>
      {plays.length > 0 && (
        <Grid flex="1" minH={0} templateRows={`repeat(${plays.length}, minmax(0, 1fr))`} rowGap="1rem">
          {plays.map((p) => <PlayRow key={p.id} p={p} lo={lo} hi={hi} />)}
        </Grid>
      )}
    </>
  );
};

// ── Explosive play rate: 12+ yd run / 16+ yd pass rule, then real plays from the open game ──
const EXPLOSIVE_RULES = [
  { kind: "Run", threshold: "12+ yds", detail: "Any rush gaining 12 or more yards" },
  { kind: "Pass", threshold: "16+ yds", detail: "Any completion gaining 16 or more yards" },
];

const ExplosivePlayBar = ({ p, hi }) => {
  const at = (y) => `${(Math.min(y, hi) / hi) * 100}%`;
  const ink = p.explosive ? POS : NEG;
  return (
    <Box position="relative" h="100%" bg={TURF} borderRadius="0.25rem" overflow="hidden">
      {Array.from({ length: Math.floor(hi / 5) + 1 }, (_, i) => i * 5).map((y) => (
        <Box key={y} position="absolute" left={at(y)} bottom={0} w="0.0625rem" h={y % 10 === 0 ? "100%" : "22%"} bg="rgba(255,255,255,0.18)" />
      ))}
      <Box position="absolute" top={0} bottom={0} left="0%" style={{ width: at(p.need) }} bg={TURF_NEED} />
      <Box position="absolute" top={0} bottom={0} left={at(p.need)} borderLeft="0.1875rem dashed white" />
      <Text position="absolute" top="0.35rem" left={at(p.need)} ml="0.45rem" {...heavy} fontSize="0.95rem" color="white" letterSpacing="0.06em" whiteSpace="nowrap">
        NEEDS {p.need}+
      </Text>
      <Box position="absolute" top={0} bottom={0} left="0%" w="0.25rem" bg={LOS_INK} />
      <Box position="absolute" top="64%" left="0%" h="0.75rem" style={{ width: at(p.gained) }} bg={ink} borderRadius="full" transform="translateY(-50%)" />
      <Box position="absolute" top="64%" left={at(p.gained)} w={0} h={0} transform="translate(-40%, -50%)" borderTop="0.85rem solid transparent" borderBottom="0.85rem solid transparent" borderLeft="1.15rem solid" borderLeftColor={ink} />
    </Box>
  );
};

const ExplosiveField = ({ d, game }) => {
  const plays = useMemo(() => pickExplosivePlays(game), [game]);
  const hi = Math.max(24, ...plays.map((p) => Math.min(p.gained + 4, 55)));
  return (
    <>
      <Grid templateColumns="minmax(0, 1.15fr) repeat(2, minmax(0, 1fr))" borderTop="0.0625rem solid" borderBottom="0.0625rem solid" borderColor="line" py="1.5rem" columnGap="2.5rem" alignItems="center">
        <Formula d={d} />
        {EXPLOSIVE_RULES.map((r) => (
          <Box key={r.kind} borderLeft="0.0625rem solid" borderColor="line" pl="2rem" minW={0}>
            <Flex align="baseline" justify="space-between" gap="1rem">
              <Text {...heavy} fontSize="3rem" color="text.primary" lineHeight={1} textTransform="uppercase">{r.kind}</Text>
              <Text {...heavy} className="faux-def-hi" fontSize="3rem" lineHeight={1} style={tab}>{r.threshold}</Text>
            </Flex>
            <Text fontSize="1.15rem" fontWeight="800" color="text.secondary" mt="0.6rem">{r.detail}</Text>
          </Box>
        ))}
      </Grid>
      {plays.length > 0 ? (
        <Grid flex="1" minH={0} templateRows={`repeat(${plays.length}, minmax(0, 1fr))`} rowGap="1rem">
          {plays.map((p) => {
            const ink = p.explosive ? POS : NEG;
            const short = p.need - p.gained;
            return (
              <Grid key={p.id} templateColumns="18.5rem minmax(0, 1fr) 17.5rem" columnGap="1.75rem" alignItems="center" minH={0}>
                <Box minW={0}>
                  <Text {...heavy} fontSize="2.2rem" color="text.primary" lineHeight={1} textTransform="uppercase">{p.type === "PASS" ? "Pass play" : "Run play"}</Text>
                  <Flex align="center" gap="0.5rem" mt="0.4rem">
                    <Image src={teamLogo(p.team)} alt="" w="1.4rem" h="1.4rem" objectFit="contain" />
                    <Text {...heavy} fontSize="0.95rem" letterSpacing="0.06em" color="text.secondary" whiteSpace="nowrap">{teamShort(p.team)} · {p.when}</Text>
                  </Flex>
                  <Text fontSize="1.18rem" fontWeight="800" color="text.primary" mt="0.25rem" lineHeight={1.2}>{p.who}</Text>
                </Box>
                <Box h="4.75rem"><ExplosivePlayBar p={p} hi={hi} /></Box>
                <Box textAlign="right">
                  <Text {...heavy} fontSize="2.4rem" color={ink} lineHeight={1} whiteSpace="nowrap" style={tab}>+{p.gained} yds</Text>
                  <Text {...heavy} fontSize="1.15rem" letterSpacing="0.08em" color={ink} mt="0.3rem" textTransform="uppercase">
                    {p.explosive ? "Explosive" : `Not explosive · ${short} short`}
                  </Text>
                  <Text fontSize="1rem" fontWeight="800" color="text.secondary" mt="0.2rem" whiteSpace="nowrap" style={tab}>
                    Needed {p.need}+ · Gained {p.gained}
                  </Text>
                </Box>
              </Grid>
            );
          })}
        </Grid>
      ) : (
        <FormulaAndExamples d={d} />
      )}
    </>
  );
};

// ── No picture: the formula and the examples, set large ──
const FormulaAndExamples = ({ d }) => (
  <Flex direction="column" flex="1" minH={0} justify="center" gap="2.25rem" borderTop="0.0625rem solid" borderColor="line" pt="2.25rem">
    <Formula d={d} size={2} />
    {(d.examples ?? []).length > 0 && (
      <Flex direction="column" gap="1.25rem">
        {d.examples.map((ex) => (
          <Flex key={ex}>
            <Box w="0.1875rem" bg="line.strong" flexShrink={0} />
            <Text pl="1.25rem" fontFamily={SERIF} fontSize={d.examples.length > 2 ? "1.9rem" : "2.3rem"} color="text.secondary" lineHeight={1.3}><RichInline text={ex} term={d.term} /></Text>
          </Flex>
        ))}
      </Flex>
    )}
  </Flex>
);

/** The definition at stage size (120rem by 67.5rem). `game` is the published game file the plays come from. */
export const FauxAiDefinitionSlide = ({ definition: d, game }) => {
  const picture = illustrationOf(d);
  return (
    <Flex data-gg-poster="" direction="column" w="120rem" h="67.5rem" bg="bg.primary" color="text.primary" px="4rem" py="3rem" gap="2rem" overflow="hidden">
      <style>{HI_CSS}</style>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.15fr)" columnGap="4rem" alignItems="center" flex={picture ? undefined : "0 0 auto"}>
        <Headword d={d} />
        <Senses d={d} />
      </Grid>
      {picture === "downDistanceField"
        ? <DownDistanceField d={d} game={game} />
        : picture === "epaValue"
          ? <EpaDefinitionGraphic definition={d} game={game} />
          : picture === "explosiveField"
            ? <ExplosiveField d={d} game={game} />
            : <FormulaAndExamples d={d} />}
    </Flex>
  );
};

/** The stage scene: the slide as large as the frame allows, nothing cut, nothing to scroll. */
export const FauxAiDefinitionScene = ({ definition, game }) => (
  <Box position="absolute" inset={0} bg="bg.primary" overflow="hidden">
    <FauxAiFit>
      <FauxAiDefinitionSlide definition={definition} game={game} />
    </FauxAiFit>
  </Box>
);

export default FauxAiDefinitionScene;
