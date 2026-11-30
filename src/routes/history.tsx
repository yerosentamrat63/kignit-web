import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { KignitHeader } from "@/components/KignitHeader";
import { CompactMatchBar } from "@/components/MatchCard";
import { clearHistory, deleteEntry, loadHistory, type HistoryEntry } from "@/lib/history";
import { getLocalizedKignitName } from "@/lib/pitch";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "History — Kignit (ቅኝት)" },
      {
        name: "description",
        content: "Past kignit detection results.",
      },
    ],
  }),
  component: HistoryPage,
});

function formatDateGroup(ts: number): string {
  const d = new Date(ts);
  const month = d.toLocaleString("en-US", { month: "short" });
  return `${month} ${d.getDate()}`;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
}

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function HistoryPage() {
  const { strings } = useSettings();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  function handleClear() {
    clearHistory();
    setHistory([]);
    setExpanded(null);
  }

  function handleDelete(id: string) {
    deleteEntry(id);
    setHistory(loadHistory());
    if (expanded === id) setExpanded(null);
  }

  const isAm = strings.isAmharic;

  // Group entries by date label while preserving newest-first order
  const groups: { label: string; items: HistoryEntry[] }[] = [];
  for (const entry of history) {
    const label = formatDateGroup(entry.timestamp);
    const last = groups[groups.length - 1];
    if (last && last.label === label) {
      last.items.push(entry);
    } else {
      groups.push({ label, items: [entry] });
    }
  }

  let rowCounter = 0;

  return (
    <div
      className="mx-auto max-w-xl px-5"
      style={{
        paddingTop: "calc(20px + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(112px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <KignitHeader
        eyebrow={strings.historyEyebrow}
        titleA={strings.historyTitleA}
        titleB={strings.historyTitleB}
        lead={strings.historyLead}
      />

      {history.length === 0 ? (
        <div className="kignit-card mt-6 rounded-[22px] px-6 py-9 text-center">
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">
            {strings.noHistoryTitle}
          </h2>
          <p className="font-mono-kignit mt-2 text-xs leading-relaxed text-[var(--mute)]">
            {strings.noHistorySub}
          </p>
          <Link
            to="/"
            className="kignit-btn-primary mt-5 inline-flex h-12 items-center justify-center rounded-3xl px-6 text-[15px]"
          >
            {strings.goToDetectorBtn}
          </Link>
        </div>
      ) : (
        <div className="mt-5">
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <span
              className="font-mono-kignit text-[11px] font-medium uppercase text-[var(--mute)]"
              style={{ letterSpacing: isAm ? "0.04em" : "0.14em" }}
            >
              {strings.entryCountLabel(history.length).toUpperCase()}
            </span>
            <button
              type="button"
              id="kignit-history-clear"
              onClick={handleClear}
              className="font-mono-kignit rounded-2xl border border-[var(--chip-border)] bg-[var(--card)] px-3 py-1.5 text-[11px] font-medium text-[var(--mute)] transition hover:bg-[var(--card2)] hover:text-[var(--ink)]"
            >
              {strings.clearAllBtn}
            </button>
          </div>

          <div className="space-y-5">
            {groups.map((group) => (
              <section key={group.label}>
                <h3
                  className="font-mono-kignit mb-2.5 text-[11px] font-medium uppercase text-[var(--mute)]"
                  style={{ letterSpacing: "0.14em" }}
                >
                  {group.label.toUpperCase()}
                </h3>

                <div className="space-y-2.5">
                  {group.items.map((entry) => {
                    const isFirst = rowCounter === 0;
                    rowCounter += 1;
                    const isOpen = expanded === entry.id;
                    const topMatch = entry.matches[0];
                    const title =
                      entry.name?.trim() ||
                      (topMatch ? getLocalizedKignitName(topMatch.kignit, isAm) : "—");
                    const subtitleParts: string[] = [];
                    if (entry.name?.trim() && topMatch) {
                      subtitleParts.push(getLocalizedKignitName(topMatch.kignit, isAm));
                    }
                    subtitleParts.push(
                      entry.method === "mic"
                        ? strings.micMethod
                        : (entry.fileName ?? strings.fileMethod),
                    );
                    if (entry.duration && entry.duration > 0) {
                      subtitleParts.push(formatDuration(entry.duration));
                    }

                    return (
                      <div
                        key={entry.id}
                        id={isFirst ? "kignit-history-row-0" : undefined}
                        className="kignit-card overflow-hidden rounded-[20px]"
                      >
                        <button
                          type="button"
                          onClick={() => setExpanded(isOpen ? null : entry.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[var(--card2)]/40"
                        >
                          <div className="min-w-0 flex-1">
                            <div
                              className="font-display truncate text-[17px] font-bold text-[var(--ink)]"
                              style={{ letterSpacing: isAm ? "-0.01em" : "-0.02em" }}
                            >
                              {title}
                            </div>
                            <div className="font-mono-kignit mt-1 truncate text-[11px] text-[var(--mute)]">
                              {subtitleParts.join(" · ")}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2.5">
                            {topMatch && (
                              <span
                                className="kignit-big-num text-[22px] font-extrabold leading-none text-[var(--acc)]"
                                style={{ letterSpacing: "-0.03em" }}
                              >
                                {Math.round(topMatch.score * 100)}%
                              </span>
                            )}
                            <span className="font-mono-kignit text-[11px] text-[var(--mute)]">
                              {formatTime(entry.timestamp)}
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
                              className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                            >
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          </div>
                        </button>

                        {isOpen && (
                          <div className="border-t border-[var(--line)] px-4 pb-4 pt-3.5">
                            <div className="mb-3 flex flex-wrap gap-2 text-[11px]">
                              <span className="font-mono-kignit rounded-lg border border-[var(--chip-border)] bg-[var(--chip)] px-2.5 py-1 text-[var(--mute)]">
                                {strings.methodLabel}:{" "}
                                {entry.method === "mic" ? strings.micMethod : strings.fileMethod}
                              </span>
                              {entry.duration && entry.duration > 0 && (
                                <span className="font-mono-kignit rounded-lg border border-[var(--chip-border)] bg-[var(--chip)] px-2.5 py-1 text-[var(--mute)]">
                                  {strings.durationLabel}: {formatDuration(entry.duration)}
                                </span>
                              )}
                              <span className="font-mono-kignit rounded-lg border border-[var(--chip-border)] bg-[var(--chip)] px-2.5 py-1 text-[var(--mute)]">
                                {strings.notesDetectedLabel}: {entry.totalNotes}
                              </span>
                            </div>

                            <div className="space-y-2">
                              {entry.matches.map((m, idx) => (
                                <CompactMatchBar key={idx} match={m} isTop={idx === 0} />
                              ))}
                            </div>

                            <div className="mt-3 flex justify-end">
                              <button
                                type="button"
                                onClick={() => handleDelete(entry.id)}
                                className="font-mono-kignit rounded-lg px-2.5 py-1 text-[11px] font-medium transition hover:opacity-80"
                                style={{ color: "var(--danger-fg)" }}
                              >
                                {strings.deleteBtn}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
