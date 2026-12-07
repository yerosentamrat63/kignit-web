import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { KignitTag } from "@/components/BegenaBadges";
import { KignitHeader } from "@/components/KignitHeader";
import { TunerGauge } from "@/components/TunerGauge";
import { kignitMetaOf } from "@/lib/begena-library";
import { useLibrary } from "@/lib/library-store";
import { yinDetect } from "@/lib/pitch";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/tuner")({
  head: () => ({
    meta: [
      { title: "Tuner — Kignit (ቅኝት)" },
      {
        name: "description",
        content: "Chromatic tuner for kirar and begena — tune your instrument.",
      },
    ],
  }),
  component: TunerPage,
});

const A4 = 440;

function freqToNoteReading(freq: number, pitchNames: string[]) {
  const midi = 12 * (Math.log(freq / A4) / Math.log(2)) + 69;
  const rounded = Math.round(midi);
  const cents = Math.round((midi - rounded) * 100);
  const idx = ((rounded % 12) + 12) % 12;
  const octave = Math.floor(rounded / 12) - 1;
  return { pitchClass: idx, note: pitchNames[idx], cents, octave };
}

function TunerPage() {
  const { strings } = useSettings();
  const { targetSong, setTargetSong } = useLibrary();
  const [selectedStringIdx, setSelectedStringIdx] = useState<number | null>(null);
  const [active, setActive] = useState(false);
  const [noteIdx, setNoteIdx] = useState<number | null>(null);
  const [octave, setOctave] = useState(0);
  const [cents, setCents] = useState(0);
  const [freq, setFreq] = useState(0);
  const [smoothCents, setSmoothCents] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothCentsRef = useRef(0);
  const displayedIdxRef = useRef<number | null>(null);
  const candidateRef = useRef<{ idx: number; count: number }>({ idx: -1, count: 0 });
  const pitchNamesRef = useRef(strings.pitchNames);
  pitchNamesRef.current = strings.pitchNames;

  function cleanup() {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    streamRef.current = null;
    rafRef.current = null;
  }

  useEffect(() => () => cleanup(), []);
  useEffect(() => {
    setSelectedStringIdx(null);
  }, [targetSong?.id]);

  async function start() {
    setError(null);
    let ctx: AudioContext | null = null;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
      if (ctx.state === "suspended") {
        await ctx.resume().catch(() => {});
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      streamRef.current = stream;
      ctxRef.current = ctx;

      if (ctx.state === "suspended") {
        await ctx.resume().catch(() => {});
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      setActive(true);

      let targetCents = 0;

      const tick = () => {
        if (!ctxRef.current) return;
        analyser.getFloatTimeDomainData(buf);
        const detection = yinDetect(buf, ctx!.sampleRate, 55, 0.1);

        if (detection && detection.freq > 50 && detection.freq < 2000) {
          const result = freqToNoteReading(detection.freq, pitchNamesRef.current);
          targetCents = result.cents;

          if (result.pitchClass !== displayedIdxRef.current) {
            if (candidateRef.current.idx === result.pitchClass) {
              candidateRef.current.count += 1;
            } else {
              candidateRef.current = { idx: result.pitchClass, count: 1 };
            }
            if (candidateRef.current.count >= 4) {
              displayedIdxRef.current = result.pitchClass;
              setNoteIdx(result.pitchClass);
              setOctave(result.octave);
            }
          } else {
            candidateRef.current = { idx: result.pitchClass, count: 0 };
          }

          setCents(result.cents);
          setFreq(Math.round(detection.freq * 10) / 10);
        }

        smoothCentsRef.current += (targetCents - smoothCentsRef.current) * 0.15;
        setSmoothCents(smoothCentsRef.current);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      ctx?.close().catch(() => {});
      cleanup();
      setError(e instanceof Error ? e.message : "Microphone access failed");
    }
  }

  function stop() {
    cleanup();
    setActive(false);
    setNoteIdx(null);
    setOctave(0);
    setCents(0);
    setSmoothCents(0);
    setFreq(0);
    smoothCentsRef.current = 0;
    displayedIdxRef.current = null;
    candidateRef.current = { idx: -1, count: 0 };
  }

  const isAm = strings.isAmharic;
  const noteName = noteIdx != null ? strings.pitchNames[noteIdx] : "—";
  const hasNote = active && noteIdx != null;
  const inTune = hasNote && Math.abs(cents) <= 3;

  const songKignitMeta = targetSong ? kignitMetaOf(targetSong.kignit) : null;

  return (
    <div
      className="mx-auto max-w-xl px-5"
      style={{
        paddingTop: "calc(20px + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(112px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <KignitHeader
        eyebrow={strings.tunerEyebrow}
        titleA={targetSong ? strings.tuneBegenaTitleA : strings.tunerTitleA}
        titleB={targetSong ? strings.tuneBegenaTitleB : strings.tunerTitleB}
      />

      {targetSong && songKignitMeta && (
        <div className="kignit-card mt-4 flex items-center justify-between gap-2 rounded-[22px] px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="font-mono-kignit text-[10px] font-semibold uppercase tracking-[0.11em] text-[var(--mute)]">
              {strings.tuningForLabel}
            </div>
            <div className="mt-0.5 truncate font-display text-[16.5px] font-bold text-[var(--ink)]">
              {targetSong.title}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <KignitTag kignitId={targetSong.kignit} isAmharic={isAm} />
              {targetSong.zemari && (
                <span className="font-display text-xs text-[var(--mute)]">
                  {isAm ? targetSong.zemari : targetSong.zemariEn || targetSong.zemari}
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            aria-label={strings.chromaticModeLabel}
            onClick={() => setTargetSong(null)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--mute)] transition hover:bg-[var(--card2)] hover:text-[var(--ink)]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      )}

      {/* Gauge Card */}
      <div
        id="kignit-tuner-gauge"
        className={`kignit-card ${targetSong ? "mt-3.5" : "mt-5"} flex flex-col items-center rounded-[28px] px-4 pb-5 pt-7`}
      >
        <TunerGauge
          active={active}
          note={noteName}
          octave={octave}
          cents={cents}
          smoothCents={smoothCents}
        />

        {/* Status Card */}
        <div
          className="mt-5 flex w-full items-center justify-between gap-3 rounded-[18px] px-4 py-3.5"
          style={{ backgroundColor: "var(--card2)" }}
        >
          <div className="min-w-0">
            <div
              className="font-mono-kignit text-[10.5px] font-medium uppercase"
              style={{
                color: hasNote && inTune ? "var(--sage)" : "var(--mute)",
                letterSpacing: isAm ? "0.04em" : "0.14em",
              }}
            >
              {hasNote ? strings.centsStatusLabel(cents).toUpperCase() : "CENTS"}
            </div>
            <div
              className="kignit-big-num mt-1 text-2xl font-extrabold leading-none"
              style={{
                color: hasNote ? (inTune ? "var(--sage)" : "var(--ink)") : "var(--nonote)",
                letterSpacing: "-0.03em",
              }}
            >
              {hasNote ? `${cents > 0 ? "+" : ""}${cents}¢` : "—"}
            </div>
          </div>

          <div className="text-right">
            <div
              className="font-mono-kignit text-[10.5px] font-medium uppercase text-[var(--mute)]"
              style={{ letterSpacing: isAm ? "0.04em" : "0.14em" }}
            >
              {strings.freqLabel.toUpperCase()}
            </div>
            <div
              className="kignit-big-num mt-1 text-2xl font-extrabold leading-none"
              style={{
                color: freq > 0 ? "var(--ink)" : "var(--nonote)",
                letterSpacing: "-0.03em",
              }}
            >
              {freq > 0 ? `${freq.toFixed(1)} ${strings.hzUnit}` : "—"}
            </div>
          </div>
        </div>

        {/* 12-note Chromatic Strip */}
        <div className="mt-4 grid w-full grid-cols-12 gap-1">
          {strings.pitchNames.map((n, idx) => {
            const isMatched = active && idx === noteIdx;
            return (
              <div
                key={idx}
                className="font-mono-kignit flex h-7 items-center justify-center rounded-lg text-[10.5px] transition-all"
                style={{
                  backgroundColor: isMatched
                    ? inTune
                      ? "var(--sage)"
                      : "var(--acc)"
                    : "var(--chip)",
                  color: isMatched ? "var(--on-acc)" : "var(--mute)",
                  fontWeight: isMatched ? 700 : 500,
                }}
              >
                {n}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          className="mt-4 rounded-[14px] border px-3.5 py-3"
          style={{
            backgroundColor: "var(--danger-bg)",
            borderColor: "var(--danger-border)",
          }}
        >
          <p className="font-mono-kignit text-[12.5px]" style={{ color: "var(--danger-fg)" }}>
            {error}
          </p>
        </div>
      )}

      {/* Start / Stop Pill Button */}
      <div className="mt-5">
        {!active ? (
          <button
            type="button"
            id="kignit-tuner-start"
            onClick={start}
            className="kignit-btn-primary flex h-14 w-full items-center justify-center gap-2.5 rounded-[28px] px-6 text-[17px]"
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
            <span>{strings.startTunerBtn}</span>
          </button>
        ) : (
          <button
            type="button"
            id="kignit-tuner-start"
            onClick={stop}
            className="kignit-btn-outline flex h-14 w-full items-center justify-center gap-2.5 rounded-[28px] px-6 text-[17px]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="3" />
            </svg>
            <span>{strings.stopTunerBtn}</span>
          </button>
        )}
      </div>

      {songKignitMeta && (
        <div className="kignit-card mt-3.5 rounded-[24px] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono-kignit text-[10.5px] font-semibold uppercase tracking-[0.13em] text-[var(--mute)]">
              {strings.stringsHeading}
            </span>
            <span className="font-mono-kignit text-[10.5px] font-semibold text-[var(--acc)]">
              {isAm ? songKignitMeta.nameAm : songKignitMeta.nameEn}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {songKignitMeta.intervals.slice(0, 5).map((interval, idx) => {
              const pc = interval % 12;
              const isDetected = active && noteIdx === pc;
              const isStringInTune = inTune && isDetected;
              const isSelected = selectedStringIdx === idx || isDetected;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedStringIdx((prev) => (prev === idx ? null : idx))}
                  className="flex flex-col items-center rounded-2xl px-1 py-2.5 transition active:scale-95"
                  style={{
                    backgroundColor: isStringInTune
                      ? "var(--sage)"
                      : isSelected
                        ? "var(--acc)"
                        : "var(--card2)",
                    color: isStringInTune || isSelected ? "var(--on-acc)" : "var(--ink)",
                  }}
                >
                  <span
                    className="font-mono-kignit text-[10.5px] font-semibold"
                    style={{
                      opacity: isStringInTune || isSelected ? 0.8 : 0.7,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span className="font-display mt-1 text-lg font-extrabold leading-none">
                    {strings.pitchNames[pc]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
