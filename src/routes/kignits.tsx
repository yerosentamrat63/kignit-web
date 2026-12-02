import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { KignitHeader } from "@/components/KignitHeader";
import { CollapsibleTipBanner } from "@/components/KignitNotice";
import {
  getLocalizedKignitDescription,
  getLocalizedKignitName,
  KIGNITS,
  scaleIntervals,
  scaleNotes,
} from "@/lib/pitch";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/kignits")({
  head: () => ({
    meta: [
      { title: "Kignit Reference (ቅኝቶች) — Kignit" },
      {
        name: "description",
        content:
          "Reference guide for Ethiopian kignits: Tizita, Bati, Ambassel, Anchihoye — scales, intervals, and descriptions.",
      },
    ],
  }),
  component: KignitsPage,
});

function KignitsPage() {
  const { strings } = useSettings();
  const [tonic, setTonic] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  const isAm = strings.isAmharic;
  const notes = strings.pitchNames;

  return (
    <div
      className="mx-auto max-w-xl px-5"
      style={{
        paddingTop: "calc(20px + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(112px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <KignitHeader
        eyebrow={strings.refEyebrow}
        titleA={strings.refTitleA}
        titleB={strings.refTitleB}
        lead={strings.refLead}
      />

      <div className="mt-5">
        {/* Collapsible Tonic selector */}
        <button
          type="button"
          id="kignit-tonic-card"
          onClick={() => setPickerOpen((o) => !o)}
          aria-expanded={pickerOpen}
          className="kignit-card flex w-full items-center justify-between rounded-[22px] px-[18px] py-3.5 text-left transition hover:bg-[var(--card2)]"
        >
          <div>
            <div
              className="font-mono-kignit text-[10.5px] font-medium uppercase text-[var(--mute)]"
              style={{ letterSpacing: isAm ? "0.04em" : "0.14em" }}
            >
              {strings.tonicLabel.toUpperCase()}
            </div>
            <div
              className="kignit-big-num mt-1.5 text-[34px] font-extrabold leading-none text-[var(--ink)]"
              style={{ letterSpacing: isAm ? "-0.01em" : "-0.04em" }}
            >
              {notes[tonic]}
            </div>
          </div>

          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--mute)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform duration-200 ${pickerOpen ? "rotate-180" : ""}`}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {pickerOpen && (
          <div className="kignit-card mt-2 grid grid-cols-6 gap-1.5 rounded-[22px] p-3">
            {notes.map((n, idx) => {
              const selected = idx === tonic;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTonic(idx);
                    setPickerOpen(false);
                  }}
                  className="font-display flex h-12 items-center justify-center rounded-[14px] text-base font-semibold transition active:scale-95"
                  style={{
                    backgroundColor: selected ? "var(--acc)" : "var(--chip)",
                    color: selected ? "var(--on-acc)" : "var(--ink)",
                    border: selected ? "1px solid var(--acc)" : "1px solid var(--chip-border)",
                  }}
                >
                  {n}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 6 Kignit Cards */}
      <ul className="mt-4 space-y-3.5">
        {KIGNITS.map((k, kIdx) => {
          const intervals = scaleIntervals(k);
          const scale = scaleNotes(k, tonic, isAm);

          return (
            <li
              key={k.name}
              id={kIdx === 0 ? "kignit-scale-card-0" : undefined}
              className="kignit-card rounded-[22px] p-[18px]"
            >
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <h2
                  className="font-display text-xl font-bold text-[var(--ink)]"
                  style={{ letterSpacing: isAm ? "-0.01em" : "-0.025em" }}
                >
                  {getLocalizedKignitName(k, isAm)}
                </h2>
                {!isAm && (
                  <span className="font-mono-kignit text-[13.5px] font-medium text-[var(--acc)]">
                    {k.amharic}
                  </span>
                )}
              </div>

              <p className="font-mono-kignit mt-2 text-[12.5px] leading-[1.55] text-[var(--mute)]">
                {getLocalizedKignitDescription(k, isAm)}
              </p>

              <div className="mt-3.5">
                <p
                  className="font-mono-kignit text-[10px] font-medium uppercase text-[var(--mute)]"
                  style={{ letterSpacing: isAm ? "0.03em" : "0.12em" }}
                >
                  {`${strings.scaleWord} · ${intervals.join(" – ")} ${strings.semitonesWord}`.toUpperCase()}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {scale.map((n, idx) => (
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

                {/* 12-note Chromatic Strip */}
                <div className="mt-3 grid grid-cols-12 gap-1">
                  {notes.map((n, idx) => {
                    const inScale = k.profile[(idx - tonic + 12) % 12] > 0;
                    return (
                      <div
                        key={idx}
                        className="font-mono-kignit flex h-6 items-center justify-center rounded-md text-[9.5px]"
                        style={{
                          backgroundColor: inScale ? "var(--chip-tint)" : "transparent",
                          color: inScale ? "var(--ink)" : "var(--dim)",
                          fontWeight: inScale ? 700 : 400,
                        }}
                      >
                        {n}
                      </div>
                    );
                  })}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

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
              <path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.7.6 1 1.3 1 2.3h6c0-1 .3-1.7 1-2.3A7 7 0 0 0 12 2z" />
            </svg>
          }
          title={strings.refTipTitle}
          body={strings.refTip}
        />
      </div>
    </div>
  );
}
