import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { ExportWordmark } from "../../../molecules/export/ExportWordmark";
import {
  A, P, Frame, Panel, Label, Logo, VsBar, ComparisonRadar, DualRankRail,
  fgOf, caps, tab, nameOf, teamInk, teamSlab, sideInk, POSTER_W_REM,
} from "./champV2Kit";
import {
  META, COVER_FACTS, RADAR_AXES, TAPE_RAILS, MISMATCH_TUG, FIELD_POS, ST_COMPARE,
} from "./champV2Data";

// ── 1. Cover: Split-slab magazine title card ─────────────────────────────────

export const CoverPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aSlab = teamSlab(A);
  const pSlab = teamSlab(P);
  return (
    <Flex ref={innerRef} direction="column" w={`${POSTER_W_REM}rem`} bg={pal.bg} color={pal.ink} px="3.5rem" pt="2.25rem" pb="2.75rem" gap="1.5rem" overflow="hidden">
      <Flex align="center" justify="space-between" pb="0.9rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
        <ExportWordmark ink={pal.ink} accent={pal.brand} size="2.25rem" />
        <Text fontSize="1.05rem" color={fg(0.7)} {...caps}>{META.date} · {META.tv}</Text>
      </Flex>

      {/* Main split hero */}
      <Grid templateColumns="1fr 1fr" gap="0.25rem" position="relative">
        <Flex direction="column" justify="space-between" p="2.5rem" minH="28rem" style={{ background: aSlab.fill, color: aSlab.ink }}>
          <Flex align="center" justify="space-between">
            <Box bg="rgba(255,255,255,0.95)" p="0.625rem"><Logo id={A} size={5.25} /></Box>
            <Box textAlign="right">
              <Text fontSize="1.125rem" opacity={0.85} {...caps}>East Champion</Text>
              <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{META.records.a}</Text>
            </Box>
          </Flex>
          <Box mt="2.5rem">
            <Text fontSize="4.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.9} letterSpacing="-0.04em">
              Alabama<br />A&amp;M
            </Text>
            <Flex gap="2rem" mt="1.5rem" pt="1rem" borderTop="0.0625rem solid rgba(255,255,255,0.28)">
              <Box>
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>#2</Text>
                <Text fontSize="0.875rem" opacity={0.85} mt="0.2rem" {...caps}>Adj Offense</Text>
              </Box>
              <Box>
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>+7</Text>
                <Text fontSize="0.875rem" opacity={0.85} mt="0.2rem" {...caps}>Turnover Margin</Text>
              </Box>
              <Box>
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>37.2</Text>
                <Text fontSize="0.875rem" opacity={0.85} mt="0.2rem" {...caps}>Pts / Game</Text>
              </Box>
            </Flex>
          </Box>
        </Flex>

        <Flex direction="column" justify="space-between" p="2.5rem" minH="28rem" style={{ background: pSlab.fill, color: pSlab.ink }}>
          <Flex align="center" justify="space-between" flexDirection="row-reverse">
            <Box bg="rgba(255,255,255,0.95)" p="0.625rem"><Logo id={P} size={5.25} /></Box>
            <Box textAlign="left">
              <Text fontSize="1.125rem" opacity={0.8} {...caps}>West Champion · Host</Text>
              <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{META.records.p}</Text>
            </Box>
          </Flex>
          <Box mt="2.5rem" textAlign="right">
            <Text fontSize="4.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.9} letterSpacing="-0.04em">
              Prairie<br />View
            </Text>
            <Flex gap="2rem" mt="1.5rem" pt="1rem" justify="flex-end" borderTop="0.0625rem solid rgba(255,255,255,0.28)">
              <Box>
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>#2</Text>
                <Text fontSize="0.875rem" opacity={0.8} mt="0.2rem" {...caps}>Adj Defense</Text>
              </Box>
              <Box>
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>19.0</Text>
                <Text fontSize="0.875rem" opacity={0.8} mt="0.2rem" {...caps}>Pts Allowed</Text>
              </Box>
              <Box>
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>+7.7</Text>
                <Text fontSize="0.875rem" opacity={0.8} mt="0.2rem" {...caps}>Field Pos Edge</Text>
              </Box>
            </Flex>
          </Box>
        </Flex>
      </Grid>

      {/* Title band */}
      <Flex align="center" justify="space-between" bg={pal.panel} px="2rem" py="1.5rem">
        <Box>
          <Text fontSize="1rem" color={fg(0.6)} {...caps}>2026 SWAC Football Championship Preview</Text>
          <Text fontSize="3.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={0.95} letterSpacing="-0.03em" mt="0.25rem">
            The Rematch for Atlanta
          </Text>
        </Box>
        <Box textAlign="right">
          <Text fontSize="1.125rem" fontWeight="900" color={teamInk(pal, P)} {...caps}>{META.series}</Text>
          <Text fontSize="1.05rem" fontWeight="700" color={fg(0.75)} mt="0.25rem">{META.stakes}</Text>
        </Box>
      </Flex>

      {/* Four headline hooks */}
      <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.75rem">
        {COVER_FACTS.map((f) => {
          const accent = f.side ? sideInk(pal, f.side) : pal.ink;
          return (
            <Panel key={f.label} pal={pal} borderTop={`0.375rem solid ${accent}`} gap="0.35rem" py="1.25rem">
              <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={accent} {...tab}>{f.value}</Text>
              <Text fontSize="1.05rem" fontWeight="950" mt="0.25rem" {...caps}>{f.label}</Text>
              <Text fontSize="0.95rem" fontWeight="700" color={fg(0.65)} lineHeight={1.25}>{f.sub}</Text>
            </Panel>
          );
        })}
      </Grid>
    </Flex>
  );
};

// ── 2. Tale of the Tape: 6-Axis Radar + Dual 18-Slot Rank Rails ──────────────

export const RadarTapePoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Tale of | the tape" kicker="Ranks out of The 18">
      <VsBar pal={pal} leftSub="Net Adj EPA #2 (+0.109)" rightSub="Net Adj EPA #8 (+0.049)" />
      <Grid templateColumns="30rem minmax(0, 1fr)" gap="1.25rem" alignItems="stretch">
        <Panel pal={pal} justify="space-between" align="center" gap="1rem">
          <Box w="100%">
            <Label pal={pal}>Team Shape Among The 18</Label>
          </Box>
          <ComparisonRadar pal={pal} axes={RADAR_AXES} size={420} />
          <Flex direction="column" gap="0.5rem" w="100%" pt="0.75rem" borderTop={`0.0625rem solid ${fg(0.12)}`}>
            <Text fontSize="0.9rem" color={fg(0.55)} {...caps}>Competitive snaps only</Text>
            <Grid templateColumns="1fr 1fr" gap="0.75rem">
              <Box bg={pal.bg} p="0.75rem" borderLeft={`0.3rem solid ${teamInk(pal, A)}`}>
                <Text fontSize="0.875rem" color={teamInk(pal, A)} {...caps}>{nameOf(A)}</Text>
                <Text fontSize="1.15rem" fontWeight="950" mt="0.15rem" {...tab}>Off #4 · Def #3</Text>
              </Box>
              <Box bg={pal.bg} p="0.75rem" borderLeft={`0.3rem solid ${teamInk(pal, P)}`}>
                <Text fontSize="0.875rem" color={teamInk(pal, P)} {...caps}>{nameOf(P)}</Text>
                <Text fontSize="1.15rem" fontWeight="950" mt="0.15rem" {...tab}>Off #9 · Def #6</Text>
              </Box>
            </Grid>
          </Flex>
        </Panel>

        <Panel pal={pal} gap="0.45rem" justify="center">
          <Grid templateColumns="14.5rem 6.5rem minmax(0, 1fr) 6.5rem" columnGap="0.75rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
            <Label pal={pal}>Measure</Label>
            <Text fontSize="0.9rem" color={teamInk(pal, A)} textAlign="right" {...caps}>{nameOf(A)}</Text>
            <Flex justify="space-between" px="0.5rem">
              <Text fontSize="0.8rem" color={fg(0.45)} {...caps}>#18</Text>
              <Text fontSize="0.8rem" color={fg(0.45)} {...caps}>Rank of 18</Text>
              <Text fontSize="0.8rem" color={fg(0.45)} {...caps}>#1</Text>
            </Flex>
            <Text fontSize="0.9rem" color={teamInk(pal, P)} {...caps}>{nameOf(P)}</Text>
          </Grid>
          {TAPE_RAILS.map(([label, aVal, aRk, pVal, pRk, better]) => (
            <Grid key={label} templateColumns="14.5rem 6.5rem minmax(0, 1fr) 6.5rem" columnGap="0.75rem" alignItems="center" py="0.3rem" borderBottom={`0.0625rem solid ${fg(0.06)}`}>
              <Text fontSize="0.95rem" fontWeight="900" lineHeight={1.15}>{label}</Text>
              <Flex justify="flex-end" align="baseline" gap="0.35rem">
                <Text fontSize="1.25rem" fontWeight="950" color={better === "a" ? teamInk(pal, A) : fg(0.65)} {...tab}>{aVal}</Text>
                <Text fontSize="0.8rem" fontWeight="900" color={fg(0.45)} {...tab}>#{aRk}</Text>
              </Flex>
              <DualRankRail pal={pal} aRank={aRk} pRank={pRk} />
              <Flex align="baseline" gap="0.35rem">
                <Text fontSize="1.25rem" fontWeight="950" color={better === "p" ? teamInk(pal, P) : fg(0.65)} {...tab}>{pVal}</Text>
                <Text fontSize="0.8rem" fontWeight="900" color={fg(0.45)} {...tab}>#{pRk}</Text>
              </Flex>
            </Grid>
          ))}
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── 3. Mismatch Tug-of-War: Diverging Rank-Gap Bars ──────────────────────────

export const MismatchTugPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aEdges = MISMATCH_TUG.filter((r) => r[3] === "a").length;
  const pEdges = MISMATCH_TUG.filter((r) => r[3] === "p").length;
  const even = MISMATCH_TUG.filter((r) => r[3] === null).length;
  const maxGap = 17;

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Mismatch | tug of war" kicker="Offense vs matching defense">
      <Grid templateColumns="1fr 1fr 1fr" gap="0.75rem">
        <Flex align="center" gap="1rem" bg={pal.panel} px="1.5rem" py="1rem" borderTop={`0.375rem solid ${teamInk(pal, A)}`}>
          <Logo id={A} size={2.75} />
          <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={teamInk(pal, A)} {...tab}>{aEdges}</Text>
          <Text fontSize="1rem" color={fg(0.75)} {...caps}>{nameOf(A)} edges</Text>
        </Flex>
        <Flex align="center" justify="center" gap="1rem" bg={pal.panel} px="1.5rem" py="1rem" borderTop={`0.375rem solid ${fg(0.35)}`}>
          <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{even}</Text>
          <Text fontSize="1rem" color={fg(0.75)} {...caps}>Strength on strength</Text>
        </Flex>
        <Flex align="center" justify="flex-end" gap="1rem" bg={pal.panel} px="1.5rem" py="1rem" borderTop={`0.375rem solid ${teamInk(pal, P)}`}>
          <Text fontSize="1rem" color={fg(0.75)} {...caps}>{nameOf(P)} edges</Text>
          <Text fontSize="3.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={teamInk(pal, P)} {...tab}>{pEdges}</Text>
          <Logo id={P} size={2.75} />
        </Flex>
      </Grid>

      <Panel pal={pal} gap="0.45rem">
        <Grid templateColumns="16rem 17rem minmax(0, 1fr) 17rem" columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Label pal={pal}>Battle</Label>
          <Text fontSize="0.9rem" color={teamInk(pal, A)} textAlign="right" {...caps}>{nameOf(A)}</Text>
          <Flex justify="space-between" px="0.5rem">
            <Text fontSize="0.85rem" color={teamInk(pal, A)} {...caps}>← AAMU edge</Text>
            <Text fontSize="0.85rem" color={fg(0.5)} {...caps}>Even</Text>
            <Text fontSize="0.85rem" color={teamInk(pal, P)} {...caps}>PV edge →</Text>
          </Flex>
          <Text fontSize="0.9rem" color={teamInk(pal, P)} {...caps}>{nameOf(P)}</Text>
        </Grid>

        {MISMATCH_TUG.map(([label, aText, pText, side, gap]) => {
          const pct = (gap / maxGap) * 48;
          return (
            <Grid key={label} templateColumns="16rem 17rem minmax(0, 1fr) 17rem" columnGap="1rem" alignItems="center" py="0.55rem" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
              <Text fontSize="1.1rem" fontWeight="950" textTransform="uppercase" lineHeight={1.1}>{label}</Text>
              <Text fontSize="0.95rem" fontWeight={side === "a" ? "900" : "700"} color={side === "a" ? pal.ink : fg(0.65)} textAlign="right" lineHeight={1.2}>{aText}</Text>
              <Box position="relative" h="2rem" bg={fg(0.05)}>
                <Box position="absolute" left="50%" top={0} bottom={0} w="0.125rem" bg={fg(0.35)} />
                {side === "a" && (
                  <Box position="absolute" top="0.25rem" bottom="0.25rem" bg={teamInk(pal, A)} style={{ left: `${50 - pct}%`, width: `${pct}%` }} />
                )}
                {side === "p" && (
                  <Box position="absolute" top="0.25rem" bottom="0.25rem" bg={teamInk(pal, P)} style={{ left: "50%", width: `${pct}%` }} />
                )}
                {side === null && (
                  <Flex position="absolute" left="50%" top="50%" transform="translate(-50%, -50%)" bg={pal.bg} border={`0.125rem solid ${fg(0.5)}`} px="0.6rem" py="0.1rem">
                    <Text fontSize="0.75rem" fontWeight="950" {...caps}>CLASH</Text>
                  </Flex>
                )}
              </Box>
              <Text fontSize="0.95rem" fontWeight={side === "p" ? "900" : "700"} color={side === "p" ? pal.ink : fg(0.65)} lineHeight={1.2}>{pText}</Text>
            </Grid>
          );
        })}
      </Panel>
    </Frame>
  );
};

// ── 4. Hidden Yards & Special Teams: SVG Field Diagram + FG/Punt/Flags ───────

const FieldDiagram = ({ pal }) => {
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);
  const W = 1220;
  const H = 270;
  const L = 70;
  const R = 1150;
  const xFor = (yd) => L + (yd / 100) * (R - L);

  return (
    <Box w="100%">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="auto">
        {/* Field turf */}
        <rect x={L} y="34" width={R - L} height="196" fill={`rgba(${pal.fg}, 0.04)`} stroke={`rgba(${pal.fg}, 0.25)`} strokeWidth="2" />
        {/* End zones */}
        <rect x="20" y="34" width="50" height="196" fill={aCol} fillOpacity="0.18" stroke={`rgba(${pal.fg}, 0.25)`} strokeWidth="2" />
        <rect x={R} y="34" width="50" height="196" fill={pCol} fillOpacity="0.18" stroke={`rgba(${pal.fg}, 0.25)`} strokeWidth="2" />
        <text x="45" y="136" textAnchor="middle" fill={`rgba(${pal.fg}, 0.65)`} fontSize="13px" fontWeight="900" transform="rotate(-90 45 136)">OWN EZ</text>
        <text x="1175" y="136" textAnchor="middle" fill={`rgba(${pal.fg}, 0.65)`} fontSize="13px" fontWeight="900" transform="rotate(90 1175 136)">OPP EZ</text>

        {/* Yard lines every 10 */}
        {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((yd) => {
          const x = xFor(yd);
          const lbl = yd <= 50 ? yd : 100 - yd;
          return (
            <g key={yd}>
              <line x1={x} y1="34" x2={x} y2="230" stroke={`rgba(${pal.fg}, ${yd === 50 ? 0.35 : 0.12})`} strokeWidth={yd === 50 ? "2" : "1"} />
              <text x={x} y="252" textAnchor="middle" fill={`rgba(${pal.fg}, 0.55)`} fontSize="14px" fontWeight="900">{lbl}</text>
            </g>
          );
        })}

        {/* Row 1: Prairie View hidden yardage (+7.7) */}
        <line x1={xFor(FIELD_POS.pOpp)} y1="88" x2={xFor(FIELD_POS.pOwn)} y2="88" stroke={pCol} strokeWidth="10" />
        <circle cx={xFor(FIELD_POS.pOpp)} cy="88" r="9" fill={pal.bg} stroke={pCol} strokeWidth="4" />
        <circle cx={xFor(FIELD_POS.pOwn)} cy="88" r="10" fill={pCol} />
        <text x={xFor(FIELD_POS.pOpp) - 14} y="93" textAnchor="end" fill={pCol} fontSize="16px" fontWeight="900">OPP {FIELD_POS.pOpp} (#3)</text>
        <text x={xFor(FIELD_POS.pOwn) + 16} y="93" textAnchor="start" fill={pCol} fontSize="18px" fontWeight="900">PV OWN {FIELD_POS.pOwn} (#2) · +7.7 YDS / DRIVE</text>

        {/* Row 2: AAMU hidden yardage (-1.3) */}
        <line x1={xFor(FIELD_POS.aOwn)} y1="154" x2={xFor(FIELD_POS.aOpp)} y2="154" stroke={aCol} strokeWidth="10" />
        <circle cx={xFor(FIELD_POS.aOwn)} cy="154" r="10" fill={aCol} />
        <circle cx={xFor(FIELD_POS.aOpp)} cy="154" r="9" fill={pal.bg} stroke={aCol} strokeWidth="4" />
        <text x={xFor(FIELD_POS.aOwn) - 16} y="159" textAnchor="end" fill={aCol} fontSize="17px" fontWeight="900">AAMU OWN {FIELD_POS.aOwn} (#10)</text>
        <text x={xFor(FIELD_POS.aOpp) + 16} y="159" textAnchor="start" fill={aCol} fontSize="16px" fontWeight="900">OPP {FIELD_POS.aOpp} (#10) · −1.3 YDS / DRIVE</text>

        {/* Kickoff markers */}
        <line x1={xFor(FIELD_POS.pKoOpp)} y1="196" x2={xFor(FIELD_POS.aKoOpp)} y2="196" stroke={`rgba(${pal.fg}, 0.35)`} strokeWidth="3" strokeDasharray="6 4" />
        <circle cx={xFor(FIELD_POS.pKoOpp)} cy="196" r="7" fill={pCol} />
        <circle cx={xFor(FIELD_POS.aKoOpp)} cy="196" r="7" fill={aCol} />
        <text x={xFor(FIELD_POS.pKoOpp) - 12} y="201" textAnchor="end" fill={pCol} fontSize="14px" fontWeight="900">PV KO OPP 24.5 (#2)</text>
        <text x={xFor(FIELD_POS.aKoOpp) + 12} y="201" textAnchor="start" fill={aCol} fontSize="14px" fontWeight="900">AAMU KO OPP 30.5 (#14)</text>

        <text x={L} y="22" fill={`rgba(${pal.fg}, 0.6)`} fontSize="14px" fontWeight="900" letterSpacing="1.5px">AVERAGE STARTING FIELD POSITION (OWN YARD LINE)</text>
      </svg>
    </Box>
  );
};

export const FieldPositionPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const { fg: fgStat, punt, penalties } = ST_COMPARE;
  return (
    <Frame pal={pal} innerRef={innerRef} headline="Hidden yards, | kicks and flags" kicker="Special teams and discipline">
      <Panel pal={pal} gap="0.5rem">
        <FieldDiagram pal={pal} />
      </Panel>

      <Grid templateColumns="1fr 1fr 1.25fr" gap="1rem" alignItems="stretch">
        {/* FG reliability dot matrix */}
        <Panel pal={pal} justify="space-between" gap="1rem">
          <Label pal={pal}>Field Goal Reliability</Label>
          <Box>
            <Flex justify="space-between" align="baseline" mb="0.4rem">
              <Text fontSize="1.15rem" fontWeight="950" color={teamInk(pal, P)} {...caps}>{nameOf(P)}</Text>
              <Text fontSize="2rem" fontWeight="950" fontStyle="italic" color={teamInk(pal, P)} {...tab}>{fgStat.pMade} of {fgStat.pAtt}</Text>
            </Flex>
            <Flex gap="0.3rem" wrap="wrap">
              {Array.from({ length: fgStat.pAtt }, (_, i) => (
                <Box key={i} w="1.35rem" h="1.35rem" bg={i < fgStat.pMade ? teamInk(pal, P) : fg(0.14)} />
              ))}
            </Flex>
          </Box>
          <Box>
            <Flex justify="space-between" align="baseline" mb="0.4rem">
              <Text fontSize="1.15rem" fontWeight="950" color={teamInk(pal, A)} {...caps}>{nameOf(A)} (#{fgStat.aRank})</Text>
              <Text fontSize="2rem" fontWeight="950" fontStyle="italic" color={teamInk(pal, A)} {...tab}>{fgStat.aMade} of {fgStat.aAtt}</Text>
            </Flex>
            <Flex gap="0.3rem" wrap="wrap">
              {Array.from({ length: fgStat.aAtt }, (_, i) => (
                <Box key={i} w="1.35rem" h="1.35rem" bg={i < fgStat.aMade ? teamInk(pal, A) : fg(0.14)} />
              ))}
            </Flex>
            <Text fontSize="0.9rem" fontWeight="700" color={fg(0.65)} mt="0.45rem">David Faulk long of {fgStat.aLong} (1st Team All-SWAC)</Text>
          </Box>
        </Panel>

        {/* Punting & Punt Returns */}
        <Panel pal={pal} justify="space-between" gap="1rem">
          <Label pal={pal}>Punting &amp; Returns</Label>
          <Flex align="flex-end" gap="1.5rem" pt="0.5rem">
            {[
              { id: P, val: punt.pNet, rk: punt.pRank },
              { id: A, val: punt.aNet, rk: punt.aRank },
            ].map((b) => (
              <Flex key={b.id} direction="column" align="center" flex={1} justify="flex-end">
                <Text fontSize="1.85rem" fontWeight="950" fontStyle="italic" color={teamInk(pal, b.id)} {...tab}>{b.val}</Text>
                <Text fontSize="0.85rem" color={fg(0.55)} mb="0.35rem" {...caps}>Net #{b.rk}</Text>
                <Box w="100%" flexShrink={0} bg={teamInk(pal, b.id)} style={{ height: `${Math.max(1.5, ((b.val - 30) / 10) * 6.5)}rem` }} />
                <Text fontSize="0.95rem" fontWeight="950" mt="0.4rem" {...caps}>{nameOf(b.id)}</Text>
              </Flex>
            ))}
          </Flex>
          <Box pt="0.75rem" borderTop={`0.0625rem solid ${fg(0.12)}`}>
            <Text fontSize="1.65rem" fontWeight="950" fontStyle="italic" color={teamInk(pal, P)} lineHeight={1} {...tab}>{punt.pRetAvg} yds / return (#2)</Text>
            <Text fontSize="0.95rem" fontWeight="700" color={fg(0.7)} mt="0.25rem">AAMU allows {punt.aRetExpAllowed} explosive punt returns (#14)</Text>
          </Box>
        </Panel>

        {/* Penalties */}
        <Panel pal={pal} justify="space-between" gap="0.85rem">
          <Label pal={pal}>Penalty Margin &amp; Top Flags</Label>
          <Grid templateColumns="1fr 1fr" gap="0.75rem">
            <Box bg={pal.bg} p="0.85rem" borderTop={`0.3rem solid ${pal.up}`}>
              <Text fontSize="0.85rem" color={teamInk(pal, A)} {...caps}>{nameOf(A)} Net Yds/G</Text>
              <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" color={pal.up} lineHeight={1.05} {...tab}>+{penalties.aNet}</Text>
              <Text fontSize="0.85rem" color={fg(0.6)} mt="0.2rem">{penalties.aPerGame} flags/g · Def {penalties.aDefYds} yds (#{penalties.aDefRank})</Text>
            </Box>
            <Box bg={pal.bg} p="0.85rem" borderTop={`0.3rem solid ${pal.down}`}>
              <Text fontSize="0.85rem" color={teamInk(pal, P)} {...caps}>{nameOf(P)} Net Yds/G</Text>
              <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" color={pal.down} lineHeight={1.05} {...tab}>−{Math.abs(penalties.pNet)}</Text>
              <Text fontSize="0.85rem" color={fg(0.6)} mt="0.2rem">{penalties.pPerGame} flags/g · Def {penalties.pDefYds} yds (#{penalties.pDefRank})</Text>
            </Box>
          </Grid>
          <Flex direction="column" gap="0.45rem">
            {penalties.flags.map(([name, aN, pN]) => (
              <Grid key={name} templateColumns="9.5rem minmax(0, 1fr)" columnGap="0.75rem" alignItems="center">
                <Text fontSize="0.95rem" fontWeight="900">{name}</Text>
                <Grid templateColumns="1fr 1fr" gap="0.5rem">
                  <Flex align="center" gap="0.4rem">
                    <Box flex={1} h="0.85rem" bg={fg(0.08)}><Box h="100%" bg={teamInk(pal, A)} style={{ width: `${(aN / 20) * 100}%` }} /></Box>
                    <Text w="1.75rem" fontSize="1rem" fontWeight="950" textAlign="right" {...tab}>{aN}</Text>
                  </Flex>
                  <Flex align="center" gap="0.4rem">
                    <Box flex={1} h="0.85rem" bg={fg(0.08)}><Box h="100%" bg={teamInk(pal, P)} style={{ width: `${(pN / 20) * 100}%` }} /></Box>
                    <Text w="1.75rem" fontSize="1rem" fontWeight="950" textAlign="right" {...tab}>{pN}</Text>
                  </Flex>
                </Grid>
              </Grid>
            ))}
          </Flex>
        </Panel>
      </Grid>
    </Frame>
  );
};
