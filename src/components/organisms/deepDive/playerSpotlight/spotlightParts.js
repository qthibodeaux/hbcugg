import { Text } from "@chakra-ui/react";
import { caps, inkOf, Logo } from "../specialTeams/stKit";
import { teamMeta } from "../../../game/export/exportData";
import DATA from "../../../../data/impactFreshmen2026W10.json";

// Shared bits of the Player Spotlight posters: the header tag, freshman labels, number format,
// the team logo that stands in for a headshot, and the tag pill.

export const TAG = `${DATA.season} · Week ${DATA.through_week} · Player Spotlight · Impact Freshmen`;
export const FRESH = { true: "True freshman", redshirt: "Redshirt freshman" };
export const num = (v) => (v == null ? "—" : Number.isInteger(v) || v % 1 === 0 ? String(Math.round(v)) : v.toFixed(1));

// Where a headshot used to go: the team logo, so no outside picture is fetched and every export is self contained.
export const Face = ({ p, size = 4 }) => <Logo id={p.team_id} size={size} />;

// A team's two colors: the main one for fills and the edge one for borders.
export const teamColors = (id) => ({ main: teamMeta(id)?.colors?.primary ?? "#444444", edge: teamMeta(id)?.colors?.secondary ?? "#FFFFFF" });
const lum = (hex) => {
  const raw = String(hex ?? "").replace("#", "");
  if (raw.length !== 6) return 0;
  const c = [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16) / 255);
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
// The team's other color (black next to Bama State's gold): whichever of its two colors the main accent
// isn't, if it still reads against the poster, else the poster's text color.
export const secondInk = (pal, id) => {
  const { main, edge } = teamColors(id);
  const first = inkOf(id).toLowerCase();
  const other = String(main).toLowerCase() === first ? edge : main;
  return Math.abs(lum(other) - lum(pal.bg)) > 0.3 ? other : pal.ink;
};
export const onColor = (hex) => (lum(hex) > 0.6 ? "#101012" : "#FFFFFF");

// The freshman tag, in the player's team color.
export const Pill = ({ pal, f, team }) => {
  if (!f) return null;
  const bg = team ? inkOf(team) : pal.brand;
  return <Text display="inline-block" px="0.75rem" py="0.25rem" borderRadius="full" bg={bg} color={onColor(bg)} fontSize="0.9375rem" {...caps}>{FRESH[f]}</Text>;
};
