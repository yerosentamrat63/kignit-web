// Pitch detection (YIN) + pitch-class histogram + Kignit matcher.

export type KignitId =
  "tizitaMajor" | "tizitaMinor" | "batiMajor" | "batiMinor" | "ambassel" | "anchihoye";

export interface YinDetectionResult {
  freq: number;
  clarity: number;
}

export interface NoteReading {
  noteName: string;
  octave: number;
  cents: number;
  pitchClass: number;
}

// YIN algorithm — robust monophonic pitch detection (de Cheveigné & Kawahara).
// Returns the detected frequency and a "clarity" value (0 = periodic/clean,
// 1 = no clear period). Returns null when the frame is silence or noise.
export function yinDetect(
  buf: Float32Array | Float64Array,
  sampleRate: number,
  minFreq = 55,
  threshold = 0.1,
  maxFreq = 1600,
): YinDetectionResult | null {
  const SIZE = buf.length;
  if (SIZE < 8 || sampleRate <= 0) return null;

  let maxLag = Math.min(SIZE - 2, Math.floor(sampleRate / minFreq));
  maxLag = Math.min(maxLag, Math.floor(SIZE / 2));
  const minLag = Math.max(2, Math.floor(sampleRate / maxFreq));
  if (maxLag <= minLag) return null;

  const windowLen = SIZE - maxLag;
  const d = new Float64Array(maxLag + 1);
  for (let tau = 1; tau <= maxLag; tau++) {
    let sum = 0;
    for (let i = 0; i < windowLen; i++) {
      const diff = buf[i] - buf[i + tau];
      sum += diff * diff;
    }
    d[tau] = sum / windowLen;
  }

  // Cumulative mean normalized difference
  const dNorm = new Float64Array(maxLag + 1);
  dNorm[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxLag; tau++) {
    runningSum += d[tau];
    dNorm[tau] = runningSum === 0 ? 1 : (d[tau] * tau) / runningSum;
  }

  // Absolute threshold, stepping down to the local minimum
  let tau = -1;
  for (let t = minLag; t <= maxLag; t++) {
    if (dNorm[t] < threshold) {
      while (t + 1 <= maxLag && dNorm[t + 1] < dNorm[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau === -1) return null;
  const clarity = dNorm[tau];

  // Parabolic interpolation for sub-sample precision (guard bounds at tau == maxLag)
  let betterTau = tau;
  if (tau > 1 && tau + 1 <= maxLag) {
    const x0 = dNorm[tau - 1];
    const x1 = dNorm[tau];
    const x2 = dNorm[tau + 1];
    const denom = x0 - 2 * x1 + x2;
    if (denom !== 0) {
      const delta = (0.5 * (x0 - x2)) / denom;
      if (Math.abs(delta) < 1) betterTau = tau + delta;
    }
  }

  if (betterTau <= 0) return null;
  return { freq: sampleRate / betterTau, clarity };
}

// Backwards-compatible wrapper for callers that only need the frequency.
export function autoCorrelate(buf: Float32Array | Float64Array, sampleRate: number): number {
  const result = yinDetect(buf, sampleRate, 55, 0.35);
  return result ? result.freq : -1;
}

export function freqToPitchClass(freq: number): number {
  const noteNum = 12 * (Math.log(freq / 440) / Math.LN2) + 69;
  return ((Math.round(noteNum) % 12) + 12) % 12;
}

export function freqToNote(freq: number, amharic = false): NoteReading {
  const midi = 12 * (Math.log(freq / 440) / Math.LN2) + 69;
  const rounded = Math.round(midi);
  const cents = Math.round((midi - rounded) * 100);
  const pc = ((rounded % 12) + 12) % 12;
  const octave = Math.floor(rounded / 12) - 1;
  const names = amharic ? PITCH_NAMES_AM : PITCH_NAMES;
  return {
    noteName: names[pc],
    octave,
    cents,
    pitchClass: pc,
  };
}

export interface KignitTemplate {
  id: KignitId;
  name: string;
  amharic: string;
  description: string;
  descriptionAm?: string;
  profile: number[]; // length 12, relative to tonic
}

const T = (arr: number[]): number[] => {
  const p = new Array(12).fill(0);
  arr.forEach((v, i) => (p[i] = v));
  return p;
};

export const KIGNITS: KignitTemplate[] = [
  {
    id: "tizitaMajor",
    name: "Tizita (Major)",
    amharic: "ትዝታ",
    description: "Nostalgic, sweet pentatonic mode. Common in love songs and mezmurs.",
    descriptionAm: "ናፍቆት የሚቀሰቅስ ጣፋጭ የአምስት ድምፅ ቅኝት። በፍቅር ዘፈኖችና በመዝሙሮች የተለመደ።",
    profile: T([5, 0, 3, 0, 4, 0, 0, 4, 0, 3, 0, 0]),
  },
  {
    id: "tizitaMinor",
    name: "Tizita (Minor)",
    amharic: "ትዝታ (ደቂቅ)",
    description: "Melancholic variant of Tizita.",
    descriptionAm: "ለስለስ ያለና ሐዘን አዘል የትዝታ ዓይነት።",
    profile: T([5, 0, 0, 3, 0, 3, 0, 4, 0, 0, 3, 0]),
  },
  {
    id: "batiMajor",
    name: "Bati (Major)",
    amharic: "ባቲ",
    description: "Bright, festive mode used across Amhara and Oromo music.",
    descriptionAm: "ብሩህና ደስ የሚያሰኝ ቅኝት፤ በአማራና በኦሮሞ ሙዚቃ በስፋት ይውላል።",
    // Ethiopian Bati Major: 1 - 3 - 4 - 5 - 7 (C, E, F, G, B) -> steps 2 – ½ – 1 – 2 – ½
    profile: T([5, 0, 0, 0, 4, 3, 0, 4, 0, 0, 0, 3]),
  },
  {
    id: "batiMinor",
    name: "Bati (Minor)",
    amharic: "ባቲ (ደቂቅ)",
    description: "Somber Bati variant.",
    descriptionAm: "የባቲ ረጋ ያለና ሐዘን አዘል ዓይነት።",
    profile: T([5, 0, 0, 3, 0, 3, 0, 4, 0, 0, 3, 0]),
  },
  {
    id: "ambassel",
    name: "Ambassel",
    amharic: "አምባሰል",
    description: "Reflective, prayerful mode — very common in mezmurs and begena music.",
    descriptionAm: "የጸሎትና የማሰላሰል ስሜት ያለው ቅኝት — በመዝሙርና በበገና በጣም የተለመደ።",
    profile: T([5, 3, 0, 0, 0, 3, 0, 4, 3, 0, 0, 0]),
  },
  {
    id: "anchihoye",
    name: "Anchihoye",
    amharic: "አንቺሆዬ",
    description: "Playful, spirited mode found in Ethiopian folk and church music.",
    descriptionAm: "በኢትዮጵያ ባህላዊና መንፈሳዊ ዜማዎች ውስጥ የሚዘወተር ደማቅ ቅኝት።",
    profile: T([5, 3, 0, 0, 0, 3, 3, 0, 3, 0, 0, 0]),
  },
];

export const PITCH_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
export const PITCH_NAMES_AM = ["ዶ", "ዶ#", "ሬ", "ሬ#", "ሚ", "ፋ", "ፋ#", "ሶ", "ሶ#", "ላ", "ላ#", "ሲ"];

export function getLocalizedKignitName(k: KignitTemplate, isAmharic: boolean): string {
  const canonical = KIGNITS.find((item) => item.id === k.id || item.name === k.name) ?? k;
  return isAmharic ? canonical.amharic : canonical.name;
}

export function getLocalizedKignitDescription(k: KignitTemplate, isAmharic: boolean): string {
  if (!isAmharic) return k.description;
  if (k.descriptionAm) return k.descriptionAm;
  return KIGNITS.find((item) => item.name === k.name)?.descriptionAm ?? k.description;
}

export interface KignitMatch {
  kignit: KignitTemplate;
  tonic: number; // 0..11
  score: number; // correlation
}

// Normalize + Pearson correlation between two 12-vectors
function correlate(a: number[], b: number[]): number {
  const mean = (x: number[]) => x.reduce((s, v) => s + v, 0) / x.length;
  const ma = mean(a),
    mb = mean(b);
  let num = 0,
    da = 0,
    db = 0;
  for (let i = 0; i < 12; i++) {
    const va = a[i] - ma,
      vb = b[i] - mb;
    num += va * vb;
    da += va * va;
    db += vb * vb;
  }
  const den = Math.sqrt(da * db);
  return den === 0 ? 0 : num / den;
}

function rotate(arr: number[], n: number): number[] {
  return arr.map((_, i) => arr[(i - n + 24) % 12]);
}

export function matchKignit(histogram: number[]): KignitMatch[] {
  const results: KignitMatch[] = [];
  for (const k of KIGNITS) {
    for (let tonic = 0; tonic < 12; tonic++) {
      const rotated = rotate(k.profile, tonic);
      const score = correlate(histogram, rotated);
      results.push({ kignit: k, tonic, score });
    }
  }
  results.sort((a, b) => b.score - a.score);
  return results;
}

// Scale degree offsets (semitones from tonic) present in the template.
export function scaleDegrees(template: KignitTemplate): number[] {
  const degrees: number[] = [];
  for (let i = 0; i < 12; i++) if (template.profile[i] > 0) degrees.push(i);
  return degrees;
}

// Note names for the scale, starting on `tonic` and wrapping to tonic+octave.
export function scaleNotes(template: KignitTemplate, tonic: number, amharic = false): string[] {
  const names = amharic ? PITCH_NAMES_AM : PITCH_NAMES;
  const degs = scaleDegrees(template);
  const notes = degs.map((d) => names[(tonic + d) % 12]);
  notes.push(names[tonic] + "′"); // octave
  return notes;
}

// Interval pattern in semitones between successive scale notes (incl. octave return).
export function scaleIntervals(template: KignitTemplate): number[] {
  const degs = [...scaleDegrees(template), 12];
  const ints: number[] = [];
  for (let i = 1; i < degs.length; i++) ints.push(degs[i] - degs[i - 1]);
  return ints;
}

// Formats scale intervals in whole/half tone steps (e.g. `1 – 1 – 1½ – 1 – 1½`).
export function formatScaleSteps(template: KignitTemplate): string {
  return scaleIntervals(template)
    .map((s) => {
      if (s % 2 === 0) return `${Math.floor(s / 2)}`;
      if (s === 1) return "½";
      return `${Math.floor(s / 2)}½`;
    })
    .join(" – ");
}
