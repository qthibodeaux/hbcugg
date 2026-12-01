import { useRef, useState } from "react";
import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import useMountEffect from "../../../../hooks/useMountEffect";
import { ExportWordmark } from "../../../molecules/export/ExportWordmark";
import { Logo, Panel, Label, fgOf, caps, tab, nameOf, inkOf } from "../mondayRecap/recapKit";
import { teamName, teamLogo, teamMeta, contrast } from "../../../game/export/exportData";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Post Mortems: the shared parts. One tall infographic per segment of a team's season, 87.5rem
// wide like the other dives. Every number is the backend's post mortem data (parser4 zThinking/explorations/
// 2026-11-30_postmortems), copied into src/data/postmortems/{team}.json by a builder that only reshapes it. Our numbers
// are league games only (games between two of our 18). Game on Paper and SP+ appear only to color the season story,
// always with their source on them.
// ─────────────────────────────────────────────────────────────────────────────

export { Logo, Panel, Label, fgOf, caps, tab, nameOf, inkOf, teamName, teamLogo };
export const POSTER_W_REM = 87.5;
// Every page is a magazine page: 8.5 × 11.
export const PAGE_H_REM = POSTER_W_REM * (11 / 8.5);

// The page body: if its content runs taller than the page, it is laid out wider and scaled down so it fills the full
// width of the page and the full height, with no side padding: only the type gets smaller. The width and scale are
// found together (a wider layout is shorter), measured once the page is in the document and again on any resize.
const FitBody = ({ children, gap = "1.25rem" }) => {
  const outer = useRef(null);
  const inner = useRef(null);
  const [scale, setScale] = useState(1);
  useMountEffect(() => {
    const fit = () => {
      const o = outer.current, i = inner.current;
      if (!o || !i) return;
      let s = 1;
      for (let k = 0; k < 6; k += 1) {
        i.style.width = `${100 / s}%`;
        const h = i.scrollHeight;
        if (!h) return;
        const next = Math.min(1, o.clientHeight / h);
        if (Math.abs(next - s) < 0.004) { s = next; break; }
        s = next;
      }
      i.style.width = `${100 / s}%`;
      setScale((prev) => (Math.abs(prev - s) < 0.004 ? prev : s));
    };
    fit();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(fit);
    ro.observe(outer.current);
    ro.observe(inner.current);
    return () => ro.disconnect();
  });
  return (
    <Box ref={outer} flex="1" minH={0} position="relative" overflow="hidden">
      <Flex ref={inner} direction="column" gap={gap} minH="100%" style={{ width: `${100 / scale}%`, transform: scale < 1 ? `scale(${scale})` : undefined, transformOrigin: "top left" }}>
        {children}
      </Flex>
    </Box>
  );
};

// White or near black on a fill.
export const textOn = (c) => (contrast(c, "#FFFFFF") >= 3 ? "#FFFFFF" : "#111114");

// Plain labels: no dashes, "&" spelled out ("3rd & long (7+)" reads "3rd and long (7+)").
export const plain = (s) => String(s ?? "").replace(/ & /g, " and ").replace(/([A-Za-z0-9])-([A-Za-z])/g, "$1 $2").replace(/ \/ /g, " or ");
export const tidy = (v) => (v == null ? "—" : String(v).replace(/^-(?=\d)/, "−"));

export const colorsOf = (team) => teamMeta(team)?.colors ?? {};

// A number's type size, stepped down when the number is longer than its box holds (`fits` characters at the base
// size), so "57 of 108" shrinks instead of running out of its box.
export const fitRem = (base, value, fits) => {
  const n = String(value ?? "").length;
  return `${n <= fits ? base : Math.max(base * 0.55, (base * fits) / n)}rem`;
};
// The slim header's one line steps down as the team and segment get longer, so it never runs under the wordmark.
const slimSize = (text) => { const n = String(text).length; return n <= 30 ? "3.25rem" : n <= 38 ? "2.75rem" : n <= 46 ? "2.375rem" : "2rem"; };

// The frame opens big: the logo at full size on the left, the team name huge beside it, the segment under it in the
// team's color, a wash of the primary color behind, the mascot as a ghost, and a two color stripe under it all. Every
// surface comes from the poster palette, so it follows Light and Night like the rest of the poster.
export const Frame = ({ pal, innerRef, team, title, cover = false, children }) => {
  const fg = fgOf(pal);
  const c = colorsOf(team);
  const primary = c.primary ?? "#555558";
  const secondary = c.secondary ?? fg(0.4);
  // Every page after the first opens on a slim version: the logo, the name and the segment on one line.
  if (!cover) {
    return (
      <Flex ref={innerRef} direction="column" w={`${POSTER_W_REM}rem`} h={`${PAGE_H_REM}rem`} bg={pal.bg} color={pal.ink} px="2.5rem" pt="2.5rem" pb="2.75rem" gap="1.25rem" overflow="hidden">
        <Box position="relative" overflow="hidden" bg={pal.panel}>
          <Box position="absolute" inset={0} bg={`linear-gradient(110deg, ${primary}55 0%, ${primary}18 40%, transparent 70%)`} />
          <Flex position="relative" align="center" gap="1.5rem" px="1.75rem" py="1.125rem">
            <Box flexShrink={0} w="5.5rem" h="5.5rem" bgImage={`url(${teamLogo(team)})`} bgSize="contain" bgRepeat="no-repeat" bgPosition="center" />
            <Box flex="1" minW={0}>
              <Text fontSize={slimSize(`${teamName(team)} ${title}`)} fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.9} letterSpacing="-0.04em" whiteSpace="nowrap">
                {teamName(team)} <Box as="span" color={inkOf(team)}>{String(title).split("\n").join(" ")}</Box>
              </Text>
            </Box>
            <ExportWordmark ink={pal.ink} accent={pal.brand} size="1.625rem" />
          </Flex>
          <Flex position="relative" h="0.5rem"><Box flex="3" bg={primary} /><Box flex="1" bg={secondary} /></Flex>
        </Box>
        <FitBody>{children}</FitBody>
      </Flex>
    );
  }
  return (
    <Flex ref={innerRef} direction="column" w={`${POSTER_W_REM}rem`} h={`${PAGE_H_REM}rem`} bg={pal.bg} color={pal.ink} px="2.5rem" pt="2.5rem" pb="2.75rem" gap="1.25rem" overflow="hidden">
      <Box position="relative" overflow="hidden" bg={pal.panel}>
        <Box position="absolute" inset={0} bg={`linear-gradient(110deg, ${primary}55 0%, ${primary}22 45%, transparent 75%)`} />
        <Text position="absolute" right="-1rem" bottom="-2.5rem" fontSize="12rem" fontWeight="950" fontStyle="italic" color={fg(0.05)}
          textTransform="uppercase" lineHeight={1} letterSpacing="-0.05em" whiteSpace="nowrap" pointerEvents="none">{teamMeta(team)?.mascot ?? ""}</Text>
        <Flex position="relative" align="center" gap="2.5rem" px="2.5rem" pt="1.75rem" pb="1.875rem">
          <Box flexShrink={0} w="13.5rem" h="13.5rem" bgImage={`url(${teamLogo(team)})`} bgSize="contain" bgRepeat="no-repeat" bgPosition="center"
            style={{ filter: `drop-shadow(0 0.5rem 1.5rem rgba(0,0,0,${pal.shadow ?? 0.4}))` }} />
          <Box minW={0}>
            <ExportWordmark ink={pal.ink} accent={pal.brand} size="1.875rem" />
            <Text mt="1rem" fontSize="6.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.85} letterSpacing="-0.045em" whiteSpace="nowrap">{teamName(team)}</Text>
            <Text mt="0.875rem" fontSize="3rem" fontWeight="950" fontStyle="italic" color={inkOf(team)} textTransform="uppercase" lineHeight={0.95} letterSpacing="-0.02em" whiteSpace="pre-line">{title}</Text>
          </Box>
        </Flex>
        <Flex position="relative" h="0.75rem"><Box flex="3" bg={primary} /><Box flex="1" bg={secondary} /></Flex>
      </Box>
      <FitBody>{children}</FitBody>
    </Flex>
  );
};

// A colored stat tile, like the school page's KPI row: a fill, a big number, a label, and the number again as a ghost.
export const ColorTile = ({ bg, value, label, sub, ghost, h = "9.5rem" }) => {
  const ink = textOn(bg);
  return (
    <Flex position="relative" overflow="hidden" direction="column" justify="space-between" gap="0.75rem" bg={bg} color={ink} px="1.75rem" py="1.25rem" minH={h} minW={0}>
      <Text position="absolute" right="-0.5rem" bottom="-1.25rem" fontSize="6.5rem" fontWeight="950" fontStyle="italic" opacity={0.1} lineHeight={1} whiteSpace="nowrap" pointerEvents="none" {...tab}>{ghost ?? value}</Text>
      <Text position="relative" fontSize="1.0625rem" {...caps} opacity={0.85}>{label}</Text>
      <Box position="relative">
        <Text fontSize={fitRem(4.5, value, 5)} fontWeight="950" fontStyle="italic" lineHeight={0.9} letterSpacing="-0.03em" whiteSpace="nowrap" {...tab}>{value}</Text>
        {sub && <Text fontSize="1.0625rem" mt="0.5rem" fontWeight="800" opacity={0.8}>{sub}</Text>}
      </Box>
    </Flex>
  );
};

// A section header inside a poster: a bar in the team color and the name.
export const Section = ({ pal, team, children, ...rest }) => (
  <Flex align="center" gap="0.875rem" mt="0.75rem" {...rest}>
    <Box w="0.375rem" h="2.25rem" bg={inkOf(team)} />
    <Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" letterSpacing="-0.01em" lineHeight={1}>{children}</Text>
  </Flex>
);

// Where a figure came from, when it isn't ours.
export const Source = ({ pal, children }) => (
  <Box as="span" display="inline-block" px="0.5rem" py="0.125rem" borderRadius="0.25rem" border={`0.0625rem solid ${fgOf(pal)(0.3)}`}>
    <Text as="span" fontSize="0.8125rem" color={fgOf(pal)(0.7)} {...caps}>{children}</Text>
  </Box>
);

// Good ranks green, bad ranks red, the middle quiet. `of` defaults to 18.
export const rankTone = (pal, rank, of = 18) => {
  const s = ((of + 1) / 2 - rank) / ((of - 1) / 2);
  return { ink: s >= 0 ? pal.up : pal.down, strength: Math.abs(s) };
};

export const RankChip = ({ pal, r, w = "3.75rem", fs = "1.125rem" }) => {
  if (!r?.rank) return <Box w={w} flexShrink={0} />;
  const { ink, strength } = rankTone(pal, r.rank, r.of);
  return (
    <Flex position="relative" w={w} h="2.125rem" align="center" justify="center" borderRadius="0.25rem" overflow="hidden" flexShrink={0}>
      <Box position="absolute" inset={0} bg={ink} opacity={strength * 0.55 + 0.1} />
      <Text position="relative" fontSize={fs} fontWeight="950" {...tab}>{r.tie ? "T" : "#"}{r.rank}</Text>
    </Flex>
  );
};

// Eighteen slots, the team's mark at its rank: worst on the left, best on the right.
export const RankStrip = ({ pal, r, h = "1.25rem" }) => {
  const fg = fgOf(pal);
  if (!r?.rank) return <Box />;
  const of = r.of ?? 18;
  const { ink } = rankTone(pal, r.rank, of);
  return (
    <Flex gap="0.1875rem" align="center" h={h}>
      {Array.from({ length: of }, (_, i) => {
        const at = of - i === r.rank;
        return <Box key={i} flex="1" h={at ? h : "0.375rem"} borderRadius="0.125rem" bg={at ? ink : fg(0.12)} />;
      })}
    </Flex>
  );
};

// A ranked board: one row per measure with its value, the average of our 18 and where it sits among the 18.
// rows: units/drives rows ({ metric, value, rank, of, league }); `label` renames a metric.
export const Board = ({ pal, rows, label = {}, valueW = "7rem", fs = "1.25rem", showLeague = true, py = "0.625rem" }) => {
  const fg = fgOf(pal);
  const cols = `minmax(0, 1.6fr) ${valueW}${showLeague ? " 6rem" : ""} minmax(0, 1fr) 3.75rem`;
  return (
    <Box>
      <Grid templateColumns={cols} columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`} alignItems="end">
        <Box />
        <Text fontSize="0.8125rem" color={fg(0.55)} textAlign="right" {...caps}>Value</Text>
        {showLeague && <Text fontSize="0.8125rem" color={fg(0.55)} textAlign="right" {...caps}>The 18</Text>}
        <Flex justify="space-between"><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Worst</Text><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>Best</Text></Flex>
        <Text fontSize="0.8125rem" color={fg(0.55)} textAlign="center" {...caps}>Rank</Text>
      </Grid>
      {rows.map((r, i) => (
        <Grid key={r.metric + i} templateColumns={cols} columnGap="1rem" alignItems="center" py={py} borderBottom={`0.0625rem solid ${fg(0.07)}`}>
          <Text fontSize={fs} fontWeight="850" lineHeight={1.15}>{label[r.metric] ?? plain(r.metric)}</Text>
          <Text fontSize={`calc(${fs} + 0.25rem)`} fontWeight="950" textAlign="right" {...tab}>{tidy(r.value)}</Text>
          {showLeague && <Text fontSize={fs} fontWeight="700" textAlign="right" color={fg(0.55)} {...tab}>{tidy(r.league)}</Text>}
          <RankStrip pal={pal} r={r} />
          <RankChip pal={pal} r={r} />
        </Grid>
      ))}
    </Box>
  );
};

// Pick rows by metric name, in the order given.
export const pick = (rows, names) => names.map((n) => rows.find((r) => r.metric === n)).filter(Boolean);
export const find = (rows, name) => rows.find((r) => r.metric === name);

// A big number over a label.
export const Big = ({ pal, value, label, ink, size = 4, sub }) => (
  <Box minW={0}>
    <Text fontSize={fitRem(size, value, Math.round(22 / size))} fontWeight="950" fontStyle="italic" lineHeight={0.95} letterSpacing="-0.03em" color={ink ?? pal.ink} whiteSpace="nowrap" {...tab}>{value}</Text>
    <Text fontSize="1.0625rem" mt="0.5rem" lineHeight={1.2} color={fgOf(pal)(0.7)} {...caps}>{label}</Text>
    {sub && <Text fontSize="1rem" mt="0.25rem" color={fgOf(pal)(0.55)} fontWeight="700">{sub}</Text>}
  </Box>
);

// A row of big numbers in panels, each with a top bar.
export const Tiles = ({ pal, items, cols, size = 3.5 }) => (
  <Grid templateColumns={`repeat(${cols ?? items.length}, minmax(0, 1fr))`} gap="1rem">
    {items.map((t, i) => (
      <Panel key={i} pal={pal} borderTop={`0.375rem solid ${t.bar ?? fgOf(pal)(0.2)}`}>
        <Big pal={pal} value={t.value} label={t.label} ink={t.ink} size={t.size ?? size} sub={t.sub} />
        {t.r && <Box mt="0.875rem"><RankStrip pal={pal} r={t.r} /></Box>}
      </Panel>
    ))}
  </Grid>
);

// A 3x3 field grid: deep on top, short at the bottom, left to right. cells: [{ depth, lane, ... }]
// `fill(cell)` → 0..1 strength, `tone(cell)` → color, `face(cell)` → the cell's text.
const DEPTHS = ["deep", "medium", "short"];
const LANES = ["L", "M", "R"];
export const FieldGrid = ({ pal, cells, fill, tone, face, h = "6.5rem", labels = true }) => {
  const fg = fgOf(pal);
  return (
    <Grid templateColumns={`${labels ? "5.5rem " : ""}repeat(3, minmax(0, 1fr))`} gap="0.375rem">
      {labels && <Box />}
      {labels && ["Left", "Middle", "Right"].map((l) => <Text key={l} fontSize="0.8125rem" color={fg(0.55)} textAlign="center" {...caps}>{l}</Text>)}
      {DEPTHS.map((dp) => [
        labels && <Flex key={dp} align="center"><Text fontSize="0.8125rem" color={fg(0.55)} {...caps}>{dp === "medium" ? "Mid" : dp}</Text></Flex>,
        ...LANES.map((ln) => {
          const c = cells.find((x) => x.depth === dp && x.lane === ln);
          const s = c ? Math.max(0, Math.min(1, fill(c))) : 0;
          return (
            <Flex key={dp + ln} position="relative" h={h} align="center" justify="center" direction="column" borderRadius="0.25rem" overflow="hidden" bg={fg(0.05)}>
              {c && <Box position="absolute" inset={0} bg={tone(c)} opacity={0.12 + s * 0.6} />}
              <Box position="relative" textAlign="center">{c && face(c)}</Box>
            </Flex>
          );
        }),
      ])}
    </Grid>
  );
};

// W/L blocks for a record "5-2".
export const RecordBlocks = ({ pal, record, size = "1.25rem" }) => {
  const [w, l] = String(record ?? "").split("-").map(Number);
  if (!Number.isFinite(w)) return null;
  return (
    <Flex gap="0.1875rem" wrap="wrap">
      {Array.from({ length: w }, (_, i) => <Box key={`w${i}`} w={size} h={size} borderRadius="0.1875rem" bg={pal.up} />)}
      {Array.from({ length: l }, (_, i) => <Box key={`l${i}`} w={size} h={size} borderRadius="0.1875rem" bg={fgOf(pal)(0.18)} />)}
    </Flex>
  );
};

// A player's name with a small class / position / origin line.
export const Who = ({ pal, name, sub, ink, size = "1.375rem" }) => (
  <Box minW={0}>
    <Text fontSize={size} fontWeight="950" textTransform="uppercase" lineHeight={1.05} color={ink} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{name}</Text>
    {sub && <Text fontSize="0.9375rem" color={fgOf(pal)(0.6)} mt="0.25rem" {...caps}>{sub}</Text>}
  </Box>
);

// A top 10 player table: the player, a column per stat, and the bar last. cols: [{ label, get, fmt?, w? }];
// bar: { get } (the stat the bar draws, usually one of the columns). Rows come sorted; the first ten are shown.
export const PlayerTable = ({ pal, team, rows, cols, bar, sub, n = 10, fs = "1.1875rem" }) => {
  const fg = fgOf(pal);
  const ink = inkOf(team);
  const list = rows.slice(0, n);
  const max = Math.max(...list.map((r) => bar.get(r) ?? 0), 0.0001);
  const tmpl = `minmax(0, 1.5fr) ${cols.map((c) => c.w ?? "5rem").join(" ")} minmax(0, 1.3fr)`;
  const show = (c, r) => { const v = c.get(r); return v == null ? "—" : c.fmt ? c.fmt(v, r) : String(v); };
  return (
    <Box>
      <Grid templateColumns={tmpl} columnGap="0.875rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`} alignItems="end">
        <Box />
        {cols.map((c) => <Text key={c.label} fontSize="0.8125rem" color={fg(0.55)} textAlign="right" lineHeight={1.1} {...caps}>{c.label}</Text>)}
        <Box />
      </Grid>
      {list.map((r, i) => (
        <Grid key={r.player} templateColumns={tmpl} columnGap="0.875rem" alignItems="center" py="0.5rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
          <Who pal={pal} name={r.player} size="1.1875rem" sub={sub ? sub(r) : [r.pos, r.class].filter(Boolean).join(" · ")} />
          {cols.map((c) => (
            <Text key={c.label} fontSize={fs} fontWeight={c.get === bar.get ? "950" : "800"} textAlign="right" color={c.get === bar.get ? pal.ink : fg(0.85)} {...tab}>{show(c, r)}</Text>
          ))}
          <Box h="1.375rem" bg={fg(0.06)}><Box h="100%" w={`${((bar.get(r) ?? 0) / max) * 100}%`} bg={ink} opacity={i ? 0.65 : 1} /></Box>
        </Grid>
      ))}
    </Box>
  );
};

// Short class names.
export const CLASS = { Freshman: "Fr.", Sophomore: "So.", Junior: "Jr.", Senior: "Sr.", Graduate: "Gr." };
export const POS = { "Wide Receiver": "WR", "Tight End": "TE", "Running Back": "RB", Quarterback: "QB", "Defensive Line": "DL", Linebacker: "LB", Safety: "S", Cornerback: "CB", "Defensive Back": "DB" };
