import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  A, P, Frame, Panel, Label, Logo, ConfidenceMeter,
  fgOf, caps, tab, nameOf, teamInk, teamSlab, sideInk,
} from "./champV2Kit";
import {
  GAME_PLANS, PATHS, BREAKING_POINTS, QB_DUEL, PLAYMAKERS, HONORS, RED_TEAM, LEDGER,
} from "./champV2Data";

// ── 13. Two Game Plans: Asymmetric Coach's Call Sheet ────────────────────────

const PlanColumn = ({ pal, id, plan }) => {
  const fg = fgOf(pal);
  const col = teamInk(pal, id);
  const slab = teamSlab(id);

  return (
    <Flex direction="column" gap="0.75rem">
      <Flex align="center" gap="1rem" px="1.5rem" py="1.15rem" style={{ background: slab.fill, color: slab.ink }}>
        <Box bg="rgba(255,255,255,0.94)" p="0.35rem"><Logo id={id} size={2.75} /></Box>
        <Box>
          <Text fontSize="0.875rem" opacity={0.85} {...caps}>Inside the booth</Text>
          <Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>{nameOf(id)} Call Sheet</Text>
        </Box>
      </Flex>

      <Panel pal={pal} borderLeft={`0.4rem solid ${pal.up}`} gap="0.55rem">
        <Text fontSize="1rem" fontWeight="950" color={pal.up} {...caps}>Call It</Text>
        {plan.call.map((line, i) => (
          <Flex key={i} gap="0.65rem" align="flex-start">
            <Text fontSize="1.05rem" fontWeight="950" color={pal.up} {...tab}>0{i + 1}</Text>
            <Text fontSize="1.05rem" fontWeight="800" lineHeight={1.25}>{line}</Text>
          </Flex>
        ))}
      </Panel>

      <Panel pal={pal} borderLeft={`0.4rem solid ${pal.down}`} gap="0.5rem">
        <Text fontSize="1rem" fontWeight="950" color={pal.down} {...caps}>Avoid</Text>
        {plan.avoid.map((line, i) => (
          <Flex key={i} gap="0.65rem" align="flex-start">
            <Text fontSize="1.05rem" fontWeight="950" color={pal.down}>✕</Text>
            <Text fontSize="1.02rem" fontWeight="800" color={fg(0.85)} lineHeight={1.25}>{line}</Text>
          </Flex>
        ))}
      </Panel>

      <Panel pal={pal} borderLeft={`0.4rem solid ${col}`} gap="0.5rem" flex={1}>
        <Text fontSize="1rem" fontWeight="950" color={col} {...caps}>On Defense</Text>
        {plan.defense.map((line, i) => (
          <Flex key={i} gap="0.65rem" align="flex-start">
            <Text fontSize="1.05rem" fontWeight="950" color={col}>▸</Text>
            <Text fontSize="1.02rem" fontWeight="800" lineHeight={1.25}>{line}</Text>
          </Flex>
        ))}
      </Panel>
    </Flex>
  );
};

export const GamePlansPoster = ({ pal, innerRef }) => (
  <Frame pal={pal} innerRef={innerRef} headline="The two | game plans" kicker="Built from the numbers · Call, avoid, defend">
    <Grid templateColumns="1fr 1fr" gap="1.25rem" alignItems="stretch">
      <PlanColumn pal={pal} id={A} plan={GAME_PLANS.a} />
      <PlanColumn pal={pal} id={P} plan={GAME_PLANS.p} />
    </Grid>
  </Frame>
);

// ── 14. Three Paths to Win & Breaking Points ─────────────────────────────────

export const PathsBreakingPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Paths to win | and breaking points" kicker="Game day checkpoints">
      {/* Three paths each */}
      <Grid templateColumns="1fr 1fr" gap="1.25rem">
        {[
          { id: A, col: aCol, items: PATHS.a },
          { id: P, col: pCol, items: PATHS.p },
        ].map((side) => (
          <Panel key={side.id} pal={pal} borderTop={`0.4rem solid ${side.col}`} gap="0.85rem">
            <Flex align="center" gap="0.75rem">
              <Logo id={side.id} size={2.5} />
              <Text fontSize="1.65rem" fontWeight="950" textTransform="uppercase" color={side.col}>How {nameOf(side.id)} Wins</Text>
            </Flex>
            {side.items.map((p) => (
              <Flex key={p.num} gap="1rem" align="center" bg={pal.bg} px="1.15rem" py="0.95rem">
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={side.col} {...tab}>{p.num}</Text>
                <Box>
                  <Text fontSize="1.3rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1}>{p.title}</Text>
                  <Text fontSize="0.95rem" fontWeight="700" color={fg(0.7)} mt="0.2rem">{p.check}</Text>
                </Box>
              </Flex>
            ))}
          </Panel>
        ))}
      </Grid>

      {/* Breaking points */}
      <Panel pal={pal} gap="0.75rem">
        <Flex justify="space-between" align="center">
          <Label pal={pal}>Season Breaking Points (Wins vs Losses)</Label>
          <Text fontSize="0.95rem" fontWeight="950" color={aCol} {...caps}>3rd quarter alert: AAMU +44 margin</Text>
        </Flex>
        <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="0.85rem">
          {BREAKING_POINTS.map((b) => (
            <Box key={b.metric} bg={pal.bg} p="1rem" borderLeft={`0.375rem solid ${sideInk(pal, b.side)}`}>
              <Flex align="center" gap="0.5rem" mb="0.55rem">
                <Logo id={b.side === "a" ? A : P} size={1.6} />
                <Text fontSize="1.1rem" fontWeight="950" textTransform="uppercase">{b.metric}</Text>
              </Flex>
              <Grid templateColumns="1fr 1fr" gap="0.5rem">
                <Box bg={pal.panel} px="0.85rem" py="0.6rem" borderTop={`0.25rem solid ${pal.up}`}>
                  <Text fontSize="0.8rem" color={pal.up} {...caps}>In wins</Text>
                  <Text fontSize="1.3rem" fontWeight="950" fontStyle="italic" mt="0.15rem" {...tab}>{b.win}</Text>
                </Box>
                <Box bg={pal.panel} px="0.85rem" py="0.6rem" borderTop={`0.25rem solid ${pal.down}`}>
                  <Text fontSize="0.8rem" color={pal.down} {...caps}>In losses</Text>
                  <Text fontSize="1.3rem" fontWeight="950" fontStyle="italic" mt="0.15rem" {...tab}>{b.loss}</Text>
                </Box>
              </Grid>
            </Box>
          ))}
        </Grid>
      </Panel>
    </Frame>
  );
};

// ── 15. Stars, QB Duel & All-SWAC Disrespect ─────────────────────────────────

export const StarsHonorsPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Stars, QBs | and honors" kicker="Playmakers and All-SWAC selections">
      {/* QB Duel */}
      <Panel pal={pal} gap="1rem">
        <Grid templateColumns="1fr 1.25fr 1fr" gap="1.25rem" alignItems="center">
          <Box borderLeft={`0.4rem solid ${aCol}`} pl="1rem">
            <Flex align="center" gap="0.6rem" mb="0.35rem">
              <Logo id={A} size={2.25} />
              <Text fontSize="0.9rem" color={aCol} {...caps}>AAMU Quarterback</Text>
            </Flex>
            <Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>{QB_DUEL.a.name}</Text>
            <Text fontSize="1rem" fontWeight="800" mt="0.4rem" {...tab}>{QB_DUEL.a.line}</Text>
            <Text fontSize="0.9rem" fontWeight="700" color={fg(0.65)} mt="0.2rem">{QB_DUEL.a.note}</Text>
          </Box>

          <Flex direction="column" gap="0.55rem">
            {QB_DUEL.bars.map(([label, aVal, pVal, aTxt, pTxt]) => {
              const max = Math.max(aVal, pVal, 1);
              return (
                <Box key={label}>
                  <Flex justify="space-between" fontSize="0.875rem" fontWeight="900" mb="0.2rem">
                    <Text color={aCol} {...tab}>{aTxt}</Text>
                    <Text color={fg(0.6)} {...caps}>{label}</Text>
                    <Text color={pCol} {...tab}>{pTxt}</Text>
                  </Flex>
                  <Grid templateColumns="1fr 1fr" gap="0.25rem">
                    <Flex justify="flex-end" h="0.75rem" bg={fg(0.08)}>
                      <Box h="100%" bg={aCol} style={{ width: `${(aVal / max) * 100}%` }} />
                    </Flex>
                    <Flex h="0.75rem" bg={fg(0.08)}>
                      <Box h="100%" bg={pCol} style={{ width: `${(pVal / max) * 100}%` }} />
                    </Flex>
                  </Grid>
                </Box>
              );
            })}
          </Flex>

          <Box borderRight={`0.4rem solid ${pCol}`} pr="1rem" textAlign="right">
            <Flex align="center" justify="flex-end" gap="0.6rem" mb="0.35rem">
              <Text fontSize="0.9rem" color={pCol} {...caps}>Prairie View Quarterback</Text>
              <Logo id={P} size={2.25} />
            </Flex>
            <Text fontSize="2rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>{QB_DUEL.p.name}</Text>
            <Text fontSize="1rem" fontWeight="800" mt="0.4rem" {...tab}>{QB_DUEL.p.line}</Text>
            <Text fontSize="0.9rem" fontWeight="700" color={fg(0.65)} mt="0.2rem">{QB_DUEL.p.note}</Text>
          </Box>
        </Grid>
      </Panel>

      {/* Playmakers */}
      <Grid templateColumns="1fr 1fr" gap="1rem">
        {[
          { side: "a", id: A, col: aCol },
          { side: "p", id: P, col: pCol },
        ].map((grp) => (
          <Flex key={grp.side} direction="column" gap="0.5rem">
            {PLAYMAKERS.filter((m) => m.side === grp.side).map((m) => (
              <Grid key={m.name} templateColumns="minmax(0, 1fr) auto" gap="1rem" alignItems="center" bg={pal.panel} px="1.15rem" py="0.8rem" borderLeft={`0.375rem solid ${grp.col}`}>
                <Box minW={0}>
                  <Flex align="baseline" gap="0.5rem">
                    <Text fontSize="1.35rem" fontWeight="950" textTransform="uppercase">{m.name}</Text>
                    <Text fontSize="0.85rem" color={fg(0.55)} {...caps}>{m.pos}</Text>
                  </Flex>
                  <Text fontSize="0.92rem" fontWeight="700" color={fg(0.75)} mt="0.15rem">{m.line}</Text>
                </Box>
                <Text fontSize="2rem" fontWeight="950" fontStyle="italic" color={grp.col} whiteSpace="nowrap" {...tab}>{m.big}</Text>
              </Grid>
            ))}
          </Flex>
        ))}
      </Grid>

      {/* All-SWAC Honors strip */}
      <Grid templateColumns="1.35fr 1fr" gap="1rem">
        <Panel pal={pal} borderTop={`0.35rem solid ${aCol}`} gap="0.35rem" py="1rem">
          <Flex align="baseline" justify="space-between">
            <Text fontSize="1rem" color={aCol} {...caps}>All-SWAC First Team · {nameOf(A)}</Text>
            <Text fontSize="2.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={aCol} {...tab}>{HONORS.aFirst}</Text>
          </Flex>
          <Text fontSize="0.95rem" fontWeight="800" color={fg(0.8)}>{HONORS.aNames}</Text>
        </Panel>
        <Panel pal={pal} borderTop={`0.35rem solid ${pCol}`} gap="0.35rem" py="1rem">
          <Flex align="baseline" justify="space-between">
            <Text fontSize="1rem" color={pCol} {...caps}>All-SWAC First Team · {nameOf(P)}</Text>
            <Text fontSize="2.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={pCol} {...tab}>{HONORS.pFirst}</Text>
          </Flex>
          <Text fontSize="0.95rem" fontWeight="800" color={fg(0.8)}>{HONORS.pNote}</Text>
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── 16. Red Team & Pre-Kickoff Prediction Ledger ─────────────────────────────

export const RedTeamLedgerPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);
  const pSlab = teamSlab(P);

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Red team | and the ledger" kicker="Stress testing both cases · Eight gradable claims">
      {/* Red team */}
      <Grid templateColumns="1fr 1fr" gap="1rem">
        {[
          { id: A, col: aCol, best: RED_TEAM.aCase, attack: RED_TEAM.aAttack },
          { id: P, col: pCol, best: RED_TEAM.pCase, attack: RED_TEAM.pAttack },
        ].map((s) => (
          <Panel key={s.id} pal={pal} borderTop={`0.375rem solid ${s.col}`} gap="0.65rem">
            <Flex align="center" gap="0.6rem">
              <Logo id={s.id} size={2} />
              <Text fontSize="1.3rem" fontWeight="950" textTransform="uppercase" color={s.col}>Best Case for {nameOf(s.id)}</Text>
            </Flex>
            <Text fontSize="1rem" fontWeight="800" lineHeight={1.3}>{s.best}</Text>
            <Box bg={pal.bg} p="0.8rem" borderLeft={`0.25rem solid ${pal.down}`}>
              <Text fontSize="0.82rem" fontWeight="950" color={pal.down} {...caps}>Attack it</Text>
              <Text fontSize="0.95rem" fontWeight="700" color={fg(0.8)} mt="0.15rem" lineHeight={1.25}>{s.attack}</Text>
            </Box>
          </Panel>
        ))}
      </Grid>

      <Flex align="center" justify="space-between" bg={pal.panel} px="1.5rem" py="0.95rem" borderLeft={`0.4rem solid ${pal.ink}`}>
        <Text fontSize="0.95rem" fontWeight="950" color={fg(0.6)} mr="1.25rem" whiteSpace="nowrap" {...caps}>What survives</Text>
        <Text fontSize="1.15rem" fontWeight="900" flex={1}>{RED_TEAM.survives}</Text>
      </Flex>

      {/* Prediction ledger */}
      <Panel pal={pal} gap="0.4rem">
        <Flex justify="space-between" align="center" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Label pal={pal}>Pre-Kickoff Prediction Ledger (Graded After Saturday)</Label>
          <Text fontSize="0.9rem" color={fg(0.55)} {...caps}>Confidence</Text>
        </Flex>
        {LEDGER.map((item) => (
          <Grid
            key={item.num}
            templateColumns="2.5rem minmax(0, 1fr) 9rem"
            columnGap="1rem"
            alignItems="center"
            px="0.9rem"
            py="0.65rem"
            style={item.pick ? { background: pSlab.fill, color: pSlab.ink } : { background: pal.bg }}
          >
            <Text fontSize="1.25rem" fontWeight="950" fontStyle="italic" opacity={item.pick ? 0.9 : 0.55} {...tab}>0{item.num}</Text>
            <Text fontSize={item.pick ? "1.25rem" : "1.05rem"} fontWeight={item.pick ? "950" : "800"} lineHeight={1.2}>
              {item.claim}
            </Text>
            {item.pick ? (
              <Text fontSize="0.95rem" fontWeight="950" textAlign="right" {...caps}>Low · Coin Flip</Text>
            ) : (
              <ConfidenceMeter pal={pal} level={item.conf} />
            )}
          </Grid>
        ))}
      </Panel>
    </Frame>
  );
};
