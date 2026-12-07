import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  BEGENA_KIGNITS,
  createBegenaSong,
  foldAmharic,
  foldPhoneticEn,
  type BegenaBookInfo,
  type BegenaKignitMeta,
  type BegenaSetlist,
  type BegenaSong,
  type BegenaSongInput,
  type LibrarySort,
} from "./begena-library";

const SAVED_KEY = "kignit-saved-hymns";
const SETLISTS_KEY = "kignit-setlists";
const CUSTOM_SONGS_KEY = "kignit-custom-hymns";

interface LibraryContextValue {
  loaded: boolean;
  allSongs: BegenaSong[];
  filteredSongs: BegenaSong[];
  savedIds: Set<string>;
  savedSongs: BegenaSong[];
  setlists: BegenaSetlist[];
  availableKignits: BegenaKignitMeta[];
  availableZemaris: { nameAm: string; nameEn: string; count: number }[];
  query: string;
  filterKignit: string | null;
  filterZemari: string | null;
  onlyWithStrings: boolean;
  sort: LibrarySort;
  activeFilterCount: number;
  targetSong: BegenaSong | null;
  setQuery: (q: string) => void;
  setFilterKignit: (k: string | null) => void;
  setFilterZemari: (z: string | null) => void;
  setOnlyWithStrings: (v: boolean) => void;
  applyFilters: (opts: {
    kignit: string | null;
    zemari: string | null;
    onlyWithStrings?: boolean;
  }) => void;
  resetFilters: () => void;
  cycleSort: () => void;
  songById: (id: string) => BegenaSong | undefined;
  bookOf: (id: string) => BegenaBookInfo | undefined;
  isSaved: (songId: string) => boolean;
  toggleSaved: (songId: string) => void;
  createSetlist: (name: string) => BegenaSetlist;
  deleteSetlist: (id: string) => void;
  renameSetlist: (id: string, name: string) => void;
  addSongToSetlist: (setlistId: string, songId: string) => void;
  removeSongFromSetlist: (setlistId: string, songId: string) => void;
  reorderSetlist: (setlistId: string, orderedSongIds: string[]) => void;
  addCustomSong: (song: BegenaSongInput, markSaved?: boolean) => BegenaSong;
  setTargetSong: (song: BegenaSong | null) => void;
  ensureLoaded: () => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({
  children,
  isAmharic,
}: {
  children: ReactNode;
  isAmharic: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [loadingStarted, setLoadingStarted] = useState(false);
  const [songs, setSongs] = useState<BegenaSong[]>([]);
  const [bookMap, setBookMap] = useState<Record<string, BegenaBookInfo>>({});
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());
  const [setlists, setSetlists] = useState<BegenaSetlist[]>([]);

  const [query, setQuery] = useState("");
  const [filterKignit, setFilterKignit] = useState<string | null>(null);
  const [filterZemari, setFilterZemari] = useState<string | null>(null);
  const [onlyWithStrings, setOnlyWithStrings] = useState(false);
  const [sort, setSort] = useState<LibrarySort>("titleAsc");
  const [targetSong, setTargetSong] = useState<BegenaSong | null>(null);

  const ensureLoaded = useCallback(() => {
    if (loaded || loadingStarted) return;
    setLoadingStarted(true);
    void (async () => {
      let baseSongs: BegenaSong[] = [];
      const bMap: Record<string, BegenaBookInfo> = {};
      try {
        const mod = await import("@/data/begena_hymns.json");
        const data = (mod.default ?? mod) as {
          books?: BegenaBookInfo[];
          songs?: BegenaSongInput[];
        };
        for (const b of data.books ?? []) {
          bMap[b.id] = b;
        }
        baseSongs = (data.songs ?? []).map(createBegenaSong);
      } catch {
        baseSongs = [];
      }

      try {
        const customRaw = localStorage.getItem(CUSTOM_SONGS_KEY);
        if (customRaw) {
          const parsedCustom = JSON.parse(customRaw) as BegenaSongInput[];
          const customList = parsedCustom.map(createBegenaSong);
          const existing = new Set(baseSongs.map((s) => s.id));
          const uniqueCustom = customList.filter((c) => !existing.has(c.id));
          baseSongs = [...uniqueCustom, ...baseSongs];
        }
      } catch {
        // ignore storage errors
      }

      const idSet = new Set(baseSongs.map((s) => s.id));
      let nextSaved = new Set<string>();
      try {
        const savedRaw = localStorage.getItem(SAVED_KEY);
        if (savedRaw) {
          const arr = JSON.parse(savedRaw) as string[];
          nextSaved = new Set(arr.filter((id) => idSet.has(id)));
        }
      } catch {
        nextSaved = new Set();
      }

      let nextSetlists: BegenaSetlist[] = [];
      try {
        const setRaw = localStorage.getItem(SETLISTS_KEY);
        if (setRaw) {
          nextSetlists = JSON.parse(setRaw) as BegenaSetlist[];
        }
      } catch {
        nextSetlists = [];
      }

      setBookMap(bMap);
      setSongs(baseSongs);
      setSavedIds(nextSaved);
      setSetlists(nextSetlists);
      setLoaded(true);
    })();
  }, [loaded, loadingStarted]);

  useEffect(() => {
    ensureLoaded();
  }, [ensureLoaded]);

  const songByIdMap = useMemo(() => {
    const m = new Map<string, BegenaSong>();
    for (const s of songs) m.set(s.id, s);
    return m;
  }, [songs]);

  const persistSaved = (next: Set<string>) => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify([...next]));
    } catch {
      // ignore
    }
  };

  const persistSetlists = (next: BegenaSetlist[]) => {
    try {
      localStorage.setItem(SETLISTS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const toggleSaved = useCallback((songId: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(songId)) next.delete(songId);
      else next.add(songId);
      persistSaved(next);
      return next;
    });
  }, []);

  const createSetlist = useCallback((name: string): BegenaSetlist => {
    const sl: BegenaSetlist = {
      id: `sl-${Date.now()}`,
      name: name.trim(),
      songIds: [],
      createdAt: Date.now(),
    };
    setSetlists((prev) => {
      const next = [sl, ...prev];
      persistSetlists(next);
      return next;
    });
    return sl;
  }, []);

  const deleteSetlist = useCallback((id: string) => {
    setSetlists((prev) => {
      const next = prev.filter((s) => s.id !== id);
      persistSetlists(next);
      return next;
    });
  }, []);

  const renameSetlist = useCallback((id: string, name: string) => {
    const clean = name.trim();
    if (!clean) return;
    setSetlists((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, name: clean } : s));
      persistSetlists(next);
      return next;
    });
  }, []);

  const addSongToSetlist = useCallback((setlistId: string, songId: string) => {
    setSetlists((prev) => {
      const next = prev.map((s) =>
        s.id === setlistId && !s.songIds.includes(songId)
          ? { ...s, songIds: [...s.songIds, songId] }
          : s,
      );
      persistSetlists(next);
      return next;
    });
  }, []);

  const removeSongFromSetlist = useCallback((setlistId: string, songId: string) => {
    setSetlists((prev) => {
      const next = prev.map((s) =>
        s.id === setlistId ? { ...s, songIds: s.songIds.filter((id) => id !== songId) } : s,
      );
      persistSetlists(next);
      return next;
    });
  }, []);

  const reorderSetlist = useCallback((setlistId: string, orderedSongIds: string[]) => {
    setSetlists((prev) => {
      const next = prev.map((s) =>
        s.id === setlistId ? { ...s, songIds: [...orderedSongIds] } : s,
      );
      persistSetlists(next);
      return next;
    });
  }, []);

  const addCustomSong = useCallback((input: BegenaSongInput, markSaved = true): BegenaSong => {
    const created = createBegenaSong(input);
    setSongs((prev) => [created, ...prev.filter((s) => s.id !== created.id)]);
    try {
      const raw = localStorage.getItem(CUSTOM_SONGS_KEY);
      const list = raw ? (JSON.parse(raw) as BegenaSongInput[]) : [];
      list.unshift(input);
      localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(list.slice(0, 100)));
    } catch {
      // ignore
    }
    if (markSaved) {
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.add(created.id);
        persistSaved(next);
        return next;
      });
    }
    return created;
  }, []);

  const availableKignits = useMemo(() => {
    const present = new Set(songs.map((s) => s.kignit));
    return BEGENA_KIGNITS.filter((k) => present.has(k.id));
  }, [songs]);

  const availableZemaris = useMemo(() => {
    const counts = new Map<string, number>();
    const enMap = new Map<string, string>();
    for (const s of songs) {
      if (!s.zemari) continue;
      counts.set(s.zemari, (counts.get(s.zemari) ?? 0) + 1);
      if (s.zemariEn) enMap.set(s.zemari, s.zemariEn);
    }
    return [...counts.entries()]
      .map(([nameAm, count]) => ({
        nameAm,
        nameEn: enMap.get(nameAm) ?? nameAm,
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [songs]);

  const filteredSongs = useMemo(() => {
    const rawLower = query.trim().toLowerCase();
    const foldedQ = foldAmharic(rawLower);
    const compactFoldedQ = foldedQ.replace(/[\s.,:;!?\-–—/\\()]+/g, "");
    const phoneticQ = foldPhoneticEn(rawLower);

    const out = songs.filter((s) => {
      if (filterKignit && s.kignit !== filterKignit) return false;
      if (filterZemari && s.zemari !== filterZemari) return false;
      if (onlyWithStrings && !s.hasStrings) return false;
      if (!foldedQ) return true;
      return (
        s.searchKeyAm.includes(foldedQ) ||
        (compactFoldedQ.length > 0 && s.searchKeyAmCompact.includes(compactFoldedQ)) ||
        s.searchKeyEn.includes(rawLower) ||
        (phoneticQ.length >= 2 && s.searchKeyEnPhonetic.includes(phoneticQ))
      );
    });

    out.sort((a, b) => {
      if (sort === "withStringsFirst") {
        const cmp = (b.hasStrings ? 1 : 0) - (a.hasStrings ? 1 : 0);
        if (cmp !== 0) return cmp;
      }
      return isAmharic ? a.title.localeCompare(b.title) : a.titleEn.localeCompare(b.titleEn);
    });
    return out;
  }, [songs, query, filterKignit, filterZemari, onlyWithStrings, sort, isAmharic]);

  const savedSongs = useMemo(() => songs.filter((s) => savedIds.has(s.id)), [songs, savedIds]);

  const activeFilterCount =
    (filterKignit ? 1 : 0) + (filterZemari ? 1 : 0) + (onlyWithStrings ? 1 : 0);

  return (
    <LibraryContext.Provider
      value={{
        loaded,
        allSongs: songs,
        filteredSongs,
        savedIds,
        savedSongs,
        setlists,
        availableKignits,
        availableZemaris,
        query,
        filterKignit,
        filterZemari,
        onlyWithStrings,
        sort,
        activeFilterCount,
        targetSong,
        setQuery,
        setFilterKignit,
        setFilterZemari,
        setOnlyWithStrings,
        applyFilters: ({ kignit, zemari, onlyWithStrings: ows }) => {
          setFilterKignit(kignit);
          setFilterZemari(zemari);
          if (ows !== undefined) setOnlyWithStrings(ows);
        },
        resetFilters: () => {
          setFilterKignit(null);
          setFilterZemari(null);
          setOnlyWithStrings(false);
        },
        cycleSort: () => setSort((prev) => (prev === "titleAsc" ? "withStringsFirst" : "titleAsc")),
        songById: (id) => songByIdMap.get(id),
        bookOf: (id) => bookMap[id],
        isSaved: (id) => savedIds.has(id),
        toggleSaved,
        createSetlist,
        deleteSetlist,
        renameSetlist,
        addSongToSetlist,
        removeSongFromSetlist,
        reorderSetlist,
        addCustomSong,
        setTargetSong,
        ensureLoaded,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used inside LibraryProvider");
  return ctx;
}
