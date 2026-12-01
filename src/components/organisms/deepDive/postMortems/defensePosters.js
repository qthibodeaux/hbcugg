import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import {
  Frame, Section, Panel, Label, Board, Tiles, FieldGrid, RankChip, pick, find, plain, tidy, fgOf, caps, tab, inkOf,
} from "./pmKit";
import { Lanes } from "./offensePosters";

// ─────────────────────────────────────────────────────────────────────────────
// Post Mortems: the defense and the kicking game. Rush Defense (the board, late and close, the lanes faced, who made
// the stops), Pass Defense (the board, coverage by position, where opponents threw, the havoc map, who made plays)
// and Special Teams (every unit). League games only.
// ─────────────────────────────────────────────────────────────────────────────

const ranked = (rows) => rows.filter((r) => r.rank);

// ── Rush defense ──
const LATE = ["Rush success allowed, late and close", "Yards per carry allowed, late and close", "Stuffs forced, late and close", "Goal-to-go rush TDs allowed"];

export const RushDefensePoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const RD = d.units.rush_defense;
  const DP = d.drives.drive_profile;
  const head = pick(RD, ["EPA per carry", "Runs stopped (0-2 yards)", "Explosive run rate", "QB EPA per carry allowed"]);
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Rush Defense">
      <Tiles pal={pal} cols={4} items={head.map((r) => ({ value: tidy(r.value), label: plain(r.metric === "EPA per carry" ? "EPA per carry allowed" : r.metric), r, bar: ink }))} />

      <Section pal={pal} team={team}>Full game and 4th quarter</Section>
      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="1rem">
          <Label pal={pal}>Full game</Label>
          {pick(RD, ["Rush success rate", "Runs stuffed (0 or loss)", "Line yards per carry", "Second-level yards per carry", "Open-field yards per carry"]).map((r) => (
            <Flex key={r.metric} align="center" gap="1rem">
              <Text flex="1" fontSize="1.25rem" fontWeight="850">{plain(r.metric)}</Text>
              <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" {...tab}>{tidy(r.value)}</Text>
              <RankChip pal={pal} r={r} />
            </Flex>
          ))}
        </Panel>
        <Panel pal={pal} gap="1rem" borderTop={`0.375rem solid ${pal.down}`}>
          <Label pal={pal}>4th quarter or OT, within one score</Label>
          {pick(RD, LATE).map((r) => (
            <Flex key={r.metric} align="center" gap="1rem">
              <Text flex="1" fontSize="1.25rem" fontWeight="850">{plain(r.metric).replace(", late and close", "")}</Text>
              <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" {...tab}>{tidy(r.value)}</Text>
              <Text fontSize="1rem" fontWeight="700" color={fg(0.5)} w="7rem" textAlign="right" {...tab}>The 18: {tidy(r.league)}</Text>
              <RankChip pal={pal} r={r} />
            </Flex>
          ))}
        </Panel>
      </Grid>

      <Grid templateColumns="minmax(0, 1fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal} gap="0.75rem">
          <Label pal={pal}>Runs allowed by direction</Label>
          <Lanes pal={pal} lanes={d.grids.run_defense} ink={ink} />
        </Panel>
        <Flex direction="column" gap="1rem">
          <Grid templateColumns="minmax(0, 1fr)" gap="1rem" flex="1">
            {pick(DP, ["Three-and-outs forced", "Opponent drives with an explosive play"]).map((r) => (
              <Panel key={r.metric} pal={pal} gap="0.5rem">
                <Text fontSize="2.5rem" fontWeight="950" fontStyle="italic" lineHeight={1} {...tab}>{r.value}</Text>
                <Text fontSize="0.875rem" color={fg(0.65)} {...caps}>{plain(r.metric)}</Text>
                <RankChip pal={pal} r={r} />
              </Panel>
            ))}
          </Grid>
        </Flex>
      </Grid>

      <Panel pal={pal}>
        <Label pal={pal} mb="0.5rem">Rush defense</Label>
        <Board pal={pal} rows={ranked(RD).filter((r) => !LATE.includes(r.metric) && !head.includes(r))} fs="1.125rem" />
      </Panel>
    </Frame>
  );
};

// ── Pass defense ──
const POSITIONS = [["wide receivers", "WR"], ["tight ends", "TE"], ["running backs", "RB"]];
const COVER = [["Catch rate allowed", "Catch rate"], ["Success allowed per target", "Success per target"], ["EPA per target allowed", "EPA per target"], ["Yards per target allowed", "Yards per target"], ["Receiving yards allowed per game", "Yards per game"]];

export const PassDefensePoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const PD = d.units.pass_defense;
  const head = pick(PD, ["EPA per dropback", "Explosive pass rate", "Yards after catch allowed per completion", "Sack rate"]);
  const zones = d.grids.havoc;
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Pass Defense">
      <Tiles pal={pal} cols={4} items={head.map((r) => ({ value: tidy(r.value), label: plain(r.metric === "EPA per dropback" ? "EPA per dropback allowed" : r.metric), r, bar: ink }))} />

      <Section pal={pal} team={team}>Passes allowed by zone</Section>
      <Grid templateColumns="minmax(0, 1.35fr) minmax(0, 1fr)" gap="1rem" alignItems="stretch">
        <Panel pal={pal}>
          <FieldGrid pal={pal} cells={d.grids.defense} h="7.5rem"
            fill={(c) => (c.success ?? 0) / 70} tone={(c) => ((c.epa ?? 0) > 0 ? pal.down : pal.up)}
            face={(c) => (
              <>
                <Text fontSize="1.75rem" fontWeight="950" lineHeight={1} {...tab}>{c.success != null ? `${Math.round(c.success)}%` : "—"}</Text>
                <Text fontSize="0.8125rem" color={fg(0.7)} {...caps}>Success allowed</Text>
                <Text fontSize="0.9375rem" fontWeight="800" color={fg(0.8)} {...tab}>{c.cmp} of {c.att} · {c.yds} yds{c.td ? ` · ${c.td} TD` : ""}</Text>
              </>
            )} />
        </Panel>
        <Panel pal={pal} gap="0.75rem">
          <Label pal={pal}>Havoc by zone</Label>
          <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="0.5rem" flex="1">
            {zones.map((z) => (
              <Flex key={z.zone} direction="column" gap="0.5rem" bg={pal.bg} px="0.875rem" py="1rem">
                <Text fontSize="1rem" color={fg(0.6)} textAlign="center" {...caps}>{z.zone}</Text>
                {[["tfl", "TFL"], ["sacks", "Sacks"], ["ff", "Forced fumbles"], ["pd", "Passes defended"]].map(([k, l]) => (
                  <Flex key={k} align="baseline" justify="space-between" gap="0.5rem">
                    <Text fontSize="0.8125rem" color={fg(0.6)} {...caps}>{l}</Text>
                    <Text fontSize="1.5rem" fontWeight="950" color={z[k] ? pal.ink : fg(0.3)} {...tab}>{z[k] ?? 0}</Text>
                  </Flex>
                ))}
              </Flex>
            ))}
          </Grid>
        </Panel>
      </Grid>

      <Section pal={pal} team={team}>Coverage by position</Section>
      <Panel pal={pal}>
        <Grid templateColumns="minmax(0, 1.3fr) repeat(3, minmax(0, 1fr))" columnGap="1rem" pb="0.5rem" borderBottom={`0.0625rem solid ${fg(0.14)}`}>
          <Box />
          {POSITIONS.map(([, s]) => <Text key={s} fontSize="1rem" color={fg(0.6)} {...caps}>Against {s}</Text>)}
        </Grid>
        {COVER.map(([m, l]) => (
          <Grid key={m} templateColumns="minmax(0, 1.3fr) repeat(3, minmax(0, 1fr))" columnGap="1rem" py="0.75rem" alignItems="center" borderBottom={`0.0625rem solid ${fg(0.07)}`}>
            <Text fontSize="1.125rem" fontWeight="850">{l}</Text>
            {POSITIONS.map(([k]) => {
              const r = find(PD, `${m}, ${k}`);
              return (
                <Flex key={k} align="center" gap="0.75rem">
                  <Text fontSize="1.375rem" fontWeight="950" minW="4.75rem" {...tab}>{tidy(r?.value)}</Text>
                  <RankChip pal={pal} r={r} />
                </Flex>
              );
            })}
          </Grid>
        ))}
      </Panel>

      <Panel pal={pal}>
        <Label pal={pal} mb="0.5rem">Pass defense</Label>
        <Board pal={pal} rows={ranked(PD).filter((r) => !head.includes(r) && !/, (wide receivers|tight ends|running backs)$/.test(r.metric))} fs="1.125rem" />
      </Panel>
    </Frame>
  );
};

// ── Special teams ──
const UNITS = [["field_goal", "Field goals"], ["kickoff", "Kickoffs"], ["kick_return", "Kick returns"], ["punt", "Punting"], ["punt_return", "Punt returns"], ["pat_two_point", "Extra points"]];

export const SpecialTeamsPoster = ({ pal, innerRef, d }) => {
  const fg = fgOf(pal);
  const team = d.team;
  const ink = inkOf(team);
  const U = d.units;
  const DP = d.drives.drive_profile;
  const start = find(DP, "Average start (own)");
  const margin = find(U.special_teams_overall, "Field position margin");
  const st = find(U.special_teams_overall, "Special teams EPA");
  const oppStart = find(U.kickoff, "Opponent average start");
  return (
    <Frame pal={pal} innerRef={innerRef} team={team} title="Special Teams">
      <Tiles pal={pal} cols={4} items={[
        start && { value: `Own ${Math.round(start.num)}`, label: "Average drive start", r: start, bar: ink, size: 3 },
        oppStart && { value: `Own ${Math.round(oppStart.num)}`, label: "Opponent start after kickoffs", r: oppStart, bar: ink, size: 3 },
        margin && { value: tidy(margin.value), label: "Field position margin", r: margin, bar: ink, size: 3 },
        st && { value: tidy(Number(st.num).toFixed(1)), label: "Special teams EPA", r: st, bar: ink, size: 3 },
      ].filter(Boolean)} />

      <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="1rem" alignItems="start">
        {UNITS.filter(([k]) => U[k]).map(([k, l]) => (
          <Panel key={k} pal={pal} borderTop={`0.375rem solid ${ink}`}>
            <Text fontSize="1.75rem" fontWeight="950" fontStyle="italic" textTransform="uppercase" mb="0.5rem">{l}</Text>
            {U[k].filter((r) => r.value != null).map((r, i) => (
              <Grid key={r.metric} templateColumns="minmax(0, 1fr) 6rem 3.75rem" columnGap="0.875rem" alignItems="center" py="0.5rem" borderTop={i ? `0.0625rem solid ${fg(0.07)}` : "none"}>
                <Text fontSize="1.0625rem" fontWeight="800" lineHeight={1.2}>{plain(r.metric).replace("Late and close: ", "Late and close, ")}</Text>
                <Text fontSize="1.375rem" fontWeight="950" textAlign="right" {...tab}>{tidy(/EPA/.test(r.metric) ? Number(r.num).toFixed(1) : r.value)}</Text>
                <RankChip pal={pal} r={r} />
              </Grid>
            ))}
          </Panel>
        ))}
      </Grid>
    </Frame>
  );
};
