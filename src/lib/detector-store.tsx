import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { autoCorrelate, freqToPitchClass, matchKignit, type KignitMatch } from "./pitch";
import { saveEntry, type HistoryEntry } from "./history";

export type DetectorStatus =
  "idle" | "recording" | "loading" | "cropping" | "analyzing" | "done" | "error";

export const MAX_SEGMENT_SECONDS = 120;

function yieldToMainThread(): Promise<void> {
  return new Promise((r) => setTimeout(r, 16));
}

function downsample(data: Float32Array, fromRate: number, toRate: number): Float32Array {
  const ratio = fromRate / toRate;
  const len = Math.floor(data.length / ratio);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(Math.floor((i + 1) * ratio), data.length);
    let sum = 0;
    for (let j = start; j < end; j++) sum += data[j];
    out[i] = end > start ? sum / (end - start) : 0;
  }
  return out;
}

function computePeaks(data: Float32Array, bins = 140): number[] {
  const peaks: number[] = new Array(bins).fill(0);
  if (data.length === 0) return peaks;
  const step = data.length / bins;
  for (let i = 0; i < bins; i++) {
    const s = Math.floor(i * step);
    const e = Math.min(data.length, Math.floor((i + 1) * step));
    let peak = 0;
    for (let j = s; j < e; j++) {
      const a = Math.abs(data[j]);
      if (a > peak) peak = a;
    }
    peaks[i] = peak;
  }
  return peaks;
}

interface DetectorContextValue {
  status: DetectorStatus;
  error: string | null;
  histogram: number[];
  matches: KignitMatch[];
  elapsed: number;
  progress: number;
  liveLevel: number;
  liveFreq: number;
  segmentStart: number;
  segmentEnd: number;
  fileName: string;
  fileDuration: number;
  selectedDuration: number;
  waveformPeaks: number[];
  pendingEntry: Omit<HistoryEntry, "id" | "timestamp" | "name"> | null;
  entryName: string;
  savedFlash: boolean;
  setEntryName: (v: string) => void;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  stopIfRecording: () => void;
  loadFile: (file: File) => Promise<void>;
  handleStartChange: (value: number) => void;
  handleEndChange: (value: number) => void;
  resetCrop: () => void;
  analyzeSegment: () => Promise<void>;
  handleSaveEntry: () => void;
  backToCrop: () => void;
}

const DetectorContext = createContext<DetectorContextValue | null>(null);

export function DetectorProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<DetectorStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [histogram, setHistogram] = useState<number[]>(() => new Array(12).fill(0));
  const [matches, setMatches] = useState<KignitMatch[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [progress, setProgress] = useState(0);
  const [liveLevel, setLiveLevel] = useState(0);
  const [liveFreq, setLiveFreq] = useState(0);

  const [segmentStart, setSegmentStart] = useState(0);
  const [segmentEnd, setSegmentEnd] = useState(100);
  const [fileName, setFileName] = useState("");
  const [fileDuration, setFileDuration] = useState(0);
  const [selectedDuration, setSelectedDuration] = useState(0);
  const [waveformPeaks, setWaveformPeaks] = useState<number[]>([]);

  const [pendingEntry, setPendingEntry] = useState<Omit<
    HistoryEntry,
    "id" | "timestamp" | "name"
  > | null>(null);
  const [entryName, setEntryName] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const histRef = useRef<number[]>(new Array(12).fill(0));
  const startTimeRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);
  const statusRef = useRef<DetectorStatus>("idle");
  const audioDataRef = useRef<Float32Array | null>(null);
  const sampleRateRef = useRef<number>(0);
  const savedFlashTimerRef = useRef<number | null>(null);

  statusRef.current = status;

  const cleanupMic = useCallback(() => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null;
    streamRef.current = null;
    rafRef.current = null;
  }, []);

  useEffect(() => () => cleanupMic(), [cleanupMic]);

  const startRecording = useCallback(async () => {
    setError(null);
    setMatches([]);
    setPendingEntry(null);
    setSavedFlash(false);
    histRef.current = new Array(12).fill(0);
    setHistogram([...histRef.current]);
    setLiveLevel(0);
    setLiveFreq(0);
    setElapsed(0);
    elapsedRef.current = 0;

    let ctx: AudioContext | null = null;
    try {
      // Create & resume AudioContext synchronously inside user click for iOS Safari.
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
      audioCtxRef.current = ctx;

      if (ctx.state === "suspended") {
        await ctx.resume().catch(() => {});
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);
      setStatus("recording");
      statusRef.current = "recording";
      startTimeRef.current = performance.now();

      const tick = () => {
        if (!audioCtxRef.current) return;
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        setLiveLevel(Math.sqrt(sum / buf.length));
        const freq = autoCorrelate(buf, ctx!.sampleRate);
        setLiveFreq(freq);
        if (freq > 60 && freq < 1500) {
          const pc = freqToPitchClass(freq);
          histRef.current[pc] += 1;
          setHistogram([...histRef.current]);
        }
        const secs = (performance.now() - startTimeRef.current) / 1000;
        elapsedRef.current = secs;
        setElapsed(secs);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      ctx?.close().catch(() => {});
      cleanupMic();
      setError(e instanceof Error ? e.message : "Microphone access failed");
      setStatus("error");
    }
  }, [cleanupMic]);

  const stopRecording = useCallback(() => {
    cleanupMic();
    setStatus("analyzing");
    const results = matchKignit(histRef.current).slice(0, 5);
    const totalNotes = histRef.current.reduce((s, v) => s + v, 0);
    setMatches(results);
    setStatus("done");
    statusRef.current = "done";
    setPendingEntry({
      method: "mic",
      duration: elapsedRef.current,
      matches: results,
      histogram: [...histRef.current],
      totalNotes,
    });
    setEntryName("");
    setSavedFlash(false);
  }, [cleanupMic]);

  const stopIfRecording = useCallback(() => {
    if (statusRef.current === "recording") {
      stopRecording();
    }
  }, [stopRecording]);

  const loadFile = useCallback(async (file: File) => {
    setError(null);
    setMatches([]);
    setPendingEntry(null);
    setSavedFlash(false);
    setFileName(file.name);
    setStatus("loading");

    let ctx: AudioContext | null = null;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
      const arrayBuf = await file.arrayBuffer();
      const audioBuf = await ctx.decodeAudioData(arrayBuf);
      ctx.close().catch(() => {});

      const data = audioBuf.getChannelData(0);
      const sr = audioBuf.sampleRate;
      const duration = data.length / sr;
      audioDataRef.current = data;
      sampleRateRef.current = sr;
      setFileDuration(duration);
      setWaveformPeaks(computePeaks(data, 140));

      const initialEnd = duration > 0 ? Math.min(100, (MAX_SEGMENT_SECONDS / duration) * 100) : 100;
      setSegmentStart(0);
      setSegmentEnd(initialEnd);
      setSelectedDuration(Math.min(duration, MAX_SEGMENT_SECONDS));
      histRef.current = new Array(12).fill(0);
      setHistogram([...histRef.current]);
      setStatus("cropping");
    } catch (e) {
      ctx?.close().catch(() => {});
      setError(e instanceof Error ? e.message : "Could not decode audio");
      setStatus("error");
    }
  }, []);

  const handleStartChange = useCallback(
    (value: number) => {
      if (fileDuration <= 0) return;
      const maxEnd = Math.min(100, value + (MAX_SEGMENT_SECONDS / fileDuration) * 100);
      const newEnd = Math.min(segmentEnd, maxEnd);
      const newStart = Math.min(value, newEnd - 0.5);
      setSegmentStart(newStart);
      setSegmentEnd(newEnd);
      setSelectedDuration(((newEnd - newStart) / 100) * fileDuration);
    },
    [fileDuration, segmentEnd],
  );

  const handleEndChange = useCallback(
    (value: number) => {
      if (fileDuration <= 0) return;
      const minStart = Math.max(0, value - (MAX_SEGMENT_SECONDS / fileDuration) * 100);
      const newStart = Math.max(segmentStart, minStart);
      const newEnd = Math.max(value, newStart + 0.5);
      setSegmentStart(newStart);
      setSegmentEnd(newEnd);
      setSelectedDuration(((newEnd - newStart) / 100) * fileDuration);
    },
    [fileDuration, segmentStart],
  );

  const resetCrop = useCallback(() => {
    const initialEnd =
      fileDuration > 0 ? Math.min(100, (MAX_SEGMENT_SECONDS / fileDuration) * 100) : 100;
    setSegmentStart(0);
    setSegmentEnd(initialEnd);
    setSelectedDuration(Math.min(fileDuration, MAX_SEGMENT_SECONDS));
  }, [fileDuration]);

  const analyzeSegment = useCallback(async () => {
    const data = audioDataRef.current;
    if (!data) return;

    setError(null);
    setMatches([]);
    histRef.current = new Array(12).fill(0);
    setProgress(0);
    setStatus("analyzing");

    const sr = sampleRateRef.current;
    const totalSamples = data.length;
    const startSample = Math.floor((segmentStart / 100) * totalSamples);
    const endSample = Math.floor((segmentEnd / 100) * totalSamples);
    const segmentData = downsample(data.slice(startSample, endSample), sr, 4000);
    const analysisSr = 4000;

    const windowSize = 1024;
    const hop = 256;
    const totalWindows = Math.max(1, Math.floor((segmentData.length - windowSize) / hop));
    let lastYield = performance.now();

    for (let i = 0; i + windowSize < segmentData.length; i += hop) {
      const slice = segmentData.slice(i, i + windowSize);
      const freq = autoCorrelate(slice, analysisSr);
      if (freq > 60 && freq < 1500) {
        const pc = freqToPitchClass(freq);
        histRef.current[pc] += 1;
      }
      const windowIndex = Math.floor(i / hop);
      if (performance.now() - lastYield > 100) {
        setProgress(Math.round((windowIndex / totalWindows) * 100));
        await yieldToMainThread();
        lastYield = performance.now();
      }
    }

    setHistogram([...histRef.current]);
    const results = matchKignit(histRef.current).slice(0, 5);
    setMatches(results);
    setStatus("done");
    setPendingEntry({
      method: "file",
      fileName,
      duration: selectedDuration,
      matches: results,
      histogram: [...histRef.current],
      totalNotes: histRef.current.reduce((s, v) => s + v, 0),
    });
    setEntryName("");
    setSavedFlash(false);
  }, [fileName, segmentEnd, segmentStart, selectedDuration]);

  const handleSaveEntry = useCallback(() => {
    if (!pendingEntry) return;
    saveEntry({
      ...pendingEntry,
      name: entryName.trim() || undefined,
    });
    setPendingEntry(null);
    setEntryName("");
    setSavedFlash(true);
    if (savedFlashTimerRef.current) window.clearTimeout(savedFlashTimerRef.current);
    savedFlashTimerRef.current = window.setTimeout(() => setSavedFlash(false), 3000);
  }, [entryName, pendingEntry]);

  const backToCrop = useCallback(() => {
    setStatus("cropping");
  }, []);

  return (
    <DetectorContext.Provider
      value={{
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
        pendingEntry,
        entryName,
        savedFlash,
        setEntryName,
        startRecording,
        stopRecording,
        stopIfRecording,
        loadFile,
        handleStartChange,
        handleEndChange,
        resetCrop,
        analyzeSegment,
        handleSaveEntry,
        backToCrop,
      }}
    >
      {children}
    </DetectorContext.Provider>
  );
}

export function useDetector(): DetectorContextValue {
  const ctx = useContext(DetectorContext);
  if (!ctx) throw new Error("useDetector must be used inside DetectorProvider");
  return ctx;
}
