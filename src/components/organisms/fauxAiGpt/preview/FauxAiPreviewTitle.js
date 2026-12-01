import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { ExportWordmark } from "../../../molecules/export/ExportWordmark";
import { teamLogo, teamMascot, teamShortName } from "../../../game/export/exportData";
import { FauxAiFit } from "../FauxAiFit";
import { SWAC_CHAMP_DATA } from "./swacChampDeepDiveData";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Deluxe Game Preview Title Screen (`FauxAiPreviewTitle.js`)
//
// Exact structural twin of `FauxAiGameTitle.js` for upcoming / preview games:
//   - Top: Deluxe split-team gradient wash with giant watermarked logos,
//     bold team identities + entering records, and centered Championship badge.
//   - Middle: Scrolling preview storyline ticker.
//   - Bottom: 6 flush square jump-off visual tiles leading directly into the
//     presenter slides (18-Team Map, Tale of Tape, Through the Air, Run or Pass,
//     Why Drives Die, Rematch & Game Day).
// ─────────────────────────────────────────────────────────────────────────────

const heavy = { fontFamily: "'Inter', system-ui, sans-serif", fontWeight: "950" };
const caps = { textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: "900" };
const tab = { fontVariantNumeric: "tabular-nums" };

const MOTION_CSS = `
  @keyframes ggPrevTicker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  .gg-prev-ticker { animation: ggPrevTicker 55s linear infinite; }
  .gg-prev-ticker:hover { animation-play-state: paused; }
  @media (prefers-reduced-motion: reduce) { .gg-prev-ticker { animation: none; } }
`;

const TICKER_ITEMS = [
  { tag: "THE HINGE", text: "AAMU wins at 51%+ rush success, loses at 47% or worse (37% in Week 10)" },
  { tag: "REMATCH", text: "Week 10: Prairie View 31, Alabama A&M 10 (PV lost −6.3 turnover EPA and won by 21)" },
  { tag: "OCT 12 SHIFT", text: "Prairie View is 5–0 since offensive staff change — sacks fell from 8.5% to 2.5%" },
  { tag: "MISMATCH #1", text: "PV DB Havoc #1 (12.2%) vs AAMU #18 allowed · AAMU RB passing #4 vs PV #17 coverage" },
  { tag: "QB DUEL", text: "Cornelious Brown IV (2,031 yds, 20 TD, 5 sacks) vs Tevin Carter (1,347 pass, 456 rush, 9 rush TD)" },
  { tag: "REALITY CHECK", text: "AAMU defense #3 raw, #12 schedule-adjusted — allowed above norm to all 3 winning teams" },
];

export const FauxAiPreviewTitle = ({ awayId, homeId, awayTheme, homeTheme, onSelectSlide }) => {
  const { meta } = SWAC_CHAMP_DATA;

  const tiles = [
    {
      id: "scatter",
      title: "18-Team Map",
      preview: (
        <Flex direction="column" justify="space-between" h="full" p="0.85rem">
          <Text {...caps} fontSize="0.68rem" color="text.muted">Adj Off vs Adj Def EPA</Text>
          <Box position="relative" flex="1" my="0.45rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong">
            <Box position="absolute" left="50%" top="0" bottom="0" w="0.0625rem" bg="line.strong" />
            <Box position="absolute" top="50%" left="0" right="0" h="0.0625rem" bg="line.strong" />
            <Box position="absolute" left="76%" top="66%" w="1.1rem" h="1.1rem" borderRadius="full" bg={awayTheme.primary} border="0.125rem solid white" transform="translate(-50%,-50%)" />
            <Box position="absolute" left="42%" top="22%" w="1.1rem" h="1.1rem" borderRadius="full" bg={homeTheme.primary} border="0.125rem solid" borderColor={homeTheme.trim} transform="translate(-50%,-50%)" />
          </Box>
          <Text {...heavy} fontSize="0.82rem" color="text.secondary" style={tab}>AAMU #2 Off · PV #2 Def</Text>
        </Flex>
      ),
    },
    {
      id: "tape",
      title: "Tale of Tape",
      preview: (
        <Flex direction="column" justify="center" gap="0.55rem" h="full" p="0.85rem">
          {[
            { l: "NET ADJ EPA", a: "+0.109", h: "+0.049" },
            { l: "POINTS / G", a: "37.2", h: "30.5" },
            { l: "TURNOVER", a: "+7", h: "−1" },
          ].map((r) => (
            <Flex key={r.l} align="center" justify="space-between">
              <Text {...heavy} fontStyle="italic" fontSize="1.15rem" color={awayTheme.ink} style={tab}>{r.a}</Text>
              <Text {...caps} fontSize="0.64rem" color="text.muted">{r.l}</Text>
              <Text {...heavy} fontStyle="italic" fontSize="1.15rem" color={homeTheme.ink} style={tab}>{r.h}</Text>
            </Flex>
          ))}
        </Flex>
      ),
    },
    {
      id: "air",
      title: "Through the Air",
      preview: (
        <Flex direction="column" justify="space-between" h="full" p="0.85rem">
          <Text {...caps} fontSize="0.68rem" color="text.muted">Deep Yds / G & aDOT</Text>
          <Flex direction="column" gap="0.45rem" my="0.3rem">
            <Box>
              <Flex justify="space-between"><Text {...caps} fontSize="0.66rem" color={awayTheme.ink}>AAMU</Text><Text {...heavy} fontSize="0.85rem" style={tab}>101 yds</Text></Flex>
              <Box h="0.55rem" bg="bg.raised" mt="0.12rem"><Box h="full" w="92%" bg={awayTheme.primary} /></Box>
            </Box>
            <Box>
              <Flex justify="space-between"><Text {...caps} fontSize="0.66rem" color={homeTheme.ink}>PVAMU</Text><Text {...heavy} fontSize="0.85rem" style={tab}>71 yds</Text></Flex>
              <Box h="0.55rem" bg="bg.raised" mt="0.12rem"><Box h="full" w="65%" bg={homeTheme.primary} /></Box>
            </Box>
          </Flex>
          <Text {...heavy} fontSize="0.82rem" color="text.secondary" style={tab}>aDOT 8.9 vs 5.5 · YAC 6.7 vs 3.9</Text>
        </Flex>
      ),
    },
    {
      id: "runpass",
      title: "Run or Pass",
      preview: (
        <Flex direction="column" justify="space-between" h="full" p="0.85rem">
          <Text {...caps} fontSize="0.68rem" color="text.muted">Tendency & Mismatches</Text>
          <Flex direction="column" gap="0.45rem" my="0.3rem">
            {[
              { l: "3RD & 1–3", a: 80, h: 75 },
              { l: "3RD & 4–6", a: 32, h: 38 },
              { l: "3RD & 7+", a: 17, h: 26 },
            ].map((r) => (
              <Grid key={r.l} templateColumns="1fr auto 1fr" gap="0.35rem" alignItems="center">
                <Box h="0.55rem" bg="bg.raised"><Box h="full" bg={awayTheme.primary} style={{ width: `${r.a}%` }} /></Box>
                <Text {...caps} fontSize="0.58rem" color="text.muted">{r.l}</Text>
                <Flex justify="flex-end" h="0.55rem" bg="bg.raised"><Box h="full" bg={homeTheme.primary} style={{ width: `${r.h}%` }} /></Flex>
              </Grid>
            ))}
          </Flex>
          <Text {...heavy} fontSize="0.82rem" color="text.secondary">Run splits + 10 key mismatches</Text>
        </Flex>
      ),
    },
    {
      id: "drives",
      title: "Why Drives Die",
      preview: (
        <Flex direction="column" justify="space-between" h="full" p="0.85rem">
          <Text {...caps} fontSize="0.68rem" color="text.muted">Scoreless Drive Autopsy</Text>
          <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.35rem" my="0.3rem" alignItems="end" h="4.8rem">
            <Flex direction="column" align="center" justify="flex-end" h="full">
              <Box w="full" h="75%" bg={awayTheme.primary} />
              <Text {...caps} fontSize="0.58rem" color="text.muted" mt="0.15rem">STUFF</Text>
            </Flex>
            <Flex direction="column" align="center" justify="flex-end" h="full">
              <Box w="full" h="65%" bg={homeTheme.primary} />
              <Text {...caps} fontSize="0.58rem" color="text.muted" mt="0.15rem">PEN</Text>
            </Flex>
            <Flex direction="column" align="center" justify="flex-end" h="full">
              <Box w="full" h="72%" bg="var(--gg-neg)" />
              <Text {...caps} fontSize="0.58rem" color="text.muted" mt="0.15rem">TO</Text>
            </Flex>
          </Grid>
          <Text {...heavy} fontSize="0.82rem" color="text.secondary">PV forces 75% scoreless drives</Text>
        </Flex>
      ),
    },
    {
      id: "rematch",
      title: "Rematch & Verdict",
      preview: (
        <Flex direction="column" justify="space-between" h="full" p="0.85rem">
          <Text {...caps} fontSize="0.68rem" color="text.muted">Week 10 · Reality · Ledger</Text>
          <Flex align="baseline" justify="space-between" my="0.3rem">
            <Box>
              <Text {...heavy} fontStyle="italic" fontSize="1.9rem" color="var(--gg-pos)" lineHeight={1} style={tab}>51%+</Text>
              <Text {...caps} fontSize="0.6rem" color="text.muted">AAMU WINS</Text>
            </Box>
            <Box textAlign="right">
              <Text {...heavy} fontStyle="italic" fontSize="1.9rem" color="var(--gg-neg)" lineHeight={1} style={tab}>37%</Text>
              <Text {...caps} fontSize="0.6rem" color="text.muted">WEEK 10</Text>
            </Box>
          </Flex>
          <Text {...heavy} fontSize="0.82rem" color="text.secondary">Skill vs Luck · 8-claim ledger</Text>
        </Flex>
      ),
    },
  ];

  return (
    <FauxAiFit w={120} h={67.5} fillHeight>
      <style>{MOTION_CSS}</style>
      <Flex data-gg-poster="" direction="column" w="full" h="full" bg="bg.primary" color="text.primary" overflow="hidden">
        {/* TOP DELUXE PREVIEW BANNER (exact twin of FauxAiGameTitle) */}
        <Box position="relative" flex="1" minH={0} overflow="hidden" bg="bg.secondary">
          {/* Split top team color wash fading cleanly downward */}
          <Grid position="absolute" top="0" left="0" right="0" h="17rem" templateColumns="1fr 1fr" pointerEvents="none">
            <Box style={{ background: `linear-gradient(180deg, ${awayTheme.primary} 0%, transparent 100%)`, opacity: 0.9 }} />
            <Box style={{ background: `linear-gradient(180deg, ${homeTheme.primary} 0%, transparent 100%)`, opacity: 0.9 }} />
          </Grid>

          {/* Giant watermarked logos bleeding off outer edges */}
          <Image src={teamLogo(awayId)} alt="" position="absolute" top="-4rem" left="-5.5rem" w="33rem" h="33rem" objectFit="contain" opacity={0.18} pointerEvents="none" />
          <Image src={teamLogo(homeId)} alt="" position="absolute" top="-4rem" right="-5.5rem" w="33rem" h="33rem" objectFit="contain" opacity={0.18} pointerEvents="none" />

          {/* Main 3-column Matchup Hero */}
          <Grid position="relative" zIndex={1} h="full" templateColumns="minmax(0, 1fr) 26rem minmax(0, 1fr)" alignItems="center" px="3rem">
            {/* Away Team */}
            <Flex direction="column" align="flex-start" gap="0.45rem" pt="3.5rem">
              <Image src={teamLogo(awayId)} alt="" w="6.2rem" h="6.2rem" objectFit="contain" />
              <Text {...heavy} fontStyle="italic" fontSize="4.1rem" lineHeight={0.96} textTransform="uppercase" color="text.primary">
                {teamShortName(awayId)}
              </Text>
              <Text {...caps} fontSize="1.6rem" color="text.secondary" letterSpacing="0.1em">
                {teamMascot(awayId)}
              </Text>
              <Text {...heavy} fontSize="1.35rem" color={awayTheme.ink} mt="0.2rem" style={tab}>
                {meta.awayRecord}
              </Text>
              <Flex gap="0.5rem" mt="0.35rem">
                <Box px="0.65rem" py="0.2rem" bg={awayTheme.primary} color={awayTheme.onPrimary}>
                  <Text {...caps} fontSize="0.82rem" color={awayTheme.onPrimary} style={tab}>OFF #2 · +0.109 EPA</Text>
                </Box>
                <Box px="0.65rem" py="0.2rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong">
                  <Text {...caps} fontSize="0.82rem" color="text.secondary" style={tab}>TO +7 (#1)</Text>
                </Box>
              </Flex>
            </Flex>

            {/* Center Championship Identity */}
            <Flex direction="column" align="center" justify="center" textAlign="center" gap="0.45rem" pt="3.5rem">
              <ExportWordmark size="2.1rem" />
              <Box px="1.1rem" py="0.28rem" bg="brand.500" color="white" mt="0.2rem">
                <Text {...caps} fontSize="0.95rem" color="white" letterSpacing="0.16em">GAME PREVIEW</Text>
              </Box>
              <Text {...heavy} fontStyle="italic" fontSize="2.2rem" textTransform="uppercase" color="text.primary" lineHeight={1.05} mt="0.2rem">
                SWAC CHAMPIONSHIP
              </Text>
              <Text {...caps} fontSize="1.02rem" color="text.secondary" style={tab}>
                {meta.date} · {meta.tv}
              </Text>
              <Text fontSize="1.02rem" fontWeight="700" color="text.muted">
                {meta.venue}
              </Text>
              <Box px="0.9rem" py="0.32rem" bg="bg.raised" border="0.125rem solid" borderColor="line.strong" mt="0.35rem">
                <Text {...caps} fontSize="0.82rem" color="text.primary" style={tab}>
                  WEEK 10 REMATCH · PV 31, AAMU 10
                </Text>
              </Box>
            </Flex>

            {/* Home Team */}
            <Flex direction="column" align="flex-end" textAlign="right" gap="0.45rem" pt="3.5rem">
              <Image src={teamLogo(homeId)} alt="" w="6.2rem" h="6.2rem" objectFit="contain" />
              <Text {...heavy} fontStyle="italic" fontSize="4.1rem" lineHeight={0.96} textTransform="uppercase" color="text.primary">
                {teamShortName(homeId)}
              </Text>
              <Text {...caps} fontSize="1.6rem" color="text.secondary" letterSpacing="0.1em">
                {teamMascot(homeId)}
              </Text>
              <Text {...heavy} fontSize="1.35rem" color={homeTheme.ink} mt="0.2rem" style={tab}>
                {meta.homeRecord}
              </Text>
              <Flex gap="0.5rem" mt="0.35rem" justify="flex-end">
                <Box px="0.65rem" py="0.2rem" bg="bg.raised" border="0.0625rem solid" borderColor="line.strong">
                  <Text {...caps} fontSize="0.82rem" color="text.secondary" style={tab}>5–0 SINCE OCT 12</Text>
                </Box>
                <Box px="0.65rem" py="0.2rem" bg={homeTheme.primary} color={homeTheme.onPrimary} borderBottom="0.18rem solid" borderColor={homeTheme.trim}>
                  <Text {...caps} fontSize="0.82rem" color={homeTheme.onPrimary} style={tab}>DEF #2 · −0.065 EPA</Text>
                </Box>
              </Flex>
            </Flex>
          </Grid>
        </Box>

        {/* SCROLLING PREVIEW STORYLINE TICKER */}
        <Flex align="center" h="4rem" bg="bg.raised" borderTop="0.125rem solid" borderBottom="0.1875rem solid" borderColor="var(--gg-ink)" overflow="hidden" flexShrink={0}>
          <Flex className="gg-prev-ticker" align="center" whiteSpace="nowrap" gap="3rem" px="1.5rem">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
              <Flex key={i} align="center" gap="0.65rem">
                <Text {...caps} fontSize="0.95rem" color="brand.500">{item.tag}</Text>
                <Text {...heavy} fontSize="1.15rem" color="text.primary">{item.text}</Text>
              </Flex>
            ))}
          </Flex>
        </Flex>

        {/* BOTTOM 6 VISUAL JUMP-OFF TILES (flush, square, solid purple CTA headers) */}
        <Grid h="18rem" templateColumns="repeat(6, minmax(0, 1fr))" gap="0" flexShrink={0} bg="bg.secondary">
          {tiles.map((t) => (
            <Box
              key={t.id}
              as="button"
              type="button"
              onClick={() => onSelectSlide(t.id)}
              textAlign="left"
              bg="bg.secondary"
              borderRight="0.125rem solid"
              borderColor="line.strong"
              display="flex"
              flexDirection="column"
              overflow="hidden"
              cursor="pointer"
              _hover={{ bg: "bg.card" }}
            >
              <Flex align="center" justify="space-between" px="0.9rem" py="0.48rem" bg="brand.500" color="white" borderBottom="0.125rem solid" borderColor="line.strong" flexShrink={0}>
                <Text {...caps} fontSize="0.86rem" color="white" whiteSpace="nowrap">{t.title}</Text>
                <Text {...heavy} fontSize="1rem" color="white" lineHeight={1}>→</Text>
              </Flex>
              <Box flex="1" minH={0} overflow="hidden">
                {t.preview}
              </Box>
            </Box>
          ))}
        </Grid>
      </Flex>
    </FauxAiFit>
  );
};

export default FauxAiPreviewTitle;
