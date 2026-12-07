import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { analyzeSamplesAsync, computeWaveformPeaks, MAX_SEGMENT_SECONDS } from "./audio-analyzer";
import { autoCorrelate, freqToPitchClass, matchKignit, type KignitMatch } from "./pitch";
import { saveEntry, type HistoryEntry } from "./history";

export type DetectorStatus =
  "idle" | "recording" | "loading" | "cropping" | "analyzing" | "done" | "error";

export { MAX_SEGMENT_SECONDS };

export interface SegmentForStrings {
  samples: Float32Array;
  sampleRate: number;
  fileName: string;
  rangeLabel: string;
  knownMatch?: KignitMatch;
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
  isFileResult: boolean;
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
  getSelectedAudioForStrings: () => SegmentForStrings | null;
}

const DetectorContext = createContext<DetectorContextValue | null>(null);

function formatSec(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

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
  const [isFileResult, setIsFileResult] = useState(false);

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
    setIsFileResult(false);
    setFileName("");
    setWaveformPeaks([]);
    audioDataRef.current = null;
    histRef.current = new Array(12).fill(0);
    setHistogram([...histRef.current]);
    setLiveLevel(0);
    setLiveFreq(0);
    setElapsed(0);
    elapsedRef.current = 0;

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
    const totalNotes = histRef.current.reduce((s, v) => s + Math.round(v), 0);
    setMatches(results);
    setIsFileResult(false);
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
    setIsFileResult(false);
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

      // Mix all channels down to mono for balanced L/R instrument capture.
      const len = audioBuf.length;
      const chCount = audioBuf.numberOfChannels;
      const mono = new Float32Array(len);
      if (chCount === 1) {
        mono.set(audioBuf.getChannelData(0));
      } else {
        for (let c = 0; c < chCount; c++) {
          const ch = audioBuf.getChannelData(c);
          for (let i = 0; i < len; i++) mono[i] += ch[i] / chCount;
        }
      }

      const sr = audioBuf.sampleRate;
      const duration = len / sr;
      audioDataRef.current = mono;
      sampleRateRef.current = sr;
      setFileDuration(duration);
      setWaveformPeaks(computeWaveformPeaks(mono, 140));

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

    try {
      const result = await analyzeSamplesAsync(
        data,
        sampleRateRef.current,
        segmentStart,
        segmentEnd,
        setProgress,
      );
      histRef.current = [...result.histogram];
      setHistogram(result.histogram);
      setMatches(result.matches);
      setIsFileResult(true);
      setStatus("done");
      setPendingEntry({
        method: "file",
        fileName,
        duration: selectedDuration,
        matches: result.matches,
        histogram: result.histogram,
        totalNotes: result.totalNotes,
      });
      setEntryName("");
      setSavedFlash(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
      setStatus("error");
    }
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

  const getSelectedAudioForStrings = useCallback((): SegmentForStrings | null => {
    const data = audioDataRef.current;
    if (!data) return null;
    const startIdx = Math.floor((Math.max(0, Math.min(100, segmentStart)) / 100) * data.length);
    const endIdx = Math.floor((Math.max(0, Math.min(100, segmentEnd)) / 100) * data.length);
    const segSamples = endIdx > startIdx ? data.slice(startIdx, endIdx) : data.slice();
    const sSec = (segmentStart / 100) * fileDuration;
    const eSec = (segmentEnd / 100) * fileDuration;
    return {
      samples: segSamples,
      sampleRate: sampleRateRef.current || 16000,
      fileName: fileName || "Mezmur",
      rangeLabel: `${formatSec(sSec)} – ${formatSec(eSec)} (${formatSec(selectedDuration)})`,
      knownMatch: matches.length > 0 ? matches[0] : undefined,
    };
  }, [fileDuration, fileName, matches, segmentEnd, segmentStart, selectedDuration]);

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
        isFileResult,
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
        getSelectedAudioForStrings,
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
