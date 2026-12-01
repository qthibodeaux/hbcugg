import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { ExportWordmark } from "../../../molecules/export/ExportWordmark";
import { teamAccent, teamLogo, teamShortName } from "../../../game/export/exportData";
import DATA from "../../../../data/mondayRecap2026W10.json";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Monday Recap: the shared parts. A poster is 87.5rem wide: HBCUGG and the
// week on top, the headline on the image, then the panels. Every number is the backend's Week 10
// recap draft, copied into src/data/mondayRecap2026W10.json; nothing here computes a stat.
// ─────────────────────────────────────────────────────────────────────────────

export { DATA };
export const POSTER_W_REM = 87.5;

export const fgOf = (pal) => (a) => `rgba(${pal.fg}, ${a})`;
export const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
export const tab = { fontVariantNumeric: "tabular-nums" };

export const pct1 = (v) => (v == null ? "—" : v === 0 ? "0%" : `${(v * 100).toFixed(1)}%`);
export const pct0 = (v) => (v == null ? "—" : `${Math.round(v * 100)}%`);
export const epa = (v) => (v == null ? "—" : `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}`);
export const nameOf = (id) => teamShortName(id);
export const inkOf = (id) => teamAccent(id);

export const Logo = ({ id, size = 2.5 }) => (
  <Image src={teamLogo(id)} alt="" w={`${size}rem`} h={`${size}rem`} objectFit="contain" flexShrink={0} />
);

// The frame: wordmark and week on top, the headline ("plain | accent") under it, then the body.
export const Frame = ({ pal, innerRef, headline, children }) => {
  const fg = fgOf(pal);
  const [plain, accent] = String(headline ?? "").split("|").map((t) => t.trim());
  return (
    <Flex ref={innerRef} direction="column" w={`${POSTER_W_REM}rem`} bg={pal.bg} color={pal.ink} px="3.5rem" pt="2.25rem" pb="2.75rem" gap="1.5rem" overflow="hidden">
      <Flex align="center" justify="space-between" pb="1rem" borderBottom={`0.0625rem solid ${fg(0.12)}`}>
        <ExportWordmark ink={pal.ink} accent={pal.brand} size="2.125rem" />
        <Text fontSize="1.125rem" color={pal.orange} {...caps}>{DATA.season} · Week {DATA.week} · Monday Recap</Text>
      </Flex>
      <Text fontSize="5rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.92} letterSpacing="-0.04em">
        {plain}{accent && <Box as="span" color={pal.brand}> {accent}</Box>}
      </Text>
      {children}
    </Flex>
  );
};

export const Panel = ({ pal, children, ...rest }) => (
  <Flex direction="column" bg={pal.panel} px="1.75rem" py="1.5rem" minW={0} {...rest}>{children}</Flex>
);

export const Label = ({ pal, children, ...rest }) => (
  <Text fontSize="1.125rem" color={pal.orange} {...caps} {...rest}>{children}</Text>
);

// A big number over its label.
export const Big = ({ pal, value, label, ink, size = 4.5 }) => (
  <Box minW={0}>
    <Text fontSize={`${size}rem`} fontWeight="950" fontStyle="italic" lineHeight={0.95} letterSpacing="-0.03em" color={ink ?? pal.ink} {...tab} whiteSpace="nowrap">{value}</Text>
    <Text fontSize="1.125rem" mt="0.5rem" lineHeight={1.15} color={fgOf(pal)(0.65)} {...caps}>{label}</Text>
  </Box>
);

// A player (or team) line: the name in caps over the line in plain type.
export const Line = ({ pal, name, line, id }) => (
  <Flex align="center" gap="0.875rem" minW={0}>
    {id && <Logo id={id} size={2.25} />}
    <Box minW={0}>
      <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05}>{name}</Text>
      <Text fontSize="1.25rem" fontWeight="700" mt="0.25rem" color={fgOf(pal)(0.75)} lineHeight={1.25}>{line}</Text>
    </Box>
  </Flex>
);

// The race table: each team's chance at first place, last week's as a faint bar and this week's in
// the team's color on top of it, with the record and what's left to play.
export const RaceBoard = ({ pal, rows, overall = false, streak = false }) => {
  const fg = fgOf(pal);
  const cols = `minmax(0, 1.25fr) 6rem ${overall ? "6.5rem " : ""}${streak ? "5rem " : ""}minmax(0, 2.2fr) minmax(0, 1.35fr)`;
  const head = (t, align = "left") => <Text fontSize="0.9375rem" color={fg(0.55)} textAlign={align} {...caps}>{t}</Text>;
  return (
    <Box>
      <Grid templateColumns={cols} columnGap="1.5rem" pb="0.625rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
        {head("")}{head("Conf", "center")}{overall && head("Overall", "center")}{streak && head("Streak", "center")}
        {head("Chance at 1st, before → after")}{head("Left to play")}
      </Grid>
      {rows.map((r) => (
        <Grid key={r.id} templateColumns={cols} columnGap="1.5rem" alignItems="center" minH="5.5rem" py="0.75rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
          <Flex align="center" gap="1rem" minW={0}>
            <Logo id={r.id} size={3} />
            <Text fontSize="2rem" fontWeight="950" textTransform="uppercase" lineHeight={1} whiteSpace="nowrap">{nameOf(r.id)}</Text>
          </Flex>
          <Text fontSize="1.75rem" fontWeight="950" textAlign="center" {...tab}>{r.conf}</Text>
          {overall && <Text fontSize="1.5rem" fontWeight="800" textAlign="center" color={fg(0.7)} {...tab}>{r.overall}</Text>}
          {streak && <Text fontSize="1.5rem" fontWeight="900" textAlign="center" color={r.streak ? pal.up : fg(0.4)}>{r.streak ?? "—"}</Text>}
          <Box minW={0}>
            <Flex align="baseline" gap="0.625rem" mb="0.5rem">
              <Text fontSize="1.25rem" fontWeight="800" color={fg(0.5)} {...tab}>{pct1(r.before)} →</Text>
              <Text fontSize="2rem" fontWeight="950" color={r.after > r.before ? pal.up : r.after < r.before ? pal.down : pal.ink} {...tab}>{pct1(r.after)}</Text>
              {r.controls && <Text fontSize="0.9375rem" color={pal.brand} {...caps}>Controls its destiny</Text>}
            </Flex>
            <Box position="relative" h="0.875rem" bg={fg(0.08)} borderRadius="full" overflow="hidden">
              <Box position="absolute" left={0} top={0} bottom={0} w={`${r.before * 100}%`} bg={fg(0.22)} borderRadius="full" />
              <Box position="absolute" left={0} top="0.1875rem" bottom="0.1875rem" w={`${r.after * 100}%`} bg={inkOf(r.id)} borderRadius="full" />
            </Box>
          </Box>
          <Text fontSize="1.25rem" fontWeight="800" color={fg(0.75)} lineHeight={1.3}>{r.left.length ? r.left.join(" · ") : "—"}</Text>
        </Grid>
      ))}
    </Box>
  );
};
