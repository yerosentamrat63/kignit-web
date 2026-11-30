interface TunerGaugeProps {
  active: boolean;
  note: string;
  octave: number;
  cents: number;
  smoothCents: number;
  maxWidthClass?: string;
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngleRad: number,
  endAngleRad: number,
): string {
  const x1 = cx + r * Math.cos(startAngleRad);
  const y1 = cy + r * Math.sin(startAngleRad);
  const x2 = cx + r * Math.cos(endAngleRad);
  const y2 = cy + r * Math.sin(endAngleRad);
  const sweep = endAngleRad - startAngleRad;
  const largeArcFlag = Math.abs(sweep) > Math.PI ? 1 : 0;
  const sweepFlag = sweep >= 0 ? 1 : 0;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} ${sweepFlag} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

export function TunerGauge({
  active,
  note,
  octave,
  cents,
  smoothCents,
  maxWidthClass = "max-w-[310px]",
}: TunerGaugeProps) {
  const hasNote = active && note !== "—" && note !== "";
  const inTune = hasNote && Math.abs(cents) <= 3;
  const clampedSmooth = Math.max(-50, Math.min(50, smoothCents));

  const cx = 160;
  const cy = 170;
  const r = 100;
  const bandHalfAngle = 0.1566;
  const sweep = (clampedSmooth / 50) * (Math.PI / 2);
  const thumbAngle = -Math.PI / 2 + sweep;
  const thumbX = cx + r * Math.cos(thumbAngle);
  const thumbY = cy + r * Math.sin(thumbAngle);

  const minorCents = [-40, -30, -20, -10, 10, 20, 30, 40];

  return (
    <div
      className={`relative mx-auto w-full ${maxWidthClass}`}
      style={{ aspectRatio: "320 / 200" }}
    >
      <svg viewBox="0 0 320 200" className="h-full w-full overflow-visible" aria-hidden="true">
        {/* Background semicircle */}
        <path
          d={describeArc(cx, cy, r, Math.PI, Math.PI * 2)}
          fill="none"
          stroke="var(--track)"
          strokeWidth={12}
          strokeLinecap="round"
        />

        {/* In-tune sage center band */}
        <path
          d={describeArc(cx, cy, r, -Math.PI / 2 - bandHalfAngle, -Math.PI / 2 + bandHalfAngle)}
          fill="none"
          stroke="var(--sage)"
          strokeOpacity={hasNote ? 0.38 : 0.3}
          strokeWidth={12}
        />

        {/* Minor ticks */}
        {minorCents.map((cv) => {
          const a = -Math.PI / 2 + (cv / 50) * (Math.PI / 2);
          return (
            <line
              key={cv}
              x1={cx + 116 * Math.cos(a)}
              y1={cy + 116 * Math.sin(a)}
              x2={cx + 130 * Math.cos(a)}
              y2={cy + 130 * Math.sin(a)}
              stroke="var(--tick)"
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Major ticks (-50, 0, +50) */}
        <g stroke="var(--tick-major)" strokeWidth={2} strokeLinecap="round">
          <line x1={44} y1={170} x2={30} y2={170} />
          <line x1={276} y1={170} x2={290} y2={170} />
          <line x1={160} y1={62} x2={160} y2={38} />
        </g>

        {/* Flat & Sharp symbols */}
        <text
          x={30}
          y={187}
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--mute)"
          fontSize={15}
          fontWeight={500}
          style={{ fontFamily: "var(--font-mono)" }}
        >
          ♭
        </text>
        <text
          x={290}
          y={187}
          textAnchor="middle"
          dominantBaseline="central"
          fill="var(--mute)"
          fontSize={15}
          fontWeight={500}
          style={{ fontFamily: "var(--font-mono)" }}
        >
          ♯
        </text>

        {/* Active arc + thumb */}
        {hasNote && Math.abs(sweep) > 0.005 && (
          <path
            d={describeArc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + sweep)}
            fill="none"
            stroke={inTune ? "var(--sage)" : "var(--acc)"}
            strokeWidth={12}
            strokeLinecap="round"
          />
        )}

        {hasNote && (
          <circle
            cx={thumbX}
            cy={thumbY}
            r={10}
            fill={inTune ? "var(--sage)" : "var(--thumb)"}
            stroke="var(--ring)"
            strokeWidth={4}
          />
        )}
      </svg>

      {/* Center readout */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[13%] flex items-end justify-center gap-1">
        <span
          className="font-display text-[64px] font-extrabold leading-[0.9] transition-colors sm:text-[72px]"
          style={{
            color: hasNote ? (inTune ? "var(--sage)" : "var(--ink)") : "var(--nonote)",
            letterSpacing: "-0.045em",
          }}
        >
          {hasNote ? note : "––"}
        </span>
        {hasNote && (
          <span className="font-mono-kignit mb-1.5 text-base font-medium leading-none text-[var(--mute)]">
            {octave}
          </span>
        )}
      </div>
    </div>
  );
}
