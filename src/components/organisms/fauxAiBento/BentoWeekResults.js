import { Box, Flex, Grid, Image, Menu, Portal, Text } from "@chakra-ui/react";
import { ChevronDown } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";
import { teamLogo, teamMeta } from "../../game/export/exportData";
import { getGameWeek } from "../../../utils/gamesHub/gameAdapters";
import { FauxAiSegmented } from "./FauxAiStageShell";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI stage > Week results: one week's games as a grid of game cards, drawn from the Games Hub week
// poster's card (date, both teams with logo and score, the stadium and city; the winner at full strength,
// the loser muted; an unplayed game shows its kickoff time instead of a score).
//
// Built to fill whatever stage it sits in, for a live stream:
//   - Nothing here is a pixel or rem size. The view is a size container (`container-type: size`) and every
//     length is a share of its width or height (cqw, cqh, cqmin). Put it in a bigger frame and the whole
//     thing grows with it; the grid always runs edge to edge.
//   - Each card is its own container too, so a card's type and logos scale with the card, whatever the
//     week's game count makes it.
//   - The grid shape comes from the count (`gridShape`): any number of games, 1 to 20, fills the frame
//     with the fewest empty cells and cards close to the frame's own proportions.
// Flat, solid surfaces from the theme tokens, so it follows Night and Light. A border marks cards that
// open on the stage or follow their route in a new tab.
// ─────────────────────────────────────────────────────────────────────────────

const caps = { textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };
const SIZE = { containerType: "size" };
const MATCHUP_FILTERS = [
  { id: "all", label: "All games" },
  { id: "covered", label: "18 vs 18" },
];

/** Columns and rows for n cards: the fewest empty cells, then the shape closest to the frame's. */
export const gridShape = (n, target = 1.7) => {
  if (!n) return { cols: 1, rows: 1 };
  let best = null;
  for (let cols = 1; cols <= 6; cols += 1) {
    const rows = Math.ceil(n / cols);
    const cost = (cols * rows - n) * 1.2 + Math.abs(cols / rows - target);
    if (!best || cost < best.cost) best = { cols, rows, cost };
  }
  return { cols: best.cols, rows: best.rows };
};

/** Games Hub games grouped by week, with played weeks ordered newest first for the stage picker. */
export const groupByWeek = (games) => {
  const byWeek = new Map();
  (games ?? []).forEach((g) => {
    const w = getGameWeek(g);
    if (!Number.isFinite(w)) return;
    if (!byWeek.has(w)) byWeek.set(w, []);
    byWeek.get(w).push(g);
  });
  const weeks = [...byWeek.keys()].sort((a, b) => a - b);
  const playedWeeks = weeks.filter((w) => byWeek.get(w).some((g) => g.isFinal)).reverse();
  const lastFinal = playedWeeks.find((w) => byWeek.get(w).every((g) => g.isFinal)) ?? null;
  return { byWeek, weeks, playedWeeks, lastFinal };
};

const dayLabel = (game) => {
  const d = game.date ? new Date(`${game.date}T12:00:00`) : null;
  if (!d || Number.isNaN(d.getTime())) return game.dateLabel ?? "TBD";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replace(",", "");
};
const placeOf = (game) => [game.venue, game.city].filter((v) => v && v !== "TBA").join(", ") || "TBA";
const abbrOf = (team) => (team?.teamId && teamMeta(team.teamId)?.shortName) || team?.shortName || team?.name || "TBD";
const gamePath = (game) => game.route ?? (game.gamePathId ? `/game/${game.gamePathId}` : null);
const isCoveredMatchup = ({ awayTeam, homeTeam }) => teamMeta(awayTeam?.teamId)?.id && teamMeta(homeTeam?.teamId)?.id;

// A team row: logo, abbreviation, score. Display only: a team is not a link, so nobody lands on a team page
// by accident (the whole card is the one thing to click). Sized from the card (`cqh`), capped by its width (`cqw`) so a
// narrow card never overflows.
const TeamRow = ({ team, score, win, played }) => {
  const league = Boolean(team?.teamId && teamMeta(team.teamId));
  return (
    <Flex align="center" gap="3cqw" minW={0} h="23cqh" opacity={played && !win ? 0.55 : 1}>
      <Box w="min(21cqh, 12cqw)" h="min(21cqh, 12cqw)" flexShrink={0} display="flex" alignItems="center" justifyContent="center">
        {league ? <Image src={teamLogo(team.teamId)} alt="" w="full" h="full" objectFit="contain" /> : <Box w="30%" h="30%" borderRadius="full" bg="line.strong" />}
      </Box>
      <Text flex="1" minW={0} fontSize="min(18cqh, 9.5cqw)" fontWeight="950" textTransform="uppercase" letterSpacing="-0.01em" lineHeight={1} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis" color="text.primary">{abbrOf(team)}</Text>
      {played && <Text fontSize="min(22cqh, 11.5cqw)" fontWeight="950" lineHeight={1} color="text.primary" {...tab}>{score ?? "—"}</Text>}
    </Flex>
  );
};

const GameCard = ({ game, onOpenGame }) => {
  const played = Boolean(game.isFinal);
  const hasScores = game.awayScore != null && game.homeScore != null;
  const awayWin = played && hasScores && game.awayScore > game.homeScore;
  const homeWin = played && hasScores && game.homeScore > game.awayScore;
  const kickoff = game.kickoffTime && game.kickoffTime !== "TBA" ? game.kickoffTime : "TBA";
  const to = gamePath(game);
  const canOpen = Boolean(onOpenGame && game.gamePathId);
  const canFollowLink = !canOpen && Boolean(to);
  const cardAction = {
    "aria-label": `Open ${abbrOf(game.awayTeam)} at ${abbrOf(game.homeTeam)}`,
    position: "absolute",
    inset: 0,
    zIndex: 1,
    cursor: "pointer",
    border: "1px solid",
    borderColor: "brand.500",
    _hover: { boxShadow: "inset 0 0 0 1px var(--chakra-colors-brand-500)" },
    _focusVisible: { outline: "2px solid", outlineColor: "brand.500", outlineOffset: "-4px" },
  };
  return (
    <Box position="relative" bg="bg.card" minW={0} minH={0} style={SIZE}>
      {canOpen && <Box as="button" type="button" onClick={() => onOpenGame(game)} {...cardAction} />}
      {canFollowLink && <Box as={RouterLink} to={to} target="_blank" rel="noopener" {...cardAction} />}
      <Flex direction="column" justify="space-between" h="100%" px="4cqw" py="5cqh" pointerEvents="none" minW={0}>
        <Flex align="center" justify="space-between" gap="2cqw" h="8cqh">
          <Text fontSize="min(7cqh, 3.4cqw)" color="text.muted" lineHeight={1} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" {...caps}>{dayLabel(game)}</Text>
          {!played && <Text fontSize="min(8cqh, 3.8cqw)" color="brand.400" lineHeight={1} whiteSpace="nowrap" {...caps} {...tab}>{kickoff}</Text>}
        </Flex>
        <Flex direction="column" gap="3cqh">
          <TeamRow team={game.awayTeam} score={game.awayScore} win={awayWin} played={played} />
          <TeamRow team={game.homeTeam} score={game.homeScore} win={homeWin} played={played} />
        </Flex>
        <Box>
          <Box h="0.6cqh" minH="1px" bg="line" mb="3cqh" />
          <Text fontSize="min(6.5cqh, 3.1cqw)" color="text.muted" lineHeight={1.25} overflow="hidden" whiteSpace="nowrap" textOverflow="ellipsis" {...caps}>{placeOf(game)}</Text>
        </Box>
      </Flex>
    </Box>
  );
};

const labelFor = (games) => {
  const done = games.filter((g) => g.isFinal).length;
  return done === games.length ? "results" : done === 0 ? "slate" : "scoreboard";
};

const WeekPicker = ({ week, playedWeeks, onSelectWeek }) => (
  <Menu.Root positioning={{ strategy: "fixed", placement: "bottom-start", gutter: 10 }}>
    <Menu.Trigger
      type="button"
      aria-label={`Week ${week}. Switch week`}
      cursor="pointer"
      color="inherit"
      _hover={{ color: "brand.500" }}
      _open={{ color: "brand.500", "& svg": { transform: "rotate(180deg)" } }}
      _focusVisible={{ outline: "2px solid", outlineColor: "brand.500", outlineOffset: "3px" }}
      css={{ font: "inherit", letterSpacing: "inherit" }}
    >
      {week}
      <Box as="span" aria-hidden="true" display="inline-flex" verticalAlign="0.08em" ms="0.08em" color="brand.500" css={{ "& svg": { width: "0.23em", height: "0.23em" } }}>
        <ChevronDown strokeWidth={3} />
      </Box>
    </Menu.Trigger>
    <Portal>
      <Menu.Positioner>
        <Menu.Content aria-label="Played weeks" bg="bg.primary" color="text.primary" borderWidth="1px" borderColor="line.strong" borderTopWidth="3px" borderTopColor="brand.500" borderRadius="0" boxShadow="lg" p="0.75rem" w="min(15.5rem, calc(100vw - 1.5rem))" maxH="min(18rem, var(--available-height, 18rem))">
          <Text mb="0.65rem" fontSize="0.68rem" color="text.secondary" lineHeight={1} {...caps}>Played weeks</Text>
          <Menu.RadioItemGroup display="grid" gridTemplateColumns="repeat(4, minmax(0, 1fr))" gap="0.3rem" value={String(week)} onValueChange={({ value }) => onSelectWeek(Number(value))}>
            {playedWeeks.map((playedWeek) => (
              <Menu.RadioItem
                key={playedWeek}
                value={String(playedWeek)}
                aria-label={`Week ${playedWeek}`}
                display="flex"
                alignItems="center"
                justifyContent="center"
                minH="2.5rem"
                p={0}
                borderRadius="0"
                borderBottom="2px solid transparent"
                bg="bg.card"
                color="text.primary"
                fontSize="1.25rem"
                fontWeight="950"
                fontStyle="italic"
                fontVariantNumeric="tabular-nums"
                lineHeight={1}
                cursor="pointer"
                _checked={{ bg: "text.primary", color: "bg.primary", borderBottomColor: "brand.500" }}
                _highlighted={{ borderBottomColor: "brand.500", boxShadow: "inset 0 0 0 1px var(--chakra-colors-brand-500)" }}
              >
                {playedWeek}
              </Menu.RadioItem>
            ))}
          </Menu.RadioItemGroup>
        </Menu.Content>
      </Menu.Positioner>
    </Portal>
  </Menu.Root>
);

/** `games`: Games Hub game objects for one week, in the order to show them. Fills its parent. */
export const WeekResultsView = ({ week, games = [], onOpenGame, playedWeeks = [], onSelectWeek, matchupFilter = "all", onMatchupFilterChange }) => {
  const visibleGames = matchupFilter === "covered" ? games.filter(isCoveredMatchup) : games;
  const { cols, rows } = gridShape(visibleGames.length);
  const label = labelFor(games);
  return (
    <Flex direction="column" w="full" h="full" bg="bg.primary" p="1.6cqmin" gap="1.4cqmin" style={SIZE}>
      <Flex flex="none" align="center" justify="space-between" wrap="wrap" gap="1.4cqmin">
        <Text as="h1" aria-label={`Week ${week} ${label}`} flex="none" fontSize="min(8.5cqh, 5cqw)" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.95} letterSpacing="-0.04em" color="text.primary" whiteSpace="nowrap">
          Week {onSelectWeek && playedWeeks.length > 0 ? <WeekPicker week={week} playedWeeks={playedWeeks} onSelectWeek={onSelectWeek} /> : week}{" "}
          <Box as="span" color="brand.500">{label}</Box>
        </Text>
        {onMatchupFilterChange && (
          <Box role="group" aria-label="Filter week matchups">
            <FauxAiSegmented options={MATCHUP_FILTERS} value={matchupFilter} onChange={onMatchupFilterChange} />
          </Box>
        )}
      </Flex>
      {visibleGames.length > 0 ? (
        <Grid flex="1" minH={0} gap="1.2cqmin" templateColumns={`repeat(${cols}, minmax(0, 1fr))`} templateRows={`repeat(${rows}, minmax(0, 1fr))`}>
          {visibleGames.map((g) => <GameCard key={g.id} game={g} onOpenGame={onOpenGame} />)}
        </Grid>
      ) : (
        <Flex flex="1" align="center" justify="center" bg="bg.card">
          <Text role="status" color="text.secondary" fontSize="clamp(0.75rem, 2cqw, 1.25rem)" fontWeight="700" textAlign="center">
            {matchupFilter === "covered" ? "No matchups between covered teams this week." : "No games this week."}
          </Text>
        </Flex>
      )}
    </Flex>
  );
};

export default WeekResultsView;
