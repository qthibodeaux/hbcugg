import { Box, Grid, Text } from "@chakra-ui/react";
import { Frame, Panel, Logo, L, fgOf, tab, inkOf, nameOf } from "./fsKit";
import { teamMeta } from "../../../game/export/exportData";

// ─────────────────────────────────────────────────────────────────────────────
// Final Stretch > leaderboards: per game over the stretch (3+ games for players) and the best single games, players
// and teams, the Stats pages' definitions. A poster is a few related boards side by side, top 10 each (ties share
// a rank, so a board can run a little longer).
// ─────────────────────────────────────────────────────────────────────────────

const G = "Leaderboards";
const PP = "players_per_game_weeks_8_12_";
const PS = "players_best_single_games_weeks_8_12_";
const TP = "teams_per_game_weeks_8_12_";
const TS = "teams_best_single_games_weeks_8_12_";

// "3rd-down conversion" → "3rd down conversion": no dashes in what the reader sees.
const clean = (t) => String(t ?? "").replace(/-/g, " ").replace(/\s*\(single game\)/i, "");
const isRate = (key) => /conversion|scoring/.test(key);
const fmt = (key, v) => (v == null ? "—" : isRate(key) ? `${(v * 100).toFixed(1)}%` : Number.isInteger(v) ? String(v) : Number(v).toFixed(1));
// Short: the team and the opponent as abbreviations, no score or stat line (the number on the right is the stat).
const abbr = (id) => teamMeta(id)?.shortName ?? id;
const gameLine = (g) => (g && typeof g === "object" ? `Wk ${g.week} ${g.where} ${abbr(g.opp)}` : null);

const Column = ({ pal, tkey, title }) => {
  const fg = fgOf(pal);
  const t = L[tkey];
  if (!t) return null;
  const rows = t.rows.filter((r) => r.rk <= 10).slice(0, 12);
  return (
    <Panel pal={pal} px="1.25rem">
      <Text fontSize="1.5rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1} mb="0.75rem" borderBottom={`0.25rem solid ${pal.brand}`} pb="0.375rem" alignSelf="flex-start">{title ?? clean(t.title)}</Text>
      {rows.map((r, i) => {
        const sub = r.player ? [abbr(r.team), gameLine(r.game) ?? `${r.games} games`].join(" · ") : gameLine(r.game) ?? `${r.games} games`;
        return (
          <Grid key={`${r.player ?? r.team}-${i}`} templateColumns="1.75rem 2.25rem minmax(0, 1fr) auto" columnGap="0.625rem" alignItems="center" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.08)}` : "none"}>
            <Text fontSize="1rem" fontWeight="900" color={fg(0.45)} textAlign="right" {...tab}>{r.rk}</Text>
            <Logo id={r.team} size={2.125} />
            <Box minW={0}>
              <Text fontSize="1.1875rem" fontWeight="950" textTransform="uppercase" lineHeight={1.05} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{r.player ?? nameOf(r.team)}</Text>
              <Text fontSize="0.8125rem" fontWeight="800" color={r.player ? fg(0.6) : inkOf(r.team)} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{sub}</Text>
            </Box>
            <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" color={i === 0 ? inkOf(r.team) : pal.ink} {...tab}>{fmt(tkey, r.per_game ?? r.value)}</Text>
          </Grid>
        );
      })}
    </Panel>
  );
};

const poster = (headline, keys, cols = Math.min(keys.length, 3)) => ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} group={G} headline={headline}>
    <Grid templateColumns={`repeat(${cols}, minmax(0, 1fr))`} gap="1rem" alignItems="start">
      {keys.map((k) => <Column key={k} pal={pal} tkey={k} />)}
    </Grid>
  </Frame>
);

export const LEADER_POSTERS = [
  { id: "p-passing", chip: "Passing", Poster: poster("Passing | per game", [`${PP}passing_yards_per_game`, `${PP}passing_tds_per_game`, `${PP}passing_efficiency_10_plus_att_per_g`]) },
  { id: "p-rushing", chip: "Rushing and Receiving", Poster: poster("Rushing and receiving | per game", [`${PP}rushing_yards_per_game`, `${PP}receiving_yards_per_game`, `${PP}receptions_per_game`]) },
  { id: "p-scoring", chip: "Scoring and Total Offense", Poster: poster("Touchdowns and | total offense", [`${PP}rushing_tds_per_game`, `${PP}receiving_tds_per_game`, `${PP}total_offense_per_game`, `${PP}all_purpose_yards_per_game`, `${PP}points_per_game`], 3) },
  { id: "p-defense", chip: "Defense", Poster: poster("Defense | per game", [`${PP}tackles_per_game`, `${PP}tfl_per_game`, `${PP}sacks_per_game`]) },
  { id: "p-ball", chip: "Ball Hawks", Poster: poster("Ball hawks | per game", [`${PP}interceptions_per_game`, `${PP}passes_defended_per_game`, `${PP}forced_fumbles_per_game`]) },
  { id: "s-offense", chip: "Best Games: Offense", Poster: poster("Best single | games", [`${PS}passing_yards_single_game`, `${PS}rushing_yards_single_game`, `${PS}receiving_yards_single_game`, `${PS}passing_tds_single_game`, `${PS}rushing_tds_single_game`, `${PS}total_offense_single_game`], 3) },
  { id: "s-defense", chip: "Best Games: Defense", Poster: poster("Best single games | on defense", [`${PS}tackles_single_game`, `${PS}tfl_single_game`, `${PS}sacks_single_game`]) },
  { id: "t-offense", chip: "Team Offense", Poster: poster("Team offense | per game", [`${TP}points_per_game`, `${TP}total_yards_per_game`, `${TP}rushing_yards_per_game`, `${TP}passing_yards_per_game`], 2) },
  { id: "t-defense", chip: "Team Defense", Poster: poster("Team defense | per game", [`${TP}points_allowed_per_game`, `${TP}total_yards_allowed_per_game`, `${TP}rushing_yards_allowed_per_game`, `${TP}passing_yards_allowed_per_game`], 2) },
  { id: "t-efficiency", chip: "Team Efficiency", Poster: poster("Team | efficiency", [`${TP}yards_per_play`, `${TP}3rd_down_conversion`, `${TP}red_zone_scoring`, `${TP}yards_per_play_allowed`, `${TP}3rd_down_conversion_allowed`, `${TP}red_zone_scoring_allowed`], 3) },
  { id: "t-front", chip: "Team Pressure", Poster: poster("Sacks, TFL and | takeaways", [`${TP}sacks_per_game`, `${TP}tfl_per_game`, `${TP}interceptions_per_game`]) },
  { id: "t-single", chip: "Team Best Games", Poster: poster("Team best | single games", [`${TS}points_single_game`, `${TS}total_yards_single_game`, `${TS}points_allowed_single_game`, `${TS}total_yards_allowed_single_game`], 2) },
];
