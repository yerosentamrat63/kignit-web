import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { KignitHeader } from "@/components/KignitHeader";
import {
  CollapsibleTipBanner,
  KignitNoticeBanner,
  ToneConfidenceBanner,
} from "@/components/KignitNotice";
import { DetailedMatchCard } from "@/components/MatchCard";
import { NoteRing } from "@/components/NoteRing";
import { RangeSlider } from "@/components/RangeSlider";
import { MAX_SEGMENT_SECONDS, useDetector } from "@/lib/detector-store";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kignit — Ethiopian Kignit Detector" },
      {
        name: "description",
        content:
          "Detect the ቅኝት (kignit) of Ethiopian kirar and begena mezmurs — Tizita, Bati, Ambassel, Anchihoye — by listening or uploading audio.",
      },
      { property: "og:title", content: "Kignit — Ethiopian Kignit Detector" },
      {
        property: "og:description",
        content: "Identify the Ethiopian modal scale of any kirar or begena mezmur in seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DetectorPage,
});

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function freqToNoteName(freq: number, pitchNames: string[]): string {
  const noteNum = 12 * (Math.log(freq / 440) / Math.log(2)) + 69;
  const octave = Math.floor(noteNum / 12) - 1;
  const pc = Math.round(((noteNum % 12) + 12) % 12) % 12;
  return `${pitchNames[pc]}${octave}`;
}

function DetectorPage() {
  const { strings } = useSettings();
  const navigate = useNavigate();
  const {
    status,
    error,
    histogram,
    matches,
    elapsed,
    progress,
    liveLevel,
    liveFreq,
    segmentStart,
    segmentEnd,
    fileName,
    fileDuration,
    selectedDuration,
    waveformPeaks,
    isFileResult,
    pendingEntry,
    entryName,
    savedFlash,
    setEntryName,
    startRecording,
    stopRecording,
    loadFile,
    handleStartChange,
    handleEndChange,
    resetCrop,
    analyzeSegment,
    handleSaveEntry,
    backToCrop,
  } = useDetector();

  const isAm = strings.isAmharic;
  const maxHist = Math.max(1, ...histogram);
  const totalNotes = histogram.reduce((s, v) => s + Math.round(v), 0);

  return (
    <div
      className="mx-auto max-w-xl px-5"
      style={{
        paddingTop: "calc(20px + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(112px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <KignitHeader
        showBrand
        titleA={strings.detectorTitleA}
        titleB={strings.detectorTitleB}
        lead={strings.detectorLead}
      />

      {/* 12-pitch Circular Note Ring */}
      {(status === "idle" || status === "recording" || status === "done" || status === "error") && (
        <div className="my-4">
          <NoteRing
            pitchNames={strings.pitchNames}
            activeMatch={matches.length > 0 ? matches[0] : null}
            histogram={histogram}
            liveLevel={liveLevel}
            isRecording={status === "recording"}
          />
        </div>
      )}

      {/* Primary Action Buttons */}
      <div id="kignit-actions" className="flex flex-col gap-3 sm:flex-row">
        {status !== "recording" ? (
          <button
            type="button"
            disabled={status === "analyzing" || status === "loading"}
            onClick={startRecording}
            className="kignit-btn-primary flex h-14 flex-1 items-center justify-center gap-2.5 rounded-[28px] px-6 text-[16px]"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10a7 7 0 0 0 14 0" />
              <line x1="12" y1="17" x2="12" y2="21" />
              <line x1="8" y1="21" x2="16" y2="21" />
            </svg>
            <span>{strings.listenBtn}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="font-display flex h-14 flex-1 items-center justify-center gap-2.5 rounded-[28px] px-6 text-[16px] font-bold text-white transition active:scale-[0.98]"
            style={{ backgroundColor: "var(--danger-fg)" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="3" />
            </svg>
            <span>{strings.stopAnalyzeBtn(elapsed)}</span>
          </button>
        )}

        {status !== "cropping" && status !== "loading" && status !== "recording" && (
          <label className="kignit-btn-outline flex h-14 flex-1 cursor-pointer items-center justify-center gap-2.5 rounded-[28px] px-6 text-[15px]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            <span>{strings.uploadBtn}</span>
            <input
              type="file"
              accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.flac,.mp4"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void loadFile(f);
                e.currentTarget.value = "";
              }}
            />
          </label>
        )}
      </div>

      {/* Speaker playback hint */}
      {status !== "cropping" && status !== "loading" && status !== "recording" && (
        <div className="mt-4">
          <CollapsibleTipBanner
            icon={
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            }
            title={strings.speakerHintTitle}
            body={strings.speakerHint}
          />
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="mt-3.5">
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
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            }
            title={error}
          />
        </div>
      )}

      {/* Live Input Card (Recording state) */}
      {status === "recording" && (
        <div className="kignit-card mt-4 rounded-[22px] p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span
              className="font-mono-kignit text-[10.5px] font-medium uppercase text-[var(--mute)]"
              style={{ letterSpacing: isAm ? "0.04em" : "0.14em" }}
            >
              {strings.liveInputLabel.toUpperCase()}
            </span>
            <span
              className="font-mono-kignit text-xs font-bold"
              style={{ color: liveFreq > 0 ? "var(--sage)" : "var(--mute)" }}
            >
              {liveFreq > 0
                ? `${freqToNoteName(liveFreq, strings.pitchNames)} · ${liveFreq.toFixed(0)} ${strings.hzUnit}`
                : strings.noClearPitch}
            </span>
          </div>

          <div
            className="h-2 overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--track)" }}
          >
            <div
              className="h-full rounded-full transition-[width] duration-75"
              style={{
                width: `${Math.min(100, Math.max(0, liveLevel * 400))}%`,
                backgroundColor: liveFreq > 0 ? "var(--sage)" : "var(--acc)",
              }}
            />
          </div>

          {liveLevel < 0.01 && elapsed > 2 && (
            <div className="mt-3">
              <KignitNoticeBanner
                tone="warning"
                icon={
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="1" y1="1" x2="23" y2="23" />
                    <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6" />
                    <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" />
                  </svg>
                }
                title={strings.lowMicTitle}
                body={strings.lowMicWarning}
              />
            </div>
          )}
        </div>
      )}

      {/* File Loading Spinner */}
      {status === "loading" && (
        <div className="kignit-card mt-4 flex items-center justify-center gap-3 rounded-[22px] py-7">
          <span
            className="h-5 w-5 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: "var(--acc)", borderTopColor: "transparent" }}
          />
          <span className="font-mono-kignit text-[13.5px] text-[var(--mute)]">
            {strings.loadingAudio}
          </span>
        </div>
      )}

      {/* Analyzing Progress Card */}
      {status === "analyzing" && progress > 0 && (
        <div className="kignit-card mt-4 rounded-[22px] p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono-kignit text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--mute)]">
              {strings.analyzingSegment.toUpperCase()}
            </span>
            <span className="font-mono-kignit text-xs font-bold text-[var(--ink)]">
              {progress}%
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--track)" }}
          >
            <div
              className="h-full rounded-full transition-all duration-150"
              style={{ width: `${progress}%`, backgroundColor: "var(--acc)" }}
            />
          </div>
        </div>
      )}

      {/* Waveform Cropper */}
      {status === "cropping" && (
        <div className="kignit-card mt-4 rounded-[22px] p-4">
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
            <span className="font-mono-kignit truncate text-xs font-medium text-[var(--ink)]">
              {fileName}
            </span>
            <span className="font-mono-kignit shrink-0 text-[11px] text-[var(--mute)]">
              {strings.totalDurationLabel(formatTime(fileDuration))}
            </span>
          </div>

          <div
            className="relative h-[132px] w-full overflow-hidden rounded-xl border border-[var(--line)]"
            style={{ backgroundColor: "var(--card2)" }}
          >
            <svg viewBox="0 0 280 120" preserveAspectRatio="none" className="h-full w-full">
              {waveformPeaks.map((peak, i) => {
                const pct = (i / Math.max(1, waveformPeaks.length)) * 100;
                const inRange = pct >= segmentStart && pct <= segmentEnd;
                const barH = Math.max(4, peak * 104);
                return (
                  <rect
                    key={i}
                    x={i * (280 / waveformPeaks.length)}
                    y={60 - barH / 2}
                    width={1.2}
                    height={barH}
                    rx={0.6}
                    fill={inRange ? "var(--acc)" : "var(--dim)"}
                    fillOpacity={inRange ? 0.9 : 0.35}
                  />
                );
              })}
              <rect
                x={(segmentStart / 100) * 280}
                y={0}
                width={Math.max(1, ((segmentEnd - segmentStart) / 100) * 280)}
                height={120}
                fill="var(--acc)"
                fillOpacity={0.1}
              />
            </svg>
          </div>

          <div className="mt-4">
            <RangeSlider
              min={0}
              max={100}
              step={0.1}
              start={segmentStart}
              end={segmentEnd}
              maxSeconds={fileDuration > 0 ? fileDuration : MAX_SEGMENT_SECONDS}
              onStartChange={handleStartChange}
              onEndChange={handleEndChange}
            />
          </div>

          <div
            className="mt-3 flex items-center justify-between rounded-xl px-3 py-2 text-xs"
            style={{ backgroundColor: "var(--card2)" }}
          >
            <span className="font-mono-kignit font-medium text-[var(--ink)]">
              {strings.selectedDurationLabel(formatTime(selectedDuration))}
            </span>
            <span className="font-mono-kignit text-[var(--mute)]">
              {strings.maxDurationLabel(MAX_SEGMENT_SECONDS)}
            </span>
          </div>

          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={resetCrop}
              className="kignit-btn-outline h-12 flex-1 rounded-2xl px-4 text-sm"
            >
              {strings.resetBtn}
            </button>
            <button
              type="button"
              onClick={analyzeSegment}
              className="kignit-btn-primary h-12 flex-1 rounded-2xl px-4 text-sm"
            >
              {strings.analyzeSegmentBtn}
            </button>
          </div>
        </div>
      )}

      {/* Pitch Distribution Histogram */}
      {totalNotes > 0 && (
        <div className="kignit-card mt-4 rounded-[22px] p-4">
          <p
            className="font-mono-kignit mb-2.5 text-[10.5px] font-medium uppercase text-[var(--mute)]"
            style={{ letterSpacing: isAm ? "0.04em" : "0.14em" }}
          >
            {strings.pitchDistributionLabel(totalNotes).toUpperCase()}
          </p>

          <div className="mb-3">
            <ToneConfidenceBanner
              totalNotes={totalNotes}
              title={strings.toneProgressTitle(totalNotes)}
              subtitle={strings.aimLongerTip}
            />
          </div>

          <div className="flex h-32 items-end gap-1">
            {histogram.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-24 w-full items-end">
                  <div
                    className="w-full rounded-t transition-all duration-200"
                    style={{
                      height: `${(v / maxHist) * 100}%`,
                      minHeight: v > 0 ? "2px" : "0px",
                      backgroundColor: v > 0 ? "var(--acc)" : "transparent",
                    }}
                  />
                </div>
                <span className="font-mono-kignit text-[10px] text-[var(--mute)]">
                  {strings.pitchNames[i]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Detection Results */}
      {matches.length > 0 && (
        <section className="mt-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
            <h2
              className="font-display text-2xl font-extrabold text-[var(--ink)]"
              style={{ letterSpacing: isAm ? "-0.01em" : "-0.03em" }}
            >
              {strings.detectedKignitHeading}
            </h2>
            {isFileResult && fileName && waveformPeaks.length > 0 && status === "done" && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void navigate({ to: "/strings" })}
                  className="font-mono-kignit rounded-xl border border-[var(--chip-border)] bg-[var(--card)] px-3 py-1.5 text-[11px] font-semibold text-[var(--ink)] transition hover:bg-[var(--card2)]"
                >
                  {strings.extractStringsBtn}
                </button>
                <button
                  type="button"
                  onClick={backToCrop}
                  className="font-mono-kignit rounded-xl border border-[var(--chip-border)] bg-[var(--card)] px-3 py-1.5 text-[11px] font-medium text-[var(--ink)] transition hover:bg-[var(--card2)]"
                >
                  {strings.adjustSegmentBtn}
                </button>
              </div>
            )}
          </div>

          {pendingEntry ? (
            <div className="kignit-card mb-4 rounded-[20px] p-4">
              <p
                className="font-mono-kignit mb-2.5 text-[10.5px] font-medium uppercase text-[var(--mute)]"
                style={{ letterSpacing: isAm ? "0.04em" : "0.14em" }}
              >
                {strings.saveToHistoryLabel.toUpperCase()}
              </p>

              {pendingEntry.totalNotes === 0 && (
                <div className="mb-2.5">
                  <KignitNoticeBanner
                    tone="warning"
                    icon={
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                    }
                    title={strings.noNotesTitle}
                    body={strings.noNotesWarning}
                  />
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={entryName}
                  onChange={(e) => setEntryName(e.target.value)}
                  placeholder={
                    pendingEntry.method === "file" && pendingEntry.fileName
                      ? pendingEntry.fileName
                      : strings.mezmurNameHint
                  }
                  className="font-display min-w-0 flex-1 rounded-[14px] border border-[var(--chip-border)] bg-[var(--card2)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)] outline-none transition placeholder:text-[var(--mute)] focus:border-[var(--acc)]"
                />
                <button
                  type="button"
                  onClick={handleSaveEntry}
                  className="kignit-btn-primary h-11 shrink-0 rounded-[14px] px-5 text-sm"
                >
                  {strings.saveBtn}
                </button>
              </div>
            </div>
          ) : savedFlash ? (
            <div
              className="mb-4 rounded-[14px] border px-4 py-3 text-center"
              style={{
                backgroundColor: "color-mix(in srgb, var(--sage) 14%, transparent)",
                borderColor: "color-mix(in srgb, var(--sage) 45%, transparent)",
              }}
            >
              <span
                className="font-mono-kignit text-xs font-bold tracking-wide"
                style={{ color: "var(--sage)" }}
              >
                {strings.savedToHistory}
              </span>
            </div>
          ) : null}

          <div className="space-y-3">
            {matches.map((m, idx) => (
              <div key={`${m.kignit.name}-${m.tonic}-${idx}`} className="space-y-3">
                <DetailedMatchCard match={m} isTop={idx === 0} />
                {idx === 0 && isFileResult && (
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
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0" />
                        <path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4" />
                      </svg>
                    }
                    title={strings.uploadAccuracyTipTitle}
                    body={strings.uploadAccuracyTipBody}
                  />
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
