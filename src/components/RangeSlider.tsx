import { useCallback, useEffect, useRef } from "react";

interface RangeSliderProps {
  min: number;
  max: number;
  step: number;
  start: number;
  end: number;
  maxSeconds?: number;
  onStartChange: (v: number) => void;
  onEndChange: (v: number) => void;
}

export function RangeSlider({
  min,
  max,
  step,
  start,
  end,
  maxSeconds,
  onStartChange,
  onEndChange,
}: RangeSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef<"start" | "end" | null>(null);
  const lastEvent = useRef<PointerEvent | null>(null);
  const rafId = useRef<number | null>(null);

  const valueFromClient = useCallback(
    (clientX: number) => {
      const track = trackRef.current;
      if (!track) return 0;
      const rect = track.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const steps = Math.round((pct * (max - min)) / step);
      return Math.round((min + steps * step) * 10) / 10;
    },
    [min, max, step],
  );

  const onPointer = useCallback((e: React.PointerEvent) => {
    const thumb = (e.target as HTMLElement).closest("[data-thumb]") as HTMLElement | null;
    if (!thumb) return;
    dragging.current = thumb.dataset.thumb as "start" | "end";
    thumb.setPointerCapture(e.pointerId);
    e.preventDefault();
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      lastEvent.current = e;
      if (rafId.current != null) return;
      rafId.current = requestAnimationFrame(() => {
        rafId.current = null;
        const ev = lastEvent.current;
        if (!ev || !dragging.current || !trackRef.current) return;
        const v = valueFromClient(ev.clientX);
        if (dragging.current === "start") onStartChange(v);
        else onEndChange(v);
      });
    };
    const onUp = () => {
      dragging.current = null;
      if (rafId.current != null) cancelAnimationFrame(rafId.current);
      rafId.current = null;
      lastEvent.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (rafId.current != null) cancelAnimationFrame(rafId.current);
    };
  }, [valueFromClient, onStartChange, onEndChange]);

  const startPct = ((start - min) / (max - min)) * 100;
  const endPct = ((end - min) / (max - min)) * 100;
  const totalSec = maxSeconds ?? 60;

  return (
    <div className="flex items-center gap-3">
      <span className="font-mono-kignit w-11 text-right text-[11px] font-medium text-[var(--mute)]">
        {((start / 100) * totalSec).toFixed(1)}s
      </span>
      <div
        ref={trackRef}
        className="relative h-10 flex-1 cursor-pointer touch-none select-none"
        onPointerDown={onPointer}
      >
        <div
          className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full"
          style={{ backgroundColor: "var(--track)" }}
        />
        <div
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full"
          style={{
            left: `${startPct}%`,
            right: `${100 - endPct}%`,
            backgroundColor: "var(--acc)",
            opacity: 0.55,
          }}
        />
        <div
          data-thumb="start"
          aria-label="Segment start"
          className="absolute top-1/2 z-10 flex h-8 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-md border-2 shadow-sm active:cursor-grabbing"
          style={{
            left: `${startPct}%`,
            backgroundColor: "var(--ring)",
            borderColor: "var(--acc)",
          }}
        >
          <span className="h-3.5 w-0.5 rounded-full" style={{ backgroundColor: "var(--acc)" }} />
        </div>
        <div
          data-thumb="end"
          aria-label="Segment end"
          className="absolute top-1/2 z-10 flex h-8 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-md border-2 shadow-sm active:cursor-grabbing"
          style={{
            left: `${endPct}%`,
            backgroundColor: "var(--ring)",
            borderColor: "var(--acc)",
          }}
        >
          <span className="h-3.5 w-0.5 rounded-full" style={{ backgroundColor: "var(--acc)" }} />
        </div>
      </div>
      <span className="font-mono-kignit w-11 text-[11px] font-medium text-[var(--mute)]">
        {((end / 100) * totalSec).toFixed(1)}s
      </span>
    </div>
  );
}
