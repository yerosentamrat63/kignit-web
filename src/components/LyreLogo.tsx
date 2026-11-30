export function LyreLogo({
  size = 30,
  color = "currentColor",
  simplified = false,
  className = "",
}: {
  size?: number;
  color?: string;
  simplified?: boolean;
  className?: string;
}) {
  const frameStroke = simplified ? 8 : 5;
  const stringStroke = simplified ? 5 : 2.5;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 16 C24 46 30 64 48 72 C66 64 72 46 72 16"
        stroke={color}
        strokeWidth={frameStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1={simplified ? 14 : 16}
        y1={18}
        x2={simplified ? 82 : 80}
        y2={18}
        stroke={color}
        strokeWidth={frameStroke}
        strokeLinecap="round"
      />
      <line
        x1={simplified ? 38 : 40}
        y1={simplified ? 82 : 80}
        x2={simplified ? 58 : 56}
        y2={simplified ? 82 : 80}
        stroke={color}
        strokeWidth={frameStroke}
        strokeLinecap="round"
      />
      {simplified ? (
        <>
          <line
            x1={37}
            y1={22}
            x2={37}
            y2={58}
            stroke={color}
            strokeWidth={stringStroke}
            strokeLinecap="round"
          />
          <line
            x1={48}
            y1={22}
            x2={48}
            y2={66}
            stroke={color}
            strokeWidth={stringStroke}
            strokeLinecap="round"
          />
          <line
            x1={59}
            y1={22}
            x2={59}
            y2={58}
            stroke={color}
            strokeWidth={stringStroke}
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <line
            x1={33}
            y1={20}
            x2={33}
            y2={58}
            stroke={color}
            strokeWidth={stringStroke}
            strokeLinecap="round"
          />
          <line
            x1={40.5}
            y1={20}
            x2={40.5}
            y2={64}
            stroke={color}
            strokeWidth={stringStroke}
            strokeLinecap="round"
          />
          <line
            x1={48}
            y1={20}
            x2={48}
            y2={66}
            stroke={color}
            strokeWidth={stringStroke}
            strokeLinecap="round"
          />
          <line
            x1={55.5}
            y1={20}
            x2={55.5}
            y2={64}
            stroke={color}
            strokeWidth={stringStroke}
            strokeLinecap="round"
          />
          <line
            x1={63}
            y1={20}
            x2={63}
            y2={58}
            stroke={color}
            strokeWidth={stringStroke}
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
