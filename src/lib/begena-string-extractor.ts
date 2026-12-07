import { ANALYSIS_SAMPLE_RATE, analyzePreprocessedSync } from "./audio-analyzer";
import {
  applyHighPassFilter,
  computeBufferRms,
  preprocessAudioForAnalysis,
} from "./audio-preprocessor";
import type { BegenaSongInput } from "./begena-library";
import {
  KIGNITS,
  scaleDegrees,
  type KignitId,
  type KignitMatch,
  type KignitTemplate,
} from "./pitch";

export type BegenaStringOrdering = "traditionalBegena" | "ascendingScale";

export interface ExtractedStringPluck {
  timeSeconds: number;
  freq: number;
  pitchClass: number;
  stringNumber: number; // 1..5
  confidence: number;
  isDirib: boolean;
}

export interface ExtractedStringLine {
  chunks: string[];
  confidence: number;
  isUncertain: boolean;
}

export interface StringExtractionResult {
  kignitMatch: KignitMatch;
  plucks: ExtractedStringPluck[];
  lines: ExtractedStringLine[];
  timelineGrid: boolean[][];
  overallConfidence: number;
  durationSeconds: number;
  ordering: BegenaStringOrdering;
}

export function mapKignitIdToLibraryId(id: KignitId): string {
  switch (id) {
    case "tizitaMajor":
    case "tizitaMinor":
      return "tizita";
    case "batiMajor":
    case "batiMinor":
      return "bati";
    case "ambassel":
      return "ambassel";
    case "anchihoye":
      return "anchihoye";
  }
}

export function resultToBegenaSongInput(
  res: StringExtractionResult,
  title: string,
): BegenaSongInput {
  const cleanTitle = title.trim() || "Extracted Mezmur";
  return {
    id: `custom-${Date.now()}`,
    title: cleanTitle,
    titleEn: cleanTitle,
    zemari: "",
    zemariEn: "",
    kignit: mapKignitIdToLibraryId(res.kignitMatch.kignit.id),
    level: 1,
    book: "",
    page: 1,
    strings: res.lines.map((l) => l.chunks),
    lyrics: [],
  };
}

function applyBegenaOnsetBand(input: Float64Array, sampleRate: number): Float64Array {
  const tmp = new Float64Array(input);
  applyHighPassFilter(tmp, sampleRate, 90);

  const out = new Float64Array(tmp.length);
  const cutoffHz = 450;
  if (tmp.length === 0 || cutoffHz >= sampleRate * 0.45) {
    out.set(tmp);
    return out;
  }
  const omega = (2 * Math.PI * cutoffHz) / sampleRate;
  const cosW = Math.cos(omega);
  const sinW = Math.sin(omega);
  const alpha = sinW / Math.SQRT2;
  const a0 = 1 + alpha;
  const b0 = ((1 - cosW) * 0.5) / a0;
  const b1 = (1 - cosW) / a0;
  const b2 = b0;
  const a1 = (-2 * cosW) / a0;
  const a2 = (1 - alpha) / a0;

  let z1 = 0,
    z2 = 0;
  for (let i = 0; i < tmp.length; i++) {
    const x = tmp[i];
    const y = b0 * x + z1;
    z1 = b1 * x - a1 * y + z2;
    z2 = b2 * x - a2 * y;
    out[i] = y;
  }
  return out;
}

interface OnsetCandidate {
  sampleIndex: number;
  rms: number;
}

function detectPluckOnsets(signal: Float64Array, sampleRate: number): OnsetCandidate[] {
  const hop = Math.max(1, Math.round(sampleRate * 0.01));
  const win = Math.max(hop, Math.round(sampleRate * 0.02));
  if (signal.length <= win) return [];

  const frameCount = Math.floor((signal.length - win) / hop);
  if (frameCount < 3) return [];

  const rms = new Float64Array(frameCount);
  for (let f = 0; f < frameCount; f++) {
    rms[f] = computeBufferRms(signal, f * hop, win);
  }

  const flux = new Float64Array(frameCount);
  for (let f = 1; f < frameCount; f++) {
    const diff = rms[f] - rms[f - 1];
    flux[f] = diff > 0 ? diff : 0;
  }

  const globalRms = computeBufferRms(signal, 0, signal.length);
  const minEnergy = Math.max(0.015, globalRms * 0.22);
  const refractoryFrames = Math.max(5, Math.round((0.115 * sampleRate) / hop));
  const onsets: OnsetCandidate[] = [];
  let lastOnsetFrame = -refractoryFrames;

  for (let f = 1; f < frameCount - 1; f++) {
    if (f - lastOnsetFrame < refractoryFrames) continue;
    if (rms[f] < minEnergy && rms[f + 1] < minEnergy) continue;

    const lo = Math.max(0, f - 15);
    const hi = Math.min(frameCount, f + 16);
    let sumFlux = 0;
    for (let k = lo; k < hi; k++) sumFlux += flux[k];
    const avgFlux = sumFlux / Math.max(1, hi - lo);
    const thresh = avgFlux * 1.35 + Math.max(0.005, globalRms * 0.03);

    if (flux[f] >= thresh && flux[f] >= flux[f - 1] && flux[f] >= flux[f + 1]) {
      onsets.push({ sampleIndex: f * hop, rms: rms[f] });
      lastOnsetFrame = f;
    }
  }

  if (onsets.length < 3) {
    const fallbackStep = Math.max(1, Math.round(sampleRate * 0.25));
    const fallback: OnsetCandidate[] = [];
    for (let s = 0; s + win < signal.length; s += fallbackStep) {
      const r = computeBufferRms(signal, s, win);
      if (r >= minEnergy) fallback.push({ sampleIndex: s, rms: r });
    }
    if (fallback.length > onsets.length) return fallback;
  }

  return onsets;
}

function goertzelMag(windowedBuf: Float64Array, sampleRate: number, freq: number): number {
  if (freq <= 0 || freq >= sampleRate * 0.48) return 0;
  const w0 = (2 * Math.PI * freq) / sampleRate;
  const coeff = 2 * Math.cos(w0);
  let s1 = 0,
    s2 = 0;
  for (let i = 0; i < windowedBuf.length; i++) {
    const s0 = windowedBuf[i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  const power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
  return power > 0 ? Math.sqrt(power) : 0;
}

function buildHannWindow(length: number): Float64Array {
  const win = new Float64Array(length);
  for (let i = 0; i < length; i++) {
    win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (length - 1));
  }
  return win;
}

function mapDegreeIndexToString(degreeIndex: number, ordering: BegenaStringOrdering): number {
  const traditionalMap = [2, 3, 1, 5, 4];
  const idx = Math.max(0, Math.min(4, degreeIndex));
  return ordering === "traditionalBegena" ? traditionalMap[idx] : idx + 1;
}

interface StringCandidate {
  degIndex: number;
  pitchClass: number;
  baseFreq: number;
}

function buildClusterCandidates(
  kignit: KignitTemplate,
  tonic: number,
  offsetSemitones: number,
  tonicOctave: number,
  wrapUpperFifthSixthDown: boolean,
): StringCandidate[] {
  const degrees = scaleDegrees(kignit);
  const out: StringCandidate[] = [];
  const tonicMidi = (tonicOctave + 1) * 12 + tonic;
  for (let degIdx = 0; degIdx < degrees.length; degIdx++) {
    const deg = degrees[degIdx];
    const shift = wrapUpperFifthSixthDown && deg >= 6 ? deg - 12 : deg;
    const midi = tonicMidi + shift + offsetSemitones;
    const hz = 440 * Math.pow(2, (midi - 69) / 12);
    if (hz < 78 || hz > 480) continue;
    out.push({
      degIndex: degIdx,
      pitchClass: (tonic + deg) % 12,
      baseFreq: hz,
    });
  }
  return out;
}

function chooseCompactInstrumentCluster(
  signal: Float64Array,
  sampleRate: number,
  kignit: KignitTemplate,
  tonic: number,
  offsetSemitones: number,
  onsets: OnsetCandidate[],
): StringCandidate[] {
  const clusters: { cands: StringCandidate[]; isBass: boolean }[] = [];
  for (const oct of [2, 3, 4]) {
    for (const wrap of [true, false]) {
      const cands = buildClusterCandidates(kignit, tonic, offsetSemitones, oct, wrap);
      if (cands.length === 5) {
        const avgHz = cands.reduce((s, c) => s + c.baseFreq, 0) / 5;
        if (avgHz >= 95 && avgHz <= 420) {
          clusters.push({ cands, isBass: oct <= 3 });
        }
      }
    }
  }

  if (clusters.length === 0) {
    return buildClusterCandidates(kignit, tonic, offsetSemitones, 3, true);
  }

  const winLen = 1024;
  if (signal.length < winLen || onsets.length === 0) {
    return clusters[0].cands;
  }

  const hann = buildHannWindow(winLen);
  const wBuf = new Float64Array(winLen);
  const sampleCount = Math.min(16, onsets.length);
  const step = Math.max(1, Math.floor(onsets.length / sampleCount));
  const scores = new Float64Array(clusters.length);

  for (let idx = 0; idx < onsets.length; idx += step) {
    const start = Math.min(
      signal.length - winLen,
      onsets[idx].sampleIndex + Math.round(sampleRate * 0.028),
    );
    if (start < 0) continue;
    for (let j = 0; j < winLen; j++) wBuf[j] = signal[start + j] * hann[j];
    for (let ci = 0; ci < clusters.length; ci++) {
      let bestC = 0;
      for (const c of clusters[ci].cands) {
        const comb =
          goertzelMag(wBuf, sampleRate, c.baseFreq) +
          0.55 * goertzelMag(wBuf, sampleRate, c.baseFreq * 2);
        if (comb > bestC) bestC = comb;
      }
      scores[ci] += bestC;
    }
  }

  let bestBassIdx = -1;
  let bestBassScore = -1;
  let bestOverallIdx = 0;
  let bestOverallScore = -1;
  for (let ci = 0; ci < clusters.length; ci++) {
    if (scores[ci] > bestOverallScore) {
      bestOverallScore = scores[ci];
      bestOverallIdx = ci;
    }
    const freqs = clusters[ci].cands.map((c) => c.baseFreq);
    const minF = Math.min(...freqs);
    const maxF = Math.max(...freqs);
    if (clusters[ci].isBass && minF >= 85 && maxF <= 265) {
      if (scores[ci] > bestBassScore) {
        bestBassScore = scores[ci];
        bestBassIdx = ci;
      }
    }
  }

  if (bestBassIdx >= 0 && bestBassScore * 1.35 >= bestOverallScore) {
    return clusters[bestBassIdx].cands;
  }
  return clusters[bestOverallIdx].cands;
}

function groupPlucksIntoLines(plucks: ExtractedStringPluck[]): ExtractedStringLine[] {
  if (plucks.length === 0) return [];

  const lines: ExtractedStringLine[] = [];
  let currentLineChunks: string[] = [];
  let currentLineConfs: number[] = [];
  let buffer = "";
  let prevTime: number | null = null;

  const flushChunk = () => {
    if (!buffer) return;
    currentLineChunks.push(buffer);
    buffer = "";
  };

  const flushLine = () => {
    flushChunk();
    if (currentLineChunks.length === 0) return;
    const avgConf =
      currentLineConfs.length === 0
        ? 0
        : currentLineConfs.reduce((a, b) => a + b, 0) / currentLineConfs.length;
    lines.push({
      chunks: [...currentLineChunks],
      confidence: avgConf,
      isUncertain: avgConf < 0.62,
    });
    currentLineChunks = [];
    currentLineConfs = [];
  };

  for (const pluck of plucks) {
    const dt = prevTime == null ? 0 : pluck.timeSeconds - prevTime;
    if (prevTime != null) {
      if (dt >= 0.72) {
        flushLine();
      } else if (dt >= 0.36 || buffer.length >= 6) {
        flushChunk();
        if (currentLineChunks.length >= 5) flushLine();
      }
    }
    buffer += String(pluck.stringNumber);
    currentLineConfs.push(pluck.confidence);
    prevTime = pluck.timeSeconds;
  }

  flushLine();
  return lines;
}

function yieldToMainThread(): Promise<void> {
  return new Promise((r) => setTimeout(r, 12));
}

export async function extractBegenaStringsAsync(params: {
  samples: Float32Array;
  sampleRate: number;
  knownMatch?: KignitMatch | null;
  ordering?: BegenaStringOrdering;
  onProgress?: (stage: "separating" | "detecting" | "building", pct: number) => void;
  isCancelled?: () => boolean;
}): Promise<StringExtractionResult> {
  const {
    samples,
    sampleRate,
    knownMatch,
    ordering = "traditionalBegena",
    onProgress,
    isCancelled,
  } = params;

  onProgress?.("separating", 12);
  await yieldToMainThread();
  if (isCancelled?.()) throw new Error("Cancelled");

  const preprocessed = preprocessAudioForAnalysis(samples, sampleRate, ANALYSIS_SAMPLE_RATE);
  const durationSeconds = preprocessed.length / ANALYSIS_SAMPLE_RATE;

  if (preprocessed.length < 2048) {
    const fallbackMatch = knownMatch ?? { kignit: KIGNITS[0], tonic: 0, score: 0 };
    onProgress?.("building", 100);
    return {
      kignitMatch: fallbackMatch,
      plucks: [],
      lines: [],
      timelineGrid: Array.from({ length: 5 }, () => new Array(24).fill(false)),
      overallConfidence: 0,
      durationSeconds,
      ordering,
    };
  }

  onProgress?.("separating", 20);
  await yieldToMainThread();
  if (isCancelled?.()) throw new Error("Cancelled");

  const analysisRes = analyzePreprocessedSync(preprocessed);
  const resolvedMatch = knownMatch ??
    analysisRes.matches[0] ?? { kignit: KIGNITS[0], tonic: 0, score: 0 };
  const tuningOffset = analysisRes.tuningOffsetSemitones;

  const onsetBand = applyBegenaOnsetBand(preprocessed, ANALYSIS_SAMPLE_RATE);
  onProgress?.("separating", 40);
  await yieldToMainThread();
  if (isCancelled?.()) throw new Error("Cancelled");

  onProgress?.("detecting", 45);
  let onsets = detectPluckOnsets(onsetBand, ANALYSIS_SAMPLE_RATE);
  const maxOnsets = 260;
  if (onsets.length > maxOnsets) {
    const step = onsets.length / maxOnsets;
    onsets = Array.from(
      { length: maxOnsets },
      (_, i) => onsets[Math.min(onsets.length - 1, Math.floor(i * step))],
    );
  }

  const candidates = chooseCompactInstrumentCluster(
    preprocessed,
    ANALYSIS_SAMPLE_RATE,
    resolvedMatch.kignit,
    resolvedMatch.tonic,
    tuningOffset,
    onsets,
  );

  const winLen = 1024;
  const hann = buildHannWindow(winLen);
  const wBuf = new Float64Array(winLen);
  const plucks: ExtractedStringPluck[] = [];
  let lastYield = performance.now();

  let prevString: number | null = null;
  let prevTime = -1;
  let prevRms = 0;

  for (let idx = 0; idx < onsets.length; idx++) {
    const onset = onsets[idx];
    const start = Math.min(
      preprocessed.length - winLen,
      onset.sampleIndex + Math.round(ANALYSIS_SAMPLE_RATE * 0.028),
    );
    if (start < 0 || start + winLen > preprocessed.length) continue;

    for (let k = 0; k < winLen; k++) wBuf[k] = preprocessed[start + k] * hann[k];

    const degreeBest = Array.from({ length: 5 }, () => ({
      score: 0,
      freq: 0,
      pitchClass: 0,
    }));

    for (const cand of candidates) {
      let bestComb = 0;
      let bestFreq = cand.baseFreq;
      for (const cents of [-18, 0, 18]) {
        const f = cand.baseFreq * Math.pow(2, cents / 1200);
        const comb =
          goertzelMag(wBuf, ANALYSIS_SAMPLE_RATE, f) +
          0.65 * goertzelMag(wBuf, ANALYSIS_SAMPLE_RATE, f * 2) +
          0.35 * goertzelMag(wBuf, ANALYSIS_SAMPLE_RATE, f * 3);
        if (comb > bestComb) {
          bestComb = comb;
          bestFreq = f;
        }
      }
      if (bestComb > degreeBest[cand.degIndex].score) {
        degreeBest[cand.degIndex] = {
          score: bestComb,
          freq: bestFreq,
          pitchClass: cand.pitchClass,
        };
      }
    }

    let top1Idx = 0;
    let top2Idx = 1;
    if (degreeBest[1].score > degreeBest[0].score) {
      top1Idx = 1;
      top2Idx = 0;
    }
    for (let d = 2; d < 5; d++) {
      if (degreeBest[d].score > degreeBest[top1Idx].score) {
        top2Idx = top1Idx;
        top1Idx = d;
      } else if (degreeBest[d].score > degreeBest[top2Idx].score) {
        top2Idx = d;
      }
    }

    const top1 = degreeBest[top1Idx];
    const top2 = degreeBest[top2Idx];
    if (top1.score <= 0) continue;

    const str1 = mapDegreeIndexToString(top1Idx, ordering);
    const str2 = mapDegreeIndexToString(top2Idx, ordering);
    const isDirib = top2.score >= top1.score * 0.8 && str1 !== str2;
    const timeSec = onset.sampleIndex / ANALYSIS_SAMPLE_RATE;

    if (prevString === str1 && timeSec - prevTime < 0.22 && onset.rms < prevRms * 1.15) {
      continue;
    }

    const preferTop2 =
      isDirib && top2.score >= top1.score * 0.86 && str1 === prevString && str2 !== prevString;
    const chosenDeg = preferTop2 ? top2Idx : top1Idx;
    const chosenStr: number = preferTop2 ? str2 : str1;

    const chosen = degreeBest[chosenDeg];
    const totalEnergy = degreeBest.reduce((s, d) => s + d.score, 0);
    const isolation =
      totalEnergy > 0 ? Math.max(0.2, Math.min(1, chosen.score / totalEnergy)) : 0.5;
    const margin = isDirib
      ? 0.72
      : Math.max(0, Math.min(1, (top1.score - top2.score) / Math.max(1e-6, top1.score)));
    const conf = Math.max(0.15, Math.min(0.99, isolation * 0.65 + margin * 0.35 + 0.3));

    plucks.push({
      timeSeconds: timeSec,
      freq: chosen.freq,
      pitchClass: chosen.pitchClass,
      stringNumber: chosenStr,
      confidence: conf,
      isDirib,
    });
    prevString = chosenStr;
    prevTime = timeSec;
    prevRms = onset.rms;

    if (performance.now() - lastYield > 40) {
      if (isCancelled?.()) throw new Error("Cancelled");
      const pct = Math.max(45, Math.min(88, 45 + Math.round(((idx + 1) / onsets.length) * 43)));
      onProgress?.("detecting", pct);
      await yieldToMainThread();
      lastYield = performance.now();
    }
  }

  onProgress?.("building", 92);
  await yieldToMainThread();

  const lines = groupPlucksIntoLines(plucks);
  const colCount = 24;
  const grid = Array.from({ length: 5 }, () => new Array(colCount).fill(false));
  if (durationSeconds > 0) {
    for (const p of plucks) {
      const bucket = Math.max(
        0,
        Math.min(colCount - 1, Math.floor((p.timeSeconds / durationSeconds) * colCount)),
      );
      grid[p.stringNumber - 1][bucket] = true;
    }
  }

  const avgConfidence =
    plucks.length === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            99,
            Math.round((plucks.reduce((s, p) => s + p.confidence, 0) / plucks.length) * 100),
          ),
        );

  onProgress?.("building", 100);
  return {
    kignitMatch: resolvedMatch,
    plucks,
    lines,
    timelineGrid: grid,
    overallConfidence: avgConfidence,
    durationSeconds,
    ordering,
  };
}
