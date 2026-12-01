import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { Frame as StFrame, Panel, Label, Logo, fgOf, caps, tab, nameOf } from "../specialTeams/stKit";
import {
  A, P, META, TAPE, MISMATCH, DEEP, AIR, BY_POSITION, GROUND, RUN_FACTS, KICKING, FLAGS, DOWNS, NEXT_SNAP,
  CAUSES, DRIVES, WEEK10, COMMON, ALIKE, NORM, SPLIT, BREAKING, WATCH, PEOPLE,
} from "./champData";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > SWAC Championship: Alabama A&M at Prairie View. Each poster is drawn for its own data: mirrored
// comparisons, an edge board, bars, run/pass splits, drive death strips, the Week 10 ledger. The two schools' colors
// carry the sides; purple stays on the wordmark.
// ─────────────────────────────────────────────────────────────────────────────

const idOf = (side) => (side === "a" ? A : P);
// The two sides' inks, set here: the shared team accent turns Alabama A&M white (its maroon reads as near black), and
// both schools' deepest shades vanish on the night page. These read on Light and Night.
const INK = { [A]: "#A61C33", [P]: "#7B3FBF" };
const inkOf = (id) => INK[id] ?? "#71717A";

const Frame = ({ pal, innerRef, headline, children }) => {
  const [first, second] = headline.split("|").map((t) => t.trim());
  return (
    <StFrame pal={pal} innerRef={innerRef} tag="" headline={<><Box as="span" color={inkOf(A)}>{first}</Box>{second && <Box as="span" color={inkOf(P)}> {second}</Box>}</>}>
      {children}
    </StFrame>
  );
};

// The two teams over a mirrored table.
const Sides = ({ pal }) => (
  <Flex justify="space-between" align="center">
    {[["a", A], ["p", P]].map(([side, id]) => (
      <Flex key={id} align="center" gap="1rem" flexDirection={side === "a" ? "row" : "row-reverse"}>
        <Logo id={id} size={4.5} />
        <Box textAlign={side === "a" ? "left" : "right"}>
          <Text fontSize="2.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1} color={inkOf(id)}>{nameOf(id)}</Text>
          <Text mt="0.25rem" fontSize="1.125rem" color={fgOf(pal)(0.65)} {...caps}>{META.records[side]}</Text>
        </Box>
      </Flex>
    ))}
  </Flex>
);

// value · rank | label | rank · value. The better side is filled with its color.
const Mirror = ({ pal, rows, size = 2 }) => {
  const fg = fgOf(pal);
  const Cell = ({ v, rank, win, id, right }) => (
    <Flex align="center" justify={right ? "flex-start" : "flex-end"} flexDirection={right ? "row" : "row-reverse"} gap="1rem" px="1.25rem" py="0.625rem"
      bg={pal.panel} borderLeft={!right && win ? `0.5rem solid ${inkOf(id)}` : "0.5rem solid transparent"} borderRight={right && win ? `0.5rem solid ${inkOf(id)}` : "0.5rem solid transparent"}>
      <Text fontSize={`${size}rem`} fontWeight="950" fontStyle="italic" lineHeight={1} color={win ? inkOf(id) : fg(0.65)} {...tab}>{v}</Text>
      {rank != null && <Text fontSize="1rem" fontWeight="900" color={fg(0.5)} {...tab}>#{rank}</Text>}
    </Flex>
  );
  return (
    <Flex direction="column" gap="0.25rem">
      {rows.map(([label, a, aRank, p, pRank, better]) => (
        <Grid key={label} templateColumns="minmax(0, 1fr) 26rem minmax(0, 1fr)" gap="0.25rem" alignItems="stretch">
          <Cell v={a} rank={aRank} win={better === "a"} id={A} />
          <Flex align="center" justify="center" px="0.75rem"><Text fontSize="1.0625rem" color={fg(0.75)} textAlign="center" {...caps}>{label}</Text></Flex>
          <Cell v={p} rank={pRank} win={better === "p"} id={P} right />
        </Grid>
      ))}
    </Flex>
  );
};

// A plain table: head labels, then rows of cells. The first column reads as the row's name.
const Table = ({ pal, cols, head, rows, size = 1.25, inks = [] }) => {
  const fg = fgOf(pal);
  return (
    <Panel pal={pal}>
      <Grid templateColumns={cols} columnGap="1.5rem" pb="0.75rem" borderBottom={`0.0625rem solid ${fg(0.2)}`}>
        {head.map((h, i) => <Text key={i} fontSize="0.9375rem" color={inks[i] ?? fg(0.55)} {...caps}>{h}</Text>)}
      </Grid>
      {rows.map((r, i) => (
        <Grid key={i} templateColumns={cols} columnGap="1.5rem" py="0.875rem" alignItems="center" borderBottom={i < rows.length - 1 ? `0.0625rem solid ${fg(0.09)}` : "none"}>
          {r.map((c, j) => <Text key={j} fontSize={`${j ? size : size * 1.05}rem`} fontWeight={j ? "800" : "950"} lineHeight={1.3} {...tab}>{c}</Text>)}
        </Grid>
      ))}
    </Panel>
  );
};

// ── Matchup ──
const Tape = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} headline="Tale of | the tape">
    <Sides pal={pal} />
    <Mirror pal={pal} rows={TAPE} />
  </Frame>
);

const Mismatch = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const count = (s) => MISMATCH.filter((r) => r[3] === s).length;
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Mismatch | board">
      <Grid templateColumns="1fr 1fr 1fr" gap="1rem">
        {[[A, count("a"), `${nameOf(A)} edges`], [null, count(null), "Strength on strength"], [P, count("p"), `${nameOf(P)} edges`]].map(([id, n, label]) => (
          <Flex key={label} align="center" gap="1rem" bg={pal.panel} px="1.5rem" py="1rem" borderTop={`0.375rem solid ${id ? inkOf(id) : fg(0.3)}`}>
            {id && <Logo id={id} size={3} />}
            <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" color={id ? inkOf(id) : pal.ink} lineHeight={1}>{n}</Text>
            <Text fontSize="1rem" color={fg(0.7)} {...caps}>{label}</Text>
          </Flex>
        ))}
      </Grid>
      <Flex direction="column" gap="0.375rem">
        {MISMATCH.map(([label, attack, defend, edge]) => (
          <Grid key={label} templateColumns="20rem minmax(0, 1fr) minmax(0, 1fr) 5rem" columnGap="1.25rem" alignItems="center" bg={pal.panel} px="1.25rem" py="0.75rem"
            borderLeft={`0.5rem solid ${edge ? inkOf(idOf(edge)) : fg(0.25)}`}>
            <Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase" lineHeight={1.15}>{label}</Text>
            <Text fontSize="1.125rem" fontWeight="800" lineHeight={1.3}>{attack}</Text>
            <Text fontSize="1.125rem" fontWeight="800" lineHeight={1.3} color={fg(0.7)}>{defend}</Text>
            <Flex justify="center">{edge ? <Logo id={idOf(edge)} size={2.75} /> : <Text fontSize="0.9375rem" color={fg(0.5)} {...caps}>Even</Text>}</Flex>
          </Grid>
        ))}
      </Flex>
    </Frame>
  );
};

const Bar = ({ pal, share, color, h = 2 }) => (
  <Box h={`${h}rem`} bg={fgOf(pal)(0.07)}><Box h="100%" bg={color} style={{ width: `${Math.max(0, Math.min(100, share))}%` }} /></Box>
);

const Air = ({ pal, innerRef }) => {
  const max = Math.max(...DEEP.map((d) => d[3]));
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Through | the air">
      <Panel pal={pal} gap="0.875rem">
        <Label pal={pal}>Deep completions per game, 13+ air yards</Label>
        {DEEP.map(([label, side, n, yds]) => (
          <Grid key={label} templateColumns="19rem minmax(0, 1fr) 14rem" columnGap="1.25rem" alignItems="center">
            <Flex align="center" gap="0.75rem"><Logo id={idOf(side)} size={2} /><Text fontSize="1.125rem" {...caps}>{label}</Text></Flex>
            <Bar pal={pal} share={(yds / max) * 100} color={inkOf(idOf(side))} />
            <Text fontSize="1.5rem" fontWeight="950" textAlign="right" {...tab}>{n} for {yds} yds</Text>
          </Grid>
        ))}
      </Panel>
      <Mirror pal={pal} size={2.5} rows={AIR.map(([label, a, p]) => [label, a, null, p, null, "a"])} />
      <Table pal={pal} cols="12rem minmax(0, 1fr) minmax(0, 1fr)" head={["Targets", `${nameOf(A)} offense`, `${nameOf(P)} offense`]} inks={[null, inkOf(A), inkOf(P)]} rows={BY_POSITION} />
    </Frame>
  );
};

const Facts = ({ pal, items }) => (
  <Grid templateColumns={`repeat(${items.length}, minmax(0, 1fr))`} gap="1rem">
    {items.map(([side, value, text]) => (
      <Panel key={text} pal={pal} gap="0.5rem" borderTop={`0.375rem solid ${inkOf(idOf(side))}`}>
        <Text fontSize="3.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={inkOf(idOf(side))} {...tab}>{value}</Text>
        <Text fontSize="1.25rem" fontWeight="800" lineHeight={1.3}>{text}</Text>
      </Panel>
    ))}
  </Grid>
);

const Ground = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} headline="On the | ground">
    <Sides pal={pal} />
    <Mirror pal={pal} size={2.5} rows={GROUND} />
    <Facts pal={pal} items={RUN_FACTS} />
  </Frame>
);

const Hidden = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} headline="Kicks and | flags">
    <Sides pal={pal} />
    <Label pal={pal}>Special teams</Label>
    <Mirror pal={pal} rows={KICKING.map((r) => (r[1] ? r : [r[0], "·", null, r[3], r[4], r[5]]))} />
    <Label pal={pal}>Penalties</Label>
    <Mirror pal={pal} rows={FLAGS} />
  </Frame>
);

// ── Tendencies ──
const Split = ({ pal, id, run, note, flip }) => {
  const fg = fgOf(pal);
  const color = inkOf(id);
  return (
    <Box minW={0}>
      <Flex h="2.25rem" flexDirection={flip ? "row-reverse" : "row"}>
        <Flex bg={color} align="center" justify="center" style={{ width: `${run}%` }}><Text fontSize="1.125rem" fontWeight="950" color="#FFFFFF">{run >= 20 ? `Run ${run}%` : `${run}%`}</Text></Flex>
        <Flex bg={fg(0.1)} align="center" justify="center" style={{ width: `${100 - run}%` }}><Text fontSize="1.125rem" fontWeight="950">{100 - run >= 20 ? `Pass ${100 - run}%` : `${100 - run}%`}</Text></Flex>
      </Flex>
      <Text mt="0.25rem" minH="1.25rem" fontSize="1rem" fontWeight="800" color={fg(0.7)} textAlign={flip ? "right" : "left"}>{note}</Text>
    </Box>
  );
};

const Downs = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} headline="Run or | pass">
    <Sides pal={pal} />
    <Flex direction="column" gap="0.5rem">
      {DOWNS.map(([label, aRun, aNote, pRun, pNote]) => (
        <Grid key={label} templateColumns="minmax(0, 1fr) 15rem minmax(0, 1fr)" columnGap="1rem" alignItems="start" bg={pal.panel} px="1.25rem" py="0.75rem">
          <Split pal={pal} id={A} run={aRun} note={aNote} />
          <Text pt="0.5rem" fontSize="1.25rem" textAlign="center" {...caps}>{label}</Text>
          <Split pal={pal} id={P} run={pRun} note={pNote} flip />
        </Grid>
      ))}
    </Flex>
  </Frame>
);

const NextSnap = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const Side = ({ id, big, small, right }) => (
    <Box bg={pal.panel} px="1.5rem" py="1rem" textAlign={right ? "right" : "left"} borderLeft={right ? "none" : `0.5rem solid ${inkOf(id)}`} borderRight={right ? `0.5rem solid ${inkOf(id)}` : "none"}>
      <Text fontSize="2rem" fontWeight="950" fontStyle="italic" lineHeight={1.05} color={inkOf(id)}>{big}</Text>
      <Text mt="0.25rem" minH="1.5rem" fontSize="1.125rem" fontWeight="800" color={fg(0.7)}>{small}</Text>
    </Box>
  );
  return (
    <Frame pal={pal} innerRef={innerRef} headline="The next | snap">
      <Sides pal={pal} />
      <Flex direction="column" gap="0.375rem">
        {NEXT_SNAP.map(([label, a1, a2, p1, p2]) => (
          <Grid key={label} templateColumns="minmax(0, 1fr) 20rem minmax(0, 1fr)" gap="0.375rem">
            <Side id={A} big={a1} small={a2} />
            <Flex align="center" justify="center" px="0.5rem"><Text fontSize="1.25rem" textAlign="center" {...caps}>{label}</Text></Flex>
            <Side id={P} big={p1} small={p2} right />
          </Grid>
        ))}
      </Flex>
    </Frame>
  );
};

const Dies = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  // One shade per cause, from the side's color: strongest first.
  const shade = [1, 0.8, 0.62, 0.46, 0.32, 0.2];
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Why drives | die">
      {DRIVES.map(([label, side, rate, shares]) => (
        <Panel key={label} pal={pal} gap="0.875rem">
          <Flex align="center" justify="space-between">
            <Flex align="center" gap="0.875rem"><Logo id={idOf(side)} size={2.75} /><Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase">{label}</Text></Flex>
            <Text fontSize="1.5rem" fontWeight="950" color={inkOf(idOf(side))}>{rate}% of drives scoreless</Text>
          </Flex>
          <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap="0.5rem">
            {CAUSES.map((cause, i) => {
              const top = shares[i] === Math.max(...shares);
              return (
                <Box key={cause}>
                  <Flex h="6rem" align="flex-end" bg={fg(0.05)}>
                    <Box w="100%" bg={inkOf(idOf(side))} opacity={top ? 1 : shade[3]} style={{ height: `${(shares[i] / 25) * 100}%` }} />
                  </Flex>
                  <Text mt="0.375rem" fontSize="1.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={top ? inkOf(idOf(side)) : pal.ink} {...tab}>{shares[i]}%</Text>
                  <Text fontSize="0.875rem" color={fg(0.65)} {...caps}>{cause}</Text>
                </Box>
              );
            })}
          </Grid>
        </Panel>
      ))}
    </Frame>
  );
};

// ── The rematch ──
const Rematch = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Week 10, | 31-10">
      <Grid templateColumns="20rem minmax(0, 1fr) minmax(0, 1fr) 20rem" columnGap="1rem" alignItems="end">
        <Box />
        {[["a", A], ["p", P]].map(([side, id]) => (
          <Flex key={id} align="center" gap="0.875rem">
            <Logo id={id} size={3.5} />
            <Text fontSize="3.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={inkOf(id)}>{WEEK10.score[side]}</Text>
          </Flex>
        ))}
        <Text fontSize="1rem" color={fg(0.55)} {...caps}>Does it repeat?</Text>
      </Grid>
      <Table pal={pal} cols="20rem minmax(0, 1fr) minmax(0, 1fr) 20rem" head={["", nameOf(A), nameOf(P), ""]} inks={[null, inkOf(A), inkOf(P)]} size={1.375} rows={WEEK10.rows} />
    </Frame>
  );
};

const Opponents = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Common | opponents">
      <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="1rem">
        {COMMON.map(([id, pv, aamu]) => (
          <Panel key={id} pal={pal} gap="0.875rem" alignItems="center">
            <Logo id={id} size={4.5} />
            <Text fontSize="1.125rem" {...caps}>{nameOf(id)}</Text>
            {[[A, aamu], [P, pv]].map(([team, res]) => (
              <Flex key={team} w="100%" align="center" justify="space-between" opacity={res.startsWith("L") ? 0.55 : 1}>
                <Logo id={team} size={1.75} />
                <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" color={inkOf(team)} {...tab}>{res}</Text>
              </Flex>
            ))}
          </Panel>
        ))}
      </Grid>
      <Label pal={pal}>Look alikes</Label>
      <Flex direction="column" gap="0.375rem">
        {ALIKE.map(([q, ids, text]) => (
          <Grid key={q} templateColumns="26rem 14rem minmax(0, 1fr)" columnGap="1.25rem" alignItems="center" bg={pal.panel} px="1.25rem" py="0.875rem">
            <Text fontSize="1.125rem" fontWeight="950" lineHeight={1.25}>{q}</Text>
            <Flex gap="0.75rem">{ids.map((id) => <Logo key={id} id={id} size={2.75} />)}</Flex>
            <Text fontSize="1.125rem" fontWeight="800" color={fg(0.8)} lineHeight={1.3}>{text}</Text>
          </Grid>
        ))}
      </Flex>
    </Frame>
  );
};

const Norm = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const max = Math.max(...NORM.map((r) => Math.abs(r[2])));
  return (
    <Frame pal={pal} innerRef={innerRef} headline="AAMU defense, | by opponent">
      <Panel pal={pal} gap="0.5rem">
        <Grid templateColumns="19rem minmax(0, 1fr)" columnGap="1.25rem">
          <Box />
          <Flex justify="space-between"><Label pal={pal}>Allowed less than their norm</Label><Label pal={pal}>Allowed more</Label></Flex>
        </Grid>
        {NORM.map(([id, record, v]) => {
          const w = (Math.abs(v) / max) * 38;
          const color = v < 0 ? pal.up : pal.down;
          return (
            <Grid key={id} templateColumns="19rem minmax(0, 1fr)" columnGap="1.25rem" alignItems="center">
              <Flex align="center" gap="0.75rem">
                <Logo id={id} size={2.25} />
                <Text fontSize="1.125rem" {...caps}>{nameOf(id)}</Text>
                <Text ml="auto" fontSize="1rem" color={fg(0.55)} fontWeight="900" {...tab}>{record}</Text>
              </Flex>
              <Box position="relative" h="2.5rem">
                <Box position="absolute" left="50%" top={0} bottom={0} w="0.125rem" bg={fg(0.4)} />
                <Box position="absolute" top="0.375rem" h="1.75rem" bg={color} style={{ left: v < 0 ? `${50 - w}%` : "50%", width: `${w}%` }} />
                <Text position="absolute" top="0.5rem" fontSize="1.125rem" fontWeight="950" {...tab} style={v < 0 ? { right: `${50 + w + 1}%` } : { left: `${50 + w + 1}%` }}>{v > 0 ? "+" : "−"}{Math.abs(v).toFixed(2)}</Text>
              </Box>
            </Grid>
          );
        })}
      </Panel>
    </Frame>
  );
};

// ── Game day ──
const Turn = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} headline="What changes | a game">
    <Table pal={pal} cols="3rem 24rem minmax(0, 1fr) minmax(0, 1fr)" head={["", "", "In wins", "In losses"]} size={1.375}
      rows={BREAKING.map(([side, label, w, l]) => [<Logo id={idOf(side)} size={2.5} />, label, w, l])} />
    <Flex align="center" gap="0.875rem"><Logo id={P} size={2.5} /><Label pal={pal}>{nameOf(P)} around Oct 12, four games each</Label></Flex>
    <Table pal={pal} cols="minmax(0, 1fr) 14rem 14rem" head={["", "Before", "After"]} size={1.5}
      rows={SPLIT.map(([label, before, after, better]) => [label, before, <Box as="span" color={better ? pal.up : pal.down}>{after}</Box>])} />
  </Frame>
);

const Watch = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Watch | sheet">
      <Sides pal={pal} />
      <Flex direction="column" gap="0.375rem">
        {WATCH.map(([a, down, p]) => (
          <Grid key={down} templateColumns="minmax(0, 1fr) 17rem minmax(0, 1fr)" gap="0.375rem">
            <Flex align="center" justify="flex-end" bg={pal.panel} px="1.25rem" py="1rem" borderLeft={`0.5rem solid ${inkOf(A)}`}><Text fontSize="1.375rem" fontWeight="800" textAlign="right">{a}</Text></Flex>
            <Flex align="center" justify="center" bg={fg(0.08)}><Text fontSize="1.25rem" {...caps}>{down}</Text></Flex>
            <Flex align="center" bg={pal.panel} px="1.25rem" py="1rem" borderRight={`0.5rem solid ${inkOf(P)}`}><Text fontSize="1.375rem" fontWeight="800">{p}</Text></Flex>
          </Grid>
        ))}
      </Flex>
    </Frame>
  );
};

const People = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="People | to watch">
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1rem" alignItems="start">
        {["a", "p"].map((side) => (
          <Flex key={side} direction="column" gap="0.5rem">
            <Flex align="center" gap="0.875rem"><Logo id={idOf(side)} size={3.5} /><Text fontSize="2rem" fontWeight="950" textTransform="uppercase" color={inkOf(idOf(side))}>{nameOf(idOf(side))}</Text></Flex>
            {PEOPLE.filter((r) => r[0] === side).map(([, name, pos, line]) => (
              <Box key={name} bg={pal.panel} px="1.25rem" py="1rem" borderLeft={`0.5rem solid ${inkOf(idOf(side))}`}>
                <Flex align="baseline" gap="0.75rem">
                  <Text fontSize="1.75rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1}>{name}</Text>
                  {pos && <Text fontSize="1rem" color={fg(0.55)} {...caps}>{pos}</Text>}
                </Flex>
                <Text mt="0.25rem" fontSize="1.125rem" fontWeight="800" color={fg(0.8)}>{line}</Text>
              </Box>
            ))}
          </Flex>
        ))}
      </Grid>
    </Frame>
  );
};

export const CHAMP_GROUPS = [
  { id: "matchup", label: "Matchup", posters: [
    { id: "tape", chip: "Tale of the tape", Poster: Tape },
    { id: "mismatch", chip: "Mismatch board", Poster: Mismatch },
    { id: "air", chip: "Through the air", Poster: Air },
    { id: "ground", chip: "On the ground", Poster: Ground },
    { id: "kicks", chip: "Kicks and flags", Poster: Hidden },
  ] },
  { id: "tendencies", label: "Tendencies", posters: [
    { id: "downs", chip: "Run or pass", Poster: Downs },
    { id: "next", chip: "The next snap", Poster: NextSnap },
    { id: "drives", chip: "Why drives die", Poster: Dies },
  ] },
  { id: "rematch", label: "The Rematch", posters: [
    { id: "week10", chip: "Week 10", Poster: Rematch },
    { id: "common", chip: "Common opponents", Poster: Opponents },
    { id: "norm", chip: "AAMU defense", Poster: Norm },
  ] },
  { id: "gameday", label: "Game Day", posters: [
    { id: "turn", chip: "What changes a game", Poster: Turn },
    { id: "watch", chip: "Watch sheet", Poster: Watch },
    { id: "people", chip: "People to watch", Poster: People },
  ] },
];
