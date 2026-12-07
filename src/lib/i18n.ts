import { PITCH_NAMES, PITCH_NAMES_AM } from "./pitch";

export type AppLanguage = "en" | "am";
export type ThemeMode = "light" | "dark";

export interface AppStrings {
  isAmharic: boolean;
  pitchNames: string[];
  brand: string;
  langLabel: string;
  navDetector: string;
  navLibrary: string;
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
  uploadAccuracyTipTitle: string;
  uploadAccuracyTipBody: string;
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
  tuneBegenaTitleA: string;
  tuneBegenaTitleB: string;
  tuningForLabel: string;
  stringsHeading: string;
  stringLabel: (n: number) => string;
  chromaticModeLabel: string;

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

  // Library & Setlists
  libraryEyebrow: string;
  libraryTitleA: string;
  libraryTitleB: string;
  searchHymnsHint: string;
  filterAll: string;
  filterWithStrings: string;
  hymnCountLabel: (count: number) => string;
  sortLabel: (mode: string) => string;
  noMatchingHymns: string;
  resetFiltersBtn: string;
  filtersTitle: string;
  filterReset: string;
  filterKignitHeading: string;
  filterSingerHeading: string;
  showHymnsBtn: (count: number) => string;
  tuneForSongBtn: string;
  stringNumbersHeading: string;
  lyricsHeading: string;
  noStringTabNote: string;
  pageShort: (page: number) => string;
  addToSetlistTitle: string;
  newSetlistBtn: string;
  newSetlistPrompt: string;
  newSetlistHint: string;
  createBtn: string;
  cancelBtn: string;
  doneBtn: string;
  myHymnsTitleA: string;
  myHymnsTitleB: string;
  setlistsTab: string;
  savedTab: string;
  noSetlistsYet: string;
  noSetlistsSub: string;
  noSavedYet: string;
  noSavedSub: string;
  retuneCountLabel: (retunes: number) => string;
  startPracticeBtn: string;
  tuneFirstLabel: string;
  retuneHereLabel: string;
  tuneShortBtn: string;
  deleteSetlistTitle: string;

  // Begena String Extractor
  extractStringsBtn: string;
  extractEyebrow: string;
  extractProgressTitleA: string;
  extractProgressTitleB: string;
  stepSeparateBegena: string;
  stepDetectPitches: string;
  stepBuildNumbers: string;
  extractResultTitleA: string;
  extractResultTitleB: string;
  confidenceLabel: (pct: number) => string;
  stringsOverTimeLabel: string;
  orderingTraditional: string;
  orderingAscending: string;
  checkByEarLabel: string;
  extractWarningBanner: string;
  saveToLibraryBtn: string;
  savedToLibraryBtn: string;
  copyStringsBtn: string;
  copiedStringsNotice: string;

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
  dockSummaryLibrary: { name: string; desc: string };
  dockSummaryScales: { name: string; desc: string };
  dockSummaryTuner: { name: string; desc: string };
  dockSummaryHistory: { name: string; desc: string };
  coachDetRingTitle: string;
  coachDetRingBody: string;
  coachDetActionTitle: string;
  coachDetActionBody: string;
  coachLibSearchTitle: string;
  coachLibSearchBody: string;
  coachLibSetlistsTitle: string;
  coachLibSetlistsBody: string;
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
    navLibrary: isAmharic ? "መዝሙር" : "Library",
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
    uploadAccuracyTipTitle: isAmharic ? "ለበለጠ ትክክለኛ ውጤት" : "Want better accuracy?",
    uploadAccuracyTipBody: isAmharic
      ? "መዝሙሩን ከጀርባ (በYouTube Music ወይም በሙዚቃ ማጫወቻ) ከፍተው «መዝሙር አዳምጥ»ን ይጠቀሙ — በቀጥታ ማዳመጥ ከፋይል ይልቅ ቅኝቱን በበለጠ ትክክለኛነት ይለያል።"
      : 'Play the mezmur in a background music app and use "Listen to Mezmur" — live speaker listening gives higher accuracy than file upload.',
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
    tuneBegenaTitleA: isAmharic ? "በገናን" : "Tune",
    tuneBegenaTitleB: isAmharic ? "ቃኝ" : "Begena",
    tuningForLabel: isAmharic ? "የሚቃኝበት መዝሙር" : "TUNING FOR",
    stringsHeading: isAmharic ? "ክሮች" : "STRINGS",
    stringLabel: (n) => (isAmharic ? `ክር ${n}` : `String ${n}`),
    chromaticModeLabel: isAmharic ? "Chromatic መቃኛ" : "Chromatic mode",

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

    // Begena Library
    libraryEyebrow: isAmharic ? "መዝሙር" : "Mezmur",
    libraryTitleA: isAmharic ? "የበገና" : "Begena",
    libraryTitleB: isAmharic ? "መዝሙሮች" : "Library",
    searchHymnsHint: isAmharic ? "መዝሙር፣ ዘማሪ ወይም ቃላት ይፈልጉ…" : "Search title, zemari or lyrics…",
    filterAll: isAmharic ? "ሁሉም" : "All",
    filterWithStrings: isAmharic ? "ክር ቁጥር ያላቸው" : "With Strings",
    hymnCountLabel: (count) =>
      isAmharic ? `${count} መዝሙሮች` : `${count} ${count === 1 ? "hymn" : "hymns"}`,
    sortLabel: (mode) =>
      mode === "withStringsFirst"
        ? isAmharic
          ? "ቅድሚያ ቁጥር"
          : "Strings 1st"
        : isAmharic
          ? "ሀ–ፐ"
          : "A–Z",
    noMatchingHymns: isAmharic ? "ምንም የሚመሳሰል መዝሙር አልተገኘም" : "No matching hymns found",
    resetFiltersBtn: isAmharic ? "ማጣሪያ አጥፋ" : "Reset filters",
    filtersTitle: isAmharic ? "ማጣሪያ" : "Filters",
    filterReset: isAmharic ? "አጽዳ" : "Reset",
    filterKignitHeading: isAmharic ? "ቅኝት" : "Kignit",
    filterSingerHeading: isAmharic ? "ዘማሪ" : "Singer",
    showHymnsBtn: (count) =>
      isAmharic ? `${count} መዝሙሮችን አሳይ` : `Show ${count} ${count === 1 ? "hymn" : "hymns"}`,
    tuneForSongBtn: isAmharic ? "ለዚህ መዝሙር ቃኝ" : "Tune for this song",
    stringNumbersHeading: isAmharic ? "የክር ቁጥሮች" : "String numbers",
    lyricsHeading: isAmharic ? "ግጥም" : "Lyrics",
    noStringTabNote: isAmharic
      ? "የክር ቁጥር አልተመዘገበም — ግጥሙን እና ቅኝቱን ይጠቀሙ።"
      : "String numbers not included in this book edition — follow the kignit above.",
    pageShort: (page) => (isAmharic ? `ገጽ ${page}` : `p. ${page}`),
    addToSetlistTitle: isAmharic ? "ወደ Setlist ጨምር" : "Add to setlist",
    newSetlistBtn: isAmharic ? "አዲስ Setlist" : "New setlist",
    newSetlistPrompt: isAmharic ? "የ Setlist ስም" : "Setlist name",
    newSetlistHint: isAmharic ? "ለምሳሌ፡ የጾም ልምምድ" : "e.g. Sunday fasting practice",
    createBtn: isAmharic ? "ፍጠር" : "Create",
    cancelBtn: isAmharic ? "ሰርዝ" : "Cancel",
    doneBtn: isAmharic ? "ተጠናቋል" : "Done",
    myHymnsTitleA: isAmharic ? "የእኔ" : "My",
    myHymnsTitleB: isAmharic ? "መዝሙሮች" : "Hymns",
    setlistsTab: "Setlists",
    savedTab: isAmharic ? "የተቀመጡ" : "Saved",
    noSetlistsYet: isAmharic ? "እስካሁን Setlist አልተፈጠረም" : "No setlists yet",
    noSetlistsSub: isAmharic
      ? "ለልምምድ መዝሙሮችን በቅኝት ለማደራጀት አዲስ Setlist ይፍጠሩ።"
      : "Create a practice list to group hymns by kignit.",
    noSavedYet: isAmharic ? "እስካሁን የተቀመጠ መዝሙር የለም" : "No saved hymns yet",
    noSavedSub: isAmharic
      ? "በማንኛውም መዝሙር ላይ ያለውን የዕልባት ምልክት ነክተው እዚህ ያስቀምጡ።"
      : "Tap the bookmark icon on any hymn to keep it handy here.",
    retuneCountLabel: (retunes) => {
      if (retunes === 0) return isAmharic ? "ድጋሚ መቃኘት አያስፈልግም" : "no retune";
      if (isAmharic) return `${retunes} ጊዜ መቃኘት`;
      return `${retunes} ${retunes === 1 ? "retune" : "retunes"}`;
    },
    startPracticeBtn: isAmharic ? "ልምምድ ጀምር" : "Start practice",
    tuneFirstLabel: isAmharic ? "መጀመሪያ ይቃኙ" : "Tune first",
    retuneHereLabel: isAmharic ? "እዚህ ቅኝት ይቀይሩ" : "Retune here",
    tuneShortBtn: isAmharic ? "ቃኝ" : "Tune",
    deleteSetlistTitle: isAmharic ? "Setlist ይሰረዝ?" : "Delete setlist?",

    // Begena String Extractor
    extractStringsBtn: isAmharic ? "የበገና ክሮችን አውጣ" : "Extract Begena Strings",
    extractEyebrow: isAmharic ? "የክር አውጪ" : "String Extractor",
    extractProgressTitleA: isAmharic ? "ክሮችን" : "Reading",
    extractProgressTitleB: isAmharic ? "በማንበብ ላይ" : "the strings",
    stepSeparateBegena: isAmharic ? "በገናውን ከድምፅ በመለየት ላይ" : "Separate begena from voice",
    stepDetectPitches: isAmharic ? "የክሮችን ድምፅ በመለየት ላይ" : "Detect string pitches",
    stepBuildNumbers: isAmharic ? "የክር ቁጥሮችን በማዘጋጀት ላይ" : "Build string numbers",
    extractResultTitleA: isAmharic ? "የተገኙ" : "Strings",
    extractResultTitleB: isAmharic ? "ክሮች" : "found",
    confidenceLabel: (pct) => (isAmharic ? `${pct}% እርግጠኝነት` : `${pct}% confidence`),
    stringsOverTimeLabel: isAmharic ? "ክሮች በጊዜ ሂደት" : "Strings over time",
    orderingTraditional: isAmharic ? "የበገና ቅደም ተከተል" : "Begena (2-3-1-5-4)",
    orderingAscending: isAmharic ? "1–5 (ደረጃ)" : "Scale (1–5)",
    checkByEarLabel: isAmharic ? "በጆሮ ያረጋግጡ" : "Check by ear",
    extractWarningBanner: isAmharic
      ? "የድምፅ ማውጣት ግምታዊ ስለሆነ፣ የተቆራረጡ መስመሮችን በጆሮ ያረጋግጡ።"
      : "Audio extraction is an estimate — verify dashed lines by ear.",
    saveToLibraryBtn: isAmharic ? "ወደ መዝሙር ቤት አስቀምጥ" : "Save to Library",
    savedToLibraryBtn: isAmharic ? "በመዝሙር ቤት ተቀምጧል ✓" : "Saved to Library ✓",
    copyStringsBtn: isAmharic ? "ቅዳ" : "Copy",
    copiedStringsNotice: isAmharic ? "ተቀድቷል ✓" : "Copied ✓",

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
    dockSummaryLibrary: isAmharic
      ? { name: "መዝሙር", desc: "የበገና መዝሙሮችን እና የክር ቁጥሮችን ያንብቡ" }
      : { name: "Library", desc: "Read begena hymns & string numbers" },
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
    coachLibSearchTitle: isAmharic ? "መዝሙሮችን ይፈልጉ" : "Search & filter",
    coachLibSearchBody: isAmharic
      ? "በመዝሙር ስም፣ በዘማሪ ወይም በቅኝት ይፈልጉ እና ያጣሩ።"
      : "Search by title, zemari, or lyrics, and filter by kignit.",
    coachLibSetlistsTitle: isAmharic ? "የእኔ መዝሙሮች" : "Saved & Setlists",
    coachLibSetlistsBody: isAmharic
      ? "የወደዷቸውን መዝሙሮች ያስቀምጡ ወይም ለመለማመጃ Setlists ይፍጠሩ።"
      : "Bookmark hymns or organize them into practice setlists.",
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
