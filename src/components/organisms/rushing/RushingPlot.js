import { LABEL_SIZE, placeRushingLabels } from "./rushingPlotLabels";
import { RushingPlotHover, RushingOffChart } from "./RushingPlotDetails";
import { Box } from "@chakra-ui/react";
import { PlotBox, RushingMarker } from "./RushingMarker";
import { EXTRAS, TEAM_BY_V5, lastName, shortOf, tickText, ticksFor } from "./rushingModel";
import { buildScatterZones, ScatterZonePolygons } from "../../molecules/charts/scatterZones";

// Scatter and bubble: slides 1-5 and 7. One component, driven by the chart
// object — axes with min/max/reference lines, the better / worse zones where a chart
// has quadrants, a y = x diagonal, a reversed x axis, an off-chart strip,
// highlighted points at full colour with a label and the rest muted.
// Points are the team mark, or a player's face (`srcsFor`) when it has one.

export const PLOT_W = 1000;
export const PLOT_H = 720;
const PAD = { l: 74, r: 34, t: 58, b: 72 };
const GREY = "rgba(var(--gg-fg), 0.42)";
const ZONE_PAL = { up: "#68D391", down: "#FC8181", fg: "var(--gg-fg)" };
export const RushingPlot = ({ id, chart, hover = null, setHover = null, srcsFor = () => [] }) => {
  const { x: ax, y: ay } = chart;
  const left = PAD.l;
  const right = PLOT_W - PAD.r;
  const top = PAD.t;
  const bottom = PLOT_H - PAD.b;
  const flip = !!chart.x_reversed;
  const px = (v) => (flip ? right - ((v - ax.min) / (ax.max - ax.min)) * (right - left) : left + ((v - ax.min) / (ax.max - ax.min)) * (right - left));
  const py = (v) => top + (1 - (v - ay.min) / (ay.max - ay.min)) * (bottom - top);
  const bubble = chart.type === "bubble";

  const carries = (chart.points || []).map((p) => p.carries).filter((c) => c != null);
  const cMin = Math.min(...carries, 0);
  const cMax = Math.max(...carries, 1);
  const radius = (p) => (bubble ? 17 + 17 * Math.sqrt(Math.max(0, (p.carries - cMin) / ((cMax - cMin) || 1))) : 20);

  const pts = (chart.points || []).map((p) => ({
    ...p,
    key: p.player_id ?? p.team_id,
    team: TEAM_BY_V5[p.team_id],
    name: p.player_name ?? p.name,
    short: p.player_name ? lastName(p.player_name) : shortOf(p.team_id),
    cx: px(p.x),
    cy: py(p.y),
    r: radius(p),
  }));
  const anyHighlight = pts.some((p) => p.highlight);
  const labelled = (p) => id === "power_and_stuffs" || !anyHighlight || p.highlight;
  const dimmed = (p) => anyHighlight && !p.highlight;
  const labelText = (p) => (id === "power_and_stuffs" ? p.power : p.short);

  const placed = placeRushingLabels(pts, { left, right, labelled, labelText });

  const xRef = ax.reference;
  const yRef = ay.reference;
  const xTicks = ticksFor(ax.min, ax.max);
  const yTicks = ticksFor(ay.min, ay.max);

  // y = x, across the part of both ranges the axes share.
  const dLo = Math.max(ax.min, ay.min);
  const dHi = Math.min(ax.max, ay.max);


  // A chart with quadrants has a better corner (top right, after any reversed x): those get the exceptional / good /
  // average / not good zones (molecules/charts/scatterZones.js) in place of the four quadrant washes.
  const zones = chart.quadrants ? buildScatterZones({ points: pts, domain: { x0: ax.min, x1: ax.max, y0: ay.min, y1: ay.max }, to: (vx, vy) => [px(vx), py(vy)], betterX: flip ? -1 : 1, betterY: 1, midX: xRef ? xRef.value : (ax.min + ax.max) / 2, midY: yRef ? yRef.value : (ay.min + ay.max) / 2 }) : [];
  const hovered = hover ? pts.find((p) => p.key === hover) : null;
  const extras = EXTRAS[id] ?? [];

  return (
    <Box>
      <PlotBox W={PLOT_W} H={PLOT_H}>
        <svg viewBox={`0 0 ${PLOT_W} ${PLOT_H}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} role="img" aria-label={`${ay.label} versus ${ax.label}`}>

          {yTicks.map((t) => (
            <g key={`y${t}`}>
              <line x1={left} x2={right} y1={py(t)} y2={py(t)} stroke="rgba(var(--gg-fg), 0.06)" />
              <text x={left - 12} y={py(t) + 5} textAnchor="end" fontSize="15" fontWeight="800" fill="#A1A1AA">{tickText(ay)(t)}</text>
            </g>
          ))}
          {xTicks.map((t) => (
            <g key={`x${t}`}>
              <line x1={px(t)} x2={px(t)} y1={top} y2={bottom} stroke="rgba(var(--gg-fg), 0.06)" />
              <text x={px(t)} y={bottom + 26} textAnchor="middle" fontSize="15" fontWeight="800" fill="#A1A1AA">{tickText(ax)(t)}</text>
            </g>
          ))}
          {zones.length > 0 && (
            <g transform={`translate(${left} ${top})`}>
              <ScatterZonePolygons zones={zones.map((z) => ({ ...z, points: z.points.map(([u, v]) => [u - left, v - top]), center: [z.center[0] - left, z.center[1] - top] }))}
                pal={ZONE_PAL} labelSize={16} w={right - left} h={bottom - top} />
            </g>
          )}
          <rect x={left} y={top} width={right - left} height={bottom - top} fill="none" stroke="rgba(var(--gg-fg), 0.14)" />

          {xRef && (
            <g>
              <line x1={px(xRef.value)} x2={px(xRef.value)} y1={top} y2={bottom} stroke="rgba(var(--gg-fg), 0.5)" strokeDasharray="6 6" />
              <text x={px(xRef.value) + 7} y={bottom - 8} fontSize="12" fontWeight="900" letterSpacing="1" fill="rgba(var(--gg-fg), 0.55)">{xRef.label.toUpperCase()}</text>
            </g>
          )}
          {yRef && (
            <g>
              <line x1={left} x2={right} y1={py(yRef.value)} y2={py(yRef.value)} stroke="rgba(var(--gg-fg), 0.5)" strokeDasharray="6 6" />
              <text x={right - 6} y={py(yRef.value) - 7} textAnchor="end" fontSize="12" fontWeight="900" letterSpacing="1" fill="rgba(var(--gg-fg), 0.55)">{yRef.label.toUpperCase()}</text>
            </g>
          )}

          {chart.diagonal && dHi > dLo && (
            <g>
              <line x1={px(dLo)} y1={py(dLo)} x2={px(dHi)} y2={py(dHi)} stroke="rgba(var(--gg-fg), 0.4)" strokeDasharray="8 6" strokeWidth="1.5" />
              <text x={right - 12} y={bottom - 40} textAnchor="end" fontSize="14" fontWeight="800" fill={GREY}>{chart.diagonal.label}</text>
            </g>
          )}


          <text x={left} y={top - 20} fontSize="17" fontWeight="900" fill="var(--gg-text-primary)">{ay.label} ↑</text>
          <text x={right} y={PLOT_H - 8} textAnchor="end" fontSize="17" fontWeight="900" fill="var(--gg-text-primary)">{ax.label} →</text>

          {pts.filter(labelled).map((p) => {
            const lab = placed[p.key] ?? { side: 1, dy: 0 };
            return (
              <text
                key={`l${p.key}`}
                x={lab.side > 0 ? p.cx + p.r + 7 : p.cx - p.r - 7}
                y={p.cy + lab.dy + LABEL_SIZE * 0.35}
                textAnchor={lab.side > 0 ? "start" : "end"}
                fontSize={LABEL_SIZE}
                fontWeight="900"
                fill="var(--gg-text-primary)"
                stroke="var(--gg-bg-primary)"
                strokeWidth="4"
                paintOrder="stroke"
                opacity={dimmed(p) ? 0.55 : 1}
              >
                {labelText(p)}
              </text>
            );
          })}
        </svg>

        {pts.map((p) => (
          <RushingMarker
            key={p.key}
            x={(p.cx / PLOT_W) * 100}
            y={(p.cy / PLOT_H) * 100}
            d={(p.r * 2 / PLOT_W) * 100}
            team={p.team}
            srcs={srcsFor(p)}
            dim={dimmed(p)}
            active={hover === p.key}
            tag={p.position === "QB" ? "QB" : null}
            onEnter={setHover ? () => setHover(p.key) : undefined}
            onLeave={setHover ? () => setHover(null) : undefined}
          />
        ))}

        {hovered && <RushingPlotHover hovered={hovered} ax={ax} ay={ay} extras={extras} />}
      </PlotBox>

      {chart.off_chart?.length > 0 && <RushingOffChart rows={chart.off_chart} />}
    </Box>
  );
};
