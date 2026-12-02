import { PITCH_NAMES, PITCH_NAMES_AM } from "./pitch";

export type AppLanguage = "en" | "am";
export type ThemeMode = "light" | "dark";

export interface AppStrings {
  isAmharic: boolean;
  pitchNames: string[];
  brand: string;
  langLabel: string;
  navDetector: string;
  navScales: string;
  navTuner: string;
  navHistory: string;

  // Detector
  detectorTitleA: string;
  detectorTitleB: string;
  detectorLead: string;
  listenBtn: string;
  stopAnalyzeBtn: (seconds: number) => string;
  uploadBtn: string;
  speakerHintTitle: string;
  speakerHint: string;
  liveInputLabel: string;
  noClearPitch: string;
  lowMicTitle: string;
  lowMicWarning: string;
  loadingAudio: string;
  analyzingSegment: string;
  totalDurationLabel: (formatted: string) => string;
  selectedDurationLabel: (formatted: string) => string;
  maxDurationLabel: (sec: number) => string;
  resetBtn: string;
  analyzeSegmentBtn: string;
  pitchDistributionLabel: (count: number) => string;
  toneProgressTitle: (count: number) => string;
  aimLongerTip: string;
  detectedKignitHeading: string;
  adjustSegmentBtn: string;
  saveToHistoryLabel: string;
  noNotesTitle: string;
  noNotesWarning: string;
  mezmurNameHint: string;
  saveBtn: string;
  savedToHistory: string;
  matchWord: string;

  // Reference
  refEyebrow: string;
  refTitleA: string;
  refTitleB: string;
  refLead: string;
  tonicLabel: string;
  scaleWord: string;
  semitonesWord: string;
  refTipTitle: string;
  refTip: string;

  // Tuner
  tunerEyebrow: string;
  tunerTitleA: string;
  tunerTitleB: string;
  startTunerBtn: string;
  stopTunerBtn: string;
  centsStatusLabel: (cents: number) => string;
  freqLabel: string;
  hzUnit: string;

  // History
  historyEyebrow: string;
  historyTitleA: string;
  historyTitleB: string;
  historyLead: string;
  entryCountLabel: (count: number) => string;
  clearAllBtn: string;
  noHistoryTitle: string;
  noHistorySub: string;
  goToDetectorBtn: string;
  methodLabel: string;
  micMethod: string;
  fileMethod: string;
  durationLabel: string;
  nameLabel: string;
  fileLabel: string;
  notesDetectedLabel: string;
  deleteBtn: string;

  // Language & Appearance
  appearanceLabel: string;
  lightModeLabel: string;
  darkModeLabel: string;
  backLabel: string;

  // Onboarding
  onboardingSkip: string;
  onboardingNext: string;
  onboardingStart: string;
  onboardingSlides: { title: string; body: string }[];

  // Coach Marks
  coachSkip: string;
  coachNext: string;
  coachGotIt: string;
  coachDockTitle: string;
  coachLangTitle: string;
  coachLangBody: string;
  dockSummaryDetector: { name: string; desc: string };
  dockSummaryScales: { name: string; desc: string };
  dockSummaryTuner: { name: string; desc: string };
  dockSummaryHistory: { name: string; desc: string };
  coachDetRingTitle: string;
  coachDetRingBody: string;
  coachDetActionTitle: string;
  coachDetActionBody: string;
  coachRefTonicTitle: string;
  coachRefTonicBody: string;
  coachRefScaleTitle: string;
  coachRefScaleBody: string;
  coachTunGaugeTitle: string;
  coachTunGaugeBody: string;
  coachTunStartTitle: string;
  coachTunStartBody: string;
  coachHisRowTitle: string;
  coachHisRowBody: string;
  coachHisClearTitle: string;
  coachHisClearBody: string;
}

export function getAppStrings(isAmharic: boolean): AppStrings {
  return {
    isAmharic,
    pitchNames: isAmharic ? PITCH_NAMES_AM : PITCH_NAMES,

    brand: isAmharic ? "ቅኝት" : "Kignit",
    langLabel: isAmharic ? "ቋንቋ" : "Language",
    navDetector: isAmharic ? "ፈላጊ" : "Detector",
    navScales: isAmharic ? "ቅኝቶች" : "Scales",
    navTuner: isAmharic ? "መቃኛ" : "Tuner",
    navHistory: isAmharic ? "ታሪክ" : "History",

    detectorTitleA: isAmharic ? "ቅኝት" : "Kignit",
    detectorTitleB: isAmharic ? "ፈላጊ" : "Detector",
    detectorLead: isAmharic
      ? "መዝሙር ያጫውቱ ወይም ፋይል ይምረጡ — የመዝሙሩን ቅኝት (ትዝታ፣ ባቲ፣ አምባሰል፣ አንቺሆዬ) ከዜማው እንለያለን።"
      : "Play or upload a mezmur — we'll detect the Ethiopian kignit (Tizita, Bati, Ambassel, Anchihoye) from its melody.",
    listenBtn: isAmharic ? "መዝሙር አዳምጥ" : "Listen to Mezmur",
    stopAnalyzeBtn: (seconds) =>
      isAmharic
        ? `አቁምና ውጤት እይ (${seconds.toFixed(1)}ሰ)`
        : `Stop & Analyze (${seconds.toFixed(1)}s)`,
    uploadBtn: isAmharic ? "ፋይል ምረጥ" : "Upload Audio",
    speakerHintTitle: isAmharic ? "በሌላ መተግበሪያ እየተጫወተ ነው?" : "Playing from another app?",
    speakerHint: isAmharic
      ? "በዩቲዩብ ወይም በሙዚቃ ማጫወቻ ይክፈቱና «መዝሙር አዳምጥ»ን ይጫኑ — ከስፒከሩ የሚሰማውን ያዳምጣል።"
      : "Start the mezmur on YouTube Music, Apple Music, or Spotify, then press Listen — it captures audio from your speaker.",
    liveInputLabel: isAmharic ? "ቀጥታ ድምፅ" : "Live input",
    noClearPitch: isAmharic ? "… ግልጽ ድምፅ የለም" : "… no clear pitch",
    lowMicTitle: isAmharic ? "ድምፁ በጣም ዝቅተኛ ነው" : "Mic level is very low",
    lowMicWarning: isAmharic
      ? "ከስፒከር የሚጫወት ከሆነ ድምፁን ከፍ ያድርጉ ወይም መሳሪያውን ያቅርቡ።"
      : "Turn the speaker volume up or move your device a little closer.",
    loadingAudio: isAmharic ? "ፋይሉን በመክፈት ላይ…" : "Loading audio…",
    analyzingSegment: isAmharic ? "ቅኝቱን በመፈለግ ላይ" : "Analyzing segment",
    totalDurationLabel: (formatted) => (isAmharic ? `ጠቅላላ ${formatted}` : `${formatted} total`),
    selectedDurationLabel: (formatted) =>
      isAmharic ? `የተመረጠ: ${formatted}` : `Selected: ${formatted}`,
    maxDurationLabel: (sec) => (isAmharic ? `ከፍተኛ: ${sec} ሰ` : `Max: ${sec}s`),
    resetBtn: isAmharic ? "ዳግም አስጀምር" : "Reset",
    analyzeSegmentBtn: isAmharic ? "ይህን ክፍል ለይ" : "Analyze This Segment",
    pitchDistributionLabel: (count) =>
      isAmharic ? `የተሰሙ ድምፆች · ${count} ኖታዎች` : `Pitch distribution · ${count} notes`,
    toneProgressTitle: (count) =>
      isAmharic
        ? count >= 600
          ? `ጥሩ ናሙና · ${count} ኖታ`
          : `ተጨማሪ ድምፅ ያስፈልጋል · ${count} / 900+`
        : count >= 600
          ? `Strong sample · ${count} tones`
          : `Low sample · ${count} / 900+ tones`,
    aimLongerTip: isAmharic
      ? "ለትክክለኛ ውጤት 900–1000+ ድምፆች እንዲሰሙ ረዘም ያለ ክፍል ይምረጡ።"
      : "Record or select a slightly longer clip for the sharpest match.",
    detectedKignitHeading: isAmharic ? "የተገኘው ቅኝት" : "Detected Kignit",
    adjustSegmentBtn: isAmharic ? "← ክፍሉን አስተካክል" : "← Adjust segment",
    saveToHistoryLabel: isAmharic ? "ወደ ታሪክ አስቀምጥ" : "Save to history",
    noNotesTitle: isAmharic ? "ምንም ድምፅ አልተሰማም" : "No clear melody heard",
    noNotesWarning: isAmharic
      ? "ቅረጻው አጭር ወይም ጸጥ ያለ ሊሆን ይችላል። ረዘም አድርገው እንደገና ይሞክሩ።"
      : "This capture was too short or quiet — try recording a bit longer.",
    mezmurNameHint: isAmharic ? "የመዝሙሩ ስም (አማራጭ)" : "Mezmur name (optional)",
    saveBtn: isAmharic ? "አስቀምጥ" : "Save",
    savedToHistory: isAmharic ? "በታሪክ ውስጥ ተቀምጧል ✓" : "Saved to history ✓",
    matchWord: isAmharic ? "መመሳሰል" : "match",

    refEyebrow: isAmharic ? "ቅኝት" : "Kignit",
    refTitleA: isAmharic ? "የቅኝቶች" : "Kignit",
    refTitleB: isAmharic ? "ማጣቀሻ" : "Reference",
    refLead: isAmharic
      ? "በክራር እና በበገና ሙዚቃ የሚያገለግሉት ስድስቱ የኢትዮጵያ ቅኝቶች።"
      : "The six Ethiopian modal scales (kignit) used in kirar and begena music.",
    tonicLabel: isAmharic ? "መነሻ ድምፅ" : "Tonic",
    scaleWord: isAmharic ? "ቅኝት" : "Scale",
    semitonesWord: "semitones",
    refTipTitle: isAmharic ? "ለተሻለ የቅኝት መለየት ምክር" : "Tip for accurate detection",
    refTip: isAmharic
      ? "ከጀርባ ድምፅ ነጻ የሆነ 10–30 ሰከንድ ግልጽ የክራር ወይም የበገና ዜማ ይጠቀሙ።"
      : "Play a clear 10–30s solo kirar or begena phrase in a quiet space.",

    tunerEyebrow: isAmharic ? "መቃኛ" : "Tuner",
    tunerTitleA: "Chromatic",
    tunerTitleB: isAmharic ? "መቃኛ" : "Tuner",
    startTunerBtn: isAmharic ? "መቃኛውን ጀምር" : "Start Tuner",
    stopTunerBtn: isAmharic ? "መቃኛውን አቁም" : "Stop Tuner",
    centsStatusLabel: (cents) => {
      if (Math.abs(cents) <= 3) return isAmharic ? "Cents · ትክክል ነው" : "Cents · In tune";
      if (cents > 0) return isAmharic ? "Cents · ከፍ ብሏል" : "Cents · Sharp";
      return isAmharic ? "Cents · ዝቅ ብሏል" : "Cents · Flat";
    },
    freqLabel: "Frequency",
    hzUnit: "Hz",

    historyEyebrow: isAmharic ? "ታሪክ" : "History",
    historyTitleA: isAmharic ? "የቅኝት" : "Detection",
    historyTitleB: isAmharic ? "ታሪክ" : "History",
    historyLead: isAmharic
      ? "ከዚህ ቀደም የለዩዋቸው መዝሙሮች፣ ከአዲሱ ወደ አሮጌው።"
      : "Past kignit analyses, ordered newest first.",
    entryCountLabel: (count) =>
      isAmharic ? `${count} መዝገቦች` : `${count} ${count === 1 ? "entry" : "entries"}`,
    clearAllBtn: isAmharic ? "ሁሉንም አጥፋ" : "Clear all",
    noHistoryTitle: isAmharic ? "እስካሁን የተቀመጠ ውጤት የለም።" : "No analyses yet.",
    noHistorySub: isAmharic
      ? "መጀመሪያ አንድ መዝሙር ያዳምጡ — ያስቀመጡት ውጤት እዚህ ይታያል።"
      : "Detect a kignit first — results appear here automatically.",
    goToDetectorBtn: isAmharic ? "ወደ ቅኝት ፈላጊ" : "Go to Detector",
    methodLabel: isAmharic ? "ዘዴ" : "Method",
    micMethod: isAmharic ? "ማይክሮፎን" : "Microphone",
    fileMethod: isAmharic ? "ከፋይል" : "File upload",
    durationLabel: isAmharic ? "ርዝመት" : "Duration",
    nameLabel: isAmharic ? "ስም" : "Name",
    fileLabel: isAmharic ? "ፋይል" : "File",
    notesDetectedLabel: isAmharic ? "የተሰሙ ድምፆች" : "Notes detected",
    deleteBtn: isAmharic ? "ሰርዝ" : "Delete",

    appearanceLabel: isAmharic ? "ገጽታ" : "Appearance",
    lightModeLabel: isAmharic ? "ብሩህ" : "Light",
    darkModeLabel: isAmharic ? "ጨለማ" : "Dark",
    backLabel: isAmharic ? "ተመለስ" : "Back",

    onboardingSkip: isAmharic ? "ዝለል" : "Skip",
    onboardingNext: isAmharic ? "ቀጥል" : "Next",
    onboardingStart: isAmharic ? "ጀምር" : "Get started",
    onboardingSlides: isAmharic
      ? [
          {
            title: "ቅኝቱን ያዳምጡ",
            body: "መዝሙር ያጫውቱ ወይም ከፋይል ይምረጡ፤ ትዝታ፣ ባቲ፣ አምባሰል ወይም አንቺሆዬ መሆኑን ወዲያው እንለያለን።",
          },
          {
            title: "በጆሮ ይቃኙ",
            body: "Chromatic መቃኛው እያንዳንዱ ድምፅ ምን ያህል ከፍ ወይም ዝቅ እንዳለ በ Cents ያሳያል።",
          },
          {
            title: "ቅኝቶችን ይወቁ",
            body: "መነሻ ድምፅ ይምረጡ፤ የእያንዳንዱን ቅኝት ኖታዎች በአንድ ንክኪ ይመልከቱ።",
          },
          {
            title: "ገጽታዎን ይምረጡ",
            body: "ብሩህ የብራና ገጽታ ወይም ጨለማ ገጽታ ይምረጡ። በኋላም መቀየር ይችላሉ።",
          },
        ]
      : [
          {
            title: "Hear the kignit",
            body: "Play or upload a mezmur and we'll name its scale: Tizita, Bati, Ambassel or Anchihoye.",
          },
          {
            title: "Tune by ear",
            body: "The chromatic tuner shows how sharp or flat each note is, measured in cents.",
          },
          {
            title: "Learn the scales",
            body: "Pick a tonic and see the notes of every kignit in one tap.",
          },
          {
            title: "Choose your look",
            body: "Pick warm parchment light mode or deep obsidian dark mode. You can switch any time.",
          },
        ],

    coachSkip: isAmharic ? "ዝለል" : "Skip",
    coachNext: isAmharic ? "ቀጥል" : "Next",
    coachGotIt: isAmharic ? "ገባኝ" : "Got it",
    coachDockTitle: isAmharic ? "ሁሉም በእጅዎ" : "Everything in reach",
    coachLangTitle: isAmharic ? "ቋንቋ ይቀይሩ" : "Switch language",
    coachLangBody: isAmharic
      ? "የመተግበሪያውን ቋንቋ በማንኛውም ጊዜ መቀየር ይችላሉ።"
      : "Change the app language any time.",
    dockSummaryDetector: isAmharic
      ? { name: "ፈላጊ", desc: "የመዝሙሩን ቅኝት ይለዩ" }
      : { name: "Detector", desc: "Find the kignit of a mezmur" },
    dockSummaryScales: isAmharic
      ? { name: "ቅኝቶች", desc: "ሁሉንም ቅኝቶች በመነሻ ድምፅ ይመልከቱ" }
      : { name: "Scales", desc: "Browse every kignit by tonic" },
    dockSummaryTuner: isAmharic
      ? { name: "መቃኛ", desc: "ማንኛውንም ድምፅ በ Cents ይለኩ" }
      : { name: "Tuner", desc: "Check any pitch in cents" },
    dockSummaryHistory: isAmharic
      ? { name: "ታሪክ", desc: "ያለፉ ውጤቶችን ይመልከቱ" }
      : { name: "History", desc: "Revisit past detections" },
    coachDetRingTitle: isAmharic ? "ቅኝቱን ይመልከቱ" : "See the scale",
    coachDetRingBody: isAmharic
      ? "ቀለበቱ የተገኘውን ቅኝት አምስት ኖታዎች ያሳያል።"
      : "The ring lights the five notes of the detected kignit.",
    coachDetActionTitle: isAmharic ? "መዝሙር ይለዩ" : "Detect a mezmur",
    coachDetActionBody: isAmharic
      ? "በማይክሮፎን ያዳምጡ ወይም የድምፅ ፋይል ይምረጡ።"
      : "Listen through the microphone, or upload an audio file.",
    coachRefTonicTitle: isAmharic ? "መነሻ ድምፅ ይምረጡ" : "Pick a tonic",
    coachRefTonicBody: isAmharic
      ? "ዝርዝሩን ከፍተው መነሻ ድምፅ ይምረጡ።"
      : "Open the dropdown and choose the starting note.",
    coachRefScaleTitle: isAmharic ? "ቅኝቱን ያንብቡ" : "Read the scale",
    coachRefScaleBody: isAmharic
      ? "ሳጥኖቹ የቅኝቱን ኖታዎች፣ ከስር ያለው መስመር ደግሞ በ12ቱ ድምፆች ውስጥ ያላቸውን ቦታ ያሳያል።"
      : "The pills show the notes; the strip shows the steps between them.",
    coachTunGaugeTitle: isAmharic ? "ጠቋሚውን ያንብቡ" : "Read the needle",
    coachTunGaugeBody: isAmharic
      ? "ድምፁ ከትክክለኛው ምን ያህል እንደራቀ ያሳያል። መሃል ማለት ትክክል ነው።"
      : "It shows how far a note is from perfect pitch. Centre means in tune.",
    coachTunStartTitle: isAmharic ? "መቃኛውን ይጀምሩ" : "Start the tuner",
    coachTunStartBody: isAmharic
      ? "አንድ ጊዜ ነክተው ድምፅ ያሰሙ ወይም ይዘምሩ።"
      : "Tap once and play or sing a note.",
    coachHisRowTitle: isAmharic ? "ውጤት ይክፈቱ" : "Open a result",
    coachHisRowBody: isAmharic
      ? "ማንኛውንም መዝገብ ነክተው ሙሉ የቅኝት ዝርዝሩን ይመልከቱ።"
      : "Tap any entry to see its full list of matching scales.",
    coachHisClearTitle: isAmharic ? "ሁሉንም ያጥፉ" : "Clear everything",
    coachHisClearBody: isAmharic
      ? "የተቀመጡ ውጤቶችን በአንድ ጊዜ ያስወግዱ።"
      : "Remove all saved detections at once.",
  };
}
