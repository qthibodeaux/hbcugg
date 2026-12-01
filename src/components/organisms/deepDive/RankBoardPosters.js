import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { ExportWordmark } from "../../molecules/export/ExportWordmark";
import { useIndex, useSeasonFile, byTeam, identityOf } from "../../../hooks/teamAnalytics/queryShared";
import { POSTER_W, caps, fgOf, tab } from "./gridPosterKit";

// ─────────────────────────────────────────────────────────────────────────────
// Advanced metric rankings board — the 18 programs as rows, nine metrics as columns,
// every cell the team's rank (1st to 18th) coloured green to red (Backend:
// RESPONSE_advanced_rank_board, 2026-11-08). Rows run in team-rating order.
//
//   ranks   advanced_{season}.json   teams[].ranks.offense.* / ranks.defense.*
//           Competition ranking, rank 1 the best team on both sides of the ball, so no
//           colour is ever flipped. A tie prints "T-4th" (the teams that share a rank
//           in that column).
//   order   hub_{season}.json        teams[].rating_rank
//
// Colour is one scale on (rank - 1) / (18 - 1): green, yellow, red. The headline names
// the board; the top right is the season, the league and the week. `pal` is the recap
// palette, so the poster follows Light / Night.
// ─────────────────────────────────────────────────────────────────────────────

const COLUMNS = [
  { label: ["Off Success", "Rate"], side: "offense", key: "success_rate" },
  { label: ["Explosive", "Play Rate"], side: "offense", key: "explosive_rate" },
  { label: ["Rushing", "SR"], side: "offense", key: "success_rate_rush" },
  { label: ["Passing", "SR"], side: "offense", key: "success_rate_pass" },
  { label: ["Def Success", "Rate"], side: "defense", key: "success_rate" },
  { label: ["Explosive Plays", "Allowed"], side: "defense", key: "explosive_rate" },
  { label: ["Stuff", "Rate"], side: "defense", key: "stuff_rate" },
  { label: ["Def Rushing", "SR"], side: "defense", key: "success_rate_rush" },
  { label: ["Def Passing", "SR"], side: "defense", key: "success_rate_pass" },
];

const N = 18;
const NAME_W = "176px";
const ROW_H = "44px";
// Name, the four offense columns, a gap that splits the two sides, the five defense columns.
const TEMPLATE = `${NAME_W} repeat(4, minmax(0, 1fr)) 18px repeat(5, minmax(0, 1fr))`;

const ordinal = (n) => {
  const v = n % 100;
  const suffix = v >= 11 && v <= 13 ? "th" : ({ 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th");
  return `${n}${suffix}`;
};

// Green (best) through yellow to red (worst). Night: deep fills under white text; Light: bright fills under dark text.
const fillOf = (rank, light) => {
  const t = Math.min(1, Math.max(0, (rank - 1) / (N - 1)));
  const hue = Math.round(125 * (1 - t));
  return light ? `hsl(${hue}, 72%, 62%)` : `hsl(${hue}, 58%, 33%)`;
};

const RankBoardPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const light = pal.fg === "17,17,20";
  const index = useIndex();
  const season = index.data?.current_season ?? null;
  const adv = useSeasonFile("advanced", season).data;
  const hub = useSeasonFile("hub", season).data;
  const teams = Object.values(byTeam(adv));
  const ratingRank = Object.fromEntries((hub?.teams ?? []).map((t) => [t.team_id, t.rating_rank]));
  const rows = [...teams].sort((a, b) => (ratingRank[a.team_id] ?? 99) - (ratingRank[b.team_id] ?? 99));
  // A rank shared by another team in the same column prints with "T-".
  const sharedCount = (col, rank) => teams.filter((t) => t.ranks?.[col.side]?.[col.key] === rank).length;
  const head = { fontSize: "12px", lineHeight: 1.2, color: fg(0.8), textAlign: "center", whiteSpace: "nowrap", ...caps, letterSpacing: "0.04em" };
  const group = { fontSize: "20px", ...caps, letterSpacing: "0.22em", textAlign: "center", color: "#FFFFFF" };

  return (
    <Flex ref={innerRef} direction="column" w={`${POSTER_W}px`} bg={pal.bg} color={pal.ink} px="56px" pt="36px" pb="44px" gap="18px" overflow="hidden">
      <Flex align="center" justify="space-between">
        <ExportWordmark ink={pal.ink} accent={pal.brand} size="34px" />
        <Text fontSize="18px" color={pal.orange} {...caps}>{adv?.season ?? ""} · SWAC + MEAC · Through Week {adv?.through_week ?? ""}</Text>
      </Flex>
      <Text fontSize="64px" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.9} letterSpacing="-0.04em" whiteSpace="nowrap">
        Advanced metric <Box as="span" color={pal.brand}>rankings</Box>
      </Text>
      <Box h="1px" bg={fg(0.12)} />

      <Box>
        <Grid templateColumns={TEMPLATE} columnGap="2px" mb="6px">
          <Box />
          <Flex gridColumn="span 4" align="center" justify="center" h="34px" bg={pal.brand}><Text {...group}>Offense</Text></Flex>
          <Box />
          <Flex gridColumn="span 5" align="center" justify="center" h="34px" bg={pal.orange}><Text {...group}>Defense</Text></Flex>
        </Grid>
        <Grid templateColumns={TEMPLATE} columnGap="2px" alignItems="end" mb="4px" pb="4px">
          <Text fontSize="13px" color={fg(0.8)} {...caps}>Team</Text>
          {COLUMNS.flatMap((c, i) => [
            ...(i === 4 ? [<Box key="gap" />] : []),
            <Text key={`${c.side}-${c.key}`} {...head}>{c.label.map((line, j) => <Box as="span" key={j} display="block">{line}</Box>)}</Text>,
          ])}
        </Grid>
        <Flex direction="column" gap="2px">
          {rows.map((t) => {
            const id = identityOf(t.team_id);
            return (
              <Grid key={t.team_id} templateColumns={TEMPLATE} columnGap="2px" h={ROW_H}>
                <Flex align="center" gap="10px" px="12px" bg={pal.panel} minW={0} borderLeft={`4px solid ${id.primary ?? pal.brand}`}>
                  <Image src={id.logo} alt="" w="30px" h="30px" objectFit="contain" flexShrink={0} />
                  <Text fontSize="24px" fontWeight="950" textTransform="uppercase" letterSpacing="-0.01em" lineHeight={1} whiteSpace="nowrap">{id.short}</Text>
                </Flex>
                {COLUMNS.flatMap((c, i) => {
                  const rank = t.ranks?.[c.side]?.[c.key];
                  return [
                    ...(i === 4 ? [<Box key="gap" />] : []),
                    <Flex key={`${c.side}-${c.key}`} align="center" justify="center" bg={Number.isFinite(rank) ? fillOf(rank, light) : fg(0.05)} color={light ? "#111114" : "#FFFFFF"}>
                      <Text fontSize="21px" fontWeight="950" {...tab}>
                        {Number.isFinite(rank) ? `${sharedCount(c, rank) > 1 ? "T-" : ""}${ordinal(rank)}` : "—"}
                      </Text>
                    </Flex>,
                  ];
                })}
              </Grid>
            );
          })}
        </Flex>
      </Box>

      <Flex align="center" gap="14px" mt="6px">
        <Text fontSize="14px" color={fg(0.75)} {...caps}>Better rank</Text>
        <Box flex="1" h="14px" style={{ background: `linear-gradient(to right, ${fillOf(1, light)}, ${fillOf(9.5, light)}, ${fillOf(18, light)})` }} />
        <Text fontSize="14px" color={fg(0.75)} {...caps}>Worse rank</Text>
      </Flex>
    </Flex>
  );
};

export const RANK_BOARD_POSTERS = [{ id: "board", chip: "Rank board", Poster: RankBoardPoster }];

// The file's own season and week print on the poster; the export name carries "latest".
export const RB_META = { season: 2026, through_week: "latest" };
