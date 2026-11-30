import { scaleDegrees, type KignitMatch } from "@/lib/pitch";

interface NoteRingProps {
  pitchNames: string[];
  activeMatch: KignitMatch | null;
  histogram: number[];
  liveLevel: number;
  isRecording: boolean;
}

const BASE_BAR_HEIGHTS = [10, 22, 36, 24, 48, 30, 40, 18, 10];

export function NoteRing({
  pitchNames,
  activeMatch,
  histogram,
  liveLevel,
  isRecording,
}: NoteRingProps) {
  const litMask = new Array<boolean>(12).fill(false);

  if (activeMatch) {
    for (const d of scaleDegrees(activeMatch.kignit)) {
      litMask[(activeMatch.tonic + d) % 12] = true;
    }
  } else if (isRecording && histogram.some((v) => v > 0)) {
    const maxV = Math.max(...histogram);
    const threshold = maxV * 0.25;
    for (let i = 0; i < 12; i++) {
      if (histogram[i] > 0 && histogram[i] >= threshold) {
        litMask[i] = true;
      }
    }
  } else {
    for (const idx of [0, 2, 4, 7, 9]) {
      litMask[idx] = true;
    }
  }

  const cx = 160;
  const cy = 160;
  const trackRadius = 112;
  const nodeRadius = 118;
  const labelRadius = 140;

  const polyPoints: { x: number; y: number }[] = [];
  for (let i = 0; i < 12; i++) {
    if (!litMask[i]) continue;
    const angle = -Math.PI / 2 + (i * Math.PI * 2) / 12;
    polyPoints.push({
      x: cx + nodeRadius * Math.cos(angle),
      y: cy + nodeRadius * Math.sin(angle),
    });
  }
  const pointsAttr = polyPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

  const boost = isRecording ? 0.35 + Math.min(1.35, Math.max(0, liveLevel * 6.0)) : 1.0;

  return (
    <div id="kignit-note-ring" className="mx-auto flex items-center justify-center">
      <svg width="248" height="248" viewBox="0 0 348 348" aria-label="12-pitch kignit scale ring">
        <g transform="translate(14, 14)">
          <circle
            cx={cx}
            cy={cy}
            r={trackRadius}
            fill="none"
            stroke="var(--ink)"
            strokeOpacity={0.16}
            strokeWidth={1.5}
          />

          {polyPoints.length >= 3 && (
            <polygon
              points={pointsAttr}
              fill="var(--acc)"
              fillOpacity={0.12}
              stroke="var(--acc)"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          )}
          {polyPoints.length === 2 && (
            <polyline
              points={pointsAttr}
              fill="none"
              stroke="var(--acc)"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          )}

          {Array.from({ length: 12 }, (_, i) => {
            const angle = -Math.PI / 2 + (i * Math.PI * 2) / 12;
            const nx = cx + nodeRadius * Math.cos(angle);
            const ny = cy + nodeRadius * Math.sin(angle);
            const lx = cx + labelRadius * Math.cos(angle);
            const ly = cy + labelRadius * Math.sin(angle);
            const isLit = litMask[i];

            return (
              <g key={i}>
                <circle
                  cx={nx}
                  cy={ny}
                  r={isLit ? 6.5 : 3}
                  fill={isLit ? "var(--acc)" : "var(--dim)"}
                />
                <text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={isLit ? "var(--ink)" : "var(--mute)"}
                  fontSize={isLit ? 12.5 : 11}
                  fontWeight={isLit ? 700 : 500}
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {pitchNames[i]}
                </text>
              </g>
            );
          })}

          {BASE_BAR_HEIGHTS.map((baseH, idx) => {
            const x = 126 + idx * 8;
            const h = Math.max(6, Math.min(72, baseH * boost));
            const y = cy - h / 2;
            return <rect key={idx} x={x} y={y} width={4} height={h} rx={2} fill="var(--acc)" />;
          })}
        </g>
      </svg>
    </div>
  );
}
