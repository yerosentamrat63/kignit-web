import { getKignitTagLabel, kignitMetaOf } from "@/lib/begena-library";
import type { ReactNode } from "react";

export function KignitTag({ kignitId, isAmharic }: { kignitId: string; isAmharic: boolean }) {
  const meta = kignitMetaOf(kignitId);

  const style =
    meta.toneStyle === 1
      ? {
          backgroundColor: "color-mix(in srgb, var(--sage) 14%, transparent)",
          color: "var(--sage)",
          borderColor: "color-mix(in srgb, var(--sage) 28%, transparent)",
        }
      : meta.toneStyle === 2
        ? {
            backgroundColor: "color-mix(in srgb, var(--acc) 14%, transparent)",
            color: "var(--acc)",
            borderColor: "color-mix(in srgb, var(--acc) 26%, transparent)",
          }
        : {
            backgroundColor: "var(--chip)",
            color: "var(--mute)",
            borderColor: "var(--chip-border)",
          };

  return (
    <span
      className="font-mono-kignit inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-medium"
      style={{
        ...style,
        letterSpacing: isAmharic ? "0.01em" : "0.04em",
      }}
    >
      {getKignitTagLabel(meta, isAmharic)}
    </span>
  );
}

export function KignitCircleBtn({
  id,
  onClick,
  ariaLabel,
  active = false,
  badgeCount = 0,
  children,
}: {
  id?: string;
  onClick: () => void;
  ariaLabel: string;
  active?: boolean;
  badgeCount?: number;
  children: ReactNode;
}) {
  return (
    <div className="relative inline-flex">
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        onClick={onClick}
        className="flex h-11 w-11 items-center justify-center rounded-full border transition hover:scale-[1.03] active:scale-95"
        style={{
          backgroundColor: active ? "var(--acc)" : "var(--card)",
          borderColor: active ? "var(--acc)" : "var(--line)",
          color: active ? "var(--on-acc)" : "var(--ink)",
        }}
      >
        {children}
      </button>
      {badgeCount > 0 && (
        <span
          className="font-mono-kignit pointer-events-none absolute -right-0.5 -top-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold leading-none text-white"
          style={{
            backgroundColor: "var(--sage)",
            border: "1.5px solid var(--bg)",
          }}
        >
          {badgeCount}
        </span>
      )}
    </div>
  );
}
