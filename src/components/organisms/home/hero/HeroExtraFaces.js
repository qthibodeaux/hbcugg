import { useState } from "react";
import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Trophy, Users } from "lucide-react";
import { useTeams } from "../../../../hooks/useTeams";
import { toLocalTeam } from "../../../../utils/gameCenterPayloads";
import { ENTRIES, fetchGloryTeam } from "../gloryTeam/gloryContent";
import { EntryRow } from "../gloryTeam/DictionaryEntry";
import { TeamReveal } from "../gloryTeam/TeamReveal";

// ─────────────────────────────────────────────────────────────────────────────
// The faces beyond the four hero tiles, for the Faux AI landing, where two tiles rotate through
// everything: the Glory definition, the Glory team of the week, and all 18 schools. Each is
// { face, href, cta } in the shape the hero's own faces use. The faces size themselves in the
// tile's own units (cqw), so they fit whatever the tile is.
// ─────────────────────────────────────────────────────────────────────────────

const AllSchoolsFace = ({ teams }) => (
  <Flex direction="column" h="100%" justify="space-between" gap="2cqmin">
    <Text fontSize="3.4cqmin" fontWeight="900" color="text.primary" textTransform="uppercase" letterSpacing="0.16em">All 18 schools</Text>
    <Box display="grid" gridTemplateColumns="repeat(6, minmax(0, 1fr))" gap="2cqmin" flex="1" alignContent="center">
      {[...teams].sort((a, b) => a.name.localeCompare(b.name)).map((t) => (
        <Flex key={t.id} align="center" justify="center" aspectRatio="1" minW={0}>
          <Image src={t.logo} alt={t.name} maxW="100%" maxH="100%" objectFit="contain" />
        </Flex>
      ))}
    </Box>
  </Flex>
);

export const useHeroExtraFaces = () => {
  // A new word on each load: picked once when the block mounts.
  const [entry] = useState(() => ENTRIES[Math.floor(Math.random() * ENTRIES.length)]);
  const { data: teams } = useTeams();
  const { data } = useQuery({ queryKey: ["glory-team-of-week"], queryFn: fetchGloryTeam, staleTime: 5 * 60 * 1000, retry: false });
  const teamId = data?.team?.team_id ?? null;
  const team = teamId ? toLocalTeam(teamId) : null;

  const out = [];
  out.push({ face: <Box h="100%"><EntryRow entry={entry} /></Box>, href: "/stats", cta: { label: "Glory, defined", icon: BookOpen } });
  if (team) out.push({ face: <TeamReveal data={data} team={team} big />, href: team.id ? `/teams/${team.id}` : "/teams", cta: { label: "Glory team of the week", icon: Trophy } });
  if (teams?.length) out.push({ face: <AllSchoolsFace teams={teams} />, href: "/teams", cta: { label: "All 18 schools", icon: Users } });
  return out;
};
