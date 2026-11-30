import { useEffect, useState } from "react";
import { GlobeIcon } from "./KignitHeader";
import { TunerGauge } from "./TunerGauge";
import { useSettings } from "@/lib/settings";

const KEY_TIMES = [0, 0.06, 0.12, 0.2, 0.28, 0.38, 0.48, 0.58, 0.68, 0.78, 0.88, 1];
const KEY_DX = [0, 7, -7, 5, -5, 3.5, -3.5, 2, -2, 1, -1, 0];
const STRING_CONFIGS = [
  { x: 33, bottomY: 58, delay: 0.2 / 3.2 },
  { x: 40.5, bottomY: 64, delay: 0.34 / 3.2 },
  { x: 48, bottomY: 66, delay: 0.48 / 3.2 },
  { x: 55.5, bottomY: 64, delay: 0.62 / 3.2 },
  { x: 63, bottomY: 58, delay: 0.76 / 3.2 },
];

function sampleDx(t: number): number {
  for (let i = 0; i < KEY_TIMES.length - 1; i++) {
    if (t >= KEY_TIMES[i] && t <= KEY_TIMES[i + 1]) {
      const local = (t - KEY_TIMES[i]) / (KEY_TIMES[i + 1] - KEY_TIMES[i]);
      return KEY_DX[i] + (KEY_DX[i + 1] - KEY_DX[i]) * local;
    }
  }
  return 0;
}

function PluckingLyre({ progress }: { progress: number }) {
  return (
    <svg width="200" height="200" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <path
        d="M24 16 C24 46 30 64 48 72 C66 64 72 46 72 16"
        stroke="var(--ink)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="16"
        y1="18"
        x2="80"
        y2="18"
        stroke="var(--ink)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line
        x1="40"
        y1="80"
        x2="56"
        y2="80"
        stroke="var(--ink)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {STRING_CONFIGS.map((cfg, idx) => {
        const localT = (progress - cfg.delay + 1) % 1;
        const dx = sampleDx(localT);
        const midY = (20 + cfg.bottomY) / 2;
        return (
          <path
            key={idx}
            d={`M ${cfg.x} 20 Q ${(cfg.x + dx).toFixed(2)} ${midY.toFixed(1)} ${cfg.x} ${cfg.bottomY}`}
            stroke="var(--ink)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

const TUNER_TIMES = [0, 0.22, 0.44, 0.62, 0.88, 1];
const TUNER_CENTS = [-32, 18, -7, 0, 0, -32];

function easeInOut(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function sampleCents(t: number): number {
  for (let i = 0; i < TUNER_TIMES.length - 1; i++) {
    if (t >= TUNER_TIMES[i] && t <= TUNER_TIMES[i + 1]) {
      const span = TUNER_TIMES[i + 1] - TUNER_TIMES[i];
      const local = span === 0 ? 0 : Math.max(0, Math.min(1, (t - TUNER_TIMES[i]) / span));
      return TUNER_CENTS[i] + (TUNER_CENTS[i + 1] - TUNER_CENTS[i]) * easeInOut(local);
    }
  }
  return 0;
}

function LiveTunerDemo({ progress }: { progress: number }) {
  const { strings } = useSettings();
  const smoothCents = sampleCents(progress);
  const roundedCents = Math.round(smoothCents);
  const inTune = Math.abs(roundedCents) <= 3;
  const freq = 440 * Math.pow(2, smoothCents / 1200);
  const centsText = `${roundedCents > 0 ? "+" : ""}${roundedCents}¢`;

  return (
    <div className="flex w-full flex-col items-center justify-center px-5 py-4">
      <TunerGauge
        active
        note={strings.pitchNames[9]}
        octave={4}
        cents={roundedCents}
        smoothCents={smoothCents}
        maxWidthClass="max-w-[240px]"
      />
      <div
        className="mt-3 inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 transition-colors"
        style={{
          backgroundColor: inTune
            ? "color-mix(in srgb, var(--sage) 14%, transparent)"
            : "var(--card2)",
          borderColor: inTune ? "color-mix(in srgb, var(--sage) 50%, transparent)" : "var(--line)",
        }}
      >
        <span
          className="h-2 w-2 rounded-full"
          style={{ backgroundColor: inTune ? "var(--sage)" : "var(--acc)" }}
        />
        <span
          className="font-mono-kignit text-[10.5px] font-bold uppercase"
          style={{
            color: inTune ? "var(--sage)" : "var(--mute)",
            letterSpacing: strings.isAmharic ? "0.04em" : "0.1em",
          }}
        >
          {strings.centsStatusLabel(roundedCents).toUpperCase()}
        </span>
        <span className="font-mono-kignit text-[11.5px] font-medium text-[var(--ink)]">
          {centsText} · {freq.toFixed(1)} {strings.hzUnit}
        </span>
      </div>
    </div>
  );
}

function OnboardingRing() {
  const activeSet = new Set([0, 2, 4, 7, 9]);
  const cx = 110;
  const cy = 110;
  const r = 80;

  const polyPoints: string[] = [];
  for (let i = 0; i < 12; i++) {
    if (!activeSet.has(i)) continue;
    const a = -Math.PI / 2 + i * ((2 * Math.PI) / 12);
    polyPoints.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }

  return (
    <svg width="200" height="200" viewBox="0 0 220 220" aria-hidden="true">
      <polygon
        points={polyPoints.join(" ")}
        fill="none"
        stroke="var(--acc)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {Array.from({ length: 12 }, (_, i) => {
        const a = -Math.PI / 2 + i * ((2 * Math.PI) / 12);
        const on = activeSet.has(i);
        return (
          <circle
            key={i}
            cx={cx + r * Math.cos(a)}
            cy={cy + r * Math.sin(a)}
            r={on ? 9 : 5}
            fill={on ? "var(--acc)" : "var(--track)"}
          />
        );
      })}
    </svg>
  );
}

function ThemePickerStage() {
  const { strings, isDark, setThemeMode } = useSettings();

  const cards = [
    {
      mode: "light" as const,
      label: strings.lightModeLabel,
      bg: "#d8cfbc",
      card: "#fffbf4",
      ink: "#11120d",
      acc: "#565449",
      selected: !isDark,
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ),
    },
    {
      mode: "dark" as const,
      label: strings.darkModeLabel,
      bg: "#11120d",
      card: "#1b1c16",
      ink: "#fffbf4",
      acc: "#a29e87",
      selected: isDark,
      icon: (
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid w-full grid-cols-2 gap-3.5">
      {cards.map((item) => (
        <button
          key={item.mode}
          type="button"
          onClick={() => setThemeMode(item.mode)}
          className="flex h-[280px] flex-col justify-between rounded-[24px] p-4 text-left transition active:scale-[0.98]"
          style={{
            backgroundColor: item.bg,
            color: item.ink,
            border: item.selected ? "2.5px solid var(--acc)" : "1px solid var(--line)",
          }}
        >
          <div className="flex items-center justify-between">
            <span>{item.icon}</span>
            <span
              className="flex h-[22px] w-[22px] items-center justify-center rounded-full"
              style={{
                backgroundColor: item.selected ? item.acc : "transparent",
                border: item.selected ? `1.5px solid ${item.acc}` : `1.5px solid ${item.ink}40`,
              }}
            >
              {item.selected && (
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={item.bg}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
          </div>

          <div className="w-full rounded-[14px] p-3" style={{ backgroundColor: item.card }}>
            <div className="h-2 w-12 rounded-full" style={{ backgroundColor: item.ink }} />
            <div
              className="mt-1.5 h-1.5 w-[72px] rounded-full"
              style={{ backgroundColor: item.acc }}
            />
          </div>

          <div className="font-display text-lg font-bold" style={{ color: item.ink }}>
            {item.label}
          </div>
        </button>
      ))}
    </div>
  );
}

export function OnboardingOverlay() {
  const { hydrated, onboardingSeen, completeOnboarding, strings, openLanguageModal } =
    useSettings();
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const visible = hydrated && !onboardingSeen;

  useEffect(() => {
    if (!visible) return;
    let raf = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setProgress(((now - start) % 3200) / 3200);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  if (!visible) return null;

  const slides = strings.onboardingSlides;
  const slide = slides[step];
  const isAm = strings.isAmharic;
  const lastStep = step === slides.length - 1;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" style={{ backgroundColor: "var(--bg)" }}>
      <div className="kignit-grain" />
      <div
        className="relative z-20 mx-auto flex min-h-screen max-w-lg flex-col justify-between px-5"
        style={{
          paddingTop: "calc(20px + env(safe-area-inset-top, 0px))",
          paddingBottom: "calc(24px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        {/* Top Skip + Globe */}
        <div className="flex h-11 items-center justify-between">
          <button
            type="button"
            onClick={completeOnboarding}
            className="font-mono-kignit px-1 py-2 font-medium text-[var(--mute)] transition hover:opacity-80"
            style={{
              fontSize: isAm ? "14px" : "11px",
              letterSpacing: isAm ? "0.03em" : "0.16em",
            }}
          >
            {isAm ? strings.onboardingSkip : strings.onboardingSkip.toUpperCase()}
          </button>

          <button
            type="button"
            aria-label={strings.langLabel}
            onClick={openLanguageModal}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] transition hover:bg-[var(--card2)] active:scale-95"
          >
            <GlobeIcon size={22} />
          </button>
        </div>

        {/* Slide Stage + Text */}
        <div className="my-6 flex-1">
          {step === 3 ? (
            <ThemePickerStage />
          ) : (
            <div className="flex h-[280px] items-center justify-center rounded-[28px] border border-[var(--line)] bg-[var(--card)]">
              {step === 0 ? (
                <PluckingLyre progress={progress} />
              ) : step === 1 ? (
                <LiveTunerDemo progress={progress} />
              ) : (
                <OnboardingRing />
              )}
            </div>
          )}

          <h2
            className="font-display mt-8 text-[36px] font-extrabold leading-[1.06] text-[var(--ink)]"
            style={{ letterSpacing: isAm ? "-0.01em" : "-0.04em" }}
          >
            {slide.title}
          </h2>
          <p className="font-mono-kignit mt-3 text-sm leading-[1.6] text-[var(--mute)]">
            {slide.body}
          </p>
        </div>

        {/* Bottom Progress Dots + CTA */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setStep(idx)}
                className="h-2 rounded-full transition-all duration-200"
                style={{
                  width: idx === step ? "28px" : "8px",
                  backgroundColor: idx === step ? "var(--acc)" : "var(--dim)",
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => (lastStep ? completeOnboarding() : setStep((s) => s + 1))}
            className="kignit-btn-primary flex h-14 min-w-[140px] items-center justify-center gap-2.5 rounded-[28px] px-6 text-[17px]"
            style={{ letterSpacing: "-0.01em" }}
          >
            <span>{lastStep ? strings.onboardingStart : strings.onboardingNext}</span>
            {!lastStep && (
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
