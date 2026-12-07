import { useEffect, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { useDetector } from "@/lib/detector-store";
import { loadHistory } from "@/lib/history";
import { useSettings, type CoachTabKey } from "@/lib/settings";

interface CoachStep {
  targetId: string;
  title: string;
  body?: string;
  summaryRows?: { name: string; desc: string }[];
  borderRadius?: number;
  padding?: number;
}

export function CoachMarkOverlay() {
  const { pathname } = useLocation();
  const { hydrated, onboardingSeen, languageModalOpen, isCoachSeen, markCoachSeen, strings } =
    useSettings();
  const { status } = useDetector();

  const tab: CoachTabKey = pathname.startsWith("/library")
    ? "library"
    : pathname === "/kignits"
      ? "scales"
      : pathname === "/tuner"
        ? "tuner"
        : pathname === "/history"
          ? "history"
          : "detector";

  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const [historyReady, setHistoryReady] = useState(false);

  useEffect(() => {
    if (tab === "history") {
      setHistoryReady(loadHistory().length > 0);
    } else {
      setHistoryReady(false);
    }
    setStepIdx(0);
    setRect(null);
  }, [tab]);

  const active =
    hydrated &&
    onboardingSeen &&
    !languageModalOpen &&
    !isCoachSeen(tab) &&
    !(tab === "detector" && status !== "idle") &&
    !(tab === "history" && !historyReady) &&
    !pathname.startsWith("/strings");

  const steps: CoachStep[] =
    tab === "detector"
      ? [
          {
            targetId: "kignit-note-ring",
            title: strings.coachDetRingTitle,
            body: strings.coachDetRingBody,
            borderRadius: 124,
            padding: 6,
          },
          {
            targetId: "kignit-actions",
            title: strings.coachDetActionTitle,
            body: strings.coachDetActionBody,
            borderRadius: 28,
            padding: 8,
          },
          {
            targetId: "kignit-floating-dock",
            title: strings.coachDockTitle,
            summaryRows: [
              strings.dockSummaryDetector,
              strings.dockSummaryLibrary,
              strings.dockSummaryScales,
              strings.dockSummaryTuner,
              strings.dockSummaryHistory,
            ],
            borderRadius: 34,
            padding: 6,
          },
          {
            targetId: "kignit-lang-button",
            title: strings.coachLangTitle,
            body: strings.coachLangBody,
            borderRadius: 28,
            padding: 6,
          },
        ]
      : tab === "library"
        ? [
            {
              targetId: "kignit-library-search",
              title: strings.coachLibSearchTitle,
              body: strings.coachLibSearchBody,
              borderRadius: 28,
              padding: 6,
            },
            {
              targetId: "kignit-library-setlists",
              title: strings.coachLibSetlistsTitle,
              body: strings.coachLibSetlistsBody,
              borderRadius: 24,
              padding: 8,
            },
          ]
        : tab === "scales"
          ? [
              {
                targetId: "kignit-tonic-card",
                title: strings.coachRefTonicTitle,
                body: strings.coachRefTonicBody,
                borderRadius: 24,
                padding: 6,
              },
              {
                targetId: "kignit-scale-card-0",
                title: strings.coachRefScaleTitle,
                body: strings.coachRefScaleBody,
                borderRadius: 24,
                padding: 6,
              },
            ]
          : tab === "tuner"
            ? [
                {
                  targetId: "kignit-tuner-gauge",
                  title: strings.coachTunGaugeTitle,
                  body: strings.coachTunGaugeBody,
                  borderRadius: 24,
                  padding: 8,
                },
                {
                  targetId: "kignit-tuner-start",
                  title: strings.coachTunStartTitle,
                  body: strings.coachTunStartBody,
                  borderRadius: 28,
                  padding: 6,
                },
              ]
            : [
                {
                  targetId: "kignit-history-row-0",
                  title: strings.coachHisRowTitle,
                  body: strings.coachHisRowBody,
                  borderRadius: 22,
                  padding: 6,
                },
                {
                  targetId: "kignit-history-clear",
                  title: strings.coachHisClearTitle,
                  body: strings.coachHisClearBody,
                  borderRadius: 20,
                  padding: 6,
                },
              ];

  const currentStep = steps[stepIdx];

  useEffect(() => {
    if (!active || !currentStep) return;

    const measure = () => {
      const el = document.getElementById(currentStep.targetId);
      if (!el) {
        setRect(null);
        return;
      }
      const box = el.getBoundingClientRect();
      const pad = currentStep.padding ?? 8;
      setRect({
        left: box.left - pad,
        top: box.top - pad,
        width: box.width + pad * 2,
        height: box.height + pad * 2,
      });
    };

    const timer = window.setTimeout(measure, 60);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [active, currentStep]);

  if (!active || !currentStep) return null;

  const vw = typeof window !== "undefined" ? window.innerWidth : 400;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;

  let tooltipStyle: React.CSSProperties = { top: 120 };
  if (rect) {
    const bottom = rect.top + rect.height;
    const spaceBelow = vh - bottom;
    const spaceAbove = rect.top;
    if (spaceBelow < 240 && spaceAbove > spaceBelow) {
      tooltipStyle = {
        bottom: Math.max(20, Math.min(vh - 140, vh - rect.top + 14)),
      };
    } else {
      tooltipStyle = {
        top: Math.max(20, Math.min(vh - 240, bottom + 14)),
      };
    }
  }

  const isLast = stepIdx === steps.length - 1;
  const isAm = strings.isAmharic;
  const r = currentStep.borderRadius ?? 28;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Feature walkthrough"
    >
      {/* Spotlight Scrim SVG */}
      <svg className="h-full w-full" width={vw} height={vh}>
        <defs>
          <mask id="coach-mask">
            <rect x="0" y="0" width={vw} height={vh} fill="white" />
            {rect && (
              <rect
                x={rect.left}
                y={rect.top}
                width={rect.width}
                height={rect.height}
                rx={r}
                ry={r}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width={vw}
          height={vh}
          fill="rgba(17, 18, 13, 0.72)"
          mask="url(#coach-mask)"
        />
      </svg>

      {/* Tooltip Card */}
      <div className="fixed inset-x-0 mx-auto max-w-md px-5" style={tooltipStyle}>
        <div
          className="rounded-[22px] p-5 shadow-2xl"
          style={{ backgroundColor: "var(--tip-bg)", color: "var(--tip-ink)" }}
        >
          <h3
            className="font-display text-lg font-extrabold leading-snug"
            style={{ letterSpacing: isAm ? "-0.01em" : "-0.025em" }}
          >
            {currentStep.title}
          </h3>

          {currentStep.body && (
            <p
              className="font-mono-kignit mt-2 text-xs leading-relaxed"
              style={{ color: "var(--tip-mute)" }}
            >
              {currentStep.body}
            </p>
          )}

          {currentStep.summaryRows && (
            <div className="mt-3 space-y-1.5">
              {currentStep.summaryRows.map((row, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 rounded-xl px-3 py-2"
                  style={{ backgroundColor: "var(--row-bg)" }}
                >
                  <span className="font-display text-[13px] font-bold">{row.name}</span>
                  <span
                    className="font-mono-kignit text-right text-[11px]"
                    style={{ color: "var(--tip-mute)" }}
                  >
                    {row.desc}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => markCoachSeen(tab)}
              className="font-mono-kignit text-[11px] font-medium uppercase tracking-[0.14em]"
              style={{ color: "var(--tip-mute)" }}
            >
              {strings.coachSkip.toUpperCase()}
            </button>

            <div className="flex items-center gap-3">
              <span className="font-mono-kignit text-[11px]" style={{ color: "var(--tip-mute)" }}>
                {stepIdx + 1} / {steps.length}
              </span>
              <button
                type="button"
                onClick={() => (isLast ? markCoachSeen(tab) : setStepIdx((i) => i + 1))}
                className="font-display rounded-full px-4 py-2 text-[13px] font-bold transition active:scale-95"
                style={{ backgroundColor: "var(--go-bg)", color: "var(--go-fg)" }}
              >
                {isLast ? strings.coachGotIt : strings.coachNext}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
