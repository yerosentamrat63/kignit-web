import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { KignitCircleBtn } from "@/components/BegenaBadges";
import { KignitNoticeBanner } from "@/components/KignitNotice";
import { createBegenaSong } from "@/lib/begena-library";
import {
  extractBegenaStringsAsync,
  resultToBegenaSongInput,
  type BegenaStringOrdering,
  type StringExtractionResult,
} from "@/lib/begena-string-extractor";
import { useDetector } from "@/lib/detector-store";
import { useLibrary } from "@/lib/library-store";
import { getLocalizedKignitName } from "@/lib/pitch";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/strings")({
  head: () => ({
    meta: [{ title: "Begena String Extractor — Kignit (ቅኝት)" }],
  }),
  component: StringExtractPage,
});

function StringExtractPage() {
  const navigate = useNavigate();
  const { strings, openLanguageModal } = useSettings();
  const { getSelectedAudioForStrings } = useDetector();
  const { addCustomSong, setTargetSong } = useLibrary();

  const [segment] = useState(() => getSelectedAudioForStrings());
  const [stage, setStage] = useState<"separating" | "detecting" | "building">("separating");
  const [progress, setProgress] = useState(10);
  const [ordering, setOrdering] = useState<BegenaStringOrdering>("traditionalBegena");
  const [result, setResult] = useState<StringExtractionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedToLibrary, setSavedToLibrary] = useState(false);
  const [copied, setCopied] = useState(false);
  const cancelledRef = useRef(false);

  const isAm = strings.isAmharic;

  useEffect(() => {
    if (!segment) return;
    cancelledRef.current = false;
    void (async () => {
      try {
        const res = await extractBegenaStringsAsync({
          samples: segment.samples,
          sampleRate: segment.sampleRate,
          knownMatch: segment.knownMatch,
          ordering: "traditionalBegena",
          onProgress: (st, pct) => {
            if (cancelledRef.current) return;
            setStage(st);
            setProgress(Math.max(5, Math.min(99, pct)));
          },
          isCancelled: () => cancelledRef.current,
        });
        if (cancelledRef.current) return;
        setResult(res);
        setProgress(100);
      } catch (e) {
        if (cancelledRef.current) return;
        setError(e instanceof Error ? e.message : "Extraction failed");
      }
    })();

    return () => {
      cancelledRef.current = true;
    };
  }, [segment]);

  async function switchOrdering(next: BegenaStringOrdering) {
    if (!segment || next === ordering) return;
    setOrdering(next);
    const res = await extractBegenaStringsAsync({
      samples: segment.samples,
      sampleRate: segment.sampleRate,
      knownMatch: result?.kignitMatch ?? segment.knownMatch,
      ordering: next,
    });
    setResult(res);
    setSavedToLibrary(false);
  }

  function handleSave() {
    if (!segment || !result || savedToLibrary) return;
    const input = resultToBegenaSongInput(result, segment.fileName);
    addCustomSong(input, true);
    setSavedToLibrary(true);
  }

  function handleTune() {
    if (!segment || !result) return;
    const song = createBegenaSong(resultToBegenaSongInput(result, segment.fileName));
    setTargetSong(song);
    void navigate({ to: "/tuner" });
  }

  async function handleCopy() {
    if (!result) return;
    const text = result.lines.map((l) => l.chunks.join("  ")).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  if (!segment) {
    return (
      <div className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 text-center">
        <p className="font-mono-kignit text-sm text-[var(--mute)]">{strings.noHistorySub}</p>
        <button
          type="button"
          onClick={() => void navigate({ to: "/" })}
          className="kignit-btn-primary mt-5 rounded-3xl px-6 py-3 text-sm"
        >
          {strings.goToDetectorBtn}
        </button>
      </div>
    );
  }

  const stepOrder: ("separating" | "detecting" | "building")[] = [
    "separating",
    "detecting",
    "building",
  ];
  const activeStepIdx = Math.max(0, stepOrder.indexOf(stage));
  const stepLabels = [
    strings.stepSeparateBegena,
    strings.stepDetectPitches,
    strings.stepBuildNumbers,
  ];

  return (
    <div
      className="mx-auto max-w-xl px-5"
      style={{
        paddingTop: "calc(16px + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(36px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <KignitCircleBtn ariaLabel={strings.backLabel} onClick={() => void navigate({ to: "/" })}>
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </KignitCircleBtn>

        <KignitCircleBtn ariaLabel={strings.langLabel} onClick={openLanguageModal}>
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        </KignitCircleBtn>
      </div>

      {!result ? (
        <div className="mt-5 space-y-4">
          <div>
            <p className="font-mono-kignit text-[10.5px] font-medium uppercase tracking-[0.18em] text-[var(--mute)]">
              {strings.extractEyebrow.toUpperCase()}
            </p>
            <h1 className="font-display mt-1 text-[28px] font-extrabold leading-tight text-[var(--ink)]">
              {strings.extractProgressTitleA}{" "}
              <span className="text-[var(--dim)]">{strings.extractProgressTitleB}</span>
            </h1>
          </div>

          <div className="kignit-card rounded-[18px] p-4">
            <div className="truncate font-display text-[15px] font-bold text-[var(--ink)]">
              {segment.fileName}
            </div>
            <div className="font-mono-kignit mt-1 text-xs text-[var(--mute)]">
              {segment.rangeLabel}
            </div>
          </div>

          {error ? (
            <KignitNoticeBanner
              tone="warning"
              icon={
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              }
              title={error}
            />
          ) : (
            <div className="kignit-card rounded-[20px] p-5">
              <div className="space-y-3">
                {stepLabels.map((lbl, idx) => {
                  const done = idx < activeStepIdx;
                  const active = idx === activeStepIdx;
                  return (
                    <div key={lbl} className="flex items-center gap-3">
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: done
                            ? "var(--sage)"
                            : active
                              ? "var(--acc)"
                              : "var(--track)",
                          color: done || active ? "var(--on-acc)" : "var(--mute)",
                        }}
                      >
                        {done ? "✓" : idx + 1}
                      </span>
                      <span
                        className="font-display text-sm"
                        style={{
                          fontWeight: active ? 700 : 500,
                          color: active || done ? "var(--ink)" : "var(--mute)",
                        }}
                      >
                        {lbl}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-between text-xs">
                <span className="font-mono-kignit text-[var(--mute)]">
                  {stepLabels[activeStepIdx]}
                </span>
                <span className="font-mono-kignit font-bold text-[var(--ink)]">{progress}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--track)]">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{ width: `${progress}%`, backgroundColor: "var(--acc)" }}
                />
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              cancelledRef.current = true;
              void navigate({ to: "/" });
            }}
            className="kignit-btn-outline h-12 w-full rounded-3xl text-sm"
          >
            {strings.cancelBtn}
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono-kignit text-[10.5px] font-medium uppercase tracking-[0.18em] text-[var(--mute)]">
                {strings.extractEyebrow.toUpperCase()}
              </p>
              <h1 className="font-display mt-1 text-[30px] font-extrabold leading-tight text-[var(--ink)]">
                {strings.extractResultTitleA}{" "}
                <span className="text-[var(--acc)]">{strings.extractResultTitleB}</span>
              </h1>
              <p className="font-mono-kignit mt-1 text-xs text-[var(--mute)]">
                {segment.fileName} · {segment.rangeLabel}
              </p>
            </div>
          </div>

          {/* Kignit + Confidence Meter Card */}
          <div className="kignit-card rounded-[20px] p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="font-display text-lg font-extrabold text-[var(--ink)]">
                {strings.pitchNames[result.kignitMatch.tonic]} ·{" "}
                {getLocalizedKignitName(result.kignitMatch.kignit, isAm)}
              </span>
              <span
                className="font-mono-kignit shrink-0 rounded-xl px-2.5 py-1 text-[11.5px] font-bold"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--sage) 16%, transparent)",
                  color: "var(--sage)",
                }}
              >
                {strings.confidenceLabel(result.overallConfidence)}
              </span>
            </div>
            <div className="mt-2.5 h-[7px] overflow-hidden rounded-full bg-[var(--track)]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(0, Math.min(100, result.overallConfidence))}%`,
                  backgroundColor: "var(--sage)",
                }}
              />
            </div>
          </div>

          {/* Timeline grid (5 strings x 24 time slices) */}
          <div className="kignit-card rounded-[20px] p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono-kignit text-[10.5px] font-medium uppercase tracking-[0.12em] text-[var(--mute)]">
                {strings.stringsOverTimeLabel.toUpperCase()}
              </span>
              <span className="font-mono-kignit text-[11px] text-[var(--mute)]">
                {result.plucks.length} plucks
              </span>
            </div>
            <div className="space-y-1.5">
              {result.timelineGrid.map((row, sIdx) => (
                <div key={sIdx} className="flex items-center gap-2">
                  <span className="font-mono-kignit w-4 text-[11px] font-bold text-[var(--mute)]">
                    {sIdx + 1}
                  </span>
                  <div
                    className="grid flex-1 gap-0.5"
                    style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
                  >
                    {row.map((hit, colIdx) => (
                      <div
                        key={colIdx}
                        className="h-3 rounded-[3px]"
                        style={{
                          backgroundColor: hit ? "var(--acc)" : "var(--track)",
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ordering Toggle */}
          <div className="grid grid-cols-2 gap-1 rounded-3xl bg-[var(--seg)] p-1">
            {(["traditionalBegena", "ascendingScale"] as const).map((mode) => {
              const selected = ordering === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => void switchOrdering(mode)}
                  className="font-display rounded-3xl py-2.5 text-xs font-bold transition"
                  style={{
                    backgroundColor: selected ? "var(--card)" : "transparent",
                    color: selected ? "var(--ink)" : "var(--mute)",
                  }}
                >
                  {mode === "traditionalBegena"
                    ? strings.orderingTraditional
                    : strings.orderingAscending}
                </button>
              );
            })}
          </div>

          {/* Warning Banner */}
          {result.lines.some((l) => l.isUncertain) && (
            <KignitNoticeBanner
              tone="tip"
              icon={
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                >
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              }
              title={strings.extractWarningBanner}
            />
          )}

          {/* String number lines */}
          <div className="kignit-card rounded-[24px] p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-base font-bold text-[var(--ink)]">
                {strings.stringNumbersHeading}
              </span>
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="font-mono-kignit rounded-xl border border-[var(--chip-border)] bg-[var(--chip)] px-3 py-1 text-[11px] font-semibold text-[var(--ink)]"
              >
                {copied ? strings.copiedStringsNotice : strings.copyStringsBtn}
              </button>
            </div>
            {result.lines.length === 0 ? (
              <p className="font-mono-kignit text-xs text-[var(--mute)]">
                {strings.noNotesWarning}
              </p>
            ) : (
              <div className="space-y-2.5">
                {result.lines.map((line, lIdx) => (
                  <div
                    key={lIdx}
                    className={`rounded-xl p-1.5 ${
                      line.isUncertain ? "border border-dashed border-[var(--dash)]" : ""
                    }`}
                  >
                    <div className="flex flex-wrap gap-1.5">
                      {line.chunks.map((chunk, cIdx) => (
                        <span
                          key={cIdx}
                          className="font-mono-kignit rounded-[10px] border border-[var(--chip-border)] bg-[var(--chip)] px-2.5 py-1 text-base font-bold tracking-[0.14em] text-[var(--ink)]"
                        >
                          {chunk}
                        </span>
                      ))}
                    </div>
                    {line.isUncertain && (
                      <p className="font-mono-kignit mt-1 text-[10.5px] text-[var(--dim)]">
                        {strings.checkByEarLabel}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={handleTune}
              className="kignit-btn-primary h-12 flex-1 rounded-3xl px-5 text-sm"
            >
              {strings.tuneForSongBtn}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={savedToLibrary}
              className="kignit-btn-outline h-12 flex-1 rounded-3xl px-5 text-sm disabled:opacity-70"
            >
              {savedToLibrary ? strings.savedToLibraryBtn : strings.saveToLibraryBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
