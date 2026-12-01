import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { Activity, BarChart3, LayoutDashboard, Route, Users } from "lucide-react";
import { Micro, BigNumber, Headline } from "../../molecules/home/LiveTile";
import { buildBoxscore, buildCountingRows, buildAdvancedRows, teamAccent, teamLogo, teamShort } from "../../game/export/exportData";
import { buildScoringPlays } from "../../../utils/gameSummary/scoringPlaysModel";
import { FauxAiSummarySlide } from "./FauxAiSummarySlide";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Game title screen > live tile faces.
//
// `buildTitleTiles(game, h, header)` returns one entry per section, `{ id, label, icon, faces }`, where each face
// is a real view of that section for the home page's LiveTile to rotate through. A face whose data is missing is
// left out, never drawn empty; a tile with no faces is left out.
// Faces are sized in cqmin (the tile is a size container), with the LiveTile type atoms.
// ─────────────────────────────────────────────────────────────────────────────

const tab = { fontVariantNumeric: "tabular-nums" };
const Logo = ({ id, size = 9 }) => <Image src={teamLogo(id)} alt="" w={`${size}cqmin`} h={`${size}cqmin`} objectFit="contain" flexShrink={0} />;

const lastName = (name) => {
  const s = String(name ?? "").trim();
  if (!s) return null;
  if (s.includes(",")) return s.split(",")[0].trim();
  const parts = s.split(" ");
  return parts.length > 1 ? parts.slice(1).join(" ") : s;
};
const nameSize = (n) => (String(n).length > 11 ? 9 : String(n).length > 8 ? 11 : 13);

const Face = ({ children }) => <Flex direction="column" justify="center" h="100%" gap="2.5cqmin" minW={0}>{children}</Flex>;

// Two teams on one measure: logo, bar in team color, number.
const PairFace = ({ label, h, a, b, fmt, lowerIsBetter = false }) => {
  const nums = [Number(a), Number(b)].filter(Number.isFinite);
  const max = Math.max(...nums.map(Math.abs), 1e-9);
  const best = nums.length === 2 ? (lowerIsBetter ? Math.min(...nums) : Math.max(...nums)) : null;
  return (
    <Face>
      <Micro>{label}</Micro>
      {[[h.awayId, a], [h.homeId, b]].map(([id, v]) => (
        <Flex key={id} align="center" gap="3cqmin">
          <Logo id={id} size={10} />
          <Box flex="1" h="4cqmin" bg="bg.card" borderRadius="full" overflow="hidden">
            <Box h="100%" bg={teamAccent(id)} borderRadius="full" style={{ width: `${Number.isFinite(Number(v)) ? (Math.abs(Number(v)) / max) * 100 : 0}%` }} />
          </Box>
          <BigNumber size={13} color={Number(v) === best ? "text.primary" : "text.muted"} minW="26cqmin" textAlign="right">{v == null ? "—" : fmt(v)}</BigNumber>
        </Flex>
      ))}
    </Face>
  );
};

// ── Game Summary: a live miniature of the summary screen, then the line score and the go ahead score ──
const SummaryMini = ({ game, header, leagueAvg }) => (
  <Box position="relative" h="100%" minH="40cqmin" borderRadius="2cqmin" overflow="hidden" border="0.0625rem solid" borderColor="line" pointerEvents="none" aria-hidden="true">
    <FauxAiSummarySlide game={game} header={header} leagueAvg={leagueAvg} />
  </Box>
);

// ── Scoring ──
const LineScore = ({ game, h }) => {
  const q = game?.score_by_quarter ?? {};
  const labels = q.labels ?? [];
  const cols = `10cqmin repeat(${labels.length}, minmax(0, 1fr)) 16cqmin`;
  const row = (id, vals, total) => (
    <Grid templateColumns={cols} alignItems="center" columnGap="1.5cqmin" py="1.5cqmin">
      <Logo id={id} size={9} />
      {vals.map((v, i) => <Text key={i} textAlign="center" fontSize="6.5cqmin" fontWeight="800" color="text.secondary" style={tab}>{v}</Text>)}
      <BigNumber size={11} textAlign="right" color={h.winnerId === id ? "text.primary" : "text.muted"}>{total ?? "—"}</BigNumber>
    </Grid>
  );
  return (
    <Face>
      <Grid templateColumns={cols} columnGap="1.5cqmin">
        <Box />
        {labels.map((l) => <Micro key={l} textAlign="center">{l.replace(/^Q/, "")}</Micro>)}
        <Micro textAlign="right">T</Micro>
      </Grid>
      {row(h.awayId, q.away ?? [], h.away.score)}
      <Box h="0.0625rem" bg="line" />
      {row(h.homeId, q.home ?? [], h.home.score)}
    </Face>
  );
};

// The score that put the winner in front for good.
const goAhead = (plays, winnerId, awayId) => {
  let pick = null;
  plays.forEach((p) => {
    const a = Number(p.awayScore);
    const hm = Number(p.homeScore);
    if (!Number.isFinite(a) || !Number.isFinite(hm)) return;
    const winnerLeads = winnerId === awayId ? a > hm : hm > a;
    if (!winnerLeads) pick = null;
    else if (!pick) pick = p;
  });
  return pick;
};

const GoAheadFace = ({ play }) => (
  <Face>
    <Micro>Go ahead for good</Micro>
    <Flex align="center" gap="3cqmin"><Logo id={play.teamId} size={11} /><BigNumber size={12} style={tab}>{play.awayScore}–{play.homeScore}</BigNumber></Flex>
    <Headline size={6.5} lines={3}>{play.line}</Headline>
    <Micro>{play.quarter > 4 ? "OT" : `Q${play.quarter}`} · {play.clock}</Micro>
  </Face>
);

// ── Advanced ──
const WinProbFace = ({ game, h }) => {
  const wp = game?.win_probability ?? {};
  const pts = [];
  if (typeof wp.pregame_home === "number") pts.push(wp.pregame_home);
  (Array.isArray(wp.timeline) ? wp.timeline : []).forEach((p) => { if (typeof p?.wp_home === "number") pts.push(p.wp_home); });
  if (typeof wp.final?.home === "number") pts.push(wp.final.home);
  if (pts.length < 2) return null;
  const W = 200;
  const H = 100;
  const path = pts.map((v, i) => `${i ? "L" : "M"} ${(i / (pts.length - 1)) * W} ${(1 - v) * H}`).join(" ");
  return (
    <Face>
      <Micro>Win probability</Micro>
      <Flex gap="2cqmin" h="45cqmin">
        <Flex direction="column" justify="space-between"><Logo id={h.homeId} size={8} /><Logo id={h.awayId} size={8} /></Flex>
        <Box flex="1" color="text.primary">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" width="100%" height="100%">
            <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="currentColor" strokeOpacity="0.25" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
            <path d={path} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </Box>
      </Flex>
    </Face>
  );
};

// ── Drives ──
const DriveStripsFace = ({ drives, h }) => (
  <Face>
    <Grid templateColumns="1fr 1fr" columnGap="4cqmin" h="62cqmin">
      {[h.awayId, h.homeId].map((id) => {
        const list = drives.filter((d) => d.offense_team === id);
        return (
          <Flex key={id} direction="column" minH={0}>
            <Flex align="center" gap="2cqmin" mb="2cqmin"><Logo id={id} size={8} /><BigNumber size={9}>{list.length}</BigNumber></Flex>
            <Flex direction="column" justify="space-evenly" flex="1" minH={0}>
              {list.map((d) => {
                const from = Math.max(0, Math.min(100, Number(d.start_yardline_absolute) || 0));
                const to = Math.max(0, Math.min(100, Number(d.end_yardline_absolute) || from));
                return (
                  <Box key={d.drive_id} position="relative" h="1.4cqmin" bg="bg.card" borderRadius="full">
                    <Box position="absolute" top={0} bottom={0} left={`${Math.min(from, to)}%`} w={`${Math.max(Math.abs(to - from), 1.5)}%`} bg={teamAccent(id)} opacity={d.is_scoring_drive ? 1 : 0.4} borderRadius="full" />
                  </Box>
                );
              })}
            </Flex>
          </Flex>
        );
      })}
    </Grid>
  </Face>
);

const ScoringDrivesFace = ({ drives, h }) => (
  <Face>
    <Micro>Scoring drives</Micro>
    {[h.awayId, h.homeId].map((id) => {
      const list = drives.filter((d) => d.offense_team === id);
      const scored = list.filter((d) => d.is_scoring_drive).length;
      return (
        <Flex key={id} align="center" gap="3cqmin">
          <Logo id={id} size={10} />
          <BigNumber size={14}>{scored}</BigNumber>
          <Micro>of {list.length}</Micro>
        </Flex>
      );
    })}
  </Face>
);

const LongestDriveFace = ({ drive }) => (
  <Face>
    <Micro>Longest drive</Micro>
    <Flex align="center" gap="3cqmin"><Logo id={drive.offense_team} size={11} /><Headline size={7} lines={1}>{teamShort(drive.offense_team)}</Headline></Flex>
    <Flex gap="5cqmin" align="baseline">
      <Box><BigNumber size={13}>{drive.yards_net}</BigNumber><Micro>yards</Micro></Box>
      <Box><BigNumber size={13}>{drive.plays_total}</BigNumber><Micro>plays</Micro></Box>
    </Flex>
    {(drive.drive_result ?? drive.result) && <Micro color="text.secondary">{drive.drive_result ?? drive.result}</Micro>}
  </Face>
);

// ── Players: one player per face ──
const PlayerFace = ({ role, name, line, teamId }) => {
  const last = lastName(name);
  return (
    <Face>
      <Micro>{role}</Micro>
      <Box borderLeft="1.6cqmin solid" borderColor={teamAccent(teamId)} pl="3.5cqmin">
        <Headline size={nameSize(last)} lines={1}>{last}</Headline>
        <Text fontSize="6cqmin" fontWeight="900" color="text.secondary" mt="2cqmin" lineHeight={1.25} style={tab}>{line}</Text>
      </Box>
    </Face>
  );
};

const playerFaces = (game, teamId) => {
  const box = buildBoxscore(game, teamId);
  const pass = box.passers?.[0];
  const rush = box.rushers?.[0];
  const rec = box.receivers?.[0];
  const defense = game?.individual_stats?.[teamId]?.defense ?? [];
  const tackler = [...defense].sort((a, b) => (Number(b.tackles) || 0) - (Number(a.tackles) || 0))[0];
  return [
    pass && <PlayerFace key="pass" role="Passing" name={pass.name} teamId={teamId} line={[`${pass.completions ?? 0}/${pass.attempts ?? 0}`, `${pass.yards ?? 0} yds`, pass.touchdowns ? `${pass.touchdowns} TD` : null].filter(Boolean).join(" · ")} />,
    rush && <PlayerFace key="rush" role="Rushing" name={rush.name} teamId={teamId} line={[`${rush.attempts ?? 0} car`, `${rush.yards ?? 0} yds`].join(" · ")} />,
    rec && <PlayerFace key="rec" role="Receiving" name={rec.name} teamId={teamId} line={[`${rec.receptions ?? 0} rec`, `${rec.yards ?? 0} yds`].join(" · ")} />,
    tackler && Number(tackler.tackles) > 0 && <PlayerFace key="tkl" role="Tackles" name={tackler.name} teamId={teamId} line={[`${tackler.tackles} tkl`, tackler.sacks ? `${tackler.sacks} sk` : null, tackler.tfl ? `${tackler.tfl} tfl` : null].filter(Boolean).join(" · ")} />,
  ].filter(Boolean);
};

export const buildTitleTiles = (game, h, header, leagueAvg = null) => {
  const plays = buildScoringPlays({ scoringPlays: game?.scoring_plays, driveSummary: game?.drive_summary, awayId: h.awayId, homeId: h.homeId, identity: null });
  const counting = Object.fromEntries(buildCountingRows(game).map((r) => [r.key, r]));
  const advanced = Object.fromEntries(buildAdvancedRows(game).map((r) => [r.key, r]));
  const drives = game?.drive_summary ?? [];
  const pair = (r, label) => (r && (r.away != null || r.home != null) ? <PairFace key={r.key} label={label ?? r.label} h={h} a={r.away} b={r.home} fmt={r.fmt} lowerIsBetter={r.lowerIsBetter} /> : null);
  const ahead = h.winnerId ? goAhead(plays, h.winnerId, h.awayId) : null;
  const longest = [...drives].sort((a, b) => (Number(b.yards_net) || 0) - (Number(a.yards_net) || 0))[0];

  return [
    { id: "info", label: "Game Summary", icon: LayoutDashboard, faces: [
      <SummaryMini key="mini" game={game} header={header} leagueAvg={leagueAvg} />,
      <LineScore key="line" game={game} h={h} />,
      ahead && <GoAheadFace key="ahead" play={ahead} />,
    ] },
    { id: "team", label: "Team Stats", icon: BarChart3, faces: [
      pair(counting.totYds, "Total yards"), pair(counting.passYds, "Passing yards"), pair(counting.rushYds, "Rushing yards"), pair(counting.third, "3rd down"),
    ] },
    { id: "advanced", label: "Advanced Stats", icon: Activity, faces: [
      <WinProbFace key="wp" game={game} h={h} />, pair(advanced.sr, "Success rate"), pair(advanced.epaPlay, "EPA / play"), pair(advanced.expl, "Explosive plays"),
    ] },
    drives.length > 0 && { id: "drives", label: "Drives", icon: Route, faces: [
      <DriveStripsFace key="strips" drives={drives} h={h} />,
      <ScoringDrivesFace key="scoring" drives={drives} h={h} />,
      longest && <LongestDriveFace key="longest" drive={longest} />,
    ] },
    { id: "away", label: `${header.away.shortName} Players`, icon: Users, faces: playerFaces(game, h.awayId) },
    { id: "home", label: `${header.home.shortName} Players`, icon: Users, faces: playerFaces(game, h.homeId) },
  ]
    .filter(Boolean)
    .map((t) => ({ ...t, faces: t.faces.filter((f) => f && !(f.type === WinProbFace && !hasWinProb(game))) }))
    .filter((t) => t.faces.length > 0);
};

const hasWinProb = (game) => {
  const wp = game?.win_probability ?? {};
  return (Array.isArray(wp.timeline) ? wp.timeline.length : 0) > 0;
};
