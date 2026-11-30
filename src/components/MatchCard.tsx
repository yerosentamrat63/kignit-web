import {
  getLocalizedKignitDescription,
  getLocalizedKignitName,
  scaleIntervals,
  scaleNotes,
  type KignitMatch,
} from "@/lib/pitch";
import { useSettings } from "@/lib/settings";

export function CompactMatchBar({ match, isTop }: { match: KignitMatch; isTop: boolean }) {
  const { strings } = useSettings();
  const isAm = strings.isAmharic;
  const pct = Math.max(0, Math.min(100, Math.round(match.score * 100)));
  const tonicName = strings.pitchNames[match.tonic] ?? "—";

  return (
    <div
      className="relative h-[54px] overflow-hidden rounded-[14px]"
      style={{
        backgroundColor: isTop ? "var(--res-top)" : "var(--res-bg)",
        border: isTop ? "1px solid var(--acc)" : "1px solid transparent",
      }}
    >
      <div className="flex h-full items-center justify-between gap-3 px-3.5">
        <div className="min-w-0">
          <div
            className="truncate font-display text-base font-bold text-[var(--ink)]"
            style={{ letterSpacing: isAm ? "-0.01em" : "-0.02em" }}
          >
            {getLocalizedKignitName(match.kignit, isAm)}
          </div>
          <div
            className="font-mono-kignit mt-0.5 text-[10.5px] font-medium uppercase text-[var(--mute)]"
            style={{ letterSpacing: isAm ? "0.04em" : "0.12em" }}
          >
            {`${strings.tonicLabel} ${tonicName}`.toUpperCase()}
          </div>
        </div>
        <div
          className="kignit-big-num shrink-0 text-[28px] font-extrabold leading-none text-[var(--ink)]"
          style={{ letterSpacing: isAm ? "-0.01em" : "-0.04em" }}
        >
          {pct}%
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[3px]">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${pct}%`,
            backgroundColor: isTop ? "var(--acc)" : "var(--bar)",
          }}
        />
      </div>
    </div>
  );
}

export function DetailedMatchCard({ match, isTop }: { match: KignitMatch; isTop: boolean }) {
  const { strings } = useSettings();
  const isAm = strings.isAmharic;
  const pct = Math.max(0, Math.min(100, Math.round(match.score * 100)));
  const tonicName = strings.pitchNames[match.tonic] ?? "—";
  const intervals = scaleIntervals(match.kignit);
  const notes = scaleNotes(match.kignit, match.tonic, isAm);

  return (
    <div
      className="relative overflow-hidden rounded-[20px] border transition-colors"
      style={{
        backgroundColor: isTop ? "var(--res-top)" : "var(--card)",
        borderColor: isTop ? "var(--acc)" : "var(--line)",
      }}
    >
      <div className="px-[18px] pb-3.5 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span
                className="font-display text-[19px] font-bold text-[var(--ink)]"
                style={{ letterSpacing: isAm ? "-0.01em" : "-0.02em" }}
              >
                {getLocalizedKignitName(match.kignit, isAm)}
              </span>
              {!isAm && (
                <span className="font-mono-kignit text-[13px] text-[var(--acc)]">
                  {match.kignit.amharic}
                </span>
              )}
              <span
                className="font-mono-kignit rounded-[10px] border border-[var(--chip-border)] bg-[var(--chip)] px-2 py-0.5 text-[10px] font-medium uppercase text-[var(--mute)]"
                style={{ letterSpacing: isAm ? "0.03em" : "0.1em" }}
              >
                {`${strings.tonicLabel} ${tonicName}`.toUpperCase()}
              </span>
            </div>

            <p className="font-mono-kignit mt-2 text-xs leading-[1.55] text-[var(--mute)]">
              {getLocalizedKignitDescription(match.kignit, isAm)}
            </p>

            <div className="mt-3">
              <p
                className="font-mono-kignit text-[10px] font-medium uppercase text-[var(--mute)]"
                style={{ letterSpacing: isAm ? "0.03em" : "0.12em" }}
              >
                {`${strings.scaleWord} · ${intervals.join(" – ")} ${strings.semitonesWord}`.toUpperCase()}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {notes.map((n, idx) => (
                  <span
                    key={idx}
                    className="font-mono-kignit rounded-[10px] px-2.5 py-1 text-xs"
                    style={{
                      backgroundColor: idx === 0 ? "var(--acc)" : "var(--chip)",
                      color: idx === 0 ? "var(--on-acc)" : "var(--ink)",
                      fontWeight: idx === 0 ? 700 : 500,
                      border: idx === 0 ? "none" : "1px solid var(--chip-border)",
                    }}
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <div
              className="kignit-big-num text-[32px] font-extrabold leading-none text-[var(--ink)]"
              style={{ letterSpacing: isAm ? "-0.01em" : "-0.04em" }}
            >
              {pct}%
            </div>
            <div
              className="font-mono-kignit mt-1 text-[9.5px] font-medium uppercase text-[var(--mute)]"
              style={{ letterSpacing: isAm ? "0.04em" : "0.12em" }}
            >
              {strings.matchWord.toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      <div className="h-[3px] w-full">
        <div
          className="h-full"
          style={{
            width: `${pct}%`,
            backgroundColor: isTop ? "var(--acc)" : "var(--bar)",
          }}
        />
      </div>
    </div>
  );
}
