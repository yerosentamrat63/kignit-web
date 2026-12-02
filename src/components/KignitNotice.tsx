import { useState, type ReactNode } from "react";

type NoticeTone = "tip" | "warning" | "good";

function toneStyles(tone: NoticeTone) {
  if (tone === "warning") {
    return {
      bg: "var(--danger-bg)",
      border: "var(--danger-border)",
      accent: "var(--danger-fg)",
      titleColor: "var(--danger-fg)",
      bodyColor: "var(--danger-fg)",
      badgeBg: "color-mix(in srgb, var(--danger-fg) 14%, transparent)",
    };
  }
  if (tone === "good") {
    return {
      bg: "color-mix(in srgb, var(--sage) 11%, transparent)",
      border: "color-mix(in srgb, var(--sage) 35%, transparent)",
      accent: "var(--sage)",
      titleColor: "var(--sage)",
      bodyColor: "var(--mute)",
      badgeBg: "color-mix(in srgb, var(--sage) 14%, transparent)",
    };
  }
  return {
    bg: "var(--card2)",
    border: "var(--line)",
    accent: "var(--acc)",
    titleColor: "var(--ink)",
    bodyColor: "var(--mute)",
    badgeBg: "color-mix(in srgb, var(--acc) 14%, transparent)",
  };
}

export function KignitNoticeBanner({
  icon,
  title,
  body,
  tone = "tip",
}: {
  icon: ReactNode;
  title: string;
  body?: string;
  tone?: NoticeTone;
}) {
  const t = toneStyles(tone);

  return (
    <div
      className="flex items-stretch gap-2.5 rounded-2xl border px-3.5 py-2.5"
      style={{ backgroundColor: t.bg, borderColor: t.border }}
    >
      <span className="w-[3px] shrink-0 rounded-full" style={{ backgroundColor: t.accent }} />
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px]"
        style={{ backgroundColor: t.badgeBg, color: t.accent }}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1 self-center">
        <p
          className="font-display text-[13.5px] font-bold leading-snug"
          style={{ color: t.titleColor, letterSpacing: "-0.01em" }}
        >
          {title}
        </p>
        {body && (
          <p
            className="font-mono-kignit mt-0.5 text-[11.5px] leading-[1.45]"
            style={{ color: t.bodyColor }}
          >
            {body}
          </p>
        )}
      </div>
    </div>
  );
}

export function CollapsibleTipBanner({
  icon,
  title,
  body,
}: {
  icon: ReactNode;
  title: string;
  body: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setExpanded((v) => !v)}
      aria-expanded={expanded}
      className="flex w-full items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left transition hover:opacity-95"
      style={{ backgroundColor: "var(--card2)", borderColor: "var(--line)" }}
    >
      <span
        className="h-7 w-[3px] shrink-0 rounded-full"
        style={{ backgroundColor: "var(--acc)" }}
      />
      <span
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px]"
        style={{
          backgroundColor: "color-mix(in srgb, var(--acc) 14%, transparent)",
          color: "var(--acc)",
        }}
      >
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex h-7 items-center justify-between gap-2">
          <span
            className="font-display truncate text-[13.5px] font-bold text-[var(--ink)]"
            style={{ letterSpacing: "-0.01em" }}
          >
            {title}
          </span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--mute)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        {expanded && (
          <p className="font-mono-kignit pb-0.5 pt-1 text-[11.5px] leading-[1.5] text-[var(--mute)]">
            {body}
          </p>
        )}
      </div>
    </button>
  );
}

export function ToneConfidenceBanner({
  totalNotes,
  title,
  subtitle,
}: {
  totalNotes: number;
  title: string;
  subtitle: string;
}) {
  const isStrong = totalNotes >= 600;
  const pct = Math.min(100, Math.max(5, (totalNotes / 900) * 100));

  return (
    <div
      className="rounded-[14px] border px-3 py-2.5"
      style={{
        backgroundColor: isStrong
          ? "color-mix(in srgb, var(--sage) 11%, transparent)"
          : "var(--card2)",
        borderColor: isStrong ? "color-mix(in srgb, var(--sage) 35%, transparent)" : "var(--line)",
      }}
    >
      <div className="flex items-center gap-2">
        {isStrong ? (
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--sage)"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        ) : (
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--acc)"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 10v3M6 6v11M10 3v18M14 8v7M18 5v13M22 10v3" />
          </svg>
        )}
        <span
          className="font-display text-[13px] font-bold"
          style={{ color: isStrong ? "var(--sage)" : "var(--ink)", letterSpacing: "-0.01em" }}
        >
          {title}
        </span>
      </div>

      {!isStrong && (
        <>
          <div
            className="mt-1.5 h-1 overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--track)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{ width: `${pct}%`, backgroundColor: "var(--acc)" }}
            />
          </div>
          <p className="font-mono-kignit mt-1.5 text-[11px] leading-[1.4] text-[var(--mute)]">
            {subtitle}
          </p>
        </>
      )}
    </div>
  );
}
