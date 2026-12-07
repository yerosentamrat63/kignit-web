export type LibrarySort = "titleAsc" | "withStringsFirst";

export interface BegenaKignitMeta {
  id: string;
  nameEn: string;
  nameAm: string;
  intervals: number[];
  toneStyle: 0 | 1 | 2;
}

export const BEGENA_KIGNITS: BegenaKignitMeta[] = [
  { id: "selamta", nameEn: "Selamta", nameAm: "ሰላምታ", intervals: [0, 2, 4, 7, 9], toneStyle: 0 },
  {
    id: "tizita",
    nameEn: "Tizita · Wanen",
    nameAm: "ትዝታ · ዋኔን",
    intervals: [0, 2, 4, 7, 9],
    toneStyle: 1,
  },
  {
    id: "anchihoye",
    nameEn: "Anchihoye · Chernet",
    nameAm: "አንቺሆዬ · ስለ ቸርነትህ",
    intervals: [0, 1, 5, 6, 9],
    toneStyle: 2,
  },
  { id: "ambassel", nameEn: "Ambassel", nameAm: "አምባሰል", intervals: [0, 1, 5, 7, 8], toneStyle: 0 },
  { id: "bati", nameEn: "Bati", nameAm: "ባቲ", intervals: [0, 4, 5, 7, 11], toneStyle: 1 },
];

export function normalizeKignitId(raw: string): string {
  if (raw === "wanen") return "tizita";
  if (raw === "chernet") return "anchihoye";
  return raw;
}

export function kignitMetaOf(id: string): BegenaKignitMeta {
  const norm = normalizeKignitId(id);
  return BEGENA_KIGNITS.find((k) => k.id === norm) ?? BEGENA_KIGNITS[0];
}

export function getKignitTagLabel(meta: BegenaKignitMeta, isAmharic: boolean): string {
  return isAmharic ? meta.nameAm : meta.nameEn;
}

export interface BegenaBookInfo {
  id: string;
  nameAm: string;
  nameEn: string;
}

export interface BegenaSongInput {
  id: string;
  title: string;
  titleEn: string;
  zemari: string;
  zemariEn: string;
  kignit: string;
  level: number;
  book: string;
  page: number;
  strings: string[][];
  lyrics: string[];
}

export interface BegenaSong extends BegenaSongInput {
  hasStrings: boolean;
  searchKeyAm: string;
  searchKeyAmCompact: string;
  searchKeyEn: string;
  searchKeyEnPhonetic: string;
}

export interface BegenaSetlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}

export interface SetlistKignitGroup {
  kignit: string;
  songs: BegenaSong[];
  startIndex: number;
  isFirstGroup: boolean;
}

const HOMOPHONE_FOLD: Record<string, string> = {
  ሃ: "ሀ",
  ሐ: "ሀ",
  ሑ: "ሁ",
  ሒ: "ሂ",
  ሓ: "ሀ",
  ሔ: "ሄ",
  ሕ: "ህ",
  ሖ: "ሆ",
  ኀ: "ሀ",
  ኁ: "ሁ",
  ኂ: "ሂ",
  ኃ: "ሀ",
  ኄ: "ሄ",
  ኅ: "ህ",
  ኾ: "ሆ",
  ሠ: "ሰ",
  ሡ: "ሱ",
  ሢ: "ሲ",
  ሣ: "ሳ",
  ሤ: "ሴ",
  ሥ: "ስ",
  ሦ: "ሶ",
  ዐ: "አ",
  ዑ: "ኡ",
  ዒ: "ኢ",
  ዓ: "አ",
  ዔ: "ኤ",
  ዕ: "እ",
  ዖ: "ኦ",
  ኣ: "አ",
  ፀ: "ጸ",
  ፁ: "ጹ",
  ፂ: "ጺ",
  ጻ: "ጻ",
  ፄ: "ጼ",
  ፅ: "ጽ",
  ጾ: "ጾ",
};

export function foldAmharic(input: string): string {
  let out = "";
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    out += HOMOPHONE_FOLD[ch] ?? ch;
  }
  return out;
}

export function foldPhoneticEn(input: string): string {
  const s = input
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/ph/g, "f")
    .replace(/q/g, "k")
    .replace(/ay/g, "ai")
    .replace(/yi/g, "e")
    .replace(/i/g, "e")
    .replace(/y/g, "e");
  return s.replace(/(.)\1+/g, "$1");
}

export function createBegenaSong(raw: BegenaSongInput): BegenaSong {
  const normKignit = normalizeKignitId(raw.kignit || "selamta");
  const meta = kignitMetaOf(normKignit);
  const title = raw.title ?? "";
  const titleEn = raw.titleEn ?? "";
  const zemari = raw.zemari ?? "";
  const zemariEn = raw.zemariEn ?? "";
  const strings = Array.isArray(raw.strings) ? raw.strings : [];
  const lyrics = Array.isArray(raw.lyrics) ? raw.lyrics : [];

  const searchKeyAm = foldAmharic(
    `${title} ${zemari} ${meta.nameAm} ${lyrics.join(" ")}`.toLowerCase(),
  );
  const searchKeyAmCompact = foldAmharic(
    `${title}${zemari}${meta.nameAm}${lyrics.join("")}`.toLowerCase(),
  ).replace(/[\s.,:;!?\-–—/\\()]+/g, "");
  const searchKeyEn = `${titleEn.toLowerCase()} ${zemariEn.toLowerCase()} ${meta.nameEn.toLowerCase()} ${normKignit} ${raw.kignit ?? ""}`;
  const searchKeyEnPhonetic = foldPhoneticEn(
    `${titleEn} ${zemariEn} ${meta.nameEn} ${raw.kignit ?? ""}`,
  );

  return {
    id: raw.id,
    title,
    titleEn,
    zemari,
    zemariEn,
    kignit: normKignit,
    level: Math.max(1, Math.min(3, Number(raw.level ?? 1))),
    book: raw.book ?? "",
    page: Number(raw.page ?? 1),
    strings,
    lyrics,
    hasStrings: strings.length > 0,
    searchKeyAm,
    searchKeyAmCompact,
    searchKeyEn,
    searchKeyEnPhonetic,
  };
}

export function songIndexLetter(song: BegenaSong, isAmharic: boolean): string {
  if (!isAmharic && song.titleEn.trim().length > 0) {
    const first = song.titleEn.trim()[0].toUpperCase();
    if (/^[A-Z]$/.test(first)) return first;
  }
  const t = song.title.trim();
  if (!t) return "#";
  const cp = t.charCodeAt(0);
  if (cp >= 0x1200 && cp <= 0x1357) {
    return String.fromCharCode(cp & ~0x7);
  }
  return t[0].toUpperCase();
}

export function countRetunesForSongs(songs: BegenaSong[]): number {
  if (songs.length <= 1) return 0;
  let retunes = 0;
  let prev = songs[0].kignit;
  for (let i = 1; i < songs.length; i++) {
    if (songs[i].kignit !== prev) {
      retunes++;
      prev = songs[i].kignit;
    }
  }
  return retunes;
}

export function groupSetlistByKignit(songs: BegenaSong[]): SetlistKignitGroup[] {
  if (songs.length === 0) return [];
  const groups: SetlistKignitGroup[] = [];
  let currentKignit = songs[0].kignit;
  let currentBucket: BegenaSong[] = [];
  let startIdx = 0;

  for (let i = 0; i < songs.length; i++) {
    const song = songs[i];
    if (song.kignit !== currentKignit && currentBucket.length > 0) {
      groups.push({
        kignit: currentKignit,
        songs: currentBucket,
        startIndex: startIdx,
        isFirstGroup: groups.length === 0,
      });
      currentKignit = song.kignit;
      currentBucket = [song];
      startIdx = i;
    } else {
      currentBucket.push(song);
    }
  }
  if (currentBucket.length > 0) {
    groups.push({
      kignit: currentKignit,
      songs: currentBucket,
      startIndex: startIdx,
      isFirstGroup: groups.length === 0,
    });
  }
  return groups;
}
