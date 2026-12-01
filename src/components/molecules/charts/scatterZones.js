import { Box, Text } from "@chakra-ui/react";

// ─────────────────────────────────────────────────────────────────────────────
// Scatter quadrants: the plot split at its average lines, the corner better on both axes shaded green ("Good on
// both"), the corner worse on both shaded red ("Ungood on both"). The two mixed corners are plain; on a chart whose
// axes are plainly offense and defense they read "Dominant offense" / "Dominant defense", elsewhere they have no
// label until a chart names them (`mixed`). Each label sits in its corner.
//
// Tiers: thin dashed lines across the plot, no fill. A team's distance from the average is measured on each axis in
// standard deviations (signed so better is positive) and added; a line runs where that sum is +2 ("Exceptional"),
// +1 ("Good") and -1 ("Ungood"). Each line slants across the plot and carries its name.
//
// `buildScatterZones` is pure: give it the points, the plotted domain and a function from a data point to the
// plot's own coordinates (percent of the plot box, or SVG units); it returns the shapes in those coordinates.
//
//   <ScatterZones zones={...} pal={pal} />        an HTML overlay for a plot box drawn in percent (position it
//                                                 absolutely over the plot area, under the marks)
//   <ScatterZonePolygons zones={...} pal={pal} /> the same inside an svg drawn in its own units
//   <AverageLines x={..} y={..} pal={pal} />      the average lines, thick and dashed, tagged AVG (percent plots)
//
// A scatter whose axes are a style rather than a quality (how far a quarterback throws, how often a team runs) has
// no better direction: give it no zones. The names beside each mark: `placeScatterLabels`.
// ─────────────────────────────────────────────────────────────────────────────

export const QUADRANTS = [
  { id: "both-good", label: "Good on both", tone: "up", alpha: 0.13 },
  { id: "both-bad", label: "Ungood on both", tone: "down", alpha: 0.1 },
  { id: "mixed-a", label: null, tone: null, alpha: 0 },
  { id: "mixed-b", label: null, tone: null, alpha: 0 },
];
// The two mixed corners on a chart whose axes are offense (x) and defense (y).
export const OFF_DEF_MIXED = ["Dominant offense", "Dominant defense"];
// True when an x / y label pair reads as offense and defense ("Offensive adjusted EPA", "Defense, ... allowed").
export const isOffDef = (xLabel, yLabel) => /offen/i.test(String(xLabel ?? "")) && /defen/i.test(String(yLabel ?? ""));
const TIERS = [{ at: 2, label: "Exceptional", tone: "up" }, { at: 1, label: "Good", tone: "up" }, { at: -1, label: "Ungood", tone: "down" }];

const clip = (poly, f) => {
  const out = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const fp = f(p), fq = f(q);
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) {
      const t = fp / (fp - fq);
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
    }
  });
  return out;
};

const sdOf = (vals, m) => Math.sqrt(vals.reduce((a, v) => a + (v - m) ** 2, 0) / (vals.length || 1)) || 1;

// points: [{ x, y }] in data units. domain: { x0, x1, y0, y1 } (the plotted range). to: (x, y) => [u, v] in the
// plot's coordinates. `midX` / `midY`: where the average lines sit (default: the average of the points).
// `mixed`: the two mixed corners' labels, [good x only, good y only] (default none).
// Returns [{ id, kind: "quadrant" | "tier", label, tone, alpha, points, at, right, bottom, center }]: `at` is the
// label's anchor; a corner label hangs into its corner (`right` / `bottom`), a tier label is centered on its edge.
export const buildScatterZones = ({ points, domain, to, betterX = 1, betterY = 1, midX = null, midY = null, mixed = null }) => {
  const pts = (points ?? []).filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  if (pts.length < 3 || !betterX || !betterY) return [];
  const mx = Number.isFinite(midX) ? midX : pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const my = Number.isFinite(midY) ? midY : pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const sx = sdOf(pts.map((p) => p.x), mx);
  const sy = sdOf(pts.map((p) => p.y), my);
  const { x0, x1, y0, y1 } = domain;
  const [ua, va] = to(x0, y0);
  const [ub, vb] = to(x1, y1);
  const insetU = Math.abs(ub - ua) * 0.015;
  const insetV = Math.abs(vb - va) * 0.03;
  const cross = to(mx, my);
  const goodX = betterX > 0 ? [mx, x1] : [x0, mx];
  const badX = betterX > 0 ? [x0, mx] : [mx, x1];
  const goodY = betterY > 0 ? [my, y1] : [y0, my];
  const badY = betterY > 0 ? [y0, my] : [my, y1];
  const rect = ([xa, xb], [ya, yb]) => [[xa, ya], [xb, ya], [xb, yb], [xa, yb]];
  const quad = (z, xs, ys) => {
    const outer = to(xs[0] === mx ? xs[1] : xs[0], ys[0] === my ? ys[1] : ys[0]);
    const right = outer[0] > cross[0];
    const bottom = outer[1] > cross[1];
    return { ...z, kind: "quadrant", points: rect(xs, ys).map(([x, y]) => to(x, y)), at: [outer[0] + (right ? -insetU : insetU), outer[1] + (bottom ? -insetV : insetV)], right, bottom };
  };
  const score = ([x, y]) => (betterX * (x - mx)) / sx + (betterY * (y - my)) / sy;
  // A tier line: where the plot rectangle meets score = c (two points), labelled at its middle.
  const all = rect([x0, x1], [y0, y1]);
  const tierLine = ({ at: c, label, tone }) => {
    const ends = clip(all, (p) => score(p) - c).filter((p) => Math.abs(score(p) - c) < 1e-6);
    if (ends.length !== 2) return null;
    const line = ends.map(([x, y]) => to(x, y));
    return { id: `tier-${c}`, kind: "tier", label, tone, alpha: 0, line, at: [(line[0][0] + line[1][0]) / 2, (line[0][1] + line[1][1]) / 2], center: true };
  };
  return [
    quad(QUADRANTS[0], goodX, goodY),
    quad(QUADRANTS[1], badX, badY),
    quad({ ...QUADRANTS[2], label: mixed?.[0] ?? null }, goodX, badY),
    quad({ ...QUADRANTS[3], label: mixed?.[1] ?? null }, badX, goodY),
    ...TIERS.map(tierLine),
  ].filter(Boolean);
};

// Places each mark's name so names don't land on each other, on a logo, or off the plot. Works in rem:
//   marks: [{ key, x, y }] in percent of the plot box; plotW / plotH: the plot's size in rem;
//   size(mark) -> { w, h } the label's box in rem; logo(mark) -> the logo's size in rem.
// Tries the spots around each logo in order and takes the first that is clear, else the one that overlaps least.
// Returns { [key]: { left, top } } in percent of the plot box (the label's top left corner).
export const placeScatterLabels = ({ marks, plotW, plotH, size, logo }) => {
  const boxes = marks.map((m) => { const s = logo(m); const cx = (m.x / 100) * plotW, cy = (m.y / 100) * plotH; return { x: cx - s / 2, y: cy - s / 2, w: s, h: s }; });
  const placed = [];
  const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const out = {};
  marks.forEach((m, i) => {
    const { w, h } = size(m);
    const s = logo(m), cx = (m.x / 100) * plotW, cy = (m.y / 100) * plotH, g = 0.375;
    const spots = [
      [cx + s / 2 + g, cy - h / 2], [cx - s / 2 - g - w, cy - h / 2], [cx - w / 2, cy - s / 2 - g - h], [cx - w / 2, cy + s / 2 + g],
      [cx + s / 2, cy - s / 2 - h], [cx + s / 2, cy + s / 2], [cx - s / 2 - w, cy - s / 2 - h], [cx - s / 2 - w, cy + s / 2],
      [cx + s / 2 + g, cy - h / 2 - h], [cx + s / 2 + g, cy + h / 2], [cx - s / 2 - g - w, cy - h / 2 - h], [cx - s / 2 - g - w, cy + h / 2],
    ];
    const cost = ([x, y]) => {
      const b = { x, y, w, h };
      const off = Math.max(0, -x) + Math.max(0, x + w - plotW) + Math.max(0, -y) + Math.max(0, y + h - plotH);
      return off * 100 + placed.reduce((a, p) => a + overlap(b, p), 0) + boxes.reduce((a, p, k) => a + (k === i ? 0 : overlap(b, p)), 0);
    };
    let best = spots[0], bestCost = Infinity;
    for (const sp of spots) { const c = cost(sp); if (c < bestCost) { best = sp; bestCost = c; } if (c === 0) break; }
    placed.push({ x: best[0], y: best[1], w, h });
    out[m.key] = { left: (best[0] / plotW) * 100, top: (best[1] / plotH) * 100 };
  });
  return out;
};

// The quadrant a single point falls in, for tables or labels beside a scatter.
export const zoneOf = (point, points, betterX = 1, betterY = 1) => {
  const pts = points.filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y) || !pts.length) return null;
  const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length, my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const gx = betterX * (point.x - mx) >= 0, gy = betterY * (point.y - my) >= 0;
  return gx && gy ? QUADRANTS[0] : !gx && !gy ? QUADRANTS[1] : gx ? QUADRANTS[2] : QUADRANTS[3];
};

const inkOf = (pal, tone, fg) => (tone === "up" ? pal.up : tone === "down" ? pal.down : fg);
const shift = (z) => (z.center ? "translate(-50%, -50%)" : `translate(${z.right ? "-100%" : "0"}, ${z.bottom ? "-100%" : "0"})`);
const Shapes = ({ zones, pal, nonScaling }) => (
  <>
    {zones.filter((z) => z.tone && z.kind !== "tier").map((z) => (
      <polygon key={z.id} points={z.points.map((p) => p.join(",")).join(" ")} fill={inkOf(pal, z.tone)} fillOpacity={z.alpha} />
    ))}
    {/* The tier lines: thin, dashed, slanted across the plot. */}
    {zones.filter((z) => z.line).map((z) => (
      <line key={`${z.id}-edge`} x1={z.line[0][0]} y1={z.line[0][1]} x2={z.line[1][0]} y2={z.line[1][1]} stroke={inkOf(pal, z.tone)} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="5 6" vectorEffect={nonScaling ? "non-scaling-stroke" : undefined} />
    ))}
  </>
);

// Over a plot box drawn in percent (left/top 0 to 100).
export const ScatterZones = ({ zones, pal, labelSize = "1.125rem", labels = true }) => {
  if (!zones?.length) return null;
  const fg = `rgba(${pal.fg}, 0.5)`;
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" style={{ position: "absolute", inset: 0, display: "block", pointerEvents: "none" }}>
        <Shapes zones={zones} pal={pal} nonScaling />
      </svg>
      {labels && zones.filter((z) => z.label).map((z) => (
        <Box key={z.id} position="absolute" left={`${z.at[0]}%`} top={`${z.at[1]}%`} transform={shift(z)} pointerEvents="none" zIndex={1}>
          <Text fontSize={labelSize} fontWeight="900" textTransform="uppercase" letterSpacing="0.1em" color={inkOf(pal, z.tone, fg)} opacity={0.9} whiteSpace="nowrap"
            bg={z.kind === "tier" && pal.panel ? pal.panel : undefined} px={z.kind === "tier" ? "0.375em" : 0} borderRadius="0.25em">{z.label}</Text>
        </Box>
      ))}
    </>
  );
};

// Inside an svg drawn in its own units. Put it first so the marks sit on top.
export const ScatterZonePolygons = ({ zones, pal, labels = true, labelSize = 18 }) => {
  if (!zones?.length) return null;
  const fg = `rgba(${pal.fg}, 0.5)`;
  return (
    <g pointerEvents="none">
      <Shapes zones={zones} pal={pal} />
      {labels && zones.filter((z) => z.label).map((z) => (
        <text key={`${z.id}-l`} x={z.at[0]} y={z.at[1]} textAnchor={z.center ? "middle" : z.right ? "end" : "start"} dominantBaseline={z.center ? "middle" : z.bottom ? "auto" : "hanging"}
          fontSize={labelSize} fontWeight="900" letterSpacing="0.1em" fill={inkOf(pal, z.tone, fg)} opacity={0.9}>{z.label.toUpperCase()}</text>
      ))}
    </g>
  );
};

// The average lines over a percent plot: thick dashed lines, each tagged AVG at its end. `x` / `y` in percent;
// either can be null.
export const AverageLines = ({ x = null, y = null, pal, size = "0.875rem" }) => {
  const ink = `rgba(${pal.fg}, 0.55)`;
  const tag = { fontSize: size, fontWeight: "900", letterSpacing: "0.12em", color: ink, whiteSpace: "nowrap", pointerEvents: "none" };
  return (
    <>
      {Number.isFinite(x) && (
        <>
          <Box position="absolute" top={0} bottom={0} left={`${x}%`} w={0} borderLeft={`0.1875rem dashed ${ink}`} transform="translateX(-50%)" pointerEvents="none" />
          <Text position="absolute" top="0.25rem" left={`calc(${x}% + 0.375rem)`} {...tag}>AVG</Text>
        </>
      )}
      {Number.isFinite(y) && (
        <>
          <Box position="absolute" left={0} right={0} top={`${y}%`} h={0} borderTop={`0.1875rem dashed ${ink}`} transform="translateY(-50%)" pointerEvents="none" />
          <Text position="absolute" right="0.375rem" top={`calc(${y}% - 1.375rem)`} {...tag}>AVG</Text>
        </>
      )}
    </>
  );
};
