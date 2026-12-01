import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  A, P, Frame, Panel, Label, Logo,
  fgOf, caps, tab, nameOf, teamInk, teamSlab,
} from "./champV2Kit";
import {
  WEEK10_SKILL, WEEK10_NOISE, WEEK10_UNTRIED,
  AAMU_DEF_NORM, PV_SHIFT, WILLIAMS_DROP, PV_DEF_LOG, COMMON_OPP, LOOK_ALIKES,
} from "./champV2Data";

// ── 9. Week 10 Autopsy: Skill vs Luck (31-10) ────────────────────────────────

export const Week10Poster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);
  const pSlab = teamSlab(P);

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Week 10: | skill or luck?" kicker="Nov 7 rematch · Prairie View 31, Alabama A&M 10">
      {/* Scoreboard & Verdict */}
      <Grid templateColumns="1fr auto 1fr" gap="1rem" alignItems="stretch">
        <Flex align="center" justify="space-between" bg={pal.panel} px="1.75rem" py="1.15rem" borderLeft={`0.5rem solid ${aCol}`}>
          <Flex align="center" gap="0.85rem">
            <Logo id={A} size={3.5} />
            <Text fontSize="1.75rem" fontWeight="950" textTransform="uppercase" color={aCol}>{nameOf(A)}</Text>
          </Flex>
          <Text fontSize="4.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={fg(0.65)} {...tab}>10</Text>
        </Flex>

        <Flex direction="column" align="center" justify="center" px="2rem" py="0.75rem" style={{ background: pSlab.fill, color: pSlab.ink }}>
          <Text fontSize="0.85rem" opacity={0.8} {...caps}>Verdict</Text>
          <Text fontSize="2.25rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" lineHeight={1}>Mostly Skill</Text>
        </Flex>

        <Flex align="center" justify="space-between" flexDirection="row-reverse" bg={pal.panel} px="1.75rem" py="1.15rem" borderRight={`0.5rem solid ${pCol}`}>
          <Flex align="center" gap="0.85rem" flexDirection="row-reverse">
            <Logo id={P} size={3.5} />
            <Text fontSize="1.75rem" fontWeight="950" textTransform="uppercase" color={pCol}>{nameOf(P)}</Text>
          </Flex>
          <Text fontSize="4.25rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={pCol} {...tab}>31</Text>
        </Flex>
      </Grid>

      {/* Skill vs Noise split */}
      <Grid templateColumns="1fr 1.1fr" gap="1.25rem" alignItems="stretch">
        <Panel pal={pal} gap="1.1rem" borderTop={`0.375rem solid ${pal.up}`}>
          <Flex justify="space-between" align="center">
            <Label pal={pal}>What Repeats (Skill)</Label>
            <Text fontSize="0.85rem" fontWeight="950" color={pal.up} {...caps}>Prairie View dominated</Text>
          </Flex>

          {WEEK10_SKILL.map((s) => (
            <Box key={s.label} bg={pal.bg} p="1rem">
              <Flex justify="space-between" align="baseline" mb="0.5rem">
                <Text fontSize="1.1rem" fontWeight="950" {...caps}>{s.label}</Text>
                <Text fontSize="0.85rem" fontWeight="800" color={pal.up} {...caps}>{s.note}</Text>
              </Flex>
              {s.diverging ? (
                <Grid templateColumns="6rem minmax(0, 1fr) 6rem" gap="0.75rem" alignItems="center">
                  <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" color={aCol} textAlign="right" {...tab}>{s.a}</Text>
                  <Box position="relative" h="2rem" bg={fg(0.06)}>
                    <Box position="absolute" left="35%" top={0} bottom={0} w="0.125rem" bg={fg(0.4)} />
                    <Box position="absolute" top="0.25rem" bottom="0.25rem" bg={aCol} style={{ left: `${35 - (Math.abs(s.aNum) / s.max) * 35}%`, width: `${(Math.abs(s.aNum) / s.max) * 35}%` }} />
                    <Box position="absolute" top="0.25rem" bottom="0.25rem" bg={pCol} style={{ left: "35%", width: `${(Math.abs(s.pNum) / s.max) * 60}%` }} />
                  </Box>
                  <Text fontSize="1.5rem" fontWeight="950" fontStyle="italic" color={pCol} {...tab}>{s.p}</Text>
                </Grid>
              ) : (
                <Flex direction="column" gap="0.4rem">
                  {[
                    { id: A, txt: s.a, num: s.aNum, col: aCol },
                    { id: P, txt: s.p, num: s.pNum, col: pCol },
                  ].map((r) => (
                    <Grid key={r.id} templateColumns="6.5rem minmax(0, 1fr) 4.5rem" gap="0.6rem" alignItems="center">
                      <Text fontSize="0.9rem" fontWeight="900" color={r.col} {...caps}>{nameOf(r.id)}</Text>
                      <Box h="1.35rem" bg={fg(0.07)}>
                        <Box h="100%" bg={r.col} style={{ width: `${(r.num / s.max) * 100}%` }} />
                      </Box>
                      <Text fontSize="1.35rem" fontWeight="950" fontStyle="italic" textAlign="right" color={r.col} {...tab}>{r.txt}</Text>
                    </Grid>
                  ))}
                </Flex>
              )}
            </Box>
          ))}
        </Panel>

        <Panel pal={pal} gap="0.7rem" borderTop={`0.375rem solid ${pCol}`} justify="space-between">
          <Flex justify="space-between" align="center">
            <Label pal={pal}>What Can Flip (Noise &amp; Regression)</Label>
            <Text fontSize="0.85rem" fontWeight="950" color={fg(0.6)} {...caps}>Context</Text>
          </Flex>
          {WEEK10_NOISE.map((n) => (
            <Box key={n.label} bg={pal.bg} px="1rem" py="0.75rem">
              <Flex justify="space-between" align="baseline">
                <Text fontSize="0.95rem" fontWeight="950" {...caps}>{n.label}</Text>
                {n.note && <Text fontSize="0.85rem" fontWeight="800" color={fg(0.65)}>{n.note}</Text>}
              </Flex>
              <Grid templateColumns="1fr 1fr" gap="0.75rem" mt="0.35rem">
                <Text fontSize="1.25rem" fontWeight="950" color={aCol} {...tab}>{nameOf(A)}: {n.a}</Text>
                <Text fontSize="1.25rem" fontWeight="950" color={pCol} textAlign="right" {...tab}>{nameOf(P)}: {n.p}</Text>
              </Grid>
            </Box>
          ))}
        </Panel>
      </Grid>

      {/* Bottom strip: what AAMU left on the table */}
      <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="0.75rem">
        {WEEK10_UNTRIED.map((u) => (
          <Panel key={u.label} pal={pal} gap="0.25rem" py="1rem">
            <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={aCol} {...tab}>{u.big}</Text>
            <Text fontSize="0.95rem" fontWeight="950" mt="0.2rem" {...caps}>{u.label}</Text>
            <Text fontSize="0.9rem" fontWeight="700" color={fg(0.65)}>{u.sub}</Text>
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};

// ── 10. AAMU Defense Test: Opponent-by-Opponent Diverging Lollipop Chart ─────

export const AamuDefenseTestPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);
  const max = 0.22;

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Is AAMU's | defense real?" kicker="EPA per play allowed vs each opponent's season norm">
      {/* Headline contrast */}
      <Grid templateColumns="1fr 1fr 1.2fr" gap="1rem">
        <Panel pal={pal} borderTop={`0.375rem solid ${pal.up}`} gap="0.25rem">
          <Text fontSize="0.9rem" color={fg(0.6)} {...caps}>Raw EPA Defense Rank</Text>
          <Text fontSize="3.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={pal.up} {...tab}>#3</Text>
          <Text fontSize="0.95rem" fontWeight="700" color={fg(0.7)}>Looks elite on the surface</Text>
        </Panel>
        <Panel pal={pal} borderTop={`0.375rem solid ${pal.down}`} gap="0.25rem">
          <Text fontSize="0.9rem" color={fg(0.6)} {...caps}>Schedule Adjusted Rank</Text>
          <Text fontSize="3.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={pal.down} {...tab}>#12</Text>
          <Text fontSize="0.95rem" fontWeight="700" color={fg(0.7)}>Drops nine spots after adjustment</Text>
        </Panel>
        <Panel pal={pal} borderTop={`0.375rem solid ${pCol}`} gap="0.25rem">
          <Text fontSize="0.9rem" color={pCol} {...caps}>Prairie View Contrast</Text>
          <Text fontSize="3.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={pCol} {...tab}>7 of 8</Text>
          <Text fontSize="0.95rem" fontWeight="700" color={fg(0.7)}>Opponents held below norm, including Alcorn (#1 off)</Text>
        </Panel>
      </Grid>

      {/* Zero-centered diverging bar/lollipop chart */}
      <Panel pal={pal} gap="0.65rem">
        <Grid templateColumns="20rem minmax(0, 1fr)" columnGap="1.5rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Label pal={pal}>Opponent &amp; Record</Label>
          <Flex justify="space-between">
            <Text fontSize="0.95rem" fontWeight="950" color={pal.up} {...caps}>← Held below their norm (Good)</Text>
            <Text fontSize="0.95rem" fontWeight="950" color={pal.down} {...caps}>Allowed more than norm (Bad) →</Text>
          </Flex>
        </Grid>

        {AAMU_DEF_NORM.map((row, idx) => {
          const good = row.delta < 0;
          const col = good ? pal.up : pal.down;
          const wPct = (Math.abs(row.delta) / max) * 44;
          const showDivider = idx === 5;
          return (
            <Box key={row.id}>
              {showDivider && (
                <Flex align="center" gap="1rem" my="0.5rem">
                  <Box flex={1} h="0.125rem" bg={pal.down} opacity={0.45} />
                  <Text fontSize="0.875rem" fontWeight="950" color={pal.down} {...caps}>Every winning team went above its norm</Text>
                  <Box flex={1} h="0.125rem" bg={pal.down} opacity={0.45} />
                </Flex>
              )}
              <Grid templateColumns="20rem minmax(0, 1fr)" columnGap="1.5rem" alignItems="center" py="0.3rem">
                <Flex align="center" gap="0.75rem">
                  <Logo id={row.id} size={2.25} />
                  <Text fontSize="1.15rem" fontWeight="950" textTransform="uppercase">{nameOf(row.id)}</Text>
                  <Box ml="auto" px="0.55rem" py="0.1rem" bg={row.winning ? aCol : fg(0.08)}>
                    <Text fontSize="0.9rem" fontWeight="950" color={row.winning ? "#FFFFFF" : fg(0.65)} {...tab}>{row.record}</Text>
                  </Box>
                </Flex>
                <Box position="relative" h="2.5rem" bg={fg(0.03)}>
                  <Box position="absolute" left="50%" top={0} bottom={0} w="0.125rem" bg={fg(0.45)} />
                  <Box position="absolute" top="0.55rem" h="1.4rem" bg={col} style={{ left: good ? `${50 - wPct}%` : "50%", width: `${wPct}%` }} />
                  <Box position="absolute" top="50%" w="1.1rem" h="1.1rem" borderRadius="full" bg={col} border={`0.15rem solid ${pal.panel}`} transform="translate(-50%, -50%)" style={{ left: good ? `${50 - wPct}%` : `${50 + wPct}%` }} />
                  <Text
                    position="absolute"
                    top="50%"
                    transform="translateY(-50%)"
                    fontSize="1.2rem"
                    fontWeight="950"
                    color={col}
                    {...tab}
                    style={good ? { right: `${50 + wPct + 2}%` } : { left: `${50 + wPct + 2}%` }}
                  >
                    {row.delta > 0 ? "+" : "−"}{Math.abs(row.delta).toFixed(2)}
                  </Text>
                </Box>
              </Grid>
            </Box>
          );
        })}
      </Panel>
    </Frame>
  );
};

// ── 11. Midseason Shifts: PV Oct 12 Change + AAMU Without Jarel Williams ─────

export const MidseasonShiftsPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Two seasons | changed midstream" kicker="What shifted since October">
      <Grid templateColumns="1.15fr 1fr" gap="1.25rem" alignItems="stretch">
        {/* Left: Prairie View Oct 12 Staff Change */}
        <Panel pal={pal} borderTop={`0.45rem solid ${pCol}`} gap="1rem" justify="space-between">
          <Flex align="center" justify="space-between">
            <Flex align="center" gap="0.75rem">
              <Logo id={P} size={3} />
              <Box>
                <Text fontSize="1.65rem" fontWeight="950" textTransform="uppercase" color={pCol} lineHeight={1}>Oct 12 Staff Change</Text>
                <Text fontSize="0.95rem" color={fg(0.65)} mt="0.2rem" {...caps}>2-5 before → 5-0 after (4 PBP games each)</Text>
              </Box>
            </Flex>
          </Flex>

          <Flex direction="column" gap="0.55rem">
            {PV_SHIFT.map((r) => (
              <Grid key={r.label} templateColumns="14rem 5.5rem 2rem 5.5rem 1fr" alignItems="center" bg={pal.bg} px="1rem" py="0.75rem">
                <Text fontSize="1rem" fontWeight="900">{r.label}</Text>
                <Text fontSize="1.25rem" fontWeight="800" color={fg(0.55)} textAlign="right" {...tab}>{r.before}</Text>
                <Text fontSize="1.25rem" fontWeight="900" color={r.better ? pal.up : pal.down} textAlign="center">→</Text>
                <Text fontSize="1.45rem" fontWeight="950" fontStyle="italic" color={r.better ? pal.up : pal.down} {...tab}>{r.after}</Text>
                <Box textAlign="right">
                  <Box display="inline-block" px="0.55rem" py="0.15rem" bg={r.better ? pal.up : pal.down}>
                    <Text fontSize="0.875rem" fontWeight="950" color="#FFFFFF" {...tab}>{r.delta}</Text>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Flex>

          <Text fontSize="0.95rem" fontWeight="800" color={fg(0.75)}>
            Clifford Fedd took over playcalling after the Southern loss. Passing and protection surged; the run game dipped.
          </Text>
        </Panel>

        {/* Right: AAMU Without Jarel Williams */}
        <Panel pal={pal} borderTop={`0.45rem solid ${aCol}`} gap="1rem" justify="space-between">
          <Flex align="center" gap="0.75rem">
            <Logo id={A} size={3} />
            <Box>
              <Text fontSize="1.65rem" fontWeight="950" textTransform="uppercase" color={aCol} lineHeight={1}>Without Jarel Williams</Text>
              <Text fontSize="0.95rem" color={fg(0.65)} mt="0.2rem" {...caps}>6 games with vs 3 without (23 rec, 415 yds, 6 TD)</Text>
            </Box>
          </Flex>

          <Flex direction="column" gap="1.1rem">
            {WILLIAMS_DROP.map((w) => {
              const max = w.withVal;
              return (
                <Box key={w.label} bg={pal.bg} p="1rem">
                  <Flex justify="space-between" align="baseline" mb="0.45rem">
                    <Text fontSize="1.05rem" fontWeight="950" {...caps}>{w.label}</Text>
                    <Text fontSize="1.25rem" fontWeight="950" color={pal.down} {...tab}>{w.drop}</Text>
                  </Flex>
                  <Flex direction="column" gap="0.35rem">
                    <Grid templateColumns="5.5rem minmax(0, 1fr) 5rem" gap="0.6rem" alignItems="center">
                      <Text fontSize="0.85rem" color={fg(0.6)} {...caps}>With</Text>
                      <Box h="1.25rem" bg={fg(0.07)}><Box h="100%" bg={aCol} style={{ width: "100%" }} /></Box>
                      <Text fontSize="1.2rem" fontWeight="950" textAlign="right" {...tab}>{w.withVal}{w.unit === "%" ? "%" : ""}</Text>
                    </Grid>
                    <Grid templateColumns="5.5rem minmax(0, 1fr) 5rem" gap="0.6rem" alignItems="center">
                      <Text fontSize="0.85rem" color={pal.down} {...caps}>Without</Text>
                      <Box h="1.25rem" bg={fg(0.07)}><Box h="100%" bg={pal.down} style={{ width: `${(w.withoutVal / max) * 100}%` }} /></Box>
                      <Text fontSize="1.2rem" fontWeight="950" color={pal.down} textAlign="right" {...tab}>{w.withoutVal}{w.unit === "%" ? "%" : ""}</Text>
                    </Grid>
                  </Flex>
                </Box>
              );
            })}
          </Flex>

          <Text fontSize="0.95rem" fontWeight="800" color={fg(0.75)}>
            Three games without him were Prairie View and two blowouts, so part of the drop is game script. Both teams have two weeks of rest.
          </Text>
        </Panel>
      </Grid>
    </Frame>
  );
};

// ── 11b. Prairie View's Last 4 Games: The Defensive Lockdown ─────────────────

export const PvLockdownPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const pCol = teamInk(pal, P);
  const pSlab = teamSlab(P);
  const maxAbs = 0.22;
  const lateGames = PV_DEF_LOG.filter((g) => g.late);

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Prairie View's | defensive switch" kicker="Last four games · 19, 10, 10, 10 points allowed">
      {/* Top 4-game score strip */}
      <Grid templateColumns="1.15fr 1fr 1fr 1fr" gap="0.85rem">
        <Flex direction="column" justify="space-between" p="1.25rem" style={{ background: pSlab.fill, color: pSlab.ink }}>
          <Text fontSize="0.85rem" opacity={0.85} {...caps}>Last 4 games (all wins)</Text>
          <Text fontSize="3.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>49 pts</Text>
          <Text fontSize="0.92rem" fontWeight="800" opacity={0.9}>Wk 8 East Texas A&amp;M (30-19) + three straight 10-point SWAC clamps</Text>
        </Flex>
        {lateGames.map((g) => (
          <Panel key={g.id} pal={pal} borderTop={`0.375rem solid ${pal.up}`} gap="0.3rem" py="1.1rem">
            <Flex align="center" justify="space-between">
              <Flex align="center" gap="0.5rem">
                <Logo id={g.id} size={2} />
                <Text fontSize="1rem" fontWeight="950" {...caps}>Wk {g.wk} · {nameOf(g.id)}</Text>
              </Flex>
              <Text fontSize="1rem" fontWeight="950" color={pal.up} {...tab}>{g.score}</Text>
            </Flex>
            <Text fontSize="2.75rem" fontWeight="950" fontStyle="italic" lineHeight={1} color={pCol} mt="0.2rem" {...tab}>{g.ppd.toFixed(2)}</Text>
            <Text fontSize="0.85rem" fontWeight="900" color={fg(0.6)} {...caps}>Pts / drive · {g.succ} success</Text>
          </Panel>
        ))}
      </Grid>

      {/* Zero-centered game-by-game Defense EPA trajectory */}
      <Panel pal={pal} gap="0.6rem">
        <Flex justify="space-between" align="baseline" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Box>
            <Label pal={pal}>Defense EPA / Play by SWAC Game</Label>
            <Text fontSize="0.85rem" fontWeight="700" color={fg(0.6)} mt="0.1rem">
              Negative (green, left) = lockdown defense · Positive (red, right) = offense moved the ball
            </Text>
          </Box>
          <Text fontSize="0.95rem" fontWeight="950" color={pal.up} {...caps}>Zero negative games before Nov · 3 straight in Nov</Text>
        </Flex>

        {PV_DEF_LOG.map((g, idx) => {
          const good = g.epa < 0;
          const col = good ? pal.up : pal.down;
          const wPct = (Math.abs(g.epa) / maxAbs) * 44;
          const showDivider = idx === 5;
          return (
            <Box key={g.id}>
              {showDivider && (
                <Flex align="center" gap="1rem" my="0.45rem">
                  <Box flex={1} h="0.125rem" bg={pal.up} opacity={0.5} />
                  <Text fontSize="0.875rem" fontWeight="950" color={pal.up} {...caps}>November lockdown · 10 pts allowed three straight weeks</Text>
                  <Box flex={1} h="0.125rem" bg={pal.up} opacity={0.5} />
                </Flex>
              )}
              <Grid templateColumns="18.5rem minmax(0, 1fr) 15rem" columnGap="1.25rem" alignItems="center" py="0.28rem">
                <Flex align="center" gap="0.65rem">
                  <Text w="3rem" fontSize="0.9rem" fontWeight="900" color={fg(0.5)} {...caps}>Wk {g.wk}</Text>
                  <Logo id={g.id} size={2} />
                  <Text fontSize="1.1rem" fontWeight="950" textTransform="uppercase">{nameOf(g.id)}</Text>
                  <Text ml="auto" fontSize="0.95rem" fontWeight="900" color={g.score.startsWith("L") ? pal.down : fg(0.65)} {...tab}>{g.score}</Text>
                </Flex>
                <Box position="relative" h="2.25rem" bg={fg(0.03)}>
                  <Box position="absolute" left="50%" top={0} bottom={0} w="0.125rem" bg={fg(0.45)} />
                  <Box
                    position="absolute"
                    top="0.45rem"
                    h="1.35rem"
                    bg={col}
                    style={{ left: good ? `${50 - wPct}%` : "50%", width: `${Math.max(1.2, wPct)}%` }}
                  />
                  <Text
                    position="absolute"
                    top="50%"
                    transform="translateY(-50%)"
                    fontSize="1.1rem"
                    fontWeight="950"
                    color={col}
                    {...tab}
                    style={good ? { right: `${50 + wPct + 2}%` } : { left: `${50 + wPct + 2}%` }}
                  >
                    {g.epa > 0 ? "+" : g.epa < 0 ? "−" : ""}{Math.abs(g.epa).toFixed(2)}
                  </Text>
                </Box>
                <Flex justify="flex-end" gap="1rem">
                  <Text fontSize="0.95rem" fontWeight="800" color={fg(0.75)} {...tab}>{g.ppd.toFixed(2)} pts/dr</Text>
                  <Text fontSize="0.95rem" fontWeight="800" color={fg(0.6)} {...tab}>{g.rushSucc} rush</Text>
                </Flex>
              </Grid>
            </Box>
          );
        })}
      </Panel>
    </Frame>
  );
};

// ── 12. Common Opponents & Look-Alikes ───────────────────────────────────────

export const CommonLookAlikesPoster = ({ pal, innerRef }) => {
  const fg = fgOf(pal);
  const aCol = teamInk(pal, A);
  const pCol = teamInk(pal, P);
  const maxMargin = 40;

  return (
    <Frame pal={pal} innerRef={innerRef} headline="Common foes | and mirrors" kicker="Four shared opponents and statistical look alikes">
      <Grid templateColumns="repeat(4, minmax(0, 1fr))" gap="1rem">
        {COMMON_OPP.map((c) => (
          <Panel key={c.id} pal={pal} gap="0.85rem" alignItems="center">
            <Logo id={c.id} size={4.25} />
            <Box textAlign="center">
              <Text fontSize="1.25rem" fontWeight="950" textTransform="uppercase">{nameOf(c.id)}</Text>
              <Text fontSize="0.8rem" color={fg(0.55)} {...caps}>{c.note}</Text>
            </Box>
            <Flex direction="column" gap="0.6rem" w="100%" pt="0.5rem" borderTop={`0.0625rem solid ${fg(0.1)}`}>
              {[
                { id: A, score: c.aScore, margin: c.aMargin, col: aCol },
                { id: P, score: c.pScore, margin: c.pMargin, col: pCol },
              ].map((s) => (
                <Box key={s.id}>
                  <Flex justify="space-between" align="center" mb="0.25rem">
                    <Logo id={s.id} size={1.5} />
                    <Text fontSize="1.45rem" fontWeight="950" fontStyle="italic" color={s.margin < 0 ? pal.down : s.col} {...tab}>{s.score}</Text>
                  </Flex>
                  <Box h="0.65rem" bg={fg(0.08)}>
                    <Box h="100%" bg={s.margin < 0 ? pal.down : s.col} style={{ width: `${Math.max(8, (Math.abs(s.margin) / maxMargin) * 100)}%` }} />
                  </Box>
                </Box>
              ))}
            </Flex>
          </Panel>
        ))}
      </Grid>

      <Panel pal={pal} gap="0.65rem">
        <Label pal={pal}>Statistical Look Alikes</Label>
        {LOOK_ALIKES.map((l) => (
          <Grid key={l.q} templateColumns="24rem 12rem minmax(0, 1fr)" columnGap="1.25rem" alignItems="center" bg={pal.bg} px="1.25rem" py="0.95rem">
            <Text fontSize="1.15rem" fontWeight="950" lineHeight={1.2}>{l.q}</Text>
            <Flex gap="0.65rem" align="center">
              {l.ids.map((id) => <Logo key={id} id={id} size={2.75} />)}
            </Flex>
            <Text fontSize="1.1rem" fontWeight="800" color={fg(0.85)} lineHeight={1.3}>{l.res}</Text>
          </Grid>
        ))}
      </Panel>
    </Frame>
  );
};
