# Kignit (ቅኝት)

Ethiopian **Kignit (ቅኝት)** detector and chromatic tuner for kirar and begena mezmurs, built for iOS, Android web browsers, and PC.

- **Web App:** [https://kignit.vercel.app](https://kignit.vercel.app)
- **Android App:** [yerosentamrat63/kignit](https://github.com/yerosentamrat63/kignit)

## Features

- **Kignit Detector**: Live microphone listening (raw mic with AEC/noise suppression/AGC disabled), live input level & pitch meter, 12-pitch scale ring & histogram, and audio file upload (`mp3`, `m4a`, `aac`, `wav`, `ogg`, `flac`) with waveform preview and 120s segment cropping.
- **Scales Reference**: Interactive tonic selector (`C`–`B` / `ዶ`–`ሲ`) and all 6 Ethiopian modal scales (`Tizita Major/Minor`, `Bati Major/Minor`, `Ambassel`, `Anchihoye`).
- **Chromatic Tuner**: Semicircular cents gauge with real-time YIN pitch detection and cents/Hz readout.
- **History**: Persistent local detection history grouped by date with top-5 match breakdowns.
- **Bilingual & Dual Theme**: Full English and Amharic (`አማርኛ`) support plus Light and Dark themes.

## Development

```sh
npm install
npm run dev
npm run build
```
