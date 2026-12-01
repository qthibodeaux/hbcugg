import { useMemo } from "react";
import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { ExportWordmark } from "../../molecules/export/ExportWordmark";
import { buildHeader, contrast, teamAccent, teamLogo, teamMeta, teamShortName, teamMascot } from "../../game/export/exportData";
import { useColorScheme } from "../../../theme/colorScheme";
import { FauxAiFit } from "./FauxAiFit";
import LiveTile, { TileStyles } from "../../molecules/home/LiveTile";
import { buildTitleTiles } from "./fauxAiGameTitleTiles";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Game title screen: what opens when a game is picked from the week. The star is the deluxe
// banner, centered and big: each team's color fading in from its own side, its logo bleeding off the edge,
// name and mascot, records, the scores (winner bright, loser muted), and in the middle FINAL, the margin,
// week, date, venue and attendance. The leaders ticker runs under it. Below, one row of live tiles, each a
// small real view of a section and the way into it (Scoring, Team Stats, Advanced Stats, Drives, and each
// team's players).
//
// It is the game's "summary" section (the id the chat already sends for a game's overview). Light and Night
// follow the theme; the banner's team fades are its hero gradient (AgentDesignBible 1c, 2b). An entrance plays
// when the screen opens and is skipped for reduced motion. Drawn at 120rem by 67.5rem, shown with `FauxAiFit`.
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const tab = { fontVariantNumeric: "tabular-nums" };
const caps = { textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: "900" };

const MOTION_CSS = `
  @keyframes ggTitleInLeft { from { opacity: 0; transform: translateX(-6rem); } to { opacity: 1; transform: none; } }
  @keyframes ggTitleInRight { from { opacity: 0; transform: translateX(6rem); } to { opacity: 1; transform: none; } }
  @keyframes ggTitleScore { from { opacity: 0; transform: scale(0.85); } to { opacity: 1; transform: none; } }
  @keyframes ggTitleRise { from { opacity: 0; transform: translateY(2rem); } to { opacity: 1; transform: none; } }
  @keyframes ggTitleTicker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  .gg-title-left { animation: ggTitleInLeft 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .gg-title-right { animation: ggTitleInRight 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
  .gg-title-score { animation: ggTitleScore 0.5s ease-out 0.45s both; }
  .gg-title-mid { animation: ggTitleScore 0.5s ease-out 0.3s both; }
  .gg-title-tile { animation: ggTitleRise 0.5s ease-out both; }
  .gg-title-ticker { animation: ggTitleTicker 70s linear infinite; }
  .gg-title-tile:hover .gg-title-ring { opacity: 1; }
  .gg-gpt-title-tiles .hl-tile { border-radius: 0 !important; border-top-width: 0 !important; }
  @media (prefers-reduced-motion: reduce) {
    .gg-title-left, .gg-title-right, .gg-title-score, .gg-title-mid, .gg-title-tile { animation: none; }
    .gg-title-ticker { animation: none; }
  }
`;

const fmtDate = (iso) => {
  if (!iso) return null;
  const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
};

// The name is never cut: the size steps down with its length.
const nameSize = (name) => {
  const n = String(name ?? "").length;
  return n <= 6 ? "4.8rem" : n <= 9 ? "3.9rem" : n <= 12 ? "3.1rem" : "2.6rem";
};

// ── The banner: one team's side ──
const Side = ({ team, right, winner, played }) => {
  const name = teamShortName(team.id);
  return (
    <Box className={right ? "gg-title-right" : "gg-title-left"} position="relative" h="100%" overflow="hidden">
      <Image src={teamLogo(team.id)} alt="" position="absolute" top="-4rem" {...(right ? { right: "-6rem" } : { left: "-6rem" })} w="34rem" h="34rem" objectFit="contain" opacity={0.18} pointerEvents="none" />
      {/* Identity on the outer side, the score in its own column toward the middle, so they never overlap. */}
      <Grid position="relative" h="100%" px="2.5rem" columnGap="1.5rem" alignItems="center" templateColumns={right ? "auto minmax(0, 1fr)" : "minmax(0, 1fr) auto"}>
      {right && played && <Score team={team} winner={winner} />}
      <Flex direction="column" justify="center" align={right ? "flex-end" : "flex-start"} gap="0.6rem" textAlign={right ? "right" : "left"} minW={0}>
        <Image src={teamLogo(team.id)} alt="" w="7rem" h="7rem" objectFit="contain" mb="0.5rem" />
        <Text {...heavy} fontStyle="italic" fontSize={nameSize(name)} lineHeight={0.92} letterSpacing="-0.02em" textTransform="uppercase" color="text.primary" whiteSpace="nowrap">{name}</Text>
        <Text {...heavy} fontSize="2rem" lineHeight={1} textTransform="uppercase" letterSpacing="0.04em" color="text.secondary" whiteSpace="nowrap">{teamMascot(team.id)}</Text>
        {(team.confRecord || team.record) && (
          <Flex gap="0.75rem" align="baseline" mt="0.4rem" direction={right ? "row-reverse" : "row"}>
            {team.confRecord && <Text {...heavy} fontSize="1.6rem" color="text.primary" style={tab}>{team.confRecord} {String(team.conference ?? "").toUpperCase()}</Text>}
            {team.record && <Text fontSize="1.4rem" fontWeight="800" color="text.muted" style={tab}>({team.record})</Text>}
          </Flex>
        )}
      </Flex>
      {!right && played && <Score team={team} winner={winner} />}
      </Grid>
    </Box>
  );
};

const Score = ({ team, winner }) => (
  <Text className="gg-title-score" {...heavy} fontStyle="italic" fontSize="11rem" lineHeight={1} letterSpacing="-0.04em" color={winner ? "text.primary" : "text.muted"} style={tab}>
    {team.score}
  </Text>
);

// The details sit in the middle of the banner.
const Middle = ({ h, game, header, leagueAvg, winnerShort, onSection }) => {
  const played = h.away.score != null && h.home.score != null;
  const venue = game?.venue ?? {};
  const place = [venue.name ?? venue.stadium, [venue.city, venue.state].filter(Boolean).join(", ")].filter(Boolean).join(" · ");
  return (
    <Grid className="gg-title-mid" templateRows="minmax(0, 1fr) auto minmax(0, 1fr)" px="1.5rem" textAlign="center" borderLeft="0.125rem solid" borderRight="0.125rem solid" borderColor="line.strong" minH={0}>
      <Box />
      <Flex direction="column" align="center" gap="0.9rem">
        <ExportWordmark ink="var(--gg-ink)" accent="var(--chakra-colors-brand-500)" size="2.6rem" />
        {played ? (
          <>
            <Box bg="brand.500" color="white" px="1.1rem" py="0.25rem" borderRadius="0.375rem"><Text {...caps} fontSize="1.2rem">{h.isOT ? "Final · OT" : "Final"}</Text></Box>
            {h.margin ? <Text {...heavy} fontSize="2.2rem" lineHeight={1} textTransform="uppercase" color="text.primary" whiteSpace="nowrap">{winnerShort} by {h.margin}</Text> : <Text {...heavy} fontSize="2.2rem" color="text.primary">Tied</Text>}
          </>
        ) : (
          <Text {...heavy} fontSize="2.6rem" lineHeight={1} color="text.primary" whiteSpace="nowrap">{game?.kickoff_time ?? "TBA"}</Text>
        )}
        <Text {...caps} fontSize="1.05rem" color="text.secondary" whiteSpace="nowrap">{[h.weekLabel, fmtDate(h.date)].filter(Boolean).join(" · ")}</Text>
        {place && <Text fontSize="1.05rem" fontWeight="800" color="text.muted" lineHeight={1.3} maxW="20rem">{place}</Text>}
        {Number(game?.attendance) > 0 && <Text {...caps} fontSize="1rem" color="text.muted" style={tab}>Attendance {Number(game.attendance).toLocaleString("en-US")}</Text>}
      </Flex>
      <Box />
    </Grid>
  );
};

const formatTickerPlayer = (raw) => {
  const s = String(raw ?? "").trim();
  if (!s.includes(",")) return s;
  const [last, first] = s.split(",").map((part) => part.trim());
  return first ? `${first} ${last}` : last;
};

const Ticker = ({ game }) => {
  const [scheme] = useColorScheme();
  const rows = (Array.isArray(game?.ticker) ? game.ticker : []).filter((row) => row?.label && row?.text);
  if (!rows.length) return null;
  const tickerInk = (id) => {
    const colors = teamMeta(id)?.colors;
    const bg = scheme === "light" ? "#FFFFFF" : "#141416";
    return [colors?.primary, colors?.secondary].filter(Boolean).sort((a, b) => contrast(b, bg) - contrast(a, bg))[0] ?? "var(--gg-ink)";
  };
  const loop = [...rows, ...rows];
  return (
    <Box h="4.3rem" flexShrink={0} overflow="hidden" border="0.125rem solid" borderColor="line.strong" bg="bg.secondary">
      <Flex className="gg-title-ticker" h="full" align="center" gap="3.5rem" w="max-content">
        {loop.map((row, i) => {
          const teamColor = row.team_id ? tickerInk(row.team_id) : "text.secondary";
          const hasLeaderName = row.kind === "leader" && /\s(?=\d)/.test(row.text);
          const rawName = hasLeaderName ? row.text.split(/\s(?=\d)/)[0] : null;
          const statTail = hasLeaderName ? row.text.slice(rawName.length) : null;
          return (
            <Flex key={`${row.label}-${i}`} align="baseline" gap="0.75rem" flexShrink={0}>
              <Text {...caps} fontSize="1.15rem" fontWeight="950" letterSpacing="0.14em" color={teamColor}>
                {String(row.label).toUpperCase()}
              </Text>
              <Text fontSize="1.4rem" fontWeight="900" color="text.primary" whiteSpace="nowrap" style={tab}>
                {hasLeaderName ? (
                  <>
                    <Box as="span" color={teamColor} fontWeight="950">{formatTickerPlayer(rawName)}</Box>
                    {statTail}
                  </>
                ) : row.text}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
};

// ── Live tiles: the home page LiveTile, rotating through real views of each section (fauxAiGameTitleTiles.js) ──

export const FauxAiGameTitleSlide = ({ game, header, onSection, leagueAvg = null }) => {
  const h = useMemo(() => buildHeader(game), [game]);
  const played = h.away.score != null && h.home.score != null && h.status !== "scheduled";
  const winnerShort = h.winnerId === h.awayId ? header.away.shortName : header.home.shortName;
  const tiles = useMemo(() => (played ? buildTitleTiles(game, h, header, leagueAvg) : []), [played, game, h, header, leagueAvg]);

  return (
    <Flex data-gg-poster="" direction="column" w="full" h="full" bg="bg.primary" color="text.primary" p="0" gap="0" overflow="hidden">
      <style>{MOTION_CSS}</style>
      <TileStyles />
      <Box position="relative" borderRadius="0" overflow="hidden" border="0.125rem solid" borderBottom="0" borderColor="line.strong" bg="bg.secondary" flex="1" minH={0}>
        {/* The team band: the two colors meet at the middle along the top, solid to 15% of the height, gone by 30%. */}
        <Box position="absolute" inset={0} pointerEvents="none" style={{
          background: `linear-gradient(90deg, ${teamAccent(h.awayId)} 0%, ${teamAccent(h.awayId)} 50%, ${teamAccent(h.homeId)} 50%, ${teamAccent(h.homeId)} 100%)`,
          WebkitMaskImage: "linear-gradient(180deg, #000 0%, #000 15%, transparent 30%)",
          maskImage: "linear-gradient(180deg, #000 0%, #000 15%, transparent 30%)",
        }} />
        <Grid position="relative" templateColumns="minmax(0, 1fr) 24rem minmax(0, 1fr)" h="100%">
          <Side team={h.away} winner={h.winnerId === h.awayId} played={played} />
          <Middle h={h} game={game} header={header} leagueAvg={leagueAvg} winnerShort={winnerShort} onSection={onSection} />
          <Side team={h.home} right winner={h.winnerId === h.homeId} played={played} />
        </Grid>
      </Box>
      <Ticker game={game} />
      {tiles.length > 0 && (
        <Grid className="gg-gpt-title-tiles" flex="0 0 22.4rem" minH={0} templateColumns={`repeat(${tiles.length}, minmax(0, 1fr))`} gap="0">
          {tiles.map((t, i) => (
            <LiveTile key={t.id} href="#" faces={t.faces} cta={{ label: t.label, icon: t.icon }} ctaSolid rotateMs={6500 + i * 900} transition="random" mountDelay={600 + i * 80}
              onClick={(e) => { e.preventDefault(); onSection?.(t.id); }} />
          ))}
        </Grid>
      )}
    </Flex>
  );
};

/** The title screen on the stage, as large as the frame allows. */
export const FauxAiGameTitle = ({ game, header, onSection, leagueAvg = null }) => (
  <Box position="absolute" inset={0} bg="bg.primary" overflow="hidden">
    <FauxAiFit fillHeight>
      <FauxAiGameTitleSlide game={game} header={header} onSection={onSection} leagueAvg={leagueAvg} />
    </FauxAiFit>
  </Box>
);

export default FauxAiGameTitle;
