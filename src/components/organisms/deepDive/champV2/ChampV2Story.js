import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { A, P, Logo, fgOf, caps, tab, nameOf, teamInk } from "./champV2Kit";

// ─────────────────────────────────────────────────────────────────────────────
// Stats > Deep Dive > SWAC Championship V2: Written Editorial Breakdown.
// Sits below the poster stage so readers get the full story in plain words
// without cluttering the exportable graphics. Every fact and number comes
// directly from SWAC_CHAMPIONSHIP_DEEP_DIVE.md.
// ─────────────────────────────────────────────────────────────────────────────

const SHORT_VERSION = [
  {
    num: "01",
    lead: "Alabama A&M's run game is the hinge.",
    body: "Every AAMU win had a rush success rate of 51% or better. Every loss was 47% or worse. Prairie View held them to 37% in Week 10.",
    jump: ["attack", "ground-hinge", "Ground hinge"],
  },
  {
    num: "02",
    lead: "Week 10 was not luck.",
    body: "Prairie View lost more value on turnovers than AAMU did (−6.3 EPA to −4.5) and still won 31-10. Take out every turnover and Prairie View outplayed them +0.30 to −0.08 EPA per play.",
    jump: ["rematch", "week10", "Week 10"],
  },
  {
    num: "03",
    lead: "Prairie View changed on Oct 12.",
    body: "After a 28-14 loss to Southern dropped them to 2-5, Prairie View dismissed its offensive coordinator and defensive backs coach, handed playcalling to running backs coach Clifford Fedd, and has won five straight.",
    jump: ["rematch", "midseason-shifts", "Midseason shifts"],
  },
  {
    num: "04",
    lead: "AAMU lost a deep threat.",
    body: "Receiver Jarel Williams (23 catches, 415 yards, 6 TD in six play by play games) is reportedly out after shoulder surgery. Without him, AAMU's passing fell from 266 to 171 yards per game across three games, though two were lopsided wins.",
    jump: ["rematch", "midseason-shifts", "Midseason shifts"],
  },
  {
    num: "05",
    lead: "Prairie View's soft spot is real.",
    body: "Their defense gives up 84% completions to running backs (#17) and 89 deep completion yards per game. AAMU's backs get under 10% of its targets, yet they caught 5 of 6 for 44 yards in Week 10.",
    jump: ["attack", "air-war", "Through the air"],
  },
  {
    num: "06",
    lead: "AAMU's defense padded its numbers on losing teams.",
    body: "They rank #3 in raw EPA allowed, but drop to #12 once you adjust for schedule. They held five losing teams below their norm and allowed more than usual to all three winning opponents: Jackson State, Bama State and Prairie View.",
    jump: ["rematch", "aamu-defense", "AAMU defense"],
  },
];

const WATCH_ONE = [
  ["AAMU offense", "Kolton Nero's first down runs (53 carries, 384 yards, 6 TD in the last three games).", "a"],
  ["AAMU line", "Whether Cornelious Brown IV stays clean. Sacked just 5 times all season (2.1%, #1).", "a"],
  ["Prairie View offense", "Whether they throw on 1st and 10. Their passes succeed 55% of the time there against 36% for runs, yet they run 57%.", "p"],
  ["Prairie View secondary", "Hands on the ball. #1 DB havoc (12.2%) against the #18 offense in DB havoc allowed.", "p"],
  ["AAMU defense", "Tackling Damien McDaniel after the catch (21 catches, 250 yards in his last three) and making Prairie View stack plays.", "a"],
  ["Prairie View front", "Can they move the AAMU line backward and keep them behind the chains?", "p"],
  ["Special teams", "Every punt AAMU kicks. Prairie View averages 22.1 yards per punt return (#2) and AAMU allows 42% explosive returns (#14).", "p"],
];

const GLOSSARY = [
  ["Stuffed", "A handoff that goes nowhere (zero yards or a loss). Three yards on first down is fine; zero ends drives."],
  ["DB havoc", "A corner or safety breaking up a pass, picking one off, or making a tackle behind the line."],
  ["Success", "A play that kept the offense on schedule: half the needed yards on 1st down, 70% on 2nd down, or all of them on 3rd or 4th."],
  ["Hidden yards", "Where drives start. Prairie View starts at its own 34.6 and pins opponents at the 26.9. A good return is a first down nobody counts."],
];

const CAUTIONS = [
  "Play by play samples are 9 games for AAMU and 8 for Prairie View; splits inside them are smaller still.",
  "Stat crews skip many incompletion depths (all of them in Prairie View's home games), so deep passing compares completions only.",
  "Hurry and rush lane charting vary by crew; outside lane averages (8.0 left, 8.8 right) are a hint, not a hard split.",
  "Outside reporting (the Oct 12 staff change, Jarel Williams's shoulder surgery, coach quotes, All-SWAC teams) comes from press reports and is separate from our data.",
];

const ChapterHead = ({ pal, num, title, jump, onJump }) => {
  const fg = fgOf(pal);
  return (
    <Flex align="baseline" justify="space-between" gap="1rem" pb="0.65rem" mb="1.25rem" borderBottom={`0.125rem solid ${fg(0.14)}`} wrap="wrap">
      <Flex align="baseline" gap="0.75rem">
        <Text fontSize="1.1rem" fontWeight="950" fontStyle="italic" color={pal.brand} {...tab}>{num}</Text>
        <Text fontSize={{ base: "1.4rem", md: "1.85rem" }} fontWeight="950" fontStyle="italic" textTransform="uppercase" letterSpacing="-0.02em" lineHeight={1.05}>
          {title}
        </Text>
      </Flex>
      {jump && (
        <Box
          as="button"
          type="button"
          onClick={() => onJump(jump[0], jump[1])}
          px="0.75rem"
          py="0.3rem"
          bg={fg(0.07)}
          border={`0.0625rem solid ${fg(0.14)}`}
          _hover={{ bg: fg(0.14) }}
        >
          <Text fontSize="0.8rem" fontWeight="900" color={fg(0.8)} {...caps}>View poster: {jump[2]} ↑</Text>
        </Box>
      )}
    </Flex>
  );
};

export const ChampV2Story = ({ pal, onJump }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);

  return (
    <Box maxW="72rem" mt="3rem" pt="2.5rem" borderTop={`0.125rem solid ${fg(0.16)}`} color={pal.ink}>
      {/* Editorial opener */}
      <Box mb="2.5rem">
        <Flex align="center" gap="0.65rem" mb="0.5rem">
          <Logo id={A} size={1.65} />
          <Text fontSize="0.875rem" color={fg(0.6)} {...caps}>Written Preview Companion · Dec 5 · Panther Stadium · ESPN2</Text>
          <Logo id={P} size={1.65} />
        </Flex>
        <Text fontSize={{ base: "2rem", md: "3rem" }} fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.95} letterSpacing="-0.03em">
          The Story Behind the Numbers
        </Text>
        <Text fontSize="1.125rem" lineHeight={1.6} color={fg(0.8)} mt="0.85rem" maxW="58rem">
          The posters above put the numbers on the wall. Below is the plain English breakdown of what they mean: why Week 10 happened, where each staff should attack on Saturday, what changed in October, and the honest case for both teams before kickoff.
        </Text>
      </Box>

      {/* 01. The Short Version */}
      <Box mb="3rem">
        <ChapterHead pal={pal} num="01" title="The Short Version" />
        <Grid templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }} gap="1rem">
          {SHORT_VERSION.map((item) => (
            <Flex key={item.num} direction="column" justify="space-between" bg={pal.panel} p="1.25rem" borderLeft={`0.25rem solid ${fg(0.2)}`} gap="0.65rem">
              <Box>
                <Flex align="baseline" gap="0.5rem" mb="0.3rem">
                  <Text fontSize="1rem" fontWeight="950" fontStyle="italic" color={pal.brand} {...tab}>{item.num}</Text>
                  <Text fontSize="1.125rem" fontWeight="950" lineHeight={1.2}>{item.lead}</Text>
                </Flex>
                <Text fontSize="0.98rem" lineHeight={1.55} color={fg(0.8)}>{item.body}</Text>
              </Box>
              <Box>
                <Box as="button" type="button" onClick={() => onJump(item.jump[0], item.jump[1])} _hover={{ textDecoration: "underline" }}>
                  <Text fontSize="0.78rem" fontWeight="900" color={fg(0.55)} {...caps}>See {item.jump[2]} poster ↑</Text>
                </Box>
              </Box>
            </Flex>
          ))}
        </Grid>
      </Box>

      {/* 02. How Each Team Should Attack */}
      <Box mb="3rem">
        <ChapterHead pal={pal} num="02" title="Where Each Team Attacks" jump={["gameday", "game-plans", "Two game plans"]} onJump={onJump} />
        <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap="1.25rem">
          <Box bg={pal.panel} p="1.5rem" borderTop={`0.3rem solid ${aCol}`}>
            <Flex align="center" gap="0.6rem" mb="0.85rem">
              <Logo id={A} size={2} />
              <Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase" color={aCol}>When {nameOf(A)} Has the Ball</Text>
            </Flex>
            <Text fontSize="1rem" lineHeight={1.65} color={fg(0.85)} mb="0.85rem">
              Everything starts on first down with Kolton Nero. AAMU succeeds 48% of the time running on first down against 39% passing, and Nero has 384 yards and six touchdowns over his last three games. If AAMU stays ahead of the sticks, they avoid the one spot where Prairie View shuts people down: 3rd and 7+, where the Panthers allow just 19% conversions.
            </Text>
            <Text fontSize="1rem" lineHeight={1.65} color={fg(0.85)}>
              When Cornelious Brown IV throws, the cleanest opening is not outside against Prairie View's #1 defensive back havoc unit (which held Jaylan Bean to 3 catches on 9 targets in Week 10). It is underneath to the running backs, where Prairie View allows an 84% catch rate (#17), paired with deep shots downfield where Prairie View gives up 89 yards per game.
            </Text>
          </Box>

          <Box bg={pal.panel} p="1.5rem" borderTop={`0.3rem solid ${pCol}`}>
            <Flex align="center" gap="0.6rem" mb="0.85rem">
              <Logo id={P} size={2} />
              <Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase" color={pCol}>When {nameOf(P)} Has the Ball</Text>
            </Flex>
            <Text fontSize="1rem" lineHeight={1.65} color={fg(0.85)} mb="0.85rem">
              Prairie View's biggest self-inflicted leak is running into stacked boxes on 1st and 10. They run 57% of the time there for a 36% success rate, while their 1st and 10 passes succeed 55% of the time. Since Clifford Fedd took over playcalling on Oct 12, Tevin Carter has hit 75% of his passes over the last three games and sacks dropped from 8.5% to 2.5%.
            </Text>
            <Text fontSize="1rem" lineHeight={1.65} color={fg(0.85)}>
              Throw to the wideouts, starting with Damien McDaniel (76% receiver catch rate, #1 among The 18, against an AAMU defense allowing 8.2 yards per target). Cut out the checkdowns to running backs (#17 in EPA per target), avoid the holding flags and stuffed runs that kill 41% of Prairie View's scoreless drives, and lean on the tight end in the red zone (35% target share).
            </Text>
          </Box>
        </Grid>
      </Box>

      {/* 03. The Rematch & What Changed */}
      <Box mb="3rem">
        <ChapterHead pal={pal} num="03" title="The Rematch, Intangibles and Form" jump={["rematch", "week10", "Week 10"]} onJump={onJump} />
        <Box bg={pal.panel} p="1.5rem">
          <Text fontSize="1rem" lineHeight={1.7} color={fg(0.85)} mb="1rem">
            Because Prairie View already beat Alabama A&M 31-10 in Week 10, the first question is whether that afternoon was real or noisy. The play by play points to skill. Prairie View actually lost more value on turnovers than AAMU did, started from worse average field position (own 27.6 vs 31.3), and still outplayed them 44% to 31% in success rate and 9 to 4 in explosive plays. Give AAMU both of its missed field goals and it is still 31-16. The one number that should regress toward normal is Prairie View's 10 of 16 on third down (63% against a 45% season norm).
          </Text>
          <Text fontSize="1rem" lineHeight={1.7} color={fg(0.85)} mb="1rem">
            Both teams come in off two full weeks of rest, and both rosters have storylines since October. Prairie View is 5-0 since the Oct 12 staff shakeup, with a defense that held 7 of 8 opponents below their season norm, including Alcorn's top-ranked offense. AAMU, meanwhile, enters without deep threat Jarel Williams and with six First Team All-SWAC selections to Prairie View's zero (Tevin Carter was left off both All-SWAC teams).
          </Text>
          <Text fontSize="1rem" lineHeight={1.7} color={fg(0.85)} mb="1rem">
            Most striking is Prairie View's defensive switch over its last four games. Through Week 7 (the 41-38 win over Alcorn), Prairie View had not posted a single negative defensive EPA game against a SWAC opponent. Since then, they beat East Texas A&amp;M 30-19 and clamped Alabama A&amp;M, UAPB and Bama State to exactly 10 points each: three straight SWAC games at 1.00 points per drive or less (0.83, 1.00, 0.91), all three in negative defensive EPA (−0.15, −0.20, −0.12), and none allowing above 32.7% play success.
          </Text>
          <Text fontSize="1rem" lineHeight={1.7} color={fg(0.85)}>
            Watch the third quarter: before Week 10, coach Tremaine Jackson pointed out that AAMU explodes after halftime, and the numbers back him up (+44 third quarter margin, their best quarter). If AAMU is within a score at the half and running above 50% success, the rematch flips quickly.
          </Text>
        </Box>
      </Box>

      {/* 04. If You Only Watch One Thing + Plain-Language Glossary */}
      <Box mb="3rem">
        <ChapterHead pal={pal} num="04" title="If You Only Watch One Thing" jump={["gameday", "paths-breaking", "Paths & hinges"]} onJump={onJump} />
        <Grid templateColumns={{ base: "1fr", lg: "1.35fr 1fr" }} gap="1.25rem" alignItems="start">
          <Flex direction="column" gap="0.55rem">
            {WATCH_ONE.map(([unit, line, side]) => (
              <Box key={unit} bg={pal.panel} px="1.15rem" py="0.85rem" borderLeft={`0.3rem solid ${side === "a" ? aCol : pCol}`}>
                <Text fontSize="0.85rem" fontWeight="950" color={side === "a" ? aCol : pCol} {...caps}>{unit}</Text>
                <Text fontSize="0.98rem" fontWeight="700" color={fg(0.85)} mt="0.15rem" lineHeight={1.45}>{line}</Text>
              </Box>
            ))}
          </Flex>

          <Box bg={pal.panel} p="1.25rem">
            <Text fontSize="0.95rem" fontWeight="950" color={fg(0.6)} mb="0.85rem" {...caps}>What the edges look like on the field</Text>
            <Flex direction="column" gap="0.9rem">
              {GLOSSARY.map(([term, def]) => (
                <Box key={term} pb="0.8rem" borderBottom={`0.0625rem solid ${fg(0.08)}`}>
                  <Text fontSize="1.05rem" fontWeight="950" textTransform="uppercase">{term}</Text>
                  <Text fontSize="0.94rem" lineHeight={1.5} color={fg(0.78)} mt="0.2rem">{def}</Text>
                </Box>
              ))}
            </Flex>
          </Box>
        </Grid>
      </Box>

      {/* 05. The Pick & Data Notes */}
      <Box mb="1rem">
        <ChapterHead pal={pal} num="05" title="The Pick and What to Know" jump={["gameday", "red-team-ledger", "Red team & ledger"]} onJump={onJump} />
        <Grid templateColumns={{ base: "1fr", md: "1.2fr 1fr" }} gap="1.25rem">
          <Box bg={pal.panel} p="1.5rem" borderLeft={`0.4rem solid ${pCol}`}>
            <Text fontSize="0.9rem" fontWeight="950" color={pCol} {...caps}>Pre-Kickoff Call · Low Confidence</Text>
            <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" mt="0.25rem" mb="0.65rem">
              Prairie View by About a Field Goal
            </Text>
            <Text fontSize="1rem" lineHeight={1.65} color={fg(0.85)}>
              This call goes against the full season rating, which favors Alabama A&M (#2 net adjusted EPA against #8). The lean toward Prairie View rests on four concrete factors: the Week 10 matchup fit, their 5-0 form since the Oct 12 change, home field at Panther Stadium, and AAMU playing without Jarel Williams. Even with all four, it sits close to a coin flip and turns on whether AAMU clears 50% rush success.
            </Text>
          </Box>

          <Box bg={pal.panel} p="1.5rem">
            <Text fontSize="0.9rem" fontWeight="950" color={fg(0.6)} mb="0.65rem" {...caps}>What to Know About the Numbers</Text>
            <Flex direction="column" gap="0.55rem">
              {CAUTIONS.map((c, i) => (
                <Flex key={i} gap="0.6rem" align="flex-start">
                  <Text fontSize="0.9rem" fontWeight="950" color={fg(0.45)} {...tab}>·</Text>
                  <Text fontSize="0.92rem" lineHeight={1.45} color={fg(0.75)}>{c}</Text>
                </Flex>
              ))}
            </Flex>
          </Box>
        </Grid>
      </Box>
    </Box>
  );
};
