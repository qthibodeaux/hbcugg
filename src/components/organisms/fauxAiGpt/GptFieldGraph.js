import { Box } from "@chakra-ui/react";
import { contrast, teamAccent, teamMeta, teamShort } from "../../game/export/exportData";

// ─────────────────────────────────────────────────────────────────────────────
// Faux AI GPT > Reusable Football Field & Drive Graph (`GptFieldGraph`).
//
// Shared football coordinate system:
//   0   = own goal line
//   50  = midfield
//   100 = opponent goal line (touchdown)
//   -10..0 and 100..110 = end zones
//
// Composable layers — turn on only what the current screen needs:
//   - `drive`            start/end span bar + start yardline label + result badge
//   - `plays`            individual plays plotted from yardline_absolute → +yards_gained
//   - `highlightPlayId`  emphasizes one play (e.g. the scoring play inside a drive)
//   - `markers`          vertical reference lines ({ yard, label, color })
//   - `variant`          "strip" | "standard" | "detailed"
//
// Pure responsive SVG (zero px): scales smoothly into any container or aspect ratio.
// ─────────────────────────────────────────────────────────────────────────────

const TURF_DARK = "#194326";
const TURF_ALT = "#1E4D2C";
const LINE_WHITE = "rgba(255,255,255,0.28)";
const LINE_STRONG = "rgba(255,255,255,0.55)";
const HASH_WHITE = "rgba(255,255,255,0.2)";
const LOSS_RED = "#EF4444";
const HIGHLIGHT_GOLD = "#FACC15";

const clampYard = (v) => Math.max(0, Math.min(100, Number(v) || 0));

// Map 0..100 football yardage into SVG X coordinates (0..100 = left EZ, 100..1100 = field, 1100..1200 = right EZ).
const xOf = (yard) => 100 + clampYard(yard) * 10;

const teamPrimaryFill = (teamId) => {
  const bg = teamMeta(teamId)?.colors?.primary ?? teamAccent(teamId) ?? "#A855F7";
  const ink = contrast("#FFFFFF", bg) >= contrast("#0B0B0D", bg) ? "#FFFFFF" : "#0B0B0D";
  return { bg, ink };
};

const extractPlaySegments = (plays) => (plays ?? [])
  .filter((p) => p && !p.nullified && !p.no_play && Number.isFinite(Number(p.yardline_absolute ?? p.spot?.absolute)))
  .map((p, idx) => {
    const from = clampYard(p.yardline_absolute ?? p.spot?.absolute);
    const gained = Number(p.yards_gained);
    const to = Number.isFinite(gained) ? clampYard(from + gained) : from;
    return {
      id: p.play_id ?? `play-${idx}`,
      index: idx,
      from,
      to,
      gained: Number.isFinite(gained) ? gained : 0,
      isPass: /PASS/i.test(String(p.play_type ?? "")),
      isScoring: Boolean(p.scoring),
      isFirstDown: Boolean(p.first_down),
      label: p.spot?.display ?? null,
    };
  });

export const GptFieldGraph = ({
  teamId,
  drive = null,
  plays = null,
  highlightPlayId = null,
  activePlayId = null,
  onSelectPlay = null,
  markers = [],
  showRedZone = false,
  variant = "standard",
  ...boxProps
}) => {
  const isStrip = variant === "strip";
  const isDetailed = variant === "detailed";
  const H = isStrip ? 68 : isDetailed ? 280 : 210;
  const W = 1200;
  const ez = teamPrimaryFill(teamId);
  const accent = teamAccent(teamId) ?? "#A855F7";

  const driveFrom = drive?.startYardsToGo != null ? clampYard(100 - drive.startYardsToGo) : null;
  const driveTo = drive?.endYardsToGo != null ? clampYard(100 - drive.endYardsToGo) : null;
  const segments = extractPlaySegments(plays);
  const hasPlays = segments.length > 0 && !isStrip;

  // Vertical lane math for play-by-play arrows so plays never pile on top of each other.
  const topPad = isDetailed ? 44 : 38;
  const botPad = isDetailed ? 46 : 42;
  const laneSpace = H - topPad - botPad;
  const laneCount = Math.max(segments.length, 1);
  const laneY = (idx) => (laneCount === 1
    ? topPad + laneSpace * 0.5
    : topPad + (idx / (laneCount - 1)) * laneSpace);

  const markerId = `gpt-field-arrow-${String(teamId ?? "t").replace(/[^a-z0-9]/gi, "")}-${variant}`;

  return (
    <Box w="100%" h="100%" overflow="hidden" position="relative" {...boxProps}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        style={{ display: "block" }}
        role="img"
        aria-label="Football field drive graph"
      >
        <defs>
          <marker id={`${markerId}-hi`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={HIGHLIGHT_GOLD} />
          </marker>
          <marker id={`${markerId}-gain`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#FFFFFF" />
          </marker>
          <marker id={`${markerId}-loss`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill={LOSS_RED} />
          </marker>
        </defs>

        {/* Base turf with alternating 10-yard mowed bands */}
        <rect x="0" y="0" width={W} height={H} fill={TURF_DARK} />
        {[0, 20, 40, 60, 80].map((yd) => (
          <rect key={yd} x={xOf(yd)} y="0" width="100" height={H} fill={TURF_ALT} />
        ))}

        {/* Optional Red Zone band (opponent 20 to goal line) */}
        {showRedZone && (
          <rect x={xOf(80)} y="0" width="200" height={H} fill="rgba(239,68,68,0.14)" />
        )}

        {/* Left end zone (own) and right end zone (target / scoring team) */}
        <rect x="0" y="0" width="100" height={H} fill="#122E1B" />
        <rect x="1100" y="0" width="100" height={H} fill={ez.bg} />

        {/* Goal lines and 10-yard lines */}
        {[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((yd) => (
          <line
            key={yd}
            x1={xOf(yd)}
            x2={xOf(yd)}
            y1="0"
            y2={H}
            stroke={yd === 0 || yd === 100 || yd === 50 ? LINE_STRONG : LINE_WHITE}
            strokeWidth={yd === 0 || yd === 100 ? 3 : yd === 50 ? 2 : 1.5}
          />
        ))}

        {/* Hash marks + yard numbers on standard & detailed fields */}
        {!isStrip && (
          <>
            {Array.from({ length: 19 }, (_, i) => (i + 1) * 5).filter((yd) => yd % 10 !== 0).map((yd) => (
              <g key={yd}>
                <line x1={xOf(yd)} x2={xOf(yd)} y1={H * 0.34} y2={H * 0.38} stroke={HASH_WHITE} strokeWidth="1.5" />
                <line x1={xOf(yd)} x2={xOf(yd)} y1={H * 0.62} y2={H * 0.66} stroke={HASH_WHITE} strokeWidth="1.5" />
              </g>
            ))}
            {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((yd) => {
              const label = yd <= 50 ? yd : 100 - yd;
              return (
                <text
                  key={yd}
                  x={xOf(yd)}
                  y={H - 12}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.42)"
                  fontSize="18"
                  fontWeight="900"
                  fontFamily="Inter, system-ui, sans-serif"
                >
                  {label}
                </text>
              );
            })}
            {/* End zone label */}
            <text
              x="1150"
              y={H / 2 + 8}
              textAnchor="middle"
              fill={ez.ink}
              fillOpacity="0.88"
              fontSize="24"
              fontWeight="950"
              letterSpacing="3"
              fontFamily="Inter, system-ui, sans-serif"
            >
              {teamId ? teamShort(teamId) : "TD"}
            </text>
          </>
        )}

        {/* Reference markers (LOS, 1st Down, Avg Start) */}
        {markers.map((m) => (
          <g key={`${m.label}-${m.yard}`}>
            <line
              x1={xOf(m.yard)}
              x2={xOf(m.yard)}
              y1="0"
              y2={H}
              stroke={m.color ?? HIGHLIGHT_GOLD}
              strokeWidth="3"
              strokeDasharray="8 5"
            />
            {!isStrip && m.label && (
              <text
                x={xOf(m.yard) + 8}
                y="22"
                fill={m.color ?? HIGHLIGHT_GOLD}
                fontSize="15"
                fontWeight="900"
                fontFamily="Inter, system-ui, sans-serif"
              >
                {String(m.label).toUpperCase()}
              </text>
            )}
          </g>
        ))}

        {/* Overall drive span bar (always shown in strip mode, or as subtle backdrop under plays) */}
        {driveFrom != null && driveTo != null && (
          <g>
            {isStrip ? (
              <>
                <rect
                  x={Math.min(xOf(driveFrom), xOf(driveTo))}
                  y={H * 0.32}
                  width={Math.max(Math.abs(xOf(driveTo) - xOf(driveFrom)), 10)}
                  height={H * 0.36}
                  fill={accent}
                  rx="4"
                />
                <circle cx={xOf(driveFrom)} cy={H * 0.5} r="8" fill="#FFFFFF" stroke={accent} strokeWidth="3" />
              </>
            ) : !hasPlays ? (
              <>
                <line
                  x1={xOf(driveFrom)}
                  x2={xOf(driveTo)}
                  y1={H * 0.5}
                  y2={H * 0.5}
                  stroke={HIGHLIGHT_GOLD}
                  strokeWidth="8"
                  strokeLinecap="round"
                  markerEnd={`url(#${markerId}-hi)`}
                />
                <circle cx={xOf(driveFrom)} cy={H * 0.5} r="9" fill="#FFFFFF" stroke={accent} strokeWidth="4" />
              </>
            ) : (
              /* Subtle full-drive span rail near the top when individual plays are drawn */
              <>
                <line
                  x1={xOf(driveFrom)}
                  x2={xOf(driveTo)}
                  y1="18"
                  y2="18"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <circle cx={xOf(driveFrom)} cy="18" r="5" fill="#FFFFFF" />
                <circle cx={xOf(driveTo)} cy="18" r="5" fill={HIGHLIGHT_GOLD} />
              </>
            )}
          </g>
        )}

        {/* Play-by-play arrows */}
        {hasPlays && segments.map((seg, idx) => {
          const y = laneY(idx);
          const isHi = (highlightPlayId && seg.id === highlightPlayId)
            || (activePlayId && seg.id === activePlayId)
            || (!highlightPlayId && !activePlayId && seg.isScoring);
          const dimmed = Boolean(activePlayId && seg.id !== activePlayId);
          const isLoss = seg.gained < 0;
          const x1 = xOf(seg.from);
          const x2 = xOf(seg.to);
          const stroke = isHi ? HIGHLIGHT_GOLD : isLoss ? LOSS_RED : "#FFFFFF";
          const marker = isHi ? `${markerId}-hi` : isLoss ? `${markerId}-loss` : `${markerId}-gain`;
          const moved = Math.abs(x2 - x1) >= 4;

          return (
            <g
              key={seg.id}
              opacity={dimmed ? 0.28 : isHi ? 1 : 0.85}
              style={{ cursor: onSelectPlay ? "pointer" : "default" }}
              onClick={onSelectPlay ? () => onSelectPlay(seg.id) : undefined}
            >
              {moved ? (
                <line
                  x1={x1}
                  x2={x2}
                  y1={y}
                  y2={y}
                  stroke={stroke}
                  strokeWidth={isHi ? 7 : 3.5}
                  strokeDasharray={seg.isPass && !isHi ? "10 6" : undefined}
                  strokeLinecap="round"
                  markerEnd={`url(#${marker})`}
                />
              ) : (
                <circle cx={x1} cy={y} r={isHi ? 7 : 4.5} fill={stroke} />
              )}
              <circle cx={x1} cy={y} r={isHi ? 6.5 : 3.5} fill={isHi ? HIGHLIGHT_GOLD : "#FFFFFF"} />
              {isHi && (
                <text
                  x={Math.min(Math.max((x1 + x2) / 2, 160), 1040)}
                  y={y - 12}
                  textAnchor="middle"
                  fill={HIGHLIGHT_GOLD}
                  fontSize="16"
                  fontWeight="950"
                  fontFamily="Inter, system-ui, sans-serif"
                >
                  {seg.gained > 0 ? `+${seg.gained} YDS` : `${seg.gained} YDS`}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </Box>
  );
};

export default GptFieldGraph;
