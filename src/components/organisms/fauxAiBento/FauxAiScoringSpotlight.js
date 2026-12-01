import { useMemo, useState } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { teamAccent, teamLogo, teamShort } from "../../game/export/exportData";
import { useAllPlayersByYear } from "../../../hooks/useSWACData";
import { FauxAiFit } from "./FauxAiFit";
import { buildGameEntities, inPeriod, isTd, playerScoring, UNIT_LABELS } from "./fauxAiScoringModel";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Spotlight: Scoring (whiteboard). The game as entities: periods (halves, quarters, OT), teams,
// units, players, drives and plays, with every score linking them.
//
//   remote (left)   what you are standing on (a player or a drive, once one is opened), the line score, and the
//                   scope: period, team, unit. Then the view (what kind of entity to list) and the tags found in
//                   this game. All of it combines: "Q3" + "BCU" + "By player" is BCU's scoring in the 3rd.
//   view (right)    Score race · By period · By unit · By player · Drives · Scoring plays. Every row or card is a
//                   way in: a quarter narrows the scope, a player or a drive becomes what you stand on.
//
// Data: buildGameEntities (fauxAiScoringModel.js) uses published fields where they exist and marks what it works
// out itself as DERIVED (whiteboard). Players get number, position and class from the season roster.
// Drawn at 120rem by 53rem under the reduced banner with `FauxAiFit`. All state is local to the panel.
// ─────────────────────────────────────────────────────────────────────────────

const W = 120;
const H = 53;
const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };
const TURF = "#1F4F2B";

const clockSecs = (c) => {
  const [m, s] = String(c ?? "0:00").split(":").map(Number);
  return (Number.isFinite(m) ? m : 0) * 60 + (Number.isFinite(s) ? s : 0);
};
const elapsed = (p) => (Math.max(1, p.quarter) - 1) * 900 + (900 - clockSecs(p.clock));
const qLabel = (q) => (q === "H1" ? "1st half" : q === "H2" ? "2nd half" : q > 4 ? (q === 5 ? "OT" : `${q - 4}OT`) : `Q${q}`);
const clockLabel = (c) => String(c ?? "").replace(/^0(?=\d:)/, "");
const mmss = (secs) => `${Math.floor((Number(secs) || 0) / 60)}:${String(Math.round(Number(secs) || 0) % 60).padStart(2, "0")}`;
const lastOf = (name) => String(name ?? "").split(",")[0].trim() || "—";
const firstOf = (name) => (String(name ?? "").split(",")[1] ?? "").trim();
const spotLabel = (spot) => (!spot ? "—" : Number(spot.yardline) === 0 ? "End zone" : `${teamShort(spot.team)} ${spot.yardline}`);
const periodRange = (period, lastQ) => (period === "H1" ? [1, 2] : period === "H2" ? [3, 4] : period ? [period, period] : [1, lastQ]);

const VIEWS = [
  { id: "race", label: "Score race" },
  { id: "periods", label: "By period" },
  { id: "units", label: "By unit" },
  { id: "players", label: "By player" },
  { id: "drives", label: "Scoring drives" },
  { id: "plays", label: "Scoring plays" },
];

// ── Shared pieces ──
const DotLabel = ({ children, right = null, mb = "0.7rem" }) => (
  <Flex align="center" justify="space-between" mb={mb} gap="1rem">
    <Flex align="center" gap="0.6rem" minW={0}>
      <Box w="0.6rem" h="0.6rem" borderRadius="full" bg="brand.500" flexShrink={0} />
      <Text {...caps} fontSize="1.05rem" color="text.secondary" whiteSpace="nowrap">{children}</Text>
    </Flex>
    {right}
  </Flex>
);

const Card = ({ children, ...props }) => (
  <Box bg="bg.secondary" border="0.0625rem solid" borderColor="line" borderRadius="1rem" px="1.25rem" py="0.9rem" minW={0} minH={0} {...props}>{children}</Box>
);

const Chip = ({ on, onClick, children, size = 1, ...props }) => (
  <Box as={onClick ? "button" : "span"} type={onClick ? "button" : undefined} onClick={onClick} aria-pressed={onClick ? on : undefined}
    display="inline-flex" alignItems="center" gap="0.35rem" borderRadius="full" px={`${0.7 * size}rem`} py={`${0.2 * size}rem`}
    bg={on ? "brand.500" : "bg.raised"} color={on ? "white" : "text.secondary"} cursor={onClick ? "pointer" : "default"}
    _hover={onClick && !on ? { color: "text.primary" } : undefined} _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.300" }} {...props}>
    <Text {...caps} letterSpacing="0.05em" fontSize={`${0.85 * size}rem`} whiteSpace="nowrap">{children}</Text>
  </Box>
);

const Tags = ({ tags, active, size = 1, max = 99 }) => (
  <Flex gap="0.3rem" wrap="wrap">
    {tags.slice(0, max).map((t) => <Chip key={t.id} size={size} on={t.id === active || t.id === "decider"}>{t.label}</Chip>)}
  </Flex>
);

const Score = ({ r, h, size = 1.6 }) => (
  <Text {...heavy} fontSize={`${size}rem`} whiteSpace="nowrap" style={tab}>
    <Box as="span" color={r.teamId === h.awayId ? "text.primary" : "text.muted"}>{r.awayScore}</Box>
    <Box as="span" color="text.muted">–</Box>
    <Box as="span" color={r.teamId === h.homeId ? "text.primary" : "text.muted"}>{r.homeScore}</Box>
  </Text>
);

const Logo = ({ id, size = "1.8rem" }) => <Image src={teamLogo(id)} alt="" w={size} h={size} objectFit="contain" flexShrink={0} />;

// A clickable row or card: the whole surface is the way in.
const Door = ({ onOpen, children, ...props }) => (
  <Box as={onOpen ? "button" : "div"} type={onOpen ? "button" : undefined} onClick={onOpen} textAlign="left" w="100%" cursor={onOpen ? "pointer" : "default"}
    borderRadius="0.5rem" transition="background 0.12s" _hover={onOpen ? { bg: "bg.card" } : undefined} _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.300" }} {...props}>
    {children}
  </Box>
);

const DriveStrip = ({ fromToGo, toToGo, teamId }) => {
  const from = 100 - Math.max(0, Math.min(100, Number(fromToGo) || 0));
  const to = 100 - Math.max(0, Math.min(100, Number(toToGo) || 0));
  const color = teamAccent(teamId);
  return (
    <Flex h="100%" borderRadius="0.3rem" overflow="hidden">
      <Box flex="1" position="relative" bg={TURF}>
        {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((yd) => <Box key={yd} position="absolute" top={0} bottom={0} left={`${yd}%`} w="0.0625rem" bg="rgba(255,255,255,0.16)" />)}
        <Box position="absolute" top="50%" left={`${Math.min(from, to)}%`} w={`${Math.max(Math.abs(to - from), 1)}%`} h="40%" bg={color} borderRadius="full" transform="translateY(-50%)" />
        <Box position="absolute" top="50%" left={`${from}%`} w="0.6rem" h="0.6rem" borderRadius="full" bg="white" border="0.15rem solid" borderColor={color} transform="translate(-50%, -50%)" />
      </Box>
      <Box w="8%" bg={color} />
    </Flex>
  );
};

// ── Remote ──
const Cell = ({ on, onClick, children, ...props }) => (
  <Box as="button" type="button" onClick={onClick} aria-pressed={on} borderRadius="0.5rem" py="0.3rem" textAlign="center" cursor="pointer"
    bg={on ? "brand.500" : "transparent"} color={on ? "white" : undefined} _hover={on ? undefined : { bg: "bg.card" }}
    _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.300" }} {...props}>
    {children}
  </Box>
);

const LineScore = ({ game, h, scope, setScope }) => {
  const q = game?.score_by_quarter ?? {};
  const labels = q.labels ?? [];
  const cols = `7.5rem repeat(${labels.length}, minmax(0, 1fr)) 3.4rem`;
  const toggle = (team, period) => setScope((s) => (s.team === team && s.period === period ? { ...s, team: null, period: null } : { ...s, team, period }));
  const row = (id, vals, total) => (
    <Grid templateColumns={cols} alignItems="center" columnGap="0.2rem">
      <Cell on={scope.team === id && !scope.period} onClick={() => toggle(id, null)} display="flex" alignItems="center" gap="0.45rem" px="0.35rem">
        <Logo id={id} size="1.7rem" />
        <Text {...heavy} fontSize="1.25rem" whiteSpace="nowrap">{teamShort(id)}</Text>
      </Cell>
      {vals.map((v, i) => (
        <Cell key={i} on={scope.team === id && scope.period === i + 1} onClick={() => toggle(id, i + 1)}>
          <Text fontSize="1.4rem" fontWeight="800" style={tab}>{v}</Text>
        </Cell>
      ))}
      <Text {...heavy} textAlign="right" fontSize="1.9rem" color={h.winnerId === id ? "text.primary" : "text.muted"} style={tab}>{total ?? "—"}</Text>
    </Grid>
  );
  return (
    <Card py="0.6rem">
      {row(h.awayId, q.away ?? [], h.away.score)}
      <Box h="0.0625rem" bg="line" my="0.15rem" />
      {row(h.homeId, q.home ?? [], h.home.score)}
    </Card>
  );
};

const SubjectCard = ({ subject, onClear, h }) => (
  <Flex as="button" type="button" onClick={onClear} align="center" gap="0.9rem" w="100%" textAlign="left" cursor="pointer"
    bg="bg.secondary" border="0.0625rem solid" borderColor="brand.500" borderLeft="0.375rem solid" borderLeftColor={teamAccent(subject.teamId)} borderRadius="1rem" px="1.1rem" py="0.8rem"
    _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.300" }} aria-label="Back to the whole game">
    <Logo id={subject.teamId} size="2.4rem" />
    <Box flex="1" minW={0}>
      <Text {...caps} fontSize="0.85rem" color="brand.500">{subject.type === "player" ? "Player" : "Drive"}</Text>
      {subject.type === "player" ? (
        <>
          <Flex align="baseline" gap="0.5rem"><Text {...heavy} fontStyle="italic" fontSize="1.8rem" textTransform="uppercase" lineHeight={1}>{lastOf(subject.name)}</Text><Text fontSize="1.05rem" fontWeight="800" color="text.muted">{firstOf(subject.name)}</Text></Flex>
          <Text fontSize="1.05rem" fontWeight="900" color="text.secondary" mt="0.2rem">{[subject.number != null ? `#${subject.number}` : null, subject.position, subject.classYear, teamShort(subject.teamId)].filter(Boolean).join(" · ")}</Text>
        </>
      ) : (
        <>
          <Text {...heavy} fontSize="1.5rem" lineHeight={1.1}>{teamShort(subject.teamId)} drive · {qLabel(subject.quarter)} {clockLabel(subject.clock)}</Text>
          <Text fontSize="1.05rem" fontWeight="900" color="text.secondary" mt="0.2rem">{subject.plays} plays · {subject.yards} yards · {mmss(subject.seconds)} · {subject.result}</Text>
        </>
      )}
    </Box>
    <Text fontSize="1.8rem" fontWeight="900" color="text.muted" lineHeight={1}>×</Text>
  </Flex>
);

const Remote = ({ game, model, scope, setScope, view, setView, tag, setTag, subject, setSubject, tagScores }) => {
  const { h, lastQ } = model;
  const periods = [{ id: null, label: "Game" }, { id: "H1", label: "1st half" }, { id: "H2", label: "2nd half" }, ...Array.from({ length: lastQ }, (_, i) => ({ id: i + 1, label: qLabel(i + 1) }))];
  const teams = [{ id: null, label: "Both" }, { id: h.awayId, label: teamShort(h.awayId) }, { id: h.homeId, label: teamShort(h.homeId) }];
  const units = [{ id: null, label: "All units" }, ...Object.entries(UNIT_LABELS).map(([id, label]) => ({ id, label }))];
  const count = (id) => tagScores.filter((r) => r.tags.some((t) => t.id === id)).length;
  return (
    <>
      {subject && <SubjectCard subject={subject} h={h} onClear={() => setSubject(null)} />}
      <LineScore game={game} h={h} scope={scope} setScope={setScope} />
      <Card py="0.7rem">
        <DotLabel mb="0.45rem">Period</DotLabel>
        <Flex gap="0.35rem" wrap="wrap">{periods.map((p) => <Chip key={String(p.id)} on={(scope.period ?? null) === p.id} onClick={() => setScope((s) => ({ ...s, period: p.id }))}>{p.label}</Chip>)}</Flex>
      </Card>
      <Card py="0.7rem">
        <DotLabel mb="0.45rem">Team · Unit</DotLabel>
        <Flex gap="0.35rem" wrap="wrap" mb="0.4rem">{teams.map((t) => <Chip key={String(t.id)} on={(scope.team ?? null) === t.id} onClick={() => setScope((s) => ({ ...s, team: t.id }))}>{t.label}</Chip>)}</Flex>
        <Flex gap="0.35rem" wrap="wrap">{units.map((u) => <Chip key={String(u.id)} on={(scope.unit ?? null) === u.id} onClick={() => setScope((s) => ({ ...s, unit: u.id }))}>{u.label}</Chip>)}</Flex>
      </Card>
      <Card py="0.7rem">
        <DotLabel mb="0.45rem">View</DotLabel>
        <Grid templateColumns="1fr 1fr" gap="0.35rem">
          {VIEWS.map((v) => (
            <Box key={v.id} as="button" type="button" onClick={() => setView(v.id)} aria-pressed={view === v.id} px="0.7rem" py="0.45rem" borderRadius="0.6rem" textAlign="left" cursor="pointer"
              bg={view === v.id ? "brand.500" : "bg.card"} color={view === v.id ? "white" : "text.primary"} _hover={view === v.id ? undefined : { bg: "bg.raised" }}>
              <Text {...heavy} fontSize="1rem" textTransform="uppercase" letterSpacing="0.03em">{v.label}</Text>
            </Box>
          ))}
        </Grid>
      </Card>
      <Card flex="1" py="0.7rem" overflow="hidden">
        <DotLabel mb="0.45rem">Tags</DotLabel>
        <Flex gap="0.35rem" wrap="wrap">
          {model.tags.map((t) => {
            const n = count(t.id);
            return <Chip key={t.id} size={0.95} on={tag === t.id} onClick={n || tag === t.id ? () => setTag((cur) => (cur === t.id ? null : t.id)) : undefined} opacity={n || tag === t.id ? 1 : 0.35}>{t.label} · {n}</Chip>;
          })}
        </Flex>
      </Card>
    </>
  );
};

// ── View: Score race ──
// The big scoreboard over the race: teams, quarters and every score a choice; hovering one lights it on the race.
const BoardCell = ({ on, lit, onClick, onEnter, onLeave, children, ...props }) => (
  <Box as="button" type="button" onClick={onClick} onMouseEnter={onEnter} onMouseLeave={onLeave} onFocus={onEnter} onBlur={onLeave} aria-pressed={on}
    borderRadius="0.6rem" py="0.3rem" textAlign="center" cursor="pointer" transition="background 0.12s"
    bg={on ? "brand.500" : lit ? "bg.card" : "transparent"} color={on ? "white" : undefined}
    _focusVisible={{ outline: "0.1875rem solid", outlineColor: "brand.300" }} {...props}>
    {children}
  </Box>
);

const ScoreBoard = ({ game, h, scope, setScope, hover, setHover }) => {
  const q = game?.score_by_quarter ?? {};
  const labels = q.labels ?? [];
  const cols = `15rem repeat(${labels.length}, minmax(0, 1fr)) 8rem`;
  const toggle = (team, period) => setScope((s) => (s.team === team && s.period === period ? { ...s, team: null, period: null } : { ...s, team, period }));
  const hov = (team, period) => () => setHover({ team, period });
  const off = () => setHover(null);
  const lit = (team, period) => hover && (hover.team == null || hover.team === team) && (hover.period == null || hover.period === period);
  const row = (id, vals, total) => (
    <Grid templateColumns={cols} alignItems="center" columnGap="0.5rem" py="0.1rem">
      <BoardCell on={scope.team === id && !scope.period} lit={hover?.team === id && hover.period == null} onClick={() => toggle(id, null)} onEnter={hov(id, null)} onLeave={off}
        display="flex" alignItems="center" gap="0.8rem" px="0.6rem" textAlign="left">
        <Logo id={id} size="2.6rem" />
        <Text {...heavy} fontStyle="italic" fontSize="2rem" textTransform="uppercase" whiteSpace="nowrap">{teamShort(id)}</Text>
      </BoardCell>
      {vals.map((v, i) => (
        <BoardCell key={i} on={scope.team === id && scope.period === i + 1} lit={lit(id, i + 1)} onClick={() => toggle(id, i + 1)} onEnter={hov(id, i + 1)} onLeave={off}>
          <Text {...heavy} fontSize="2.3rem" style={tab}>{v}</Text>
        </BoardCell>
      ))}
      <Text {...heavy} fontStyle="italic" textAlign="right" fontSize="3.3rem" lineHeight={1} color={h.winnerId === id ? "text.primary" : "text.muted"} style={tab}>{total ?? "—"}</Text>
    </Grid>
  );
  return (
    <Card flexShrink={0} py="0.65rem">
      <Grid templateColumns={cols} columnGap="0.5rem">
        <Box />
        {labels.map((l, i) => (
          <BoardCell key={l} on={!scope.team && scope.period === i + 1} lit={hover?.period === i + 1 && hover.team == null} onClick={() => toggle(null, i + 1)} onEnter={hov(null, i + 1)} onLeave={off} py="0.1rem">
            <Text {...caps} fontSize="1rem">{qLabel(i + 1)}</Text>
          </BoardCell>
        ))}
        <Text {...caps} textAlign="right" fontSize="1rem" color="text.muted" alignSelf="center">Final</Text>
      </Grid>
      {row(h.awayId, q.away ?? [], h.away.score)}
      <Box h="0.0625rem" bg="line" />
      {row(h.homeId, q.home ?? [], h.home.score)}
    </Card>
  );
};

const ScoreRace =({ model, shown, focus, compact, tag }) => {
  const { h, scores, lastQ } = model;
  const [hoverKey, setHoverKey] = useState(null);
  const total = lastQ * 900;
  const max = Math.max(7, ...scores.map((p) => Math.max(Number(p.awayScore) || 0, Number(p.homeScore) || 0)));
  const x = (t) => (t / total) * 100;
  const y = (s) => 100 - (s / max) * 100;
  const line = (side) => {
    let score = 0;
    const pts = [[0, 0]];
    scores.forEach((p) => {
      const next = Number(side === "away" ? p.awayScore : p.homeScore) || 0;
      if (next !== score) { pts.push([elapsed(p), score], [elapsed(p), next]); score = next; }
    });
    pts.push([total, score]);
    return pts.map(([t, s], i) => `${i ? "L" : "M"} ${x(t) * 10} ${y(s) * 3}`).join(" ");
  };
  const shownKeys = new Set(shown.map((p) => p.key));
  const teamOn = (id) => !focus?.team || focus.team === id;
  const band = focus?.period ? periodRange(focus.period, lastQ) : null;
  const at = (r) => ({ left: x(elapsed(r)), top: y(Number(r.teamId === h.awayId ? r.awayScore : r.homeScore) || 0) });
  const hovered = scores.find((r) => r.key === hoverKey);
  return (
    <Card flex={compact ? "0 0 15rem" : "1"} minH={0} display="flex" flexDirection="column">
      <DotLabel>Score by game time</DotLabel>
      <Box position="relative" flex="1" minH={0} ml="2.5rem" mr="1rem" mb="1.6rem">
        {band && <Box position="absolute" top={0} bottom={0} left={`${((band[0] - 1) / lastQ) * 100}%`} w={`${((band[1] - band[0] + 1) / lastQ) * 100}%`} bg="bg.card" />}
        {Array.from({ length: lastQ + 1 }, (_, i) => <Box key={i} position="absolute" top={0} bottom={0} left={`${(i / lastQ) * 100}%`} w="0.0625rem" bg="line" />)}
        {Array.from({ length: lastQ }, (_, i) => (
          <Text key={i} position="absolute" bottom="-1.6rem" left={`${((i + 0.5) / lastQ) * 100}%`} transform="translateX(-50%)" {...caps} fontSize="0.9rem" color={band && i + 1 >= band[0] && i + 1 <= band[1] ? "text.primary" : "text.muted"}>{qLabel(i + 1)}</Text>
        ))}
        {[0, max].map((s) => <Text key={s} position="absolute" left="-2.5rem" top={`${y(s)}%`} transform="translateY(-50%)" fontSize="0.95rem" fontWeight="800" color="text.muted" style={tab}>{s}</Text>)}
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          {[["away", h.awayId], ["home", h.homeId]].map(([side, id]) => (
            <path key={side} d={line(side)} fill="none" stroke={teamAccent(id)} strokeWidth={focus?.team === id ? 6 : 3.5} strokeOpacity={teamOn(id) ? 1 : 0.2} vectorEffect="non-scaling-stroke" style={{ transition: "stroke-opacity 0.15s, stroke-width 0.15s" }} />
          ))}
        </svg>
        {scores.map((r) => {
          const on = shownKeys.has(r.key);
          const { left, top } = at(r);
          const lit = on || hoverKey === r.key;
          return (
            <Box key={r.key} position="absolute" left={`${left}%`} top={`${top}%`} transform="translate(-50%, -50%)" zIndex={hoverKey === r.key ? 4 : 2}
              w={lit ? "1.3rem" : "0.7rem"} h={lit ? "1.3rem" : "0.7rem"} borderRadius="full" bg={teamAccent(r.teamId)} border="0.1875rem solid" borderColor="bg.secondary"
              opacity={lit ? 1 : 0.25} transition="all 0.15s" onMouseEnter={() => setHoverKey(r.key)} onMouseLeave={() => setHoverKey((k) => (k === r.key ? null : k))} />
          );
        })}
        {hovered && (() => {
          const { left, top } = at(hovered);
          return (
            <Box position="absolute" left={`${left}%`} top={`${top}%`} transform={`translate(${left > 60 ? "calc(-100% - 1.2rem)" : "1.2rem"}, -50%)`} zIndex={5} w="26rem"
              bg="bg.card" border="0.0625rem solid" borderColor="line.strong" borderLeft="0.375rem solid" borderLeftColor={teamAccent(hovered.teamId)} borderRadius="0.75rem" px="1rem" py="0.8rem" pointerEvents="none">
              <Flex justify="space-between" align="center" mb="0.35rem">
                <Flex align="center" gap="0.5rem"><Logo id={hovered.teamId} size="1.6rem" /><Text {...caps} fontSize="0.95rem" color="text.muted">{qLabel(hovered.quarter)} · {clockLabel(hovered.clock)} · {hovered.typeLabel}</Text></Flex>
                <Score r={hovered} h={h} size={1.4} />
              </Flex>
              <Text {...heavy} fontSize="1.3rem" lineHeight={1.15} mb="0.5rem">{hovered.line}</Text>
              <Tags tags={hovered.tags} active={tag} size={0.95} />
            </Box>
          );
        })()}
      </Box>
    </Card>
  );
};

const ScoringPlaysList = ({ model, shown, tag, label, onDrive, fill = true }) => {
  const { h } = model;
  const n = Math.max(shown.length, 1);
  const t = n <= 3 ? 1.25 : n <= 6 ? 1.05 : n <= 9 ? 0.92 : 0.8;
  return (
    <Card flex={fill ? "1" : undefined} display="flex" flexDirection="column" overflow="hidden">
      <DotLabel right={label ? <Text {...caps} fontSize="1rem" color="brand.500">{label}</Text> : null}>Scoring plays</DotLabel>
      <Flex direction="column" flex="1" minH={0} justify={n <= 4 ? "flex-start" : "space-between"}>
        {shown.map((r) => (
          <Door key={r.key} onOpen={r.drive ? () => onDrive(r.drive) : undefined} borderTop="0.0625rem solid" borderColor="line" borderRadius="0">
            <Grid templateColumns={`${t * 4.6}rem ${t * 2.3}rem minmax(0, 1fr) 20rem ${t * 8}rem ${t * 6.2}rem`} alignItems="center" columnGap="1rem" py={`${t * 0.35}rem`}>
              <Box>
                <Text {...heavy} fontSize={`${t * 1.25}rem`} color={teamAccent(r.teamId)} lineHeight={1}>{qLabel(r.quarter)}</Text>
                <Text fontSize={`${t}rem`} fontWeight="800" color="text.muted" style={tab}>{clockLabel(r.clock)}</Text>
              </Box>
              <Logo id={r.teamId} size={`${t * 2.1}rem`} />
              <Box minW={0}>
                <Flex align="baseline" gap="0.5rem" mb="0.2rem">
                  <Chip size={t * 0.85}>{r.typeLabel}</Chip>
                  <Text {...heavy} fontSize={`${t * 1.25}rem`} lineHeight={1.15}>{r.line}</Text>
                </Flex>
                <Tags tags={r.tags} active={tag} size={t * 0.78} max={6} />
              </Box>
              <Box h={`${t * 2.1}rem`}>{r.drive ? <DriveStrip fromToGo={r.drive.startYardsToGo} toToGo={r.drive.endYardsToGo} teamId={r.teamId} /> : null}</Box>
              <Text fontSize={`${t}rem`} fontWeight="900" color="text.secondary" style={tab} whiteSpace="nowrap">{r.drive ? `${r.drive.plays} pl · ${r.drive.yards} yd · ${mmss(r.drive.seconds)}` : ""}</Text>
              <Box textAlign="right"><Score r={r} h={h} size={t * 1.5} /></Box>
            </Grid>
          </Door>
        ))}
        {shown.length === 0 && <Text {...heavy} fontSize="1.8rem" color="text.muted" mt="2rem" textAlign="center">No scores</Text>}
      </Flex>
    </Card>
  );
};

// ── View: By period ──
const StatLine = ({ label, a, b }) => (
  <Grid templateColumns="minmax(0, 1fr) auto auto" columnGap="1.2rem" alignItems="baseline" py="0.15rem">
    <Text {...caps} fontSize="0.85rem" color="text.muted">{label}</Text>
    <Text fontSize="1.15rem" fontWeight="900" textAlign="right" minW="3.5rem" style={tab}>{a}</Text>
    <Text fontSize="1.15rem" fontWeight="900" textAlign="right" minW="3.5rem" style={tab}>{b}</Text>
  </Grid>
);

const PeriodCard = ({ p, model, scope, onOpen, shown }) => {
  const { h } = model;
  const won = p.away.points === p.home.points ? null : p.away.points > p.home.points ? h.awayId : h.homeId;
  const dim = (id) => (scope.team && scope.team !== id ? 0.3 : 1);
  const list = shown.filter((r) => inPeriod(r.quarter, p.period));
  return (
    <Card flex="1" display="flex" flexDirection="column" overflow="hidden" p={0}>
      <Door onOpen={onOpen} px="1.2rem" py="0.9rem" flex="1" display="flex" flexDirection="column" borderRadius="1rem" minH={0}>
        <Flex justify="space-between" align="baseline" mb="0.4rem">
          <Text {...heavy} fontStyle="italic" fontSize="2rem" textTransform="uppercase" lineHeight={1}>{qLabel(p.period)}</Text>
          <Text {...caps} fontSize="0.9rem" color={won ? "brand.500" : "text.muted"}>{won ? `${teamShort(won)} +${Math.abs(p.away.points - p.home.points)}` : "Even"}</Text>
        </Flex>
        <Grid templateColumns="minmax(0, 1fr) auto auto" columnGap="1.2rem" alignItems="center" mb="0.3rem">
          <Box />
          {[p.away, p.home].map((t) => (
            <Flex key={t.id} direction="column" align="flex-end" opacity={dim(t.id)} minW="3.5rem">
              <Logo id={t.id} size="1.6rem" />
              <Text {...heavy} fontSize="2.6rem" lineHeight={1} color={won === t.id ? "text.primary" : "text.muted"} style={tab}>{t.points}</Text>
            </Flex>
          ))}
        </Grid>
        <StatLine label="Scores" a={p.away.scores} b={p.home.scores} />
        <StatLine label="Drives" a={p.away.drives} b={p.home.drives} />
        <StatLine label="Plays" a={p.away.plays} b={p.home.plays} />
        <StatLine label="Yards" a={p.away.yards} b={p.home.yards} />
        <StatLine label="Possession" a={mmss(p.away.seconds)} b={mmss(p.home.seconds)} />
        <Box mt="0.6rem" pt="0.4rem" borderTop="0.0625rem solid" borderColor="line" flex="1" minH={0} overflow="hidden">
          {list.slice(0, 4).map((r) => (
            <Flex key={r.key} align="center" gap="0.5rem" py="0.2rem">
              <Logo id={r.teamId} size="1.2rem" />
              <Text fontSize="0.95rem" fontWeight="800" flex="1" minW={0} lineHeight={1.2}>{r.line}</Text>
              <Score r={r} h={h} size={0.95} />
            </Flex>
          ))}
          {list.length > 4 && <Text fontSize="0.9rem" fontWeight="800" color="text.muted">+{list.length - 4} more</Text>}
        </Box>
      </Door>
    </Card>
  );
};

const PeriodsView = ({ model, scope, setScope, shown }) => {
  const { periods } = model;
  const quarters = periods.quarters.filter((p) => !scope.period || inPeriod(p.period, scope.period) || p.period === scope.period);
  const showHalves = !scope.period;
  return (
    <>
      {showHalves && (
        <Flex gap="1rem" flexShrink={0}>
          {periods.halves.map((p) => {
            const won = p.away.points === p.home.points ? null : p.away.points > p.home.points ? model.h.awayId : model.h.homeId;
            return (
              <Card key={p.period} flex="1" p={0}>
                <Door onOpen={() => setScope((s) => ({ ...s, period: p.period }))} px="1.2rem" py="0.7rem" borderRadius="1rem">
                  <Flex align="center" justify="space-between">
                    <Text {...heavy} fontStyle="italic" fontSize="1.6rem" textTransform="uppercase">{qLabel(p.period)}</Text>
                    <Flex gap="1.5rem" align="center">
                      {[p.away, p.home].map((t) => <Flex key={t.id} align="center" gap="0.5rem" opacity={scope.team && scope.team !== t.id ? 0.3 : 1}><Logo id={t.id} size="1.7rem" /><Text {...heavy} fontSize="2rem" color={won === t.id ? "text.primary" : "text.muted"} style={tab}>{t.points}</Text></Flex>)}
                      <Text {...caps} fontSize="0.9rem" color={won ? "brand.500" : "text.muted"} minW="6rem" textAlign="right">{won ? `${teamShort(won)} +${Math.abs(p.away.points - p.home.points)}` : "Even"}</Text>
                    </Flex>
                  </Flex>
                </Door>
              </Card>
            );
          })}
        </Flex>
      )}
      <Flex gap="1rem" flex="1" minH={0}>
        {quarters.map((p) => <PeriodCard key={p.period} p={p} model={model} scope={scope} shown={shown} onOpen={() => setScope((s) => ({ ...s, period: p.period }))} />)}
      </Flex>
    </>
  );
};

// ── View: By unit ──
const unitBreakdown = (rows) => {
  const n = (f) => rows.filter(f).length;
  return {
    offense: [["Rush TD", n((r) => r.unit === "offense" && isTd(r) && r.people.rusher && !r.people.passer)], ["Pass TD", n((r) => r.unit === "offense" && isTd(r) && r.people.passer)], ["FG", n((r) => r.typeLabel === "FG")]],
    defense: [["Return TD", n((r) => r.unit === "defense" && isTd(r))], ["Safety", n((r) => r.unit === "defense" && /safety/i.test(r.typeLabel))]],
    special: [["Return TD", n((r) => r.unit === "special" && isTd(r))], ["Safety", n((r) => r.unit === "special" && /safety/i.test(r.typeLabel))]],
  };
};
const unitPoints = (rows, unit) => rows.filter((r) => r.unit === unit).reduce((s, r) => s + (Number(r.points) || 0), 0);

const UnitsView = ({ model, shown, scope, setScope }) => {
  const { h } = model;
  const teams = scope.team ? [scope.team] : [h.awayId, h.homeId];
  const units = scope.unit ? [scope.unit] : ["offense", "defense", "special"];
  return (
    <Card flex="1" display="flex" flexDirection="column" overflow="hidden">
      <DotLabel>Points by unit</DotLabel>
      <Grid templateColumns={`12rem repeat(${units.length}, minmax(0, 1fr))`} columnGap="1rem" rowGap="0.8rem" alignItems="stretch">
        <Box />
        {units.map((u) => <Text key={u} {...caps} fontSize="1rem" color="text.secondary">{UNIT_LABELS[u]}</Text>)}
        {teams.map((id) => {
          const rows = shown.filter((r) => r.teamId === id);
          const br = unitBreakdown(rows);
          return [
            <Flex key={`${id}-name`} align="center" gap="0.7rem"><Logo id={id} size="2.6rem" /><Text {...heavy} fontStyle="italic" fontSize="2rem" textTransform="uppercase">{teamShort(id)}</Text></Flex>,
            ...units.map((u) => (
              <Door key={`${id}-${u}`} onOpen={() => setScope((s) => ({ ...s, team: id, unit: u }))} bg="bg.card" px="1rem" py="0.8rem">
                <Text {...heavy} fontSize="3rem" lineHeight={1} style={tab}>{unitPoints(rows, u)}</Text>
                <Flex gap="0.35rem" wrap="wrap" mt="0.5rem">{br[u].map(([label, v]) => <Chip key={label} size={1} on={v > 0}>{label} {v}</Chip>)}</Flex>
              </Door>
            )),
          ];
        })}
      </Grid>
      <Box mt="1rem" pt="0.6rem" borderTop="0.0625rem solid" borderColor="line" flex="1" minH={0} overflow="hidden">
        <Text {...caps} fontSize="0.95rem" color="text.muted" mb="0.4rem">Scores outside the offense</Text>
        {shown.filter((r) => r.unit !== "offense").map((r) => (
          <Flex key={r.key} align="center" gap="0.7rem" py="0.3rem">
            <Logo id={r.teamId} size="1.6rem" />
            <Text {...caps} fontSize="0.9rem" color="text.muted" w="7rem">{qLabel(r.quarter)} {clockLabel(r.clock)}</Text>
            <Chip size={0.9}>{UNIT_LABELS[r.unit]}</Chip>
            <Text {...heavy} fontSize="1.2rem" flex="1">{r.line}</Text>
            <Score r={r} h={h} size={1.2} />
          </Flex>
        ))}
        {shown.every((r) => r.unit === "offense") && <Text fontSize="1.2rem" fontWeight="800" color="text.muted">None</Text>}
      </Box>
    </Card>
  );
};

// ── View: By player ──
const PLAYER_COLS = [["#", "number"], ["Pos", "position"], ["Cl", "classYear"], ["Rush TD", "rushTd"], ["Rec TD", "recTd"], ["Pass TD", "passTd"], ["Ret TD", "retTd"], ["FG", "fg"], ["XP", "xp"], ["Pts", "points"]];

// Points no player owns (a safety, a two point try with no one credited) go on a team row, so every table sums to
// the score it covers.
const teamRemainders = (shown, rows) => {
  const out = [];
  [...new Set(shown.map((r) => r.teamId))].forEach((id) => {
    const scored = shown.filter((r) => r.teamId === id).reduce((s, r) => s + (Number(r.points) || 0), 0);
    const credited = rows.filter((p) => p.teamId === id).reduce((s, p) => s + p.points, 0);
    const left = scored - credited;
    if (left > 0) {
      const mine = shown.filter((r) => r.teamId === id);
      const what = [
        ...mine.filter((r) => /safety/i.test(r.typeLabel)).map(() => "Safety"),
        ...mine.filter((r) => r.people.twoPoint).map(() => "2 pt conversion"),
        ...mine.filter((r) => /defensive pat/i.test(r.typeLabel)).map(() => "Defensive 2 pt return"),
      ];
      const counted = what.reduce((m, w) => m.set(w, (m.get(w) ?? 0) + 1), new Map());
      out.push({ key: `team-${id}`, teamId: id, points: left, what: [...counted.entries()].map(([w, c]) => (c > 1 ? `${w} × ${c}` : w)).join(" · ") || "Not credited in the feed" });
    }
  });
  return out;
};

const PlayersView = ({ shown, roster, onPlayer, label }) => {
  const rows = useMemo(() => playerScoring(shown, roster), [shown, roster]);
  const extra = teamRemainders(shown, rows);
  const cols = `2.4rem minmax(0, 1fr) ${PLAYER_COLS.map(([, k]) => (k === "points" ? "4.5rem" : k === "position" ? "4.5rem" : "4.2rem")).join(" ")}`;
  const t = rows.length + extra.length <= 8 ? 1.15 : rows.length + extra.length <= 12 ? 1 : 0.88;
  return (
    <Card flex="1" display="flex" flexDirection="column" overflow="hidden">
      <DotLabel right={label ? <Text {...caps} fontSize="1rem" color="brand.500">{label}</Text> : null}>Scoring by player</DotLabel>
      <Grid templateColumns={cols} columnGap="0.6rem" pb="0.4rem" borderBottom="0.0625rem solid" borderColor="line.strong">
        <Box /><Text {...caps} fontSize="0.85rem" color="text.muted">Player</Text>
        {PLAYER_COLS.map(([l]) => <Text key={l} {...caps} fontSize="0.85rem" color="text.muted" textAlign={l === "Pos" || l === "Cl" ? "left" : "right"}>{l}</Text>)}
      </Grid>
      <Flex direction="column" flex="1" minH={0}>
        {rows.map((p) => (
          <Door key={p.key} onOpen={() => onPlayer(p)} borderBottom="0.0625rem solid" borderColor="line" borderRadius="0">
            <Grid templateColumns={cols} columnGap="0.6rem" alignItems="center" py={`${t * 0.4}rem`}>
              <Logo id={p.teamId} size={`${t * 1.8}rem`} />
              <Flex align="baseline" gap="0.45rem" minW={0}>
                <Text {...heavy} fontStyle="italic" fontSize={`${t * 1.45}rem`} textTransform="uppercase" lineHeight={1}>{lastOf(p.name)}</Text>
                <Text fontSize={`${t * 0.95}rem`} fontWeight="800" color="text.muted">{firstOf(p.name)}</Text>
              </Flex>
              {PLAYER_COLS.map(([l, k]) => {
                const v = p[k];
                const num = typeof v === "number";
                return (
                  <Text key={l} fontSize={`${t * (k === "points" ? 1.6 : 1.2)}rem`} fontWeight={k === "points" ? "950" : "800"} textAlign={l === "Pos" || l === "Cl" ? "left" : "right"} style={tab}
                    color={num && v === 0 && k !== "number" ? "text.muted" : "text.primary"} opacity={num && v === 0 && k !== "number" ? 0.4 : 1}>
                    {v == null ? "—" : v}
                  </Text>
                );
              })}
            </Grid>
          </Door>
        ))}
        {extra.map((x) => (
          <Grid key={x.key} templateColumns={cols} columnGap="0.6rem" alignItems="center" py={`${t * 0.4}rem`} borderBottom="0.0625rem solid" borderColor="line">
            <Logo id={x.teamId} size={`${t * 1.8}rem`} />
            <Flex align="baseline" gap="0.45rem" minW={0} gridColumn={`span ${PLAYER_COLS.length}`}>
              <Text {...heavy} fontStyle="italic" fontSize={`${t * 1.45}rem`} textTransform="uppercase" lineHeight={1}>{teamShort(x.teamId)} team</Text>
              <Text fontSize={`${t * 0.95}rem`} fontWeight="800" color="text.muted">{x.what}</Text>
            </Flex>
            <Text fontSize={`${t * 1.6}rem`} fontWeight="950" textAlign="right" style={tab}>{x.points}</Text>
          </Grid>
        ))}
        {rows.length === 0 && extra.length === 0 && <Text {...heavy} fontSize="1.8rem" color="text.muted" mt="2rem" textAlign="center">No scoring</Text>}
      </Flex>
    </Card>
  );
};

// ── By player, standing on one player: his scoring in this scope ──
const PlayerScoringFocus = ({ model, scopeScores, subject, roster, onDrive, tag }) => {
  const { h } = model;
  const mine = scopeScores.filter((r) => involves(r, subject));
  const line = useMemo(() => playerScoring(mine, roster).find((p) => (subject.id ? p.id === subject.id : lastOf(p.name) === lastOf(subject.name))), [mine, roster, subject]);
  const teamPts = scopeScores.filter((r) => r.teamId === subject.teamId).reduce((s, r) => s + (Number(r.points) || 0), 0);
  const isMe = (person) => person && (person.player_id ? person.player_id === subject.id : lastOf(person.name) === lastOf(subject.name));
  // Who he scored with: the passer on his catches, the receiver on his throws.
  const partners = new Map();
  mine.forEach((r) => {
    const other = isMe(r.people.receiver) ? r.people.passer : isMe(r.people.passer) ? r.people.receiver : null;
    if (other) partners.set(other.name, (partners.get(other.name) ?? 0) + 1);
  });
  const byQuarter = Array.from({ length: model.lastQ }, (_, i) => mine.filter((r) => r.quarter === i + 1).length);
  const parts = line ? [[line.rushTd, "Rush TD"], [line.recTd, "Rec TD"], [line.passTd, "Pass TD"], [line.retTd, "Return TD"], [line.fg, "FG"], [line.xp, "XP"]].filter(([v]) => v > 0) : [];
  const n = Math.max(mine.length, 1);
  const cols = n <= 2 ? 2 : n <= 4 ? 2 : 3;
  const roleOn = (r) => (isMe(r.people.receiver) ? "Catch" : isMe(r.people.rusher) ? "Run" : isMe(r.people.passer) ? "Throw" : isMe(r.people.returner) ? "Return" : isMe(r.people.kicker) ? "Field goal" : "Extra point");
  return (
    <>
      <Card flexShrink={0}>
        <Flex align="center" gap="2.5rem" wrap="wrap">
          {parts.map(([v, l]) => (
            <Box key={l}><Text {...heavy} fontSize="3.2rem" lineHeight={1} style={tab}>{v}</Text><Text {...caps} fontSize="0.95rem" color="text.muted">{l}</Text></Box>
          ))}
          <Box><Text {...heavy} fontSize="3.2rem" lineHeight={1} style={tab}>{line?.points ?? 0}</Text><Text {...caps} fontSize="0.95rem" color="text.muted">Points</Text></Box>
          {teamPts > 0 && line?.points > 0 && <Box><Text {...heavy} fontSize="3.2rem" lineHeight={1} style={tab}>{Math.round((line.points / teamPts) * 100)}%</Text><Text {...caps} fontSize="0.95rem" color="text.muted">of {teamShort(subject.teamId)}'s {teamPts}</Text></Box>}
          <Box flex="1" />
          <Box>
            <Text {...caps} fontSize="0.9rem" color="text.muted" mb="0.3rem">By quarter</Text>
            <Flex gap="0.4rem">{byQuarter.map((c, i) => <Box key={i} textAlign="center" minW="2.6rem" px="0.4rem" py="0.2rem" borderRadius="0.4rem" bg={c ? "brand.500" : "bg.card"} color={c ? "white" : "text.muted"}><Text {...caps} fontSize="0.75rem">{qLabel(i + 1)}</Text><Text {...heavy} fontSize="1.3rem" style={tab}>{c}</Text></Box>)}</Flex>
          </Box>
        </Flex>
        {partners.size > 0 && (
          <Flex gap="0.4rem" mt="0.8rem" align="center" wrap="wrap">
            <Text {...caps} fontSize="0.9rem" color="text.muted" mr="0.3rem">With</Text>
            {[...partners.entries()].map(([name, c]) => <Chip key={name} size={1.1}>{lastOf(name)} × {c}</Chip>)}
          </Flex>
        )}
      </Card>
      <Grid flex="1" minH={0} templateColumns={`repeat(${cols}, minmax(0, 1fr))`} gap="1rem" alignContent="start">
        {mine.map((r) => {
          const mineAfter = r.teamId === h.awayId ? r.awayScore : r.homeScore;
          const theirsAfter = r.teamId === h.awayId ? r.homeScore : r.awayScore;
          return (
            <Card key={r.key} p={0}>
              <Door onOpen={r.drive ? () => onDrive(r.drive) : undefined} px="1.2rem" py="1rem" borderRadius="1rem">
                <Flex justify="space-between" align="baseline">
                  <Text {...heavy} fontSize="1.4rem" color={teamAccent(r.teamId)}>{qLabel(r.quarter)} · {clockLabel(r.clock)}</Text>
                  <Chip size={1}>{roleOn(r)}{Number(r.play?.yards_gained) > 0 ? ` · ${r.play.yards_gained} yds` : ""}</Chip>
                </Flex>
                <Text {...heavy} fontSize="1.6rem" lineHeight={1.15} mt="0.3rem">{r.line}</Text>
                <Flex align="baseline" gap="1.2rem" mt="0.5rem">
                  <Text {...heavy} fontSize="1.4rem" color="text.muted" style={tab}>{r.before.mine}–{r.before.theirs}</Text>
                  <Text fontSize="1.2rem" color="text.muted">→</Text>
                  <Text {...heavy} fontSize="1.9rem" style={tab}>{mineAfter}–{theirsAfter}</Text>
                  {r.wpa != null && r.wpa > 0 && <Text {...heavy} fontSize="1.3rem" color="brand.500" style={tab}>WPA +{Math.round(r.wpa * 100)}%</Text>}
                </Flex>
                {r.drive && (
                  <Flex align="center" gap="0.8rem" mt="0.6rem">
                    <Box flex="1" h="1.5rem"><DriveStrip fromToGo={r.drive.startYardsToGo} toToGo={r.drive.endYardsToGo} teamId={r.teamId} /></Box>
                    <Text fontSize="1rem" fontWeight="900" color="text.secondary" whiteSpace="nowrap" style={tab}>{r.drive.plays} pl · {r.drive.yards} yd · {mmss(r.drive.seconds)}</Text>
                  </Flex>
                )}
                <Box mt="0.6rem"><Tags tags={r.tags} active={tag} size={0.85} /></Box>
              </Door>
            </Card>
          );
        })}
        {mine.length === 0 && <Text {...heavy} fontSize="1.8rem" color="text.muted" mt="2rem">No scoring in this scope</Text>}
      </Grid>
    </>
  );
};

// ── View: Drives ──
const DrivesView = ({ model, drives, onDrive, label }) => {
  const n = Math.max(drives.length, 1);
  const t = n <= 10 ? 1.1 : n <= 16 ? 0.95 : n <= 22 ? 0.82 : 0.72;
  const cols = `${t * 4.6}rem ${t * 2}rem ${t * 7.5}rem ${t * 5.5}rem minmax(0, 1fr) ${t * 3.2}rem ${t * 3.6}rem ${t * 4.4}rem ${t * 7}rem ${t * 2.8}rem`;
  const head = ["Start", "", "Began", "Spot", "", "Pl", "Yds", "Time", "Result", "Pts"];
  return (
    <Card flex="1" display="flex" flexDirection="column" overflow="hidden">
      <DotLabel right={<Text {...caps} fontSize="1rem" color={label ? "brand.500" : "text.muted"}>{label || `${drives.length} scoring drives`}</Text>}>Scoring drives</DotLabel>
      <Grid templateColumns={cols} columnGap="0.8rem" pb="0.3rem" borderBottom="0.0625rem solid" borderColor="line.strong">
        {head.map((l, i) => <Text key={i} {...caps} fontSize="0.8rem" color="text.muted" textAlign={i >= 5 && i !== 8 ? "right" : "left"}>{l}</Text>)}
      </Grid>
      <Flex direction="column" flex="1" minH={0} justify={n <= 10 ? "flex-start" : "space-between"}>
        {drives.map((d) => (
          <Door key={d.id} onOpen={() => onDrive(d)} borderBottom="0.0625rem solid" borderColor="line" borderRadius="0">
            <Grid templateColumns={cols} columnGap="0.8rem" alignItems="center" py={`${t * 0.25}rem`}>
              <Text {...heavy} fontSize={`${t * 1.1}rem`} color={teamAccent(d.teamId)} style={tab} whiteSpace="nowrap">{qLabel(d.quarter)} {clockLabel(d.clock)}</Text>
              <Logo id={d.teamId} size={`${t * 1.7}rem`} />
              <Text fontSize={`${t * 1.05}rem`} fontWeight="800" color="text.secondary" whiteSpace="nowrap">{d.obtained}</Text>
              <Text fontSize={`${t * 1.05}rem`} fontWeight="900" whiteSpace="nowrap" style={tab}>{spotLabel(d.start)}</Text>
              <Box h={`${t * 1.5}rem`}><DriveStrip fromToGo={d.startYardsToGo} toToGo={d.endYardsToGo} teamId={d.teamId} /></Box>
              <Text fontSize={`${t * 1.1}rem`} fontWeight="900" textAlign="right" style={tab}>{d.plays}</Text>
              <Text fontSize={`${t * 1.1}rem`} fontWeight="900" textAlign="right" style={tab}>{d.yards}</Text>
              <Text fontSize={`${t * 1.1}rem`} fontWeight="900" textAlign="right" style={tab}>{mmss(d.seconds)}</Text>
              <Box><Chip size={t * 0.9} on={d.scoring}>{d.result}</Chip></Box>
              <Text {...heavy} fontSize={`${t * 1.3}rem`} textAlign="right" color={d.points ? "text.primary" : "text.muted"} style={tab}>{d.points || "—"}</Text>
            </Grid>
          </Door>
        ))}
        {drives.length === 0 && <Text {...heavy} fontSize="1.8rem" color="text.muted" mt="2rem" textAlign="center">No drives</Text>}
      </Flex>
    </Card>
  );
};

// ── Drill in: one drive, its plays ──
const DriveDetail = ({ game, drive, model }) => {
  const byPlay = useMemo(() => new Map((game?.play_by_play ?? []).map((p) => [p.play_id, p])), [game]);
  const plays = drive.playIds.map((id) => byPlay.get(id)).filter(Boolean);
  const n = Math.max(plays.length, 1);
  const t = n <= 8 ? 1.1 : n <= 13 ? 0.95 : 0.82;
  const ord = (d) => ({ 1: "1st", 2: "2nd", 3: "3rd", 4: "4th" }[d] ?? "");
  const cols = `${t * 4.2}rem ${t * 6}rem ${t * 6}rem minmax(0, 1fr) ${t * 3.6}rem ${t * 4.4}rem`;
  return (
    <>
      <Card flexShrink={0}>
        <DotLabel right={<Flex gap="0.3rem">{drive.tags.map((x) => <Chip key={x.id}>{x.label}</Chip>)}</Flex>}>Drive</DotLabel>
        <Grid templateColumns="repeat(8, minmax(0, 1fr))" columnGap="1rem">
          {[["Began", drive.obtained], ["Start", spotLabel(drive.start)], ["End", spotLabel(drive.end)], ["Plays", drive.plays], ["Yards", drive.yards], ["Time", mmss(drive.seconds)], ["3rd down", drive.thirdDown ? `${drive.thirdDown.conversions}/${drive.thirdDown.attempts}` : "—"], ["EPA", drive.epa == null ? "—" : `${drive.epa > 0 ? "+" : ""}${drive.epa.toFixed(1)}`]].map(([l, v]) => (
            <Box key={l}><Text {...caps} fontSize="0.85rem" color="text.muted">{l}</Text><Text {...heavy} fontSize="1.7rem" style={tab} whiteSpace="nowrap">{v}</Text></Box>
          ))}
        </Grid>
        <Box h="2.2rem" mt="0.8rem"><DriveStrip fromToGo={drive.startYardsToGo} toToGo={drive.endYardsToGo} teamId={drive.teamId} /></Box>
      </Card>
      <Card flex="1" display="flex" flexDirection="column" overflow="hidden">
        <DotLabel right={<Chip on={drive.scoring}>{drive.result}{drive.points ? ` · ${drive.points}` : ""}</Chip>}>Plays</DotLabel>
        <Grid templateColumns={cols} columnGap="0.9rem" pb="0.3rem" borderBottom="0.0625rem solid" borderColor="line.strong">
          {["Clock", "Down", "Spot", "Play", "Yds", "EPA"].map((l, i) => <Text key={l} {...caps} fontSize="0.8rem" color="text.muted" textAlign={i >= 4 ? "right" : "left"}>{l}</Text>)}
        </Grid>
        <Flex direction="column" flex="1" minH={0} justify={n <= 8 ? "flex-start" : "space-between"}>
          {plays.map((p) => (
            <Grid key={p.play_id} templateColumns={cols} columnGap="0.9rem" alignItems="center" py={`${t * 0.3}rem`} borderBottom="0.0625rem solid" borderColor="line" bg={p.first_down ? "bg.card" : "transparent"}>
              <Text fontSize={`${t}rem`} fontWeight="900" color="text.muted" style={tab}>{qLabel(p.quarter)} {clockLabel(p.clock)}</Text>
              <Text fontSize={`${t * 1.05}rem`} fontWeight="900" style={tab}>{p.down ? `${ord(p.down)} & ${p.distance}` : "—"}</Text>
              <Text fontSize={`${t}rem`} fontWeight="800" color="text.secondary" whiteSpace="nowrap">{p.spot?.display ?? "—"}</Text>
              <Text fontSize={`${t * 1.05}rem`} fontWeight="800" lineHeight={1.2}>{p.description}{p.first_down ? <Box as="span" color="brand.500" fontWeight="950"> · 1st down</Box> : null}</Text>
              <Text fontSize={`${t * 1.1}rem`} fontWeight="900" textAlign="right" style={tab}>{p.yards_gained ?? "—"}</Text>
              <Text fontSize={`${t * 1.05}rem`} fontWeight="900" textAlign="right" color={Number(p.epa) > 0 ? "text.primary" : "text.muted"} style={tab}>{Number.isFinite(Number(p.epa)) && p.epa != null ? `${p.epa > 0 ? "+" : ""}${Number(p.epa).toFixed(2)}` : "—"}</Text>
            </Grid>
          ))}
        </Flex>
      </Card>
    </>
  );
};

// ── Drill in: one player, his line in this game ──
const PlayerLine = ({ game, subject }) => {
  const ist = game?.individual_stats?.[subject.teamId] ?? {};
  const find = (k) => (ist[k] ?? []).find((r) => r.player_key === subject.id || r.name === subject.name);
  const pass = find("passing");
  const rush = find("rushing");
  const rec = find("receiving");
  const items = [
    pass && ["Passing", `${pass.completions}/${pass.attempts} · ${pass.yards} yds · ${pass.touchdowns} TD · ${pass.interceptions} INT`],
    rush && ["Rushing", `${rush.attempts} car · ${rush.yards} yds · ${rush.touchdowns} TD`],
    rec && ["Receiving", `${rec.receptions} rec · ${rec.yards} yds · ${rec.touchdowns} TD`],
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <Card flexShrink={0} py="0.7rem">
      <Flex gap="2.5rem" wrap="wrap">
        {items.map(([l, v]) => <Box key={l}><Text {...caps} fontSize="0.85rem" color="text.muted">{l}</Text><Text {...heavy} fontSize="1.5rem" style={tab}>{v}</Text></Box>)}
      </Flex>
    </Card>
  );
};

// ── The spotlight ──
const involves = (r, s) => Object.values(r.people).some((p) => p && (typeof p === "string" ? String(s.name).split(",")[0].trim() === p : p.player_id === s.id || p.name === s.name));

export const FauxAiScoringSpotlightSlide = ({ game, subject: subjectProp, onSubject }) => {
  const model = useMemo(() => buildGameEntities(game), [game]);
  const { players: rosterList } = useAllPlayersByYear(Number(game?.season) || 2026);
  const roster = useMemo(() => new Map((rosterList ?? []).map((p) => [p.person_id, p])), [rosterList]);
  const playersByPlay = useMemo(() => new Map((game?.play_by_play ?? []).map((p) => [p.play_id, p.players ?? []])), [game]);

  const [scope, setScope] = useState({ period: null, team: null, unit: null });
  const [view, setView] = useState("race");
  const [tag, setTag] = useState(null);
  const [localSubject, setLocalSubject] = useState(null);
  const subject = onSubject ? subjectProp ?? null : localSubject;
  const setSubject = onSubject ?? setLocalSubject;
  const [hover, setHover] = useState(null);

  const inScope = (r) => inPeriod(r.quarter, scope.period) && (!scope.team || r.teamId === scope.team) && (!scope.unit || r.unit === scope.unit);
  const bySubject = (r) => !subject || (subject.type === "drive" ? r.drive?.id === subject.id : involves(r, subject));
  const tagScores = model.scores.filter((r) => inScope(r) && bySubject(r));
  const shown = tagScores.filter((r) => !tag || r.tags.some((t) => t.id === tag));
  // Scoring drives only: this is the Scoring spotlight.
  const shownDrives = model.drives.filter((d) => (d.scoring || d.points > 0) && inPeriod(d.quarter, scope.period) && (!scope.team || d.teamId === scope.team)
    && (!tag || d.tags.some((t) => t.id === tag) || shown.some((r) => r.drive?.id === d.id))
    && (!subject || subject.type !== "player" || d.playIds.some((id) => (playersByPlay.get(id) ?? []).some((x) => x.player_id === subject.id))));
  const label = [subject?.type === "player" ? lastOf(subject.name) : null, scope.team ? teamShort(scope.team) : null, scope.period ? qLabel(scope.period) : null, scope.unit ? UNIT_LABELS[scope.unit] : null, tag ? model.tags.find((x) => x.id === tag)?.label : null].filter(Boolean).join(" · ");

  const openPlayer = (p) => setSubject({ type: "player", id: p.id, name: p.name, teamId: p.teamId, number: p.number, position: p.position, classYear: p.classYear });
  const openDrive = (d) => setSubject({ type: "drive", ...d });
  const filtered = Boolean(scope.period || scope.team || scope.unit || tag || subject);
  const focus = hover ?? (scope.period || scope.team ? scope : null);

  let body;
  if (subject?.type === "drive") body = <DriveDetail game={game} drive={subject} model={model} />;
  else if (view === "race") body = (
    <>
      <ScoreBoard game={game} h={model.h} scope={scope} setScope={setScope} hover={hover} setHover={setHover} />
      <ScoreRace model={model} shown={shown} focus={focus} compact={filtered} tag={tag} />
      {filtered && <ScoringPlaysList model={model} shown={shown} tag={tag} label={label} onDrive={openDrive} />}
    </>
  );
  else if (view === "periods") body = <PeriodsView model={model} scope={scope} setScope={setScope} shown={shown} />;
  else if (view === "units") body = <UnitsView model={model} shown={shown} scope={scope} setScope={setScope} />;
  else if (view === "players") body = subject?.type === "player"
    ? <PlayerScoringFocus model={model} scopeScores={model.scores.filter((r) => inScope(r) && (!tag || r.tags.some((t) => t.id === tag)))} subject={subject} roster={roster} onDrive={openDrive} tag={tag} />
    : <PlayersView shown={shown} roster={roster} onPlayer={openPlayer} label={label} />;
  else if (view === "drives") body = <DrivesView model={model} drives={shownDrives} onDrive={openDrive} label={label} />;
  else body = <ScoringPlaysList model={model} shown={shown} tag={tag} label={label} onDrive={openDrive} />;

  return (
    <Grid data-gg-poster="" w={`${W}rem`} h={`${H}rem`} templateColumns="29rem minmax(0, 1fr)" gap="1rem" p="1.25rem 1.75rem 1.75rem" bg="bg.primary" color="text.primary" overflow="hidden"
      onMouseLeave={() => setHover(null)}>
      <Flex direction="column" gap="0.6rem" minH={0}>
        <Remote game={game} model={model} scope={scope} setScope={setScope} view={view} setView={setView} tag={tag} setTag={setTag} subject={subject} setSubject={setSubject} tagScores={tagScores} />
      </Flex>
      <Flex direction="column" gap="1rem" minW={0} minH={0}>
        {subject?.type === "player" && view !== "players" && <PlayerLine game={game} subject={subject} />}
        {body}
      </Flex>
    </Grid>
  );
};

/** The scoring spotlight in the space under the reduced banner, as large as it allows. */
export const FauxAiScoringSpotlight = ({ game, subject, onSubject }) => (
  <FauxAiFit w={W} h={H}>
    <FauxAiScoringSpotlightSlide game={game} subject={subject} onSubject={onSubject} />
  </FauxAiFit>
);

export default FauxAiScoringSpotlight;
