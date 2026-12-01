import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { DATA, Frame, Panel, Label, Big, Line, Logo, RaceBoard, fgOf, caps, tab, pct0, pct1, epa, nameOf, inkOf } from "./recapKit";
import { teamShort } from "../../../game/export/exportData";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > Monday Recap, Week 10: one poster per story. Each picks its own layout.
// ─────────────────────────────────────────────────────────────────────────────

const { east, west, meac, showdown, nsu, scsu, frye, holly, tolbert, best, uapb, quick } = DATA;

// ── The SWAC East ──
const EastRace = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const form = east.jsu.form;
  return (
    <Frame pal={pal} innerRef={innerRef} headline="The East | flipped">
      <Panel pal={pal}><RaceBoard pal={pal} rows={east.rows} overall /></Panel>
      <Flex align="center" gap="1rem" px="1.75rem" py="1rem" bg={pal.panel} borderLeft={`0.375rem solid ${pal.brand}`}>
        <Label pal={pal}>The tiebreaker</Label>
        <Logo id={east.tiebreak.winner} size={2.25} />
        <Text fontSize="1.5rem" fontWeight="900">
          {nameOf(east.tiebreak.winner)} beat {nameOf(east.tiebreak.loser)} {east.tiebreak.score} in Week {east.tiebreak.week}
        </Text>
      </Flex>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1.5rem">
        <Panel pal={pal} gap="1.25rem" borderTop={`0.375rem solid ${inkOf("swacjsu")}`}>
          <Flex align="center" gap="0.875rem"><Logo id="swacjsu" size={2.75} /><Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase">Back in the race</Text></Flex>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem">
            <Big pal={pal} value={east.jsu.score} label={`vs ${nameOf(east.jsu.opp)} · ${east.jsu.series} straight`} size={3.5} />
            <Big pal={pal} value={epa(east.jsu.def_epa)} label="Defense EPA per play · season best" ink={pal.up} size={3.5} />
          </Grid>
          <Line pal={pal} name={east.jsu.qb} line={`${east.jsu.line}, plus a ${east.jsu.run}`} />
          <Flex align="center" gap="0.625rem">
            <Text fontSize="1rem" color={fg(0.55)} mr="0.375rem" {...caps}>Last five</Text>
            {form.map((r, i) => (
              <Flex key={i} w="2.5rem" h="2.5rem" align="center" justify="center" borderRadius="0.375rem" bg={r === "W" ? pal.up : pal.down}>
                <Text fontSize="1.25rem" fontWeight="950" color="#FFFFFF">{r}</Text>
              </Flex>
            ))}
          </Flex>
        </Panel>
        <Panel pal={pal} gap="1.25rem" borderTop={`0.375rem solid ${inkOf("swacaamu")}`}>
          <Flex align="center" gap="0.875rem"><Logo id="swacaamu" size={2.75} /><Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase">A bad week to have a bad week</Text></Flex>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem">
            <Big pal={pal} value={epa(east.aamu.off_epa)} label="Offense EPA per play · only negative game" ink={pal.down} size={3.5} />
            <Big pal={pal} value={pct0(east.aamu.off_sr)} label={`Success rate · ${east.aamu.other_sr} in every other league game`} ink={pal.down} size={3.5} />
          </Grid>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.25rem">
            <Big pal={pal} value={`No. ${east.aamu.rating_from} → No. ${east.aamu.rating_to}`} label="Team rating" size={2.25} />
            <Big pal={pal} value={`No. ${east.aamu.sack_rank}`} label="Still No. 1 in sack rate and explosive runs" ink={pal.up} size={2.25} />
          </Grid>
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── The SWAC West ──
const WestRace = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Three way tie | in the West">
      <Panel pal={pal}><RaceBoard pal={pal} rows={west.rows} streak /></Panel>
      <Panel pal={pal} gap="1.25rem">
        <Label pal={pal}>West champions</Label>
        <Grid templateColumns={`repeat(${west.winners.length + 1}, minmax(0, 1fr))`} gap="1rem">
          {west.winners.map((w) => (
            <Flex key={w.year} direction="column" align="center" gap="0.75rem" py="1rem" bg={pal.bg}>
              <Logo id={w.id} size={4} />
              <Text fontSize="1.75rem" fontWeight="950" {...tab}>{w.year}</Text>
            </Flex>
          ))}
          <Flex direction="column" align="center" justify="center" gap="0.75rem" py="1rem" border={`0.125rem dashed ${pal.brand}`}>
            <Text fontSize="4rem" fontWeight="950" lineHeight={1} color={pal.brand}>?</Text>
            <Text fontSize="1.75rem" fontWeight="950" color={fg(0.8)} {...tab}>2026</Text>
          </Flex>
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── The MEAC ──
const MeacRace = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const titleRow = (id) => {
    const t = meac.titles[id];
    return (
      <Flex key={id} align="center" gap="1rem" py="0.75rem" borderBottom={`0.0625rem solid ${fg(0.08)}`}>
        <Logo id={id} size={2.75} />
        <Text fontSize="1.75rem" fontWeight="950" textTransform="uppercase" w="11rem">{nameOf(id)}</Text>
        <Flex gap="0.5rem" wrap="wrap">
          {t.outright.map((y) => <Box key={y} px="0.875rem" py="0.375rem" bg={inkOf(id)}><Text fontSize="1.25rem" fontWeight="950" color="#FFFFFF" {...tab}>{y}</Text></Box>)}
          {t.shared.map((y) => <Box key={y} px="0.875rem" py="0.375rem" border={`0.125rem solid ${inkOf(id)}`}><Text fontSize="1.25rem" fontWeight="950" {...tab}>{y} shared</Text></Box>)}
        </Flex>
      </Flex>
    );
  };
  return (
    <Frame pal={pal} innerRef={innerRef} headline="One game | for the MEAC">
      <Flex align="center" justify="center" gap="2rem" py="1.5rem" bg={pal.panel}>
        <Logo id="meacnccu" size={5} />
        <Box textAlign="center">
          <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>{nameOf("meacnccu")} at {nameOf("meacscsu")}</Text>
          <Text fontSize="1.25rem" mt="0.5rem" color={pal.brand} {...caps}>Saturday · both 3-0</Text>
        </Box>
        <Logo id="meacscsu" size={5} />
      </Flex>
      <Panel pal={pal}><RaceBoard pal={pal} rows={meac.rows} overall /></Panel>
      <Grid templateColumns="minmax(0, 1.3fr) minmax(0, 1fr)" gap="1.5rem">
        <Panel pal={pal}>
          <Label pal={pal} mb="0.5rem">MEAC titles</Label>
          {titleRow("meacscsu")}
          {titleRow("meacnccu")}
        </Panel>
        <Panel pal={pal} gap="1rem">
          <Label pal={pal}>{nameOf("meacnccu")}</Label>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
            <Big pal={pal} value={meac.nccu.pre_league} label="Before league play" ink={pal.down} size={3.5} />
            <Big pal={pal} value="3-0" label="In the MEAC" ink={pal.up} size={3.5} />
          </Grid>
          <Text fontSize="1.25rem" fontWeight="800" color={fg(0.75)}>{meac.nccu.league_wins.join(" · ")} · Addison {meac.nccu.addison}</Text>
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── NCCU at SC State: the context ──
const SD_IDS = ["meacnccu", "meacscsu"];
const tapeFmt = { epa: (v) => epa(v), one: (v) => String(v), pct: (v) => pct0(v) };

const Showdown = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const sd = showdown;
  const nc = sd.teams.meacnccu;
  const sc = sd.teams.meacscsu;
  const Side = ({ id, align }) => {
    const t = sd.teams[id];
    const right = align === "right";
    return (
      <Flex align="center" gap="1.25rem" direction={right ? "row-reverse" : "row"} flex="1" minW={0}>
        <Logo id={id} size={6} />
        <Box textAlign={right ? "right" : "left"} minW={0}>
          <Text fontSize="3rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>{nameOf(id)}</Text>
          <Text fontSize="1.5rem" fontWeight="900" mt="0.375rem" {...tab}>{t.record} · {t.conf} MEAC</Text>
          <Text fontSize="1.125rem" mt="0.25rem" color={fg(0.6)} {...caps}>{t.coach}</Text>
        </Box>
      </Flex>
    );
  };
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Two roads | to Orangeburg">
      <Panel pal={pal} direction="row" align="center" gap="2rem">
        <Side id="meacnccu" />
        <Box textAlign="center" flexShrink={0} px="1.5rem" borderX={`0.0625rem solid ${fg(0.12)}`}>
          <Text fontSize="1.5rem" fontWeight="950" color={pal.brand} {...caps}>{sd.date}</Text>
          <Text fontSize="1.25rem" fontWeight="900" mt="0.375rem">{sd.kickoff}</Text>
          <Text fontSize="1rem" mt="0.375rem" color={fg(0.6)} {...caps}>{sd.venue}</Text>
        </Box>
        <Side id="meacscsu" align="right" />
      </Panel>

      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1.5rem">
        <Panel pal={pal} gap="1rem" borderTop={`0.375rem solid ${inkOf("meacnccu")}`}>
          <Label pal={pal}>{nameOf("meacnccu")} · how it got here</Label>
          <Flex align="center" gap="1.25rem">
            <Big pal={pal} value={nc.road.before} label="Before league play" ink={pal.down} size={4.5} />
            <Text fontSize="3rem" color={fg(0.35)}>→</Text>
            <Flex gap="0.625rem">
              {nc.road.league.map((sc0) => (
                <Flex key={sc0} direction="column" align="center" px="0.875rem" py="0.5rem" bg={pal.up}>
                  <Text fontSize="1.25rem" fontWeight="950" color="#FFFFFF">W</Text>
                  <Text fontSize="1.25rem" fontWeight="950" color="#FFFFFF" {...tab}>{sc0}</Text>
                </Flex>
              ))}
            </Flex>
          </Flex>
          <Text fontSize="1.25rem" fontWeight="800" color={fg(0.7)}>Lost to {nc.road.lost_to.join(", ")}</Text>
        </Panel>
        <Panel pal={pal} gap="1rem" borderTop={`0.375rem solid ${inkOf("meacscsu")}`}>
          <Label pal={pal}>{nameOf("meacscsu")} · how it got here</Label>
          <Flex align="center" gap="2rem">
            <Big pal={pal} value={`${sc.road.league_wins}-0`} label="In the MEAC" ink={pal.up} size={4.5} />
            <Big pal={pal} value={`+${sc.road.league_margin}`} label="Combined margin" ink={pal.brand} size={4.5} />
          </Flex>
          <Text fontSize="1.25rem" fontWeight="800" color={fg(0.7)}>Lost to {sc.road.lost_to.join(" and ")}, then won 3 straight in the league</Text>
        </Panel>
      </Grid>

      <Panel pal={pal} gap="1rem">
        <Flex align="baseline" justify="space-between">
          <Label pal={pal}>The series since {sd.series.since}</Label>
          <Text fontSize="1.5rem" fontWeight="950">
            {nameOf("meacscsu")} {sd.series.wins.meacscsu} · {nameOf("meacnccu")} {sd.series.wins.meacnccu}
          </Text>
        </Flex>
        <Grid templateColumns={`repeat(${sd.series.items.length}, minmax(0, 1fr))`} gap="0.75rem">
          {sd.series.items.map((m) => (
            <Flex key={m.season} direction="column" align="center" gap="0.5rem" py="1rem" bg={pal.bg} borderTop={`0.3125rem solid ${inkOf(m.winner)}`}>
              <Text fontSize="1.25rem" fontWeight="900" color={fg(0.6)} {...tab}>{m.season}</Text>
              <Logo id={m.winner} size={3} />
              <Text fontSize="1.75rem" fontWeight="950" {...tab}>{m.score}</Text>
              <Text fontSize="0.875rem" color={fg(0.5)} {...caps}>at {nameOf(m.at)}</Text>
            </Flex>
          ))}
        </Grid>
      </Panel>

      <Grid templateColumns="minmax(0, 1.5fr) minmax(0, 1fr)" gap="1.5rem">
        <Panel pal={pal} gap="0">
          <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1fr)" pb="0.625rem" borderBottom={`0.0625rem solid ${fg(0.14)}`} alignItems="center">
            <Flex align="center" gap="0.5rem"><Logo id="meacnccu" size={2} /><Text fontSize="1.125rem" {...caps}>{nameOf("meacnccu")}</Text></Flex>
            <Text fontSize="1rem" textAlign="center" color={pal.orange} {...caps}>Tale of the tape · rank of {sd.ranked_teams}</Text>
            <Flex align="center" gap="0.5rem" justify="flex-end"><Text fontSize="1.125rem" {...caps}>{nameOf("meacscsu")}</Text><Logo id="meacscsu" size={2} /></Flex>
          </Grid>
          {sd.tape.map((row) => {
            const f = tapeFmt[row.fmt];
            const better = row.meacnccu.r < row.meacscsu.r ? "meacnccu" : row.meacscsu.r < row.meacnccu.r ? "meacscsu" : null;
            const cell = (id, right) => (
              <Flex align="baseline" gap="0.5rem" justify={right ? "flex-end" : "flex-start"}>
                <Text fontSize="1.75rem" fontWeight="950" color={better === id ? inkOf(id) : fg(0.6)} {...tab}>{f(row[id].v)}</Text>
                <Text fontSize="1rem" fontWeight="900" color={fg(0.45)} {...tab}>No. {row[id].r}</Text>
              </Flex>
            );
            return (
              <Grid key={row.label} templateColumns="minmax(0, 1fr) minmax(0, 1.5fr) minmax(0, 1fr)" alignItems="center" py="0.625rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
                {cell("meacnccu", false)}
                <Text fontSize="1.125rem" fontWeight="900" textAlign="center" textTransform="uppercase">{row.label}</Text>
                {cell("meacscsu", true)}
              </Grid>
            );
          })}
        </Panel>
        <Flex direction="column" gap="1.5rem">
          {SD_IDS.map((id) => {
            const q = sd.teams[id].qb;
            return (
              <Panel key={id} pal={pal} gap="0.875rem" flex="1" borderLeft={`0.375rem solid ${inkOf(id)}`}>
                <Line pal={pal} id={id} name={q.name} line={`${q.line} · ${q.games} games`} />
                <Flex gap="2rem">
                  <Big pal={pal} value={q.adot.toFixed(1)} label="Avg depth of target" size={2.75} />
                  <Big pal={pal} value={pct0(q.deep30)} label={`Throws 30+ yds · league ${pct0(sd.league_deep30)}`} size={2.75} ink={q.deep30 > sd.league_deep30 ? pal.brand : pal.ink} />
                </Flex>
              </Panel>
            );
          })}
        </Flex>
      </Grid>
    </Frame>
  );
};

// ── NCCU at NSU: the comeback ──
// NCCU's win chance through the game (1 minus NSU's, the file's home side), drawn at the panel's
// own size so the line and labels aren't stretched.
const WP_W = 1232;
const WP_H = 260;
// `wp`: a game's win probability block (home side values); the chart shows the away team's chance,
// in `teamId`'s color. `marked`: which moments (1 based) get a number on the line.
const WinChart = ({ pal, wp: w, moments, teamId, marked, showLow = false }) => {
  const fg = fgOf(pal);
  const series = [1 - w.pregame_home, ...w.points.map((pt) => 1 - pt[2]), 1 - w.final_home];
  const n = series.length;
  const x = (i) => (i / (n - 1)) * WP_W;
  const y = (v) => WP_H - v * WP_H;
  const path = series.map((v, i) => `${i ? "L" : "M"} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const ink = inkOf(teamId);
  const quarters = [];
  w.points.forEach((pt, i) => { if (i && pt[0] !== w.points[i - 1][0]) quarters.push({ i: i + 1, q: pt[0] }); });
  const lowI = series.reduce((m, v, i) => (v < series[m] ? i : m), 0);
  // The moments below, numbered on the line (a play the file has no chance for sits at the end).
  const marks = moments.map((m, k) => {
    const at = w.points.findIndex((pt) => pt[3] === m.seq);
    const i = at >= 0 ? at + 1 : n - 1;
    return { k: k + 1, i, v: series[i] };
  }).filter((m) => !marked || marked.includes(m.k));
  return (
    <svg viewBox={`0 0 ${WP_W} ${WP_H}`} width="100%" height={WP_H} style={{ display: "block", overflow: "visible" }}>
      <line x1="0" y1={WP_H / 2} x2={WP_W} y2={WP_H / 2} stroke={fg(0.25)} strokeWidth="1.5" strokeDasharray="6 6" />
      {quarters.map((qq) => (
        <g key={qq.q}>
          <line x1={x(qq.i)} y1="0" x2={x(qq.i)} y2={WP_H} stroke={fg(0.12)} strokeWidth="1.5" />
          <text x={x(qq.i) + 8} y="20" fill={fg(0.5)} fontSize="18" fontWeight="900">Q{qq.q}</text>
        </g>
      ))}
      <path d={`${path} L ${WP_W} ${WP_H} L 0 ${WP_H} Z`} fill={ink} fillOpacity="0.22" />
      <path d={path} fill="none" stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      {showLow && <circle cx={x(lowI)} cy={y(series[lowI])} r="9" fill={pal.bg} stroke={pal.brand} strokeWidth="4" />}
      <circle cx={x(n - 1)} cy={y(series[n - 1])} r="9" fill={ink} />
      {marks.map((m) => (
        <g key={m.k}>
          <circle cx={x(m.i)} cy={Math.min(Math.max(y(m.v), 18), WP_H - 18)} r="16" fill={pal.brand} />
          <text x={x(m.i)} y={Math.min(Math.max(y(m.v), 18), WP_H - 18) + 6} textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="900">{m.k}</text>
        </g>
      ))}
    </svg>
  );
};

// ── The last 1:36, one row per moment: the number on the chart, the clock, who had the ball, what
// happened (each name in its team's color with its logo), the field (NCCU's goal on the left, NSU's on
// the right, the ball's path in the offense's color) and NCCU's win chance before and after.
const Who = ({ name, id }) => (
  <Box as="span" display="inline-flex" alignItems="center" gap="0.3125rem" verticalAlign="bottom" whiteSpace="nowrap">
    <Logo id={id} size={1.375} />
    <Box as="span" color={inkOf(id)} fontWeight="950">{name}</Box>
  </Box>
);

const MiniField = ({ pal, from, to, ball, kick, ends }) => {
  const fg = fgOf(pal);
  const ink = inkOf(ball);
  const left = Math.min(from, to);
  const width = Math.abs(to - from);
  return (
    <Flex h="2.25rem" w="100%" overflow="hidden" borderRadius="0.25rem">
      <Box w="9%" bg={inkOf(ends[0])} />
      <Box position="relative" flex="1" bg="#1F4F2B">
        {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((yd) => <Box key={yd} position="absolute" top={0} bottom={0} left={`${yd}%`} w="0.0625rem" bg={yd === 50 ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.14)"} />)}
        <Box position="absolute" top="50%" left={`${left}%`} w={`${width}%`} h="0.4375rem" transform="translateY(-50%)" borderRadius="full"
          bg={kick ? "transparent" : ink} borderTop={kick ? "0.1875rem dashed #FFFFFF" : "none"} />
        <Box position="absolute" top="50%" left={`${from}%`} w="0.75rem" h="0.75rem" borderRadius="full" bg="#FFFFFF" border={`0.1875rem solid ${ink}`} transform="translate(-50%, -50%)" />
        <Box position="absolute" top="50%" left={`${to}%`} w="0.625rem" h="0.625rem" borderRadius="full" bg={kick ? fg(0.9) : "#FFFFFF"} transform="translate(-50%, -50%)" />
      </Box>
      <Box w="9%" bg={inkOf(ends[1])} />
    </Flex>
  );
};

const WinShift = ({ pal, from, to }) => {
  const fg = fgOf(pal);
  const d = (to - from) * 100;
  const up = d >= 0;
  return (
    <Box>
      <Flex align="baseline" gap="0.5rem" justify="flex-end">
        <Text fontSize="1.125rem" fontWeight="800" color={fg(0.5)} {...tab}>{pct1(from)} →</Text>
        <Text fontSize="1.625rem" fontWeight="950" {...tab}>{pct1(to)}</Text>
      </Flex>
      <Box position="relative" h="0.75rem" mt="0.375rem" bg={fg(0.1)} borderRadius="full">
        <Box position="absolute" top={0} bottom={0} left={`${Math.min(from, to) * 100}%`} w={`${Math.abs(to - from) * 100}%`} bg={up ? pal.up : pal.down} borderRadius="full" />
        <Box position="absolute" top="-0.25rem" bottom="-0.25rem" left={`${from * 100}%`} w="0.1875rem" bg={fg(0.6)} />
      </Box>
      <Text fontSize="1rem" fontWeight="950" textAlign="right" mt="0.25rem" color={up ? pal.up : pal.down} {...tab}>{up ? "+" : "−"}{Math.abs(d).toFixed(1)} pts</Text>
    </Box>
  );
};

// The score after the moment (after the extra point on a touchdown): two boxes, away left and home
// right, each with its abbreviation; the team ahead is filled in its color.
const ScoreAfter = ({ pal, score, ids }) => {
  const fg = fgOf(pal);
  const box = (id, pts, ahead) => (
    <Flex direction="column" align="center" justify="center" w="4rem" py="0.375rem" bg={ahead ? inkOf(id) : pal.bg} border={ahead ? "none" : `0.0625rem solid ${fg(0.15)}`}>
      <Text fontSize="0.75rem" fontWeight="950" letterSpacing="0.06em" color={ahead ? "#FFFFFF" : fg(0.7)} textTransform="uppercase">{teamShort(id)}</Text>
      <Text fontSize="1.75rem" fontWeight="950" lineHeight={1.05} color={ahead ? "#FFFFFF" : pal.ink} {...tab}>{pts}</Text>
    </Flex>
  );
  return (
    <Flex gap="0.125rem">
      {box(ids.away, score.away, score.away > score.home)}
      {box(ids.home, score.home, score.home > score.away)}
    </Flex>
  );
};

const Moment = ({ pal, m, k, first, ends, ids }) => {
  const fg = fgOf(pal);
  return (
    <Grid templateColumns="2.5rem 5.5rem 6.5rem minmax(0, 1fr) 15rem 8.25rem 11rem" columnGap="1.25rem" alignItems="center" py="1rem" borderTop={first ? "none" : `0.0625rem solid ${fg(0.08)}`}>
      <Flex w="2.25rem" h="2.25rem" borderRadius="full" bg={pal.brand} align="center" justify="center">
        <Text fontSize="1.125rem" fontWeight="950" color="#FFFFFF">{k}</Text>
      </Flex>
      <Box>
        {m.clock && <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" lineHeight={1.1} {...tab}>{m.clock}</Text>}
        {m.down && <Text fontSize={m.clock ? "0.875rem" : "1.125rem"} color={m.clock ? fg(0.6) : pal.ink} whiteSpace="nowrap" {...caps}>{m.down}</Text>}
      </Box>
      <Flex align="center" gap="0.5rem">
        <Logo id={m.ball} size={2} />
        <Text fontSize="0.875rem" color={fg(0.6)} lineHeight={1.1} {...caps}>{nameOf(m.ball)} ball</Text>
      </Flex>
      <Box minW={0}>
        <Text fontSize="1.25rem" color={pal.orange} {...caps}>{m.title}</Text>
        <Text fontSize="1.3125rem" fontWeight="800" lineHeight={1.45} mt="0.25rem">
          {m.text.map(([name, id, after], i) => <Box as="span" key={i}><Who name={name} id={id} />{after}</Box>)}
        </Text>
      </Box>
      <MiniField pal={pal} from={m.field.from} to={m.field.to} ball={m.ball} kick={m.field.kick} ends={ends} />
      <ScoreAfter pal={pal} score={m.score} ids={ids} />
      <WinShift pal={pal} from={m.wp[0]} to={m.wp[1]} />
    </Grid>
  );
};

const NccuComeback = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const low = nsu.low;
  return (
    <Frame pal={pal} innerRef={innerRef} headline={`Down to ${pct0(low.chance)} | and won`}>
      <Panel pal={pal} direction="row" align="center" gap="2.5rem" borderTop={`0.375rem solid ${inkOf("meacnccu")}`}>
        <Logo id="meacnccu" size={6} />
        <Box>
          <Text fontSize="5.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>
            {nsu.score.nccu}<Box as="span" color={fg(0.45)}>-{nsu.score.nsu}</Box>
          </Text>
          <Text fontSize="1.25rem" mt="0.5rem" color={fg(0.6)} {...caps}>{nameOf("meacnccu")} at {nameOf("meacnsu")}</Text>
        </Box>
        <Box ml="auto" textAlign="right">
          <Big pal={pal} value={pct0(low.chance)} label={`${nameOf("meacnccu")} chance, down ${low.score} with ${low.clock} left`} ink={pal.brand} size={5.5} />
        </Box>
      </Panel>

      <Panel pal={pal} gap="1rem">
        <Label pal={pal}>{nameOf("meacnccu")} win chance, every play</Label>
        <WinChart pal={pal} wp={nsu.wp} moments={nsu.moments} teamId="meacnccu" showLow />
      </Panel>

      <Panel pal={pal} gap="0">
        <Label pal={pal} mb="0.5rem">The last 1:36</Label>
        {nsu.moments.map((m, k) => <Moment key={m.seq} pal={pal} m={m} k={k + 1} first={k === 0} ends={["meacnccu", "meacnsu"]} ids={nsu.score_ids} />)}
      </Panel>

      <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="1.5rem">
        {nsu.nccu_players.map((pl) => <Panel key={pl.name} pal={pal} borderTop={`0.375rem solid ${inkOf("meacnccu")}`}><Line pal={pal} name={pl.name} line={pl.line} id="meacnccu" /></Panel>)}
        {nsu.nsu_players.map((pl) => <Panel key={pl.name} pal={pal} borderTop={`0.375rem solid ${inkOf("meacnsu")}`}><Line pal={pal} name={pl.name} line={pl.line} id="meacnsu" /></Panel>)}
      </Grid>
    </Frame>
  );
};

// ── SC State: 65 seconds ──
const ScsuDrive = ({ pal, innerRef }) => {
  const d = scsu.drive;
  const ends = ["meacscsu", "meachu"];
  const last = scsu.moments.length;
  return (
    <Frame pal={pal} innerRef={innerRef} headline="74 yards | 65 seconds">
      <Panel pal={pal} borderTop={`0.375rem solid ${inkOf("meacscsu")}`}>
        <Flex align="center" gap="1rem" mb="1.5rem"><Logo id="meacscsu" size={3} /><Label pal={pal}>The answer</Label></Flex>
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="1.5rem">
          <Big pal={pal} value={d.yards} label="Yards" ink={pal.brand} size={6.5} />
          <Big pal={pal} value={d.plays} label="Plays" size={6.5} />
          <Big pal={pal} value={d.seconds} label="Seconds" size={6.5} />
          <Big pal={pal} value={d.left} label="Left when Brown scored" ink={pal.up} size={6.5} />
        </Grid>
      </Panel>

      <Panel pal={pal} gap="1rem">
        <Label pal={pal}>{nameOf("meacscsu")} win chance, every play</Label>
        <WinChart pal={pal} wp={scsu.wp} moments={scsu.moments} teamId="meacscsu" marked={[1, last]} />
      </Panel>

      <Panel pal={pal} gap="0">
        <Label pal={pal} mb="0.5rem">The tie, then the drive</Label>
        {scsu.moments.map((m, k) => <Moment key={m.seq} pal={pal} m={m} k={k + 1} first={k === 0} ends={ends} ids={scsu.score_ids} />)}
      </Panel>

      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.5rem">
        {scsu.players.map((pl) => <Panel key={pl.name} pal={pal}><Line pal={pal} name={pl.name} line={pl.line} id="meacscsu" /></Panel>)}
      </Grid>
    </Frame>
  );
};

// ── Aaron Frye ──
const FryeClimb = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const max = Math.max(...frye.games.map((g) => Math.abs(g.epa)));
  const cols = "8rem 10rem minmax(0, 1.4fr) minmax(0, 1.6fr) minmax(0, 1fr)";
  const head = (t) => <Text fontSize="0.9375rem" color={fg(0.55)} {...caps}>{t}</Text>;
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Aaron Frye | is arriving">
      <Panel pal={pal}>
        <Flex align="center" gap="1rem" mb="1.25rem"><Logo id="swacasu" size={3} /><Label pal={pal}>{nameOf("swacasu")} · freshman QB · league games</Label></Flex>
        <Grid templateColumns={cols} columnGap="1.5rem" pb="0.625rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          {head("Week")}{head("Opponent")}{head("Passing")}{head("EPA per pass play")}{head("Rushing")}
        </Grid>
        {frye.games.map((g, i) => {
          const last = i === frye.games.length - 1;
          const w = (Math.abs(g.epa) / max) * 50;
          return (
            <Grid key={g.week} templateColumns={cols} columnGap="1.5rem" alignItems="center" minH="4.5rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}
              bg={last ? `rgba(${pal.fg}, 0.05)` : "transparent"} mx="-1.75rem" px="1.75rem">
              <Text fontSize="1.75rem" fontWeight="950" {...tab}>W{g.week}</Text>
              <Text fontSize="1.5rem" fontWeight="900">{g.opp}</Text>
              <Text fontSize={last ? "1.625rem" : "1.375rem"} fontWeight={last ? "950" : "800"} {...tab}>{g.pass}</Text>
              <Flex align="center" gap="1rem">
                <Box position="relative" flex="1" h="1.5rem">
                  <Box position="absolute" left="50%" top="-0.375rem" bottom="-0.375rem" w="0.125rem" bg={fg(0.3)} />
                  <Box position="absolute" top={0} bottom={0} bg={g.epa >= 0 ? pal.up : pal.down} borderRadius="0.25rem"
                    style={g.epa >= 0 ? { left: "50%", width: `${w}%` } : { right: "50%", width: `${w}%` }} />
                </Box>
                <Text fontSize="1.5rem" fontWeight="950" w="5rem" textAlign="right" color={g.epa >= 0 ? pal.up : pal.down} {...tab}>{epa(g.epa)}</Text>
              </Flex>
              <Text fontSize={last ? "1.625rem" : "1.375rem"} fontWeight={last ? "950" : "800"} {...tab}>{g.rush}</Text>
            </Grid>
          );
        })}
      </Panel>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.6fr)" gap="1.5rem">
        <Panel pal={pal}><Big pal={pal} value={frye.total_yards} label={`Total yards on ${frye.plays} plays at TSU`} ink={pal.brand} size={5.5} /></Panel>
        <Panel pal={pal} justify="center" gap="0.75rem">
          {frye.big.map((b) => <Text key={b} fontSize="1.75rem" fontWeight="950" textTransform="uppercase">{b}</Text>)}
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── Trey Holly ──
const HollyRun = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const maxC = Math.max(...holly.carries);
  const s = holly.season;
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Back to back | 200 yard games">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.5rem">
        {holly.games.map((g) => (
          <Panel key={g.opp} pal={pal} borderTop={`0.375rem solid ${inkOf("swacsu")}`} gap="0.75rem">
            <Label pal={pal}>{g.opp}</Label>
            <Text fontSize="9rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} letterSpacing="-0.04em" color={pal.brand} {...tab}>{g.yards}</Text>
          </Panel>
        ))}
      </Grid>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1.3fr)" gap="1.5rem">
        <Panel pal={pal} gap="1rem">
          <Label pal={pal}>Carries, last four league games</Label>
          <Flex align="flex-end" gap="1.25rem" h="12rem">
            {holly.carries.map((c, i) => (
              <Flex key={i} direction="column" align="center" justify="flex-end" flex="1" h="100%" gap="0.5rem">
                <Text fontSize="1.75rem" fontWeight="950" {...tab}>{c}</Text>
                <Box w="100%" h={`${(c / maxC) * 75}%`} bg={inkOf("swacsu")} />
              </Flex>
            ))}
          </Flex>
        </Panel>
        <Panel pal={pal} gap="1.5rem">
          <Flex align="center" gap="1rem"><Logo id="swacsu" size={3} /><Label pal={pal}>Trey Holly · league season</Label></Flex>
          <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="1rem">
            <Big pal={pal} value={s.carries} label="Carries" size={3.25} />
            <Big pal={pal} value={s.yards} label="Yards" size={3.25} />
            <Big pal={pal} value={s.td} label="TD" size={3.25} />
            <Big pal={pal} value={s.per_game} label="Per game" size={3.25} />
          </Grid>
          <Flex align="baseline" gap="1rem">
            <Text fontSize="1rem" color={fg(0.55)} {...caps}>EPA per carry, last two</Text>
            {holly.epa_last_two.map((v) => <Text key={v} fontSize="2rem" fontWeight="950" color={pal.up} {...tab}>{epa(v)}</Text>)}
          </Flex>
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── Jaylon Tolbert and Malachi Augustus ──
const TolbertStreak = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const top = 500;
  const a = tolbert.augustus;
  return (
    <Frame pal={pal} innerRef={innerRef} headline="300 yards | every league game">
      <Grid templateColumns="minmax(0, 1.6fr) minmax(0, 1fr)" gap="1.5rem">
        <Panel pal={pal} gap="1rem">
          <Flex align="center" gap="1rem"><Logo id="swacalc" size={3} /><Label pal={pal}>Jaylon Tolbert · passing yards, league games</Label></Flex>
          <Box position="relative" h="22rem" mt="1rem">
            <Box position="absolute" left={0} right={0} bottom={`${(300 / top) * 100}%`} borderTop={`0.125rem dashed ${pal.brand}`}>
              <Text position="absolute" right={0} top="-1.75rem" fontSize="1rem" color={pal.brand} {...caps}>300</Text>
            </Box>
            <Flex position="absolute" inset={0} align="flex-end" gap="1.25rem">
              {tolbert.yards.map((y, i) => (
                <Flex key={i} direction="column" align="center" justify="flex-end" flex="1" h="100%" gap="0.5rem">
                  <Text fontSize="1.75rem" fontWeight="950" {...tab}>{y}</Text>
                  <Box w="100%" h={`${(y / top) * 100}%`} bg={inkOf("swacalc")} />
                </Flex>
              ))}
            </Flex>
          </Box>
        </Panel>
        <Flex direction="column" gap="1.5rem">
          <Panel pal={pal}>
            <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem">
              <Big pal={pal} value={tolbert.td} label="TD" ink={pal.up} size={5} />
              <Big pal={pal} value={tolbert.int} label="INT" size={5} />
            </Grid>
          </Panel>
          <Panel pal={pal} gap="0.75rem" flex="1">
            <Label pal={pal}>Saturday</Label>
            <Text fontSize="1.75rem" fontWeight="950">{tolbert.saturday.line}</Text>
            <Text fontSize="1.375rem" fontWeight="800" color={fg(0.75)}>Never sacked · {epa(tolbert.saturday.epa)} EPA per play</Text>
          </Panel>
        </Flex>
      </Grid>
      <Panel pal={pal} gap="1.25rem" borderTop={`0.375rem solid ${pal.brand}`}>
        <Label pal={pal}>The breakout · Malachi Augustus, freshman WR</Label>
        <Grid templateColumns="minmax(0, 1fr) auto minmax(0, 1fr)" gap="2rem" alignItems="center">
          <Big pal={pal} value={`${a.before.catches} for ${a.before.yards}`} label={`First ${a.before.games} league games`} ink={fg(0.6)} size={4} />
          <Text fontSize="3rem" color={fg(0.35)}>→</Text>
          <Big pal={pal} value={`${a.saturday.catches} for ${a.saturday.yards}, ${a.saturday.td} TD`} label="Saturday" ink={pal.brand} size={4} />
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── Still the best ──
const StillBest = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Still the best | at what they do">
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.5rem">
        {best.map((b) => (
          <Panel key={`${b.id}-${b.unit}`} pal={pal} gap="0.875rem" borderLeft={`0.375rem solid ${inkOf(b.id)}`}>
            <Flex align="center" gap="1rem">
              <Logo id={b.id} size={3} />
              <Box>
                <Text fontSize="1.75rem" fontWeight="950" textTransform="uppercase" lineHeight={1}>{nameOf(b.id)}</Text>
                <Text fontSize="1.125rem" color={pal.orange} mt="0.25rem" {...caps}>{b.unit}</Text>
              </Box>
            </Flex>
            <Big pal={pal} value={b.value} label={b.label} ink={pal.brand} size={4.25} />
            <Text fontSize="1.25rem" fontWeight="800" color={fg(0.75)}>{b.note}</Text>
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── UAPB: the big play team ──
const UapbWon = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Big plays | win games">
      <Panel pal={pal} direction="row" align="center" gap="2.5rem">
        <Logo id="swacuapb" size={6} />
        <Box>
          <Text fontSize="5.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>
            {uapb.score.uapb}<Box as="span" color={fg(0.45)}>-{uapb.score.gsu}</Box>
          </Text>
          <Text fontSize="1.25rem" mt="0.5rem" color={fg(0.6)} {...caps}>at {nameOf("swacgsu")}</Text>
        </Box>
        <Flex ml="auto" gap="2.5rem">
          <Big pal={pal} value={`${uapb.streak} straight`} label="Wins" ink={pal.up} size={3.25} />
          <Big pal={pal} value={uapb.conf} label="In the West" size={3.25} />
        </Flex>
      </Panel>
      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1.5rem">
        {uapb.plays.map((pl) => (
          <Panel key={pl.name} pal={pal} gap="0.5rem" borderLeft={`0.375rem solid ${inkOf("swacuapb")}`}>
            <Text fontSize="6rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} letterSpacing="-0.03em" color={pal.brand} {...tab}>{pl.value}</Text>
            <Text fontSize="1.25rem" color={fg(0.65)} {...caps}>{pl.unit}</Text>
            <Text fontSize="1.75rem" fontWeight="950" textTransform="uppercase" mt="0.25rem">{pl.name}</Text>
          </Panel>
        ))}
      </Grid>
      <Panel pal={pal} gap="1rem">
        <Label pal={pal}>UAPB's identity · No. 1 in the league</Label>
        <Grid templateColumns={`repeat(${uapb.identity.length}, minmax(0, 1fr))`} gap="1.5rem">
          {uapb.identity.map((t) => (
            <Flex key={t} align="center" gap="1rem">
              <Text fontSize="3rem" fontWeight="950" fontStyle="italic" color={pal.up} lineHeight={1}>1</Text>
              <Text fontSize="1.375rem" fontWeight="950" textTransform="uppercase" lineHeight={1.15}>{t}</Text>
            </Flex>
          ))}
        </Grid>
      </Panel>
      <Flex align="center" gap="1rem" px="1.75rem" py="1rem" bg={pal.panel} borderLeft={`0.375rem solid ${pal.brand}`}>
        <Label pal={pal}>Next</Label>
        <Logo id="swacpvamu" size={2.25} />
        <Text fontSize="1.5rem" fontWeight="900">{uapb.next}, with the West on the line</Text>
      </Flex>
    </Frame>
  );
};

// ── Quick hits ──
const QuickHits = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Quick | hits">
      <Label pal={pal}>Return touchdowns</Label>
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.5rem">
        {quick.returns.map((r) => (
          <Panel key={r.name} pal={pal} gap="0.75rem" borderTop={`0.375rem solid ${inkOf(r.id)}`}>
            <Flex align="center" gap="0.75rem"><Logo id={r.id} size={2.5} /><Text fontSize="1.125rem" color={fg(0.6)} {...caps}>{r.kind}</Text></Flex>
            <Text fontSize="5.5rem" fontWeight="950" fontStyle="italic" lineHeight={0.9} color={pal.brand} {...tab}>{r.yards}</Text>
            <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase">{r.name}</Text>
          </Panel>
        ))}
      </Grid>
      <Grid templateColumns="minmax(0, 1.2fr) minmax(0, 1fr)" gap="1.5rem">
        <Panel pal={pal} gap="1.25rem">
          <Label pal={pal}>Crowds</Label>
          {quick.crowds.map((c) => {
            const max = Math.max(c.crowd, c.capacity);
            return (
              <Box key={c.id}>
                <Flex align="center" gap="0.75rem" mb="0.5rem">
                  <Logo id={c.id} size={2.25} />
                  <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase">{nameOf(c.id)}</Text>
                  <Text fontSize="1.5rem" fontWeight="950" ml="auto" {...tab}>{c.crowd.toLocaleString("en-US")}</Text>
                  <Text fontSize="1.125rem" fontWeight="800" color={fg(0.55)} {...tab}>of {c.capacity.toLocaleString("en-US")} seats</Text>
                </Flex>
                <Box position="relative" h="1.25rem" bg={fg(0.08)}>
                  <Box position="absolute" left={0} top={0} bottom={0} w={`${(c.capacity / max) * 100}%`} border={`0.125rem solid ${fg(0.35)}`} />
                  <Box position="absolute" left={0} top="0.25rem" bottom="0.25rem" w={`${(c.crowd / max) * 100}%`} bg={inkOf(c.id)} />
                </Box>
              </Box>
            );
          })}
        </Panel>
        <Panel pal={pal} gap="1rem">
          <Label pal={pal}>Kicking</Label>
          {quick.kicking.map((k) => <Text key={k} fontSize="1.5rem" fontWeight="900" lineHeight={1.25}>{k}</Text>)}
        </Panel>
      </Grid>
    </Frame>
  );
};

export const RECAP_POSTERS = [
  { id: "east", chip: "SWAC East", Poster: EastRace },
  { id: "west", chip: "SWAC West", Poster: WestRace },
  { id: "meac", chip: "MEAC race", Poster: MeacRace },
  { id: "showdown", chip: "NCCU at SC State", Poster: Showdown },
  { id: "nsu", chip: "NCCU comeback", Poster: NccuComeback },
  { id: "scsu", chip: "SC State 65 seconds", Poster: ScsuDrive },
  { id: "uapb", chip: "UAPB big plays", Poster: UapbWon },
  { id: "best", chip: "Still the best", Poster: StillBest },
  { id: "frye", chip: "Aaron Frye", Poster: FryeClimb },
  { id: "holly", chip: "Trey Holly", Poster: HollyRun },
  { id: "tolbert", chip: "Tolbert + Augustus", Poster: TolbertStreak },
  { id: "quick", chip: "Quick hits", Poster: QuickHits },
];

