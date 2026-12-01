import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  A, P, Frame, Panel, Label, Logo, VsBar, RingGauge,
  fgOf, caps, tab, nameOf, teamInk, sideInk,
} from "./champV2Kit";
import {
  AIR_DEPTH, POS_ATTACK, GROUND_METRICS, GROUND_CONTEXT,
  PLAYCALL_DNA, SEQUENCING, DRIVE_CAUSES, DRIVE_MATCHUPS,
} from "./champV2Data";

// ── 5. Air War: Air+YAC Ruler, Deep Ball Bars & Position Green/Red Lights ────

export const AirWarPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aTotal = AIR_DEPTH.aAir + AIR_DEPTH.aYac;
  const pTotal = AIR_DEPTH.pAir + AIR_DEPTH.pYac;
  const maxTot = 18;
  const maxDeep = 110;

  const badgeTone = (tone) => {
    if (tone === "up") return { bg: pal.up, ink: "#FFFFFF" };
    if (tone === "down") return { bg: pal.down, ink: "#FFFFFF" };
    if (tone === "warn") return { bg: teamInk(pal, P), ink: "#FFFFFF" };
    return { bg: fg(0.16), ink: pal.ink };
  };

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Through | the air" kicker="Air yards, YAC and target mismatches">
      <Grid templateColumns="1.15fr 1fr" gap="1.25rem" alignItems="stretch">
        {/* Stacked Air + YAC Ruler */}
        <Panel pal={pal} justify="space-between" gap="1.1rem">
          <Label pal={pal}>Average Throw Depth + Yards After Catch</Label>
          {[
            { id: A, air: AIR_DEPTH.aAir, yac: AIR_DEPTH.aYac, rk: AIR_DEPTH.aYacRank, tot: aTotal },
            { id: P, air: AIR_DEPTH.pAir, yac: AIR_DEPTH.pYac, rk: AIR_DEPTH.pYacRank, tot: pTotal },
          ].map((t) => (
            <Box key={t.id}>
              <Flex justify="space-between" align="baseline" mb="0.45rem">
                <Flex align="center" gap="0.6rem">
                  <Logo id={t.id} size={2} />
                  <Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase">{nameOf(t.id)}</Text>
                </Flex>
                <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" color={teamInk(pal, t.id)} {...tab}>{t.tot.toFixed(1)} yds</Text>
              </Flex>
              <Flex h="2.75rem" bg={fg(0.06)} overflow="hidden">
                <Flex align="center" justify="center" bg={teamInk(pal, t.id)} style={{ width: `${(t.air / maxTot) * 100}%` }}>
                  <Text fontSize="1.05rem" fontWeight="950" color="#FFFFFF" {...tab}>{t.air} air</Text>
                </Flex>
                <Flex align="center" justify="center" bg={fg(0.22)} style={{ width: `${(t.yac / maxTot) * 100}%` }}>
                  <Text fontSize="1rem" fontWeight="950" {...tab}>+{t.yac} YAC</Text>
                </Flex>
              </Flex>
              <Text fontSize="0.875rem" fontWeight="700" color={fg(0.6)} mt="0.3rem">YAC per completion rank: #{t.rk} of The 18</Text>
            </Box>
          ))}
          <Box pt="0.6rem" borderTop={`0.0625rem solid ${fg(0.12)}`}>
            <Text fontSize="0.95rem" fontWeight="800" color={fg(0.75)}>
              Both defenses give up YAC (AAMU #{AIR_DEPTH.defYacRanks.a}, PV #{AIR_DEPTH.defYacRanks.p}). Prairie View is the offense that gets little of it.
            </Text>
          </Box>
        </Panel>

        {/* Deep completions 13+ air yards */}
        <Panel pal={pal} justify="space-between" gap="0.9rem">
          <Label pal={pal}>Deep Completions / Game (13+ Air Yds)</Label>
          <Flex direction="column" gap="0.9rem">
            {AIR_DEPTH.deepPerGame.map((d) => (
              <Box key={d.label}>
                <Flex justify="space-between" align="baseline" mb="0.3rem">
                  <Flex align="center" gap="0.5rem">
                    <Logo id={d.side === "a" ? A : P} size={1.5} />
                    <Text fontSize="1rem" fontWeight="900" {...caps}>{d.label}</Text>
                  </Flex>
                  <Text fontSize="1.4rem" fontWeight="950" fontStyle="italic" color={sideInk(pal, d.side)} {...tab}>
                    {d.yds} yds <Box as="span" fontSize="0.95rem" fontStyle="normal" color={fg(0.6)}>({d.count}/g)</Box>
                  </Text>
                </Flex>
                <Box h="1.35rem" bg={fg(0.06)}>
                  <Box h="100%" bg={sideInk(pal, d.side)} opacity={d.label.startsWith("Allowed") ? 0.55 : 1} style={{ width: `${(d.yds / maxDeep) * 100}%` }} />
                </Box>
              </Box>
            ))}
          </Flex>
        </Panel>
      </Grid>

      {/* Position attack matrix */}
      <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1rem">
        {POS_ATTACK.map((p) => (
          <Panel key={p.pos} pal={pal} gap="0.85rem">
            <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" borderBottom={`0.125rem solid ${fg(0.14)}`} pb="0.4rem">{p.pos}</Text>
            {[
              { id: A, info: p.aSide },
              { id: P, info: p.pSide },
            ].map(({ id, info }) => {
              const t = badgeTone(info.tone);
              return (
                <Box key={id} bg={pal.bg} p="0.9rem" borderLeft={`0.35rem solid ${teamInk(pal, id)}`}>
                  <Flex align="center" justify="space-between" mb="0.35rem">
                    <Flex align="center" gap="0.45rem">
                      <Logo id={id} size={1.5} />
                      <Text fontSize="0.9rem" fontWeight="950" color={teamInk(pal, id)} {...caps}>{nameOf(id)}</Text>
                    </Flex>
                    <Box px="0.55rem" py="0.15rem" style={{ background: t.bg, color: t.ink }}>
                      <Text fontSize="0.75rem" fontWeight="950" {...caps}>{info.verdict}</Text>
                    </Box>
                  </Flex>
                  <Text fontSize="1.35rem" fontWeight="950" {...tab}>{info.stat}</Text>
                  <Text fontSize="0.92rem" fontWeight="700" color={fg(0.7)} mt="0.2rem" lineHeight={1.25}>{info.detail}</Text>
                </Box>
              );
            })}
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── 6. Ground Hinge: The 50% Cliff Gauge + Trench Meters + QB Run ────────────

export const GroundHingePoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);
  // Scale 30% -> 65%
  const pos = (v) => ((v - 30) / 35) * 100;

  return (
    <Frame pal={pal} innerRef={innerRef} headline="The ground | hinge" kicker="When AAMU runs on schedule, they win">
      {/* Hero 50% win/loss bar — plain football language */}
      <Panel pal={pal} gap="0.85rem">
        <Flex justify="space-between" align="baseline" wrap="wrap" gap="0.5rem">
          <Box>
            <Label pal={pal}>When AAMU Runs Well, They Win</Label>
            <Text fontSize="0.92rem" fontWeight="700" color={fg(0.65)} mt="0.15rem">
              Share of AAMU runs that stay on schedule (4+ yds on 1st down, or convert 3rd/4th)
            </Text>
          </Box>
          <Text fontSize="1.05rem" fontWeight="950" color={aCol} {...caps}>No overlap all season</Text>
        </Flex>

        <Box position="relative" h="7.5rem" mt="0.25rem">
          {/* Loss zone */}
          <Box position="absolute" top="2.4rem" h="2.5rem" bg={pal.down} opacity={0.22} style={{ left: "0%", width: `${pos(47)}%` }} />
          {/* Win zone */}
          <Box position="absolute" top="2.4rem" h="2.5rem" bg={pal.up} opacity={0.22} style={{ left: `${pos(51)}%`, right: "0%" }} />
          {/* Divider cliff */}
          <Box position="absolute" top="1.5rem" h="4.5rem" w="0.2rem" bg={pal.ink} style={{ left: `${pos(49)}%` }} />

          {/* Markers */}
          {[
            { v: 37, label: "WEEK 10", sub: "37% (Lost 31-10)", col: pCol, top: true },
            { v: 47, label: "EVERY LOSS", sub: "47% or lower", col: pal.down, top: false },
            { v: 51, label: "EVERY WIN", sub: "51% or higher", col: pal.up, top: true },
          ].map((m) => (
            <Box key={m.label} position="absolute" style={{ left: `${pos(m.v)}%` }} transform="translateX(-50%)">
              <Box position="absolute" left="50%" top="2.1rem" w="1.4rem" h="3.1rem" bg={m.col} transform="translateX(-50%)" />
              <Box textAlign="center" mt={m.top ? "0" : "5.4rem"} whiteSpace="nowrap">
                <Text fontSize="1.1rem" fontWeight="950" color={m.col} {...caps}>{m.label} · {m.sub}</Text>
              </Box>
            </Box>
          ))}
        </Box>
      </Panel>

      {/* 4 Trench Meter Columns — baseline-scaled so differences pop */}
      <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="1rem">
        {GROUND_METRICS.map((m) => {
          const aWins = m.lowerBetter ? m.a < m.p : m.a > m.p;
          const barRem = (val) => {
            const norm = Math.max(0.15, Math.min(1, (val - m.min) / (m.max - m.min)));
            return `${(norm * 6.5).toFixed(2)}rem`;
          };
          return (
            <Panel key={m.label} pal={pal} gap="0.65rem" justify="space-between">
              <Box>
                <Label pal={pal}>{m.label}</Label>
                <Text fontSize="0.82rem" fontWeight="700" color={fg(0.55)} mt="0.15rem">{m.hint}</Text>
              </Box>
              <Flex align="flex-end" gap="0.85rem" pt="0.5rem">
                {[
                  { id: A, val: m.a, fmt: m.aFmt, rk: m.aRank, win: aWins },
                  { id: P, val: m.p, fmt: m.pFmt, rk: m.pRank, win: !aWins },
                ].map((s) => (
                  <Flex key={s.id} direction="column" align="center" flex={1} justify="flex-end">
                    <Text fontSize="1.65rem" fontWeight="950" fontStyle="italic" color={s.win ? teamInk(pal, s.id) : fg(0.6)} {...tab}>{s.fmt}</Text>
                    <Text fontSize="0.8rem" fontWeight="900" color={fg(0.5)} mb="0.3rem" {...tab}>#{s.rk}</Text>
                    <Box w="100%" flexShrink={0} bg={teamInk(pal, s.id)} opacity={s.win ? 1 : 0.4} style={{ height: barRem(s.val) }} />
                    <Text fontSize="0.85rem" fontWeight="900" mt="0.35rem" {...caps}>{nameOf(s.id)}</Text>
                  </Flex>
                ))}
              </Flex>
            </Panel>
          );
        })}
      </Grid>

      {/* Bottom QB runs & Lane hints */}
      <Grid templateColumns="1fr 1fr 1.15fr" gap="1rem">
        {GROUND_CONTEXT.qbRuns.map((q) => (
          <Panel key={q.title} pal={pal} borderTop={`0.375rem solid ${sideInk(pal, q.side)}`} gap="0.35rem">
            <Flex align="center" justify="space-between">
              <Text fontSize="0.9rem" color={fg(0.6)} {...caps}>QB Run Factor</Text>
              <Logo id={q.side === "a" ? A : P} size={1.75} />
            </Flex>
            <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={sideInk(pal, q.side)} {...tab}>{q.big}</Text>
            <Text fontSize="1.15rem" fontWeight="950" textTransform="uppercase">{q.title}</Text>
            <Text fontSize="0.95rem" fontWeight="700" color={fg(0.7)}>{q.detail}</Text>
          </Panel>
        ))}
        <Panel pal={pal} gap="0.6rem" justify="space-between">
          <Label pal={pal}>Defensive Fronts &amp; Perimeter</Label>
          <Text fontSize="0.95rem" fontWeight="800" color={fg(0.8)}>{GROUND_CONTEXT.aFaces}</Text>
          <Text fontSize="0.95rem" fontWeight="800" color={fg(0.8)}>{GROUND_CONTEXT.pFaces}</Text>
          <Grid templateColumns="1fr 1fr" gap="0.5rem" pt="0.5rem" borderTop={`0.0625rem solid ${fg(0.12)}`}>
            <Box bg={pal.bg} p="0.6rem">
              <Text fontSize="0.75rem" color={aCol} {...caps}>AAMU Outside (L / R)</Text>
              <Text fontSize="1.35rem" fontWeight="950" {...tab}>{GROUND_CONTEXT.lanes.aLeft} / {GROUND_CONTEXT.lanes.aRight} ypc</Text>
            </Box>
            <Box bg={pal.bg} p="0.6rem">
              <Text fontSize="0.75rem" color={pCol} {...caps}>PV Allows (L / R)</Text>
              <Text fontSize="1.35rem" fontWeight="950" {...tab}>{GROUND_CONTEXT.lanes.pAllowLeft} / {GROUND_CONTEXT.lanes.pAllowRight} ypc</Text>
            </Box>
          </Grid>
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── 7. Tendencies & Next-Snap Flow: Playcall DNA + IF -> THEN Sequencing ─────

export const TendenciesPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Self scout | and tells" kicker="Playcalling DNA and next snap sequencing">
      <VsBar pal={pal} leftSub="Runs 57% on 1st and 10" rightSub="Runs 57% on 1st and 10" />
      <Grid templateColumns="1.25fr 1fr" gap="1.25rem" alignItems="stretch">
        {/* Stacked Run/Pass DNA */}
        <Panel pal={pal} gap="0.8rem">
          <Label pal={pal}>Run / Pass Split by Down &amp; Distance</Label>
          {PLAYCALL_DNA.map((d) => (
            <Box key={d.down} pb="0.65rem" borderBottom={`0.0625rem solid ${fg(0.08)}`}>
              <Text fontSize="1.05rem" fontWeight="950" mb="0.35rem" {...caps}>{d.down}</Text>
              <Grid templateColumns="1fr 1fr" gap="0.75rem">
                {[
                  { run: d.aRun, note: d.aNote, col: aCol },
                  { run: d.pRun, note: d.pNote, col: pCol },
                ].map((s, idx) => (
                  <Box key={idx}>
                    <Flex h="1.85rem" bg={fg(0.08)}>
                      <Flex align="center" justify="center" bg={s.col} style={{ width: `${s.run}%` }}>
                        <Text fontSize="0.9rem" fontWeight="950" color="#FFFFFF" {...tab}>
                          {s.run >= 26 ? `RUN ${s.run}%` : `${s.run}%`}
                        </Text>
                      </Flex>
                      <Flex align="center" justify="center" style={{ width: `${100 - s.run}%` }}>
                        <Text fontSize="0.9rem" fontWeight="900" color={fg(0.75)} {...tab}>
                          {100 - s.run >= 26 ? `PASS ${100 - s.run}%` : `${100 - s.run}%`}
                        </Text>
                      </Flex>
                    </Flex>
                    {s.note && <Text fontSize="0.85rem" fontWeight="700" color={fg(0.65)} mt="0.2rem">{s.note}</Text>}
                  </Box>
                ))}
              </Grid>
            </Box>
          ))}
        </Panel>

        {/* Next-snap sequencing */}
        <Panel pal={pal} gap="0.75rem" justify="space-between">
          <Label pal={pal}>Next Snap After...</Label>
          <Flex direction="column" gap="0.65rem">
            {SEQUENCING.map((s) => (
              <Box key={s.trigger} bg={pal.bg} p="0.85rem">
                <Text fontSize="0.92rem" fontWeight="950" color={fg(0.65)} mb="0.4rem" {...caps}>{s.trigger} →</Text>
                <Grid templateColumns="1fr 1fr" gap="0.75rem">
                  <Box borderLeft={`0.25rem solid ${aCol}`} pl="0.6rem">
                    <Text fontSize="1.25rem" fontWeight="950" fontStyle="italic" color={aCol} lineHeight={1.05}>{s.aCall}</Text>
                    <Text fontSize="0.85rem" fontWeight="700" color={fg(0.7)} mt="0.15rem">{s.aRes}</Text>
                  </Box>
                  <Box borderLeft={`0.25rem solid ${pCol}`} pl="0.6rem">
                    <Text fontSize="1.25rem" fontWeight="950" fontStyle="italic" color={pCol} lineHeight={1.05}>{s.pCall}</Text>
                    <Text fontSize="0.85rem" fontWeight="700" color={fg(0.7)} mt="0.15rem">{s.pRes}</Text>
                  </Box>
                </Grid>
              </Box>
            ))}
          </Flex>
          <Box bg={pal.bg} p="0.85rem" borderTop={`0.25rem solid ${pal.ink}`}>
            <Text fontSize="0.95rem" fontWeight="950" {...caps}>The shared tell</Text>
            <Text fontSize="0.95rem" fontWeight="700" color={fg(0.75)} mt="0.15rem">Both offenses go right back to the ground after an explosive play (59% and 62%).</Text>
          </Box>
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── 8. Drive Autopsy: Scoreless Rings + Collision Grouped Bar Charts ─────────

const CollisionChart = ({ pal, data, offId, defId }) => {
  const fg = fgOf(pal);
  const offCol = teamInk(pal, offId);
  const defCol = teamInk(pal, defId);
  const max = 26;

  return (
    <Panel pal={pal} gap="1rem">
      <Flex align="center" justify="space-between">
        <Flex align="center" gap="0.6rem">
          <Logo id={offId} size={2.25} />
          <Text fontSize="1.35rem" fontWeight="950" textTransform="uppercase">{data.title}</Text>
          <Logo id={defId} size={2.25} />
        </Flex>
        <Flex gap="1.25rem">
          <Flex align="center" gap="0.4rem">
            <Box w="0.9rem" h="0.9rem" bg={offCol} />
            <Text fontSize="0.85rem" fontWeight="900" {...caps}>Offense dies</Text>
          </Flex>
          <Flex align="center" gap="0.4rem">
            <Box w="0.9rem" h="0.9rem" bg={defCol} />
            <Text fontSize="0.85rem" fontWeight="900" {...caps}>Defense forces</Text>
          </Flex>
        </Flex>
      </Flex>

      <Grid templateColumns="repeat(6, minmax(0, 1fr))" gap="0.85rem" pt="0.5rem">
        {DRIVE_CAUSES.map((cause, i) => {
          const o = data.offShares[i];
          const d = data.defShares[i];
          return (
            <Flex key={cause} direction="column" align="center" gap="0.35rem">
              <Flex align="flex-end" justify="center" gap="0.3rem" h="10.5rem" w="100%" bg={fg(0.04)} px="0.45rem" pt="0.5rem">
                <Flex direction="column" align="center" flex={1} justify="flex-end">
                  <Text fontSize="1rem" fontWeight="950" color={offCol} mb="0.2rem" {...tab}>{o}%</Text>
                  <Box w="100%" flexShrink={0} bg={offCol} style={{ height: `${o > 0 ? Math.max(0.35, (o / max) * 7.75) : 0.125}rem` }} />
                </Flex>
                <Flex direction="column" align="center" flex={1} justify="flex-end">
                  <Text fontSize="1rem" fontWeight="950" color={defCol} mb="0.2rem" {...tab}>{d}%</Text>
                  <Box w="100%" flexShrink={0} bg={defCol} style={{ height: `${d > 0 ? Math.max(0.35, (d / max) * 7.75) : 0.125}rem` }} />
                </Flex>
              </Flex>
              <Text fontSize="0.9rem" fontWeight="950" textAlign="center" {...caps}>{cause}</Text>
            </Flex>
          );
        })}
      </Grid>

      <Text fontSize="1rem" fontWeight="800" color={fg(0.8)} pt="0.5rem" borderTop={`0.0625rem solid ${fg(0.1)}`}>{data.callout}</Text>
    </Panel>
  );
};

export const DriveAutopsyPoster = ({ pal, innerRef }) => {
  const { aOffVsPDef, pOffVsADef } = DRIVE_MATCHUPS;
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Why drives | die" kicker="Share of scoreless drives by cause">
      <Panel pal={pal} py="1.25rem">
        <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="1rem">
          <RingGauge pal={pal} pct={aOffVsPDef.offRate} color={teamInk(pal, A)} label="AAMU Off Scoreless" sub="45% scoring rate" />
          <RingGauge pal={pal} pct={aOffVsPDef.defRate} color={teamInk(pal, P)} label="PV Def Forces" sub="Stops 3 of 4 drives" />
          <RingGauge pal={pal} pct={pOffVsADef.offRate} color={teamInk(pal, P)} label="PV Off Scoreless" sub="41% scoring rate" />
          <RingGauge pal={pal} pct={pOffVsADef.defRate} color={teamInk(pal, A)} label="AAMU Def Forces" sub="Stops 68% of drives" />
        </Grid>
      </Panel>
      <CollisionChart pal={pal} data={aOffVsPDef} offId={A} defId={P} />
      <CollisionChart pal={pal} data={pOffVsADef} offId={P} defId={A} />
    </Frame>
  );
};
