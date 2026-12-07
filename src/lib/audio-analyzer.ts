import {
  computeBufferRms,
  K_ANALYSIS_SAMPLE_RATE,
  preprocessAudioForAnalysis,
} from "./audio-preprocessor";
import { matchKignit, yinDetect, type KignitMatch } from "./pitch";

export const MAX_SEGMENT_SECONDS = 120;
export const ANALYSIS_SAMPLE_RATE = K_ANALYSIS_SAMPLE_RATE;

export interface SegmentAnalysisResult {
  histogram: number[];
  matches: KignitMatch[];
  totalNotes: number;
  tuningOffsetSemitones: number;
}

export function computeWaveformPeaks(data: Float32Array, bins = 140): number[] {
  const peaks: number[] = new Array(bins).fill(0);
  if (data.length === 0 || bins <= 0) return peaks;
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

function yieldToMainThread(): Promise<void> {
  return new Promise((r) => setTimeout(r, 12));
}

export function analyzePreprocessedSync(
  segmentData: Float64Array,
  progressOffset = 0,
  onProgress?: (pct: number) => void,
): SegmentAnalysisResult {
  const windowSize = 1024;
  const maxWindows = 450;
  const hist = new Array<number>(12).fill(0);

  if (segmentData.length <= windowSize) {
    onProgress?.(100);
    return {
      histogram: hist,
      matches: matchKignit(hist).slice(0, 5),
      totalNotes: 0,
      tuningOffsetSemitones: 0,
    };
  }

  const hop = Math.max(512, Math.floor((segmentData.length - windowSize) / maxWindows));
  const globalRms = computeBufferRms(segmentData, 0, segmentData.length);
  const rmsGate = Math.max(0.008, globalRms * 0.18);
  const totalWindows = Math.max(1, Math.floor((segmentData.length - windowSize) / hop));
  const windowBuf = new Float64Array(windowSize);
  let lastReportPct = -1;
  const detected: { freq: number; weight: number }[] = [];
  let windowIndex = 0;

  for (let i = 0; i + windowSize < segmentData.length; i += hop) {
    for (let j = 0; j < windowSize; j++) windowBuf[j] = segmentData[i + j];

    const frameRms = computeBufferRms(windowBuf, 0, windowSize);
    if (frameRms >= rmsGate) {
      const yin = yinDetect(windowBuf, ANALYSIS_SAMPLE_RATE, 55, 0.22, 1600);
      if (yin && yin.freq > 60 && yin.freq < 1500) {
        const weight = Math.max(0.15, Math.min(1, 1 - yin.clarity));
        detected.push({ freq: yin.freq, weight });
      }
    }

    if (onProgress) {
      const span = 99 - progressOffset;
      const pct =
        progressOffset +
        Math.max(0, Math.min(span, Math.round((windowIndex / totalWindows) * span)));
      if (pct >= lastReportPct + 3) {
        lastReportPct = pct;
        onProgress(pct);
      }
    }
    windowIndex++;
  }

  let offsetSemitones = 0;
  if (detected.length >= 8) {
    let sumCos = 0,
      sumSin = 0,
      totalW = 0;
    for (const d of detected) {
      const frac = 12 * (Math.log(d.freq / 440) / Math.LN2);
      const angle = 2 * Math.PI * frac;
      sumCos += d.weight * Math.cos(angle);
      sumSin += d.weight * Math.sin(angle);
      totalW += d.weight;
    }
    const resultant = totalW > 0 ? Math.sqrt(sumCos * sumCos + sumSin * sumSin) / totalW : 0;
    if (resultant >= 0.42) {
      offsetSemitones = Math.atan2(sumSin, sumCos) / (2 * Math.PI);
    }
  }

  for (const d of detected) {
    const noteNum = 12 * (Math.log(d.freq / 440) / Math.LN2) + 69 - offsetSemitones;
    const pc = ((Math.round(noteNum) % 12) + 12) % 12;
    hist[pc] += d.weight;
  }

  onProgress?.(100);
  return {
    histogram: hist,
    matches: matchKignit(hist).slice(0, 5),
    totalNotes: detected.length,
    tuningOffsetSemitones: offsetSemitones,
  };
}

export async function analyzeSamplesAsync(
  samples: Float32Array,
  sampleRate: number,
  startPct: number,
  endPct: number,
  onProgress?: (pct: number) => void,
): Promise<SegmentAnalysisResult> {
  const total = samples.length;
  const startSample = Math.floor((Math.max(0, Math.min(100, startPct)) / 100) * total);
  const endSample = Math.floor((Math.max(0, Math.min(100, endPct)) / 100) * total);
  const slice =
    endSample > startSample ? samples.subarray(startSample, endSample) : new Float32Array(0);

  onProgress?.(5);
  await yieldToMainThread();

  const preprocessed = preprocessAudioForAnalysis(slice, sampleRate, ANALYSIS_SAMPLE_RATE);
  onProgress?.(12);
  await yieldToMainThread();

  const windowSize = 1024;
  const maxWindows = 450;
  const hist = new Array<number>(12).fill(0);

  if (preprocessed.length <= windowSize) {
    onProgress?.(100);
    return {
      histogram: hist,
      matches: matchKignit(hist).slice(0, 5),
      totalNotes: 0,
      tuningOffsetSemitones: 0,
    };
  }

  const hop = Math.max(512, Math.floor((preprocessed.length - windowSize) / maxWindows));
  const globalRms = computeBufferRms(preprocessed, 0, preprocessed.length);
  const rmsGate = Math.max(0.008, globalRms * 0.18);
  const totalWindows = Math.max(1, Math.floor((preprocessed.length - windowSize) / hop));
  const windowBuf = new Float64Array(windowSize);
  let lastYield = performance.now();
  const detected: { freq: number; weight: number }[] = [];
  let windowIndex = 0;

  for (let i = 0; i + windowSize < preprocessed.length; i += hop) {
    for (let j = 0; j < windowSize; j++) windowBuf[j] = preprocessed[i + j];

    const frameRms = computeBufferRms(windowBuf, 0, windowSize);
    if (frameRms >= rmsGate) {
      const yin = yinDetect(windowBuf, ANALYSIS_SAMPLE_RATE, 55, 0.22, 1600);
      if (yin && yin.freq > 60 && yin.freq < 1500) {
        const weight = Math.max(0.15, Math.min(1, 1 - yin.clarity));
        detected.push({ freq: yin.freq, weight });
      }
    }

    if (performance.now() - lastYield > 45) {
      const pct = 12 + Math.min(86, Math.round((windowIndex / totalWindows) * 86));
      onProgress?.(pct);
      await yieldToMainThread();
      lastYield = performance.now();
    }
    windowIndex++;
  }

  let offsetSemitones = 0;
  if (detected.length >= 8) {
    let sumCos = 0,
      sumSin = 0,
      totalW = 0;
    for (const d of detected) {
      const frac = 12 * (Math.log(d.freq / 440) / Math.LN2);
      const angle = 2 * Math.PI * frac;
      sumCos += d.weight * Math.cos(angle);
      sumSin += d.weight * Math.sin(angle);
      totalW += d.weight;
    }
    const resultant = totalW > 0 ? Math.sqrt(sumCos * sumCos + sumSin * sumSin) / totalW : 0;
    if (resultant >= 0.42) {
      offsetSemitones = Math.atan2(sumSin, sumCos) / (2 * Math.PI);
    }
  }

  for (const d of detected) {
    const noteNum = 12 * (Math.log(d.freq / 440) / Math.LN2) + 69 - offsetSemitones;
    const pc = ((Math.round(noteNum) % 12) + 12) % 12;
    hist[pc] += d.weight;
  }

  onProgress?.(100);
  return {
    histogram: hist,
    matches: matchKignit(hist).slice(0, 5),
    totalNotes: detected.length,
    tuningOffsetSemitones: offsetSemitones,
  };
}
