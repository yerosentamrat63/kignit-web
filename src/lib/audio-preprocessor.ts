// Audio preprocessing pipeline: 16 kHz anti-alias resampling, 65 Hz 4th-order HPF,
// DC offset removal, and RMS normalization with soft clipping.

export const K_ANALYSIS_SAMPLE_RATE = 16000;

export function computeBufferRms(
  buf: Float32Array | Float64Array,
  offset: number,
  length: number,
): number {
  if (length <= 0 || offset < 0 || offset + length > buf.length) return 0;
  let sumSq = 0;
  for (let i = offset; i < offset + length; i++) {
    const s = buf[i];
    sumSq += s * s;
  }
  return Math.sqrt(sumSq / length);
}

export function resampleLinearWithAntiAlias(
  input: Float32Array | Float64Array,
  fromRate: number,
  toRate: number,
): Float64Array {
  if (input.length === 0) return new Float64Array(0);
  if (fromRate <= 0 || toRate <= 0 || fromRate === toRate) {
    const copy = new Float64Array(input.length);
    for (let i = 0; i < input.length; i++) copy[i] = input[i];
    return copy;
  }

  // 4th-order Butterworth anti-alias low-pass before downsampling
  const filtered = new Float64Array(input.length);
  if (fromRate > toRate) {
    const cutoff = 0.38 * toRate;
    const omega = (2 * Math.PI * cutoff) / fromRate;
    const cosW = Math.cos(omega);
    const sinW = Math.sin(omega);
    const alpha = sinW / Math.SQRT2;
    const a0 = 1 + alpha;
    const b0 = ((1 - cosW) * 0.5) / a0;
    const b1 = (1 - cosW) / a0;
    const b2 = b0;
    const a1 = (-2 * cosW) / a0;
    const a2 = (1 - alpha) / a0;

    let z1a = 0,
      z2a = 0,
      z1b = 0,
      z2b = 0;
    for (let i = 0; i < input.length; i++) {
      const x = input[i];
      const y1 = b0 * x + z1a;
      z1a = b1 * x - a1 * y1 + z2a;
      z2a = b2 * x - a2 * y1;

      const y2 = b0 * y1 + z1b;
      z1b = b1 * y1 - a1 * y2 + z2b;
      z2b = b2 * y1 - a2 * y2;
      filtered[i] = y2;
    }
  } else {
    for (let i = 0; i < input.length; i++) filtered[i] = input[i];
  }

  const outLength = Math.max(1, Math.round((input.length * toRate) / fromRate));
  const output = new Float64Array(outLength);
  const step = fromRate / toRate;
  const maxSrcIndex = filtered.length - 1;

  for (let i = 0; i < outLength; i++) {
    const pos = i * step;
    const idx0 = Math.max(0, Math.min(maxSrcIndex, Math.floor(pos)));
    const idx1 = Math.min(idx0 + 1, maxSrcIndex);
    const frac = pos - idx0;
    output[i] = filtered[idx0] + (filtered[idx1] - filtered[idx0]) * frac;
  }
  return output;
}

// 4th-order (-24 dB/oct) high-pass biquad cascade at 65 Hz
export function applyHighPassFilter(buffer: Float64Array, sampleRate: number, cutoffHz = 65): void {
  if (buffer.length === 0 || sampleRate <= 0 || cutoffHz <= 0) return;
  if (cutoffHz >= sampleRate * 0.45) return;

  const omega = (2 * Math.PI * cutoffHz) / sampleRate;
  const cosW = Math.cos(omega);
  const sinW = Math.sin(omega);
  const alpha = sinW / Math.SQRT2;
  const a0 = 1 + alpha;
  const b0 = ((1 + cosW) * 0.5) / a0;
  const b1 = -(1 + cosW) / a0;
  const b2 = b0;
  const a1 = (-2 * cosW) / a0;
  const a2 = (1 - alpha) / a0;

  for (let pass = 0; pass < 2; pass++) {
    let z1 = 0,
      z2 = 0;
    for (let i = 0; i < buffer.length; i++) {
      const x = buffer[i];
      const y = b0 * x + z1;
      z1 = b1 * x - a1 * y + z2;
      z2 = b2 * x - a2 * y;
      buffer[i] = y;
    }
  }
}

export function normalizeRmsAndSoftClip(
  buffer: Float64Array,
  targetRms = 0.14,
  minRmsThreshold = 0.002,
  maxGain = 24,
): void {
  if (buffer.length === 0) return;

  let mean = 0;
  for (let i = 0; i < buffer.length; i++) mean += buffer[i];
  mean /= buffer.length;

  let sumSq = 0;
  for (let i = 0; i < buffer.length; i++) {
    const centered = buffer[i] - mean;
    buffer[i] = centered;
    sumSq += centered * centered;
  }

  const rms = Math.sqrt(sumSq / buffer.length);
  if (rms < minRmsThreshold) return;

  const gain = Math.max(0.05, Math.min(maxGain, targetRms / rms));
  for (let i = 0; i < buffer.length; i++) {
    const scaled = buffer[i] * gain;
    if (scaled > 0.9) {
      buffer[i] = Math.min(0.98, 0.9 + (scaled - 0.9) / (1 + (scaled - 0.9) * 4));
    } else if (scaled < -0.9) {
      const mag = -scaled - 0.9;
      buffer[i] = -Math.min(0.98, 0.9 + mag / (1 + mag * 4));
    } else {
      buffer[i] = scaled;
    }
  }
}

export function preprocessAudioForAnalysis(
  input: Float32Array | Float64Array,
  inputSampleRate: number,
  targetSampleRate = K_ANALYSIS_SAMPLE_RATE,
): Float64Array {
  if (input.length === 0) return new Float64Array(0);
  const resampled = resampleLinearWithAntiAlias(input, inputSampleRate, targetSampleRate);
  applyHighPassFilter(resampled, targetSampleRate, 65);
  normalizeRmsAndSoftClip(resampled);
  return resampled;
}
