import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { ExportWordmark } from "../../../molecules/export/ExportWordmark";
import { Logo, Panel, Label, Big, fgOf, caps, tab, nameOf, inkOf } from "../mondayRecap/recapKit";
import DATA from "../../../../data/specialTeamsDive2026W10.json";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Special Teams: the shared parts. Posters are 87.5rem wide like the Monday Recap.
// Every number is the backend's special teams deep dive (special_teams_2026_w10.json, 999-frontendfeedback
// 11 13), copied into src/data/specialTeamsDive2026W10.json with our team ids filled in. The two "derived"
// figures in that copy (the league make rate by distance, the league fielded start) are sums of the file's
// own rows and match the backend's tidbits.
// ─────────────────────────────────────────────────────────────────────────────

export { DATA, Logo, Panel, Label, Big, fgOf, caps, tab, nameOf, inkOf };
export const POSTER_W_REM = 87.5;

// Our team names win over anything typed or sent by the backend: "Bethune", never "B-CU" or "BCU".
const ABBR = {
  ALCN: "swacalc", AAMU: "swacaamu", ASU: "swacasu", BCU: "swacbcu", "B-CU": "swacbcu", FAMU: "swacfamu", GSU: "swacgsu", JSU: "swacjsu", "J-State": "swacjsu", MVSU: "swacmvsu", PVAMU: "swacpvamu",
  SU: "swacsu", TSU: "swactsu", UAPB: "swacuapb", DSU: "meacdsu", "Del State": "meacdsu", HU: "meachu", MSU: "meacmsu", NCCU: "meacnccu", "NC Central": "meacnccu", NSU: "meacnsu", SCSU: "meacscsu",
  "Bama State": "swacasu", "SC State": "meacscsu", Howard: "meachu", Morgan: "meacmsu", Norfolk: "meacnsu", Southern: "swacsu", Grambling: "swacgsu", Alcorn: "swacalc",
};
export const ourTeam = (label) => (ABBR[label] ? nameOf(ABBR[label]) : label);
// Swaps team abbreviations inside a sentence for our names.
const ABBR_RE = new RegExp("(?<![A-Za-z-])(B-CU|ALCN|AAMU|ASU|BCU|FAMU|GSU|JSU|MVSU|PVAMU|SU|TSU|UAPB|DSU|HU|MSU|NCCU|NSU|SCSU)(?![A-Za-z-])", "g");
export const names = (text) => (typeof text === "string" ? text.replace(ABBR_RE, (m) => nameOf(ABBR[m])) : text);

export const dash = "—";
export const f1 = (v) => (v == null ? dash : Number(v).toFixed(1));
export const f2 = (v) => (v == null ? dash : Number(v).toFixed(2));
export const f3 = (v) => (v == null ? dash : Number(v).toFixed(3));
export const int = (v) => (v == null ? dash : String(Math.round(v)));
export const sg1 = (v) => (v == null ? dash : `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}`);
export const sg2 = (v) => (v == null ? dash : `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(2)}`);
export const sg3 = (v) => (v == null ? dash : `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(3)}`);
export const p0 = (v) => (v == null ? dash : `${Math.round(v * 100)}%`);
export const p1 = (v) => (v == null ? dash : `${(v * 100).toFixed(1)}%`);
// Where a drive began, in the receiving team's own frame: 59 is the punting team's 41.
export const startLabel = (v) => (v == null ? dash : v > 50 ? `Opp ${Math.round(100 - v)}` : `Own ${Math.round(v)}`);
export const clock = (c) => (c === "15:00" ? "Q start" : c);
export const sum = (rows, get) => rows.reduce((s, r) => s + (get(r) ?? 0), 0);

const SUBJECT_LABEL = { fg: "Field Goals", ko: "Kickoff Coverage", kr: "Kick Return", punt: "Punting", pcov: "Punt Coverage", pret: "Punt Return", all: "All Units" };

// The frame: wordmark and week on top, the headline ("plain | accent") under it, then the body.
export const Frame = ({ pal, innerRef, headline, group, tag, headInk, children }) => {
  const fg = fgOf(pal);
  // A string headline is "plain | accent"; a node is drawn as given (team colored scores, for one).
  const node = headline != null && typeof headline !== "string";
  const [plain, accent] = node ? [] : String(headline ?? "").split("|").map((t) => t.trim());
  return (
    <Flex ref={innerRef} direction="column" w={`${POSTER_W_REM}rem`} bg={pal.bg} color={pal.ink} px="3.5rem" pt="2.25rem" pb="2.75rem" gap="1.5rem" overflow="hidden">
      <Flex align="center" justify="space-between" pb="1rem" borderBottom={`0.0625rem solid ${fg(0.12)}`}>
        <ExportWordmark ink={pal.ink} accent={pal.brand} size="2.125rem" />
        <Text fontSize="1.125rem" color={pal.orange} {...caps}>{tag ?? `${DATA.season} · Week ${DATA.week} · Special Teams · ${SUBJECT_LABEL[group]}`}</Text>
      </Flex>
      <Text fontSize="5rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.92} letterSpacing="-0.04em" whiteSpace="pre-line">
        {node ? headline : <>{plain}{accent && <Box as="span" color={headInk ?? pal.brand}> {accent}</Box>}</>}
      </Text>
      {children}
    </Flex>
  );
};

// A row of big numbers. items: [{ value, label, ink }]
export const Tiles = ({ pal, items, cols, size = 4.5, ...rest }) => (
  <Panel pal={pal} {...rest}>
    <Grid templateColumns={`repeat(${cols ?? items.length}, minmax(0, 1fr))`} columnGap="1.75rem" rowGap="1.5rem">
      {items.map((t, i) => <Big key={i} pal={pal} value={t.value} label={names(t.label)} ink={t.ink} size={size} />)}
    </Grid>
  </Panel>
);

// A short card: a number, then a line of what it is.
export const Fact = ({ pal, value, text, ink, tone }) => (
  <Panel pal={pal} borderTop={`0.375rem solid ${tone ?? pal.brand}`} gap="0.5rem">
    <Text fontSize="3.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={ink ?? pal.ink} {...tab}>{value}</Text>
    <Text fontSize="1.375rem" fontWeight="800" lineHeight={1.3} color={fgOf(pal)(0.85)}>{names(text)}</Text>
  </Panel>
);

// Long team names (Texas Southern, Prairie View) step down a size so they fit.
const teamSize = (n) => { const l = String(n ?? "").length; return l <= 10 ? "1.625rem" : l <= 12 ? "1.4375rem" : "1.25rem"; };

export const TeamLead = (pal) => (r, i) => (
  <Flex align="center" gap="0.875rem" minW={0}>
    <Text w="1.75rem" fontSize="1.125rem" fontWeight="900" color={fgOf(pal)(0.45)} textAlign="right" {...tab}>{i + 1}</Text>
    <Logo id={r.id} size={2.25} />
    <Text fontSize={teamSize(nameOf(r.id))} fontWeight="950" textTransform="uppercase" lineHeight={1} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis" minW={0}>{nameOf(r.id)}</Text>
  </Flex>
);

// Long names step down a size so the whole name fits in a board's first column.
const nameSize = (n) => { const l = String(n ?? "").length; return l <= 12 ? "1.375rem" : l <= 15 ? "1.1875rem" : l <= 18 ? "1.0625rem" : "0.9375rem"; };

export const PersonLead = (pal) => (r, i) => (
  <Flex align="center" gap="0.875rem" minW={0}>
    <Text w="1.75rem" fontSize="1.125rem" fontWeight="900" color={fgOf(pal)(0.45)} textAlign="right" {...tab}>{i + 1}</Text>
    <Logo id={r.id} size={2.25} />
    <Box minW={0}>
      <Text fontSize={nameSize(r.name)} fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{r.name}</Text>
      <Text fontSize="0.9375rem" fontWeight="800" color={inkOf(r.id)} lineHeight={1.1} {...caps}>{nameOf(r.id)}</Text>
    </Box>
  </Flex>
);

// A ranked table. cols: { h, w, v(row), f(value), hl: "max" | "min", heat: "max" | "min", bar: "pos" | "div", max, ink(row), align, node(row) }
// `grid` draws column lines; a `heat` column shades each cell green to red by where it sits in the column
// (heat: "max" means higher is better). `leaders`: the rows are already the best in the league, so a heat column runs
// from plain (lowest shown) to a deep green (best) and never goes red.
export const Board = ({ pal, rows, cols, lead, leadW = "minmax(0, 1.9fr)", leadH = "", rowH = "3.75rem", fs = "1.5rem", gap = "1rem", headFs = "0.9375rem", grid = false, leaders = false }) => {
  const fg = fgOf(pal);
  const tpl = `${leadW} ${cols.map((c) => c.w ?? "6rem").join(" ")}`;
  const best = cols.map((c) => {
    if (!c.hl) return null;
    const vals = rows.map((r) => c.v(r)).filter((v) => typeof v === "number");
    return vals.length ? (c.hl === "max" ? Math.max(...vals) : Math.min(...vals)) : null;
  });
  const barMax = cols.map((c) => (c.bar ? c.max ?? Math.max(...rows.map((r) => Math.abs(c.v(r) ?? 0)), 0.0001) : null));
  const head = (t, align) => <Text fontSize={headFs} lineHeight={1.15} color={fg(0.55)} textAlign={align} {...caps}>{t}</Text>;
  const range = cols.map((c) => {
    if (!c.heat) return null;
    const vals = rows.map((r) => c.v(r)).filter((v) => typeof v === "number" && !Number.isNaN(v));
    return vals.length ? [Math.min(...vals), Math.max(...vals)] : null;
  });
  // -1 (worst in the column) to +1 (best).
  const score = (ci, v) => {
    const g = range[ci];
    if (!g || typeof v !== "number" || g[1] === g[0]) return 0;
    const t = (v - g[0]) / (g[1] - g[0]);
    const good = cols[ci].heat === "min" ? 1 - t : t;
    return leaders ? good : good * 2 - 1;
  };
  // Green alone carries a leaders board, so it runs deeper, and steeper near the top so the best stand apart. Night's
  // green is bright under white numbers, so it stops sooner.
  const heatAlpha = (sc) => (leaders ? Math.abs(sc) ** 1.35 * (pal.ink === "#FFFFFF" ? 0.46 : 0.72) : Math.abs(sc) * 0.32);
  const line = `0.0625rem solid ${fg(0.1)}`;
  const wrap = (ci, content, sc = 0) => (
    <Flex key={ci} position="relative" align="center" justify={(cols[ci].align ?? "right") === "right" ? "flex-end" : cols[ci].align === "center" ? "center" : "flex-start"} px="0.5rem" borderLeft={line} minW={0}>
      {sc !== 0 && <Box position="absolute" inset={0} bg={sc > 0 ? pal.up : pal.down} opacity={heatAlpha(sc)} />}
      <Box position="relative" w={cols[ci].bar || cols[ci].node ? "100%" : "auto"}>{content}</Box>
    </Flex>
  );
  return (
    <Box>
      <Grid templateColumns={tpl} columnGap={grid ? 0 : gap} alignItems={grid ? "stretch" : "end"} pb={grid ? 0 : "0.625rem"} borderBottom={`0.0625rem solid ${fg(0.14)}`}>
        {head(leadH)}
        {cols.map((c, i) => (grid
          ? <Flex key={i} align="flex-end" justify="flex-end" px="0.5rem" pb="0.625rem" borderLeft={line}><Box w="100%">{head(c.h, c.align ?? "right")}</Box></Flex>
          : <Box key={i}>{head(c.h, c.align ?? "right")}</Box>))}
      </Grid>
      {rows.map((r, ri) => (
        <Grid key={ri} templateColumns={tpl} columnGap={grid ? 0 : gap} alignItems={grid ? "stretch" : "center"} minH={rowH} borderBottom={`0.0625rem solid ${fg(grid ? 0.1 : 0.07)}`}>
          {lead(r, ri)}
          {cols.map((c, ci) => {
            const v = c.v ? c.v(r) : null;
            const isBest = best[ci] != null && v === best[ci];
            const txt = c.node ? null : v == null || (typeof v === "number" && Number.isNaN(v)) ? dash : c.f ? c.f(v) : String(v);
            if (c.node) return grid ? wrap(ci, c.node(r), c.heat ? score(ci, v) : 0) : <Box key={ci}>{c.node(r)}</Box>;
            if (c.bar && typeof v === "number") {
              const w = Math.min(100, (Math.abs(v) / barMax[ci]) * (c.bar === "div" ? 50 : 100));
              const ink = c.ink ? c.ink(r) : c.bar === "div" ? (v >= 0 ? pal.up : pal.down) : pal.brand;
              const barEl = (
                <Box key={ci} position="relative" h="2.25rem" bg={fg(0.06)} borderRadius="0.25rem" overflow="hidden">
                  {c.bar === "div" ? (
                    <Box position="absolute" top={0} bottom={0} left={v >= 0 ? "50%" : `${50 - w}%`} w={`${w}%`} bg={ink} opacity={0.85} />
                  ) : (
                    <Box position="absolute" top={0} bottom={0} left={0} w={`${w}%`} bg={ink} opacity={0.85} />
                  )}
                  {c.bar === "div" ? (
                    <Text position="absolute" top="50%" transform="translateY(-50%)" {...(v >= 0 ? { right: "calc(50% + 0.625rem)" } : { left: "calc(50% + 0.625rem)" })}
                      fontSize="1.25rem" fontWeight="950" color={pal.ink} whiteSpace="nowrap" {...tab}>{txt}</Text>
                  ) : (
                    <Text position="absolute" left="0.625rem" right="0.625rem" top="50%" transform="translateY(-50%)" fontSize="1.25rem" fontWeight="950" textAlign="left"
                      style={{ textShadow: "0 0 0.25rem rgba(0,0,0,0.55)" }} color="#FFFFFF" {...tab}>{txt}</Text>
                  )}
                </Box>
              );
              return grid ? wrap(ci, barEl) : barEl;
            }
            const cell = (
              <Text key={ci} fontSize={fs} fontWeight={isBest ? "950" : "800"} color={v == null ? fg(0.35) : isBest && !c.heat ? pal.up : pal.ink} textAlign={c.align ?? "right"} whiteSpace="nowrap" {...tab}>{txt}</Text>
            );
            return grid ? wrap(ci, cell, c.heat ? score(ci, v) : 0) : cell;
          })}
        </Grid>
      ))}
    </Box>
  );
};

// A list of plays: week, the two teams, the headline of the play, the line under it, and the win chance
// it moved (green when it helped the team named first).
export const PlayList = ({ pal, rows }) => {
  const fg = fgOf(pal);
  const max = Math.max(...rows.map((r) => Math.abs(r.val)), 0.0001);
  return (
    <Box>
      {rows.map((r, i) => (
        <Grid key={i} templateColumns="4.5rem 9.5rem minmax(0, 1fr) 17rem" columnGap="1.25rem" alignItems="center" py="0.875rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
          <Text fontSize="1.25rem" fontWeight="950" color={pal.orange} {...caps}>Wk {r.week}</Text>
          <Flex align="center" gap="0.5rem"><Logo id={r.a} size={2.25} /><Text fontSize="1rem" fontWeight="900" color={fg(0.5)} {...caps}>vs</Text><Logo id={r.b} size={2.25} /></Flex>
          <Box minW={0}>
            <Text fontSize="1.5rem" fontWeight="950" lineHeight={1.1}>{r.title}</Text>
            <Text fontSize="1.125rem" fontWeight="700" color={fg(0.7)} mt="0.25rem" lineHeight={1.25}>{r.sub}</Text>
          </Box>
          <Box>
            <Text fontSize="1.5rem" fontWeight="950" textAlign="right" color={r.val >= 0 ? pal.up : pal.down} {...tab}>{r.val >= 0 ? "+" : "−"}{(Math.abs(r.val) * 100).toFixed(1)} pts</Text>
            <Box position="relative" h="0.625rem" mt="0.375rem" bg={fg(0.1)} borderRadius="full">
              <Box position="absolute" top={0} bottom={0} left={r.val >= 0 ? "50%" : `${50 - (Math.abs(r.val) / max) * 50}%`} w={`${(Math.abs(r.val) / max) * 50}%`} bg={r.val >= 0 ? pal.up : pal.down} borderRadius="full" />
              <Box position="absolute" top="-0.25rem" bottom="-0.25rem" left="50%" w="0.125rem" bg={fg(0.5)} />
            </Box>
          </Box>
        </Grid>
      ))}
    </Box>
  );
};

// Ranks by a published value.
export const sortBy = (rows, get, dir = -1) => [...rows].sort((a, b) => dir * ((get(a) ?? -1e9) - (get(b) ?? -1e9)));
export const rankOf = (rows, row, get, dir = -1) => sortBy(rows, get, dir).indexOf(row) + 1;
export const ordinal = (n) => `${n}${["th", "st", "nd", "rd"][(n % 100 >> 3) ^ 1 && n % 10 < 4 ? n % 10 : 0]}`;

// The deep dive's tables by id, and a few shared formats.
export const TABLE = Object.fromEntries(DATA.sections.flatMap((sec) => sec.tables.map((t) => [t.id, t])));
export const rowsOf = (id) => TABLE[id]?.rows ?? [];
export const SECTION = Object.fromEntries(DATA.sections.map((sec) => [sec.id, sec]));
// "8-9" made-attempted cells.
export const madeAtt = (s) => {
  const m = String(s ?? "").match(/^(\d+)-(\d+)$/);
  return m ? { m: +m[1], a: +m[2] } : null;
};
export const scoreBefore = (v) => (v == null ? dash : v > 0 ? `up ${v}` : v < 0 ? `down ${-v}` : "tied");
