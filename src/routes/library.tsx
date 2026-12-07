import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { KignitCircleBtn, KignitTag } from "@/components/BegenaBadges";
import {
  countRetunesForSongs,
  getKignitTagLabel,
  groupSetlistByKignit,
  kignitMetaOf,
  songIndexLetter,
  type BegenaSetlist,
  type BegenaSong,
} from "@/lib/begena-library";
import { useLibrary } from "@/lib/library-store";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { title: "Begena Library — Kignit (ቅኝት)" },
      {
        name: "description",
        content: "Ethiopian Begena hymns, lyrics, string numbers, and practice setlists.",
      },
    ],
  }),
  component: LibraryPage,
});

function isRefrainLine(line: string): boolean {
  const t = line.trim();
  return t.startsWith("አዝ") || t.includes("/2/") || t.includes("/፪/");
}

function LibraryPage() {
  const navigate = useNavigate();
  const { strings, openLanguageModal } = useSettings();
  const lib = useLibrary();
  const isAm = strings.isAmharic;

  const [activeSongId, setActiveSongId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [setlistsOpen, setSetlistsOpen] = useState(false);
  const [setlistsTab, setSetlistsTab] = useState<"setlists" | "saved">("setlists");
  const [activeSetlistId, setActiveSetlistId] = useState<string | null>(null);
  const [addToSetlistSongId, setAddToSetlistSongId] = useState<string | null>(null);
  const [newSetlistName, setNewSetlistName] = useState("");
  const [creatingSetlist, setCreatingSetlist] = useState(false);

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Grouped letter sections when sorted alphabetically
  const { grouped, railLetters } = useMemo(() => {
    const showLetters = lib.sort === "titleAsc";
    const sections: { letter: string; songs: BegenaSong[] }[] = [];
    const letters: string[] = [];
    let currentLetter: string | null = null;

    for (const song of lib.filteredSongs) {
      const letter = showLetters ? songIndexLetter(song, isAm) : "";
      if (showLetters && letter !== currentLetter) {
        currentLetter = letter;
        letters.push(letter);
        sections.push({ letter, songs: [song] });
      } else if (sections.length === 0) {
        sections.push({ letter: "", songs: [song] });
      } else {
        sections[sections.length - 1].songs.push(song);
      }
    }
    return { grouped: sections, railLetters: letters };
  }, [lib.filteredSongs, lib.sort, isAm]);

  const activeSong = activeSongId ? lib.songById(activeSongId) : undefined;
  const activeSetlist = activeSetlistId
    ? lib.setlists.find((s) => s.id === activeSetlistId)
    : undefined;

  function handleTuneForSong(song: BegenaSong) {
    lib.setTargetSong(song);
    setActiveSongId(null);
    setActiveSetlistId(null);
    setSetlistsOpen(false);
    void navigate({ to: "/tuner" });
  }

  function scrollToLetter(letter: string) {
    const el = sectionRefs.current[letter];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Filter draft values when sheet is open
  const [draftKignit, setDraftKignit] = useState<string | null>(lib.filterKignit);
  const [draftZemari, setDraftZemari] = useState<string | null>(lib.filterZemari);
  const [draftWithStrings, setDraftWithStrings] = useState(lib.onlyWithStrings);

  const filterPreviewCount = useMemo(
    () =>
      lib.allSongs.filter((s) => {
        if (draftKignit && s.kignit !== draftKignit) return false;
        if (draftZemari && s.zemari !== draftZemari) return false;
        if (draftWithStrings && !s.hasStrings) return false;
        return true;
      }).length,
    [lib.allSongs, draftKignit, draftZemari, draftWithStrings],
  );

  function openFilterModal() {
    setDraftKignit(lib.filterKignit);
    setDraftZemari(lib.filterZemari);
    setDraftWithStrings(lib.onlyWithStrings);
    setFiltersOpen(true);
  }

  return (
    <div
      className="mx-auto max-w-xl px-5"
      style={{
        paddingTop: "calc(16px + env(safe-area-inset-top, 0px))",
        paddingBottom: "calc(112px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      {/* Top Bar (Eyebrow + Setlists + Language) */}
      <div className="flex h-11 items-center justify-between">
        <span
          className="font-mono-kignit text-[11px] font-medium uppercase text-[var(--mute)]"
          style={{ letterSpacing: isAm ? "0.04em" : "0.16em" }}
        >
          {strings.libraryEyebrow.toUpperCase()}
        </span>
        <div className="flex items-center gap-2">
          <KignitCircleBtn
            id="kignit-library-setlists"
            ariaLabel={strings.setlistsTab}
            badgeCount={lib.setlists.length + lib.savedIds.size}
            onClick={() => {
              setActiveSetlistId(null);
              setSetlistsOpen(true);
            }}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path
                d="M21 15V6M18.5 18a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM12 12H3M16 6H3M12 18H3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </KignitCircleBtn>

          <KignitCircleBtn
            id="kignit-lang-button"
            ariaLabel={strings.langLabel}
            onClick={openLanguageModal}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </KignitCircleBtn>
        </div>
      </div>

      {/* H1 */}
      <h1
        className="font-display mt-3 text-[34px] font-extrabold leading-[1.04] text-[var(--ink)]"
        style={{ letterSpacing: isAm ? "-0.02em" : "-0.03em" }}
      >
        {strings.libraryTitleA} <span className="text-[var(--acc)]">{strings.libraryTitleB}</span>
      </h1>

      {/* Search + Filter Pill */}
      <div
        id="kignit-library-search"
        className="kignit-card mt-3.5 flex h-[52px] items-center gap-2.5 rounded-[26px] pl-4 pr-1.5"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--mute)"
          strokeWidth="2"
          className="shrink-0"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="search"
          value={lib.query}
          onChange={(e) => lib.setQuery(e.target.value)}
          placeholder={strings.searchHymnsHint}
          className="font-display min-w-0 flex-1 bg-transparent text-[15px] font-medium text-[var(--ink)] outline-none placeholder:text-[var(--mute)]"
        />
        {lib.query && (
          <button
            type="button"
            onClick={() => lib.setQuery("")}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--mute)] hover:bg-[var(--card2)]"
            aria-label="Clear search"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
        <div className="relative">
          <button
            type="button"
            onClick={openFilterModal}
            aria-label={strings.filtersTitle}
            className="flex h-10 w-10 items-center justify-center rounded-full border transition"
            style={{
              backgroundColor: lib.activeFilterCount > 0 ? "var(--acc)" : "var(--card2)",
              borderColor: "var(--line)",
              color: lib.activeFilterCount > 0 ? "var(--on-acc)" : "var(--ink)",
            }}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <line x1="4" y1="21" x2="4" y2="14" />
              <line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" />
              <line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" />
              <line x1="9" y1="8" x2="15" y2="8" />
              <line x1="17" y1="16" x2="23" y2="16" />
            </svg>
          </button>
          {lib.activeFilterCount > 0 && (
            <span
              className="font-mono-kignit pointer-events-none absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white"
              style={{ backgroundColor: "var(--sage)", border: "1.5px solid var(--card)" }}
            >
              {lib.activeFilterCount}
            </span>
          )}
        </div>
      </div>

      {/* Horizontal Filter Chips */}
      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        <FilterChip
          label={strings.filterAll}
          selected={!lib.filterKignit && !lib.onlyWithStrings}
          onClick={() => lib.resetFilters()}
        />
        <FilterChip
          label={strings.filterWithStrings}
          selected={lib.onlyWithStrings}
          onClick={() => lib.setOnlyWithStrings(!lib.onlyWithStrings)}
        />
        {lib.availableKignits.map((k) => (
          <FilterChip
            key={k.id}
            label={getKignitTagLabel(k, isAm)}
            selected={lib.filterKignit === k.id}
            onClick={() => lib.setFilterKignit(lib.filterKignit === k.id ? null : k.id)}
          />
        ))}
      </div>

      {/* Count + Sort Row */}
      <div className="mt-3 flex items-center justify-between pb-2">
        <span className="font-mono-kignit text-[11px] font-medium text-[var(--mute)]">
          {strings.hymnCountLabel(lib.filteredSongs.length)}
        </span>
        <button
          type="button"
          onClick={lib.cycleSort}
          className="kignit-card flex items-center gap-1 rounded-[14px] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] transition hover:bg-[var(--card2)]"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--mute)"
            strokeWidth="2.1"
          >
            <polyline points="7 15 12 20 17 15" />
            <polyline points="7 9 12 4 17 9" />
          </svg>
          <span className="font-mono-kignit">{strings.sortLabel(lib.sort)}</span>
        </button>
      </div>

      {/* Hymn List + Alphabet Jump Rail */}
      {!lib.loaded ? (
        <div className="kignit-card mt-4 rounded-[22px] p-8 text-center">
          <span className="font-mono-kignit text-xs text-[var(--mute)]">Loading hymns…</span>
        </div>
      ) : lib.filteredSongs.length === 0 ? (
        <div className="kignit-card mt-4 flex flex-col items-center rounded-[22px] p-8 text-center">
          <p className="font-display text-base font-bold text-[var(--ink)]">
            {strings.noMatchingHymns}
          </p>
          <button
            type="button"
            onClick={() => {
              lib.setQuery("");
              lib.resetFilters();
            }}
            className="kignit-btn-outline mt-3 rounded-[20px] px-4 py-2 text-xs"
          >
            {strings.resetFiltersBtn}
          </button>
        </div>
      ) : (
        <div className="relative flex gap-1.5">
          <div className="min-w-0 flex-1 space-y-2">
            {grouped.map((section, sIdx) => (
              <div
                key={section.letter || sIdx}
                ref={(el) => {
                  if (section.letter) sectionRefs.current[section.letter] = el;
                }}
              >
                {section.letter && (
                  <div className="font-display py-1.5 pl-1 text-xs font-extrabold text-[var(--acc)]">
                    {section.letter}
                  </div>
                )}
                <div className="space-y-2">
                  {section.songs.map((song) => (
                    <button
                      key={song.id}
                      type="button"
                      onClick={() => setActiveSongId(song.id)}
                      className="kignit-card flex w-full items-center justify-between gap-3 rounded-[18px] px-4 py-3 text-left transition hover:bg-[var(--card2)]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-display text-[15.5px] font-bold text-[var(--ink)]">
                            {song.title}
                          </span>
                          {!isAm && song.titleEn && (
                            <span className="hidden truncate font-display text-xs text-[var(--mute)] sm:inline">
                              · {song.titleEn}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <KignitTag kignitId={song.kignit} isAmharic={isAm} />
                          {song.hasStrings && (
                            <span className="font-mono-kignit rounded-full bg-[var(--chip)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink)]">
                              1–5
                            </span>
                          )}
                          {song.zemari && (
                            <span className="truncate font-display text-[11.5px] text-[var(--mute)]">
                              {isAm ? song.zemari : song.zemariEn || song.zemari}
                            </span>
                          )}
                        </div>
                      </div>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="var(--mute)"
                        strokeWidth="2"
                        className="shrink-0"
                      >
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {railLetters.length > 3 && (
            <div className="sticky top-20 flex max-h-[65vh] shrink-0 flex-col items-center justify-start gap-0.5 overflow-y-auto rounded-full border border-[var(--line)] bg-[var(--card)]/90 px-1 py-1.5 backdrop-blur-xs">
              {railLetters.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => scrollToLetter(letter)}
                  className="font-mono-kignit flex h-4 w-4 items-center justify-center rounded-full text-[9.5px] font-bold text-[var(--mute)] transition hover:bg-[var(--acc)] hover:text-[var(--on-acc)]"
                >
                  {letter}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Song Reader Modal */}
      {activeSong && (
        <SongReaderModal
          song={activeSong}
          isAm={isAm}
          strings={strings}
          isSaved={lib.isSaved(activeSong.id)}
          book={lib.bookOf(activeSong.book)}
          onClose={() => setActiveSongId(null)}
          onToggleSaved={() => lib.toggleSaved(activeSong.id)}
          onAddToSetlist={() => setAddToSetlistSongId(activeSong.id)}
          onTune={() => handleTuneForSong(activeSong)}
        />
      )}

      {/* Filters Sheet */}
      {filtersOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center"
          onClick={() => setFiltersOpen(false)}
        >
          <div
            className="kignit-card max-h-[85vh] w-full max-w-md overflow-y-auto rounded-[28px] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold text-[var(--ink)]">
                {strings.filtersTitle}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setDraftKignit(null);
                  setDraftZemari(null);
                  setDraftWithStrings(false);
                }}
                className="font-mono-kignit text-xs font-semibold text-[var(--acc)]"
              >
                {strings.filterReset}
              </button>
            </div>

            <div className="mt-4">
              <p className="font-mono-kignit text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--mute)]">
                {strings.filterKignitHeading}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {lib.availableKignits.map((k) => (
                  <FilterChip
                    key={k.id}
                    label={getKignitTagLabel(k, isAm)}
                    selected={draftKignit === k.id}
                    onClick={() => setDraftKignit(draftKignit === k.id ? null : k.id)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-4">
              <FilterChip
                label={strings.filterWithStrings}
                selected={draftWithStrings}
                onClick={() => setDraftWithStrings((v) => !v)}
              />
            </div>

            <div className="mt-4">
              <p className="font-mono-kignit text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--mute)]">
                {strings.filterSingerHeading}
              </p>
              <div className="mt-2 flex max-h-44 flex-wrap gap-1.5 overflow-y-auto">
                {lib.availableZemaris.map((z) => (
                  <FilterChip
                    key={z.nameAm}
                    label={`${isAm ? z.nameAm : z.nameEn} (${z.count})`}
                    selected={draftZemari === z.nameAm}
                    onClick={() => setDraftZemari(draftZemari === z.nameAm ? null : z.nameAm)}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                lib.applyFilters({
                  kignit: draftKignit,
                  zemari: draftZemari,
                  onlyWithStrings: draftWithStrings,
                });
                setFiltersOpen(false);
              }}
              className="kignit-btn-primary mt-5 h-12 w-full rounded-3xl text-sm"
            >
              {strings.showHymnsBtn(filterPreviewCount)}
            </button>
          </div>
        </div>
      )}

      {/* Setlists & Saved Modal */}
      {setlistsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center"
          onClick={() => setSetlistsOpen(false)}
        >
          <div
            className="kignit-card max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-[28px] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            {activeSetlist ? (
              <SetlistDetailModalBody
                setlist={activeSetlist}
                lib={lib}
                strings={strings}
                isAm={isAm}
                onBack={() => setActiveSetlistId(null)}
                onOpenSong={(songId) => {
                  setSetlistsOpen(false);
                  setActiveSongId(songId);
                }}
                onTuneForSong={handleTuneForSong}
              />
            ) : (
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-extrabold text-[var(--ink)]">
                    {strings.myHymnsTitleA}{" "}
                    <span className="text-[var(--acc)]">{strings.myHymnsTitleB}</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSetlistsOpen(false)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--card2)] text-[var(--ink)]"
                    aria-label={strings.cancelBtn}
                  >
                    ✕
                  </button>
                </div>

                {/* Segmented Toggle */}
                <div className="mt-4 grid grid-cols-2 gap-1 rounded-3xl bg-[var(--seg)] p-1">
                  <button
                    type="button"
                    onClick={() => setSetlistsTab("setlists")}
                    className="font-display rounded-3xl py-2 text-xs font-bold transition"
                    style={{
                      backgroundColor: setlistsTab === "setlists" ? "var(--card)" : "transparent",
                      color: setlistsTab === "setlists" ? "var(--ink)" : "var(--mute)",
                    }}
                  >
                    {strings.setlistsTab} ({lib.setlists.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetlistsTab("saved")}
                    className="font-display rounded-3xl py-2 text-xs font-bold transition"
                    style={{
                      backgroundColor: setlistsTab === "saved" ? "var(--card)" : "transparent",
                      color: setlistsTab === "saved" ? "var(--ink)" : "var(--mute)",
                    }}
                  >
                    {strings.savedTab} ({lib.savedSongs.length})
                  </button>
                </div>

                {setlistsTab === "setlists" ? (
                  <div className="mt-4 space-y-2.5">
                    {lib.setlists.length === 0 ? (
                      <div className="rounded-2xl bg-[var(--card2)] p-6 text-center">
                        <p className="font-display text-sm font-bold text-[var(--ink)]">
                          {strings.noSetlistsYet}
                        </p>
                        <p className="font-mono-kignit mt-1 text-xs text-[var(--mute)]">
                          {strings.noSetlistsSub}
                        </p>
                      </div>
                    ) : (
                      lib.setlists.map((sl) => {
                        const resolved = sl.songIds
                          .map((id) => lib.songById(id))
                          .filter((s): s is BegenaSong => Boolean(s));
                        const retunes = countRetunesForSongs(resolved);
                        return (
                          <button
                            key={sl.id}
                            type="button"
                            onClick={() => setActiveSetlistId(sl.id)}
                            className="flex w-full items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--card2)] px-4 py-3 text-left transition hover:opacity-90"
                          >
                            <div>
                              <div className="font-display text-[15px] font-bold text-[var(--ink)]">
                                {sl.name}
                              </div>
                              <div className="font-mono-kignit mt-0.5 text-[11px] text-[var(--mute)]">
                                {strings.hymnCountLabel(resolved.length)} ·{" "}
                                {strings.retuneCountLabel(retunes)}
                              </div>
                            </div>
                            <span className="text-[var(--mute)]">›</span>
                          </button>
                        );
                      })
                    )}

                    {creatingSetlist ? (
                      <div className="flex gap-2 pt-2">
                        <input
                          type="text"
                          value={newSetlistName}
                          onChange={(e) => setNewSetlistName(e.target.value)}
                          placeholder={strings.newSetlistHint}
                          className="font-display min-w-0 flex-1 rounded-2xl border border-[var(--chip-border)] bg-[var(--card2)] px-3.5 py-2 text-sm text-[var(--ink)] outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (newSetlistName.trim()) {
                              lib.createSetlist(newSetlistName.trim());
                              setNewSetlistName("");
                              setCreatingSetlist(false);
                            }
                          }}
                          className="kignit-btn-primary rounded-2xl px-4 text-xs"
                        >
                          {strings.createBtn}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCreatingSetlist(true)}
                        className="kignit-btn-outline h-12 w-full rounded-3xl text-sm"
                      >
                        + {strings.newSetlistBtn}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="mt-4 space-y-2">
                    {lib.savedSongs.length === 0 ? (
                      <div className="rounded-2xl bg-[var(--card2)] p-6 text-center">
                        <p className="font-display text-sm font-bold text-[var(--ink)]">
                          {strings.noSavedYet}
                        </p>
                        <p className="font-mono-kignit mt-1 text-xs text-[var(--mute)]">
                          {strings.noSavedSub}
                        </p>
                      </div>
                    ) : (
                      lib.savedSongs.map((song) => (
                        <div
                          key={song.id}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card2)] px-3.5 py-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSetlistsOpen(false);
                              setActiveSongId(song.id);
                            }}
                            className="min-w-0 flex-1 text-left"
                          >
                            <div className="truncate font-display text-sm font-bold text-[var(--ink)]">
                              {song.title}
                            </div>
                            <div className="mt-1">
                              <KignitTag kignitId={song.kignit} isAmharic={isAm} />
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => lib.toggleSaved(song.id)}
                            className="font-mono-kignit rounded-xl px-2.5 py-1 text-xs text-[var(--mute)] hover:text-[var(--ink)]"
                          >
                            ✕
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add to Setlist Modal */}
      {addToSetlistSongId && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center"
          onClick={() => setAddToSetlistSongId(null)}
        >
          <div
            className="kignit-card w-full max-w-md rounded-[28px] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-extrabold text-[var(--ink)]">
              {strings.addToSetlistTitle}
            </h3>
            <div className="mt-3 space-y-2">
              {lib.setlists.map((sl) => {
                const includes = sl.songIds.includes(addToSetlistSongId);
                return (
                  <button
                    key={sl.id}
                    type="button"
                    onClick={() => {
                      if (includes) lib.removeSongFromSetlist(sl.id, addToSetlistSongId);
                      else lib.addSongToSetlist(sl.id, addToSetlistSongId);
                    }}
                    className="flex w-full items-center justify-between rounded-2xl border border-[var(--line)] bg-[var(--card2)] px-4 py-2.5 text-left"
                  >
                    <span className="font-display text-sm font-bold text-[var(--ink)]">
                      {sl.name}
                    </span>
                    <span className="font-mono-kignit text-xs font-bold text-[var(--acc)]">
                      {includes ? "✓" : "+"}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={newSetlistName}
                onChange={(e) => setNewSetlistName(e.target.value)}
                placeholder={strings.newSetlistHint}
                className="font-display min-w-0 flex-1 rounded-2xl border border-[var(--chip-border)] bg-[var(--card2)] px-3.5 py-2 text-sm text-[var(--ink)] outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (newSetlistName.trim()) {
                    const sl = lib.createSetlist(newSetlistName.trim());
                    lib.addSongToSetlist(sl.id, addToSetlistSongId);
                    setNewSetlistName("");
                  }
                }}
                className="kignit-btn-primary rounded-2xl px-4 text-xs"
              >
                {strings.createBtn}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setAddToSetlistSongId(null)}
              className="kignit-btn-outline mt-3 h-11 w-full rounded-3xl text-xs"
            >
              {strings.doneBtn}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-mono-kignit shrink-0 rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition"
      style={{
        backgroundColor: selected ? "var(--acc)" : "var(--card)",
        borderColor: selected ? "var(--acc)" : "var(--chip-border)",
        color: selected ? "var(--on-acc)" : "var(--ink)",
      }}
    >
      {label}
    </button>
  );
}

function SongReaderModal({
  song,
  isAm,
  strings,
  isSaved,
  book,
  onClose,
  onToggleSaved,
  onAddToSetlist,
  onTune,
}: {
  song: BegenaSong;
  isAm: boolean;
  strings: ReturnType<typeof useSettings>["strings"];
  isSaved: boolean;
  book?: { nameAm: string; nameEn: string };
  onClose: () => void;
  onToggleSaved: () => void;
  onAddToSetlist: () => void;
  onTune: () => void;
}) {
  const meta = kignitMetaOf(song.kignit);
  const noteNames = meta.intervals.map((i) => strings.pitchNames[i % 12]).join(" ");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center"
      onClick={onClose}
    >
      <div
        className="kignit-card max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <KignitCircleBtn ariaLabel={strings.backLabel} onClick={onClose}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </KignitCircleBtn>

          <div className="flex items-center gap-2">
            <KignitCircleBtn ariaLabel={strings.savedTab} active={isSaved} onClick={onToggleSaved}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={isSaved ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </KignitCircleBtn>
            <KignitCircleBtn ariaLabel={strings.addToSetlistTitle} onClick={onAddToSetlist}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </KignitCircleBtn>
          </div>
        </div>

        <h2 className="font-display mt-4 text-[28px] font-extrabold leading-tight text-[var(--ink)]">
          {song.title}
        </h2>
        {!isAm && song.titleEn && (
          <p className="font-display mt-0.5 text-sm font-semibold text-[var(--mute)]">
            {song.titleEn}
          </p>
        )}
        {song.zemari && (
          <p className="font-display mt-1 text-xs text-[var(--mute)]">
            {isAm ? song.zemari : song.zemariEn || song.zemari}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <KignitTag kignitId={song.kignit} isAmharic={isAm} />
          {book && (
            <span className="font-mono-kignit text-[11px] text-[var(--mute)]">
              {isAm ? book.nameAm : book.nameEn} · {strings.pageShort(song.page)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onTune}
          className="kignit-btn-primary mt-4 h-12 w-full rounded-3xl text-sm"
        >
          {strings.tuneForSongBtn}
        </button>
        <p className="font-mono-kignit mt-2 text-center text-[11px] text-[var(--mute)]">
          {strings.filterKignitHeading} · {getKignitTagLabel(meta, isAm)} · {noteNames}
        </p>

        {/* Strings Card */}
        <div className="mt-4 rounded-[22px] border border-[var(--line)] bg-[var(--card2)] p-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-display text-base font-bold text-[var(--ink)]">
              {strings.stringNumbersHeading}
            </span>
            {song.hasStrings && (
              <span className="font-mono-kignit text-[11px] font-semibold text-[var(--mute)]">
                1–5
              </span>
            )}
          </div>
          {song.hasStrings ? (
            <div className="space-y-2">
              {song.strings.map((row, rIdx) => (
                <div key={rIdx} className="flex flex-wrap gap-1.5">
                  {row.map((tok, tIdx) => (
                    <span
                      key={tIdx}
                      className="font-mono-kignit rounded-[10px] border border-[var(--chip-border)] bg-[var(--chip)] px-2.5 py-1 text-base font-bold tracking-[0.14em] text-[var(--ink)]"
                    >
                      {tok}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <p className="font-display text-xs leading-relaxed text-[var(--mute)]">
              {strings.noStringTabNote}
            </p>
          )}
        </div>

        {/* Lyrics Card */}
        {song.lyrics.length > 0 && (
          <div className="mt-3 rounded-[22px] border border-[var(--line)] bg-[var(--card2)] p-4">
            <h3 className="font-display mb-2.5 text-base font-bold text-[var(--ink)]">
              {strings.lyricsHeading}
            </h3>
            <div className="space-y-1.5">
              {song.lyrics.map((line, idx) => (
                <p
                  key={idx}
                  className={`font-display text-sm leading-relaxed text-[var(--ink)] ${
                    isRefrainLine(line) ? "pl-4 text-[var(--acc)]" : ""
                  }`}
                >
                  {line}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SetlistDetailModalBody({
  setlist,
  lib,
  strings,
  isAm,
  onBack,
  onOpenSong,
  onTuneForSong,
}: {
  setlist: BegenaSetlist;
  lib: ReturnType<typeof useLibrary>;
  strings: ReturnType<typeof useSettings>["strings"];
  isAm: boolean;
  onBack: () => void;
  onOpenSong: (songId: string) => void;
  onTuneForSong: (song: BegenaSong) => void;
}) {
  const songs = setlist.songIds
    .map((id) => lib.songById(id))
    .filter((s): s is BegenaSong => Boolean(s));
  const groups = groupSetlistByKignit(songs);

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="font-mono-kignit rounded-xl bg-[var(--card2)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
        >
          ← {strings.setlistsTab}
        </button>
        <button
          type="button"
          onClick={() => {
            lib.deleteSetlist(setlist.id);
            onBack();
          }}
          className="font-mono-kignit text-xs font-semibold text-[var(--danger-fg)]"
        >
          {strings.deleteBtn}
        </button>
      </div>

      <h3 className="font-display mt-3 text-xl font-extrabold text-[var(--ink)]">{setlist.name}</h3>
      <p className="font-mono-kignit mt-0.5 text-xs text-[var(--mute)]">
        {strings.hymnCountLabel(songs.length)} ·{" "}
        {strings.retuneCountLabel(countRetunesForSongs(songs))}
      </p>

      {songs.length > 0 && (
        <button
          type="button"
          onClick={() => onTuneForSong(songs[0])}
          className="kignit-btn-primary mt-3.5 h-11 w-full rounded-3xl text-xs"
        >
          ▶ {strings.startPracticeBtn}
        </button>
      )}

      <div className="mt-4 space-y-4">
        {groups.map((grp) => {
          const meta = kignitMetaOf(grp.kignit);
          return (
            <div key={`${grp.kignit}-${grp.startIndex}`} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono-kignit text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--acc)]">
                  {grp.isFirstGroup ? strings.tuneFirstLabel : strings.retuneHereLabel} ·{" "}
                  {getKignitTagLabel(meta, isAm)}
                </span>
                <button
                  type="button"
                  onClick={() => onTuneForSong(grp.songs[0])}
                  className="font-mono-kignit rounded-xl bg-[var(--acc)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--on-acc)]"
                >
                  {strings.tuneShortBtn}
                </button>
              </div>
              {grp.songs.map((song, localIdx) => {
                const flatIdx = grp.startIndex + localIdx;
                return (
                  <div
                    key={`${song.id}-${flatIdx}`}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card2)] px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenSong(song.id)}
                      className="min-w-0 flex-1 text-left font-display text-sm font-bold text-[var(--ink)]"
                    >
                      <span className="block truncate">{song.title}</span>
                    </button>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={flatIdx === 0}
                        onClick={() => {
                          if (flatIdx === 0) return;
                          const next = [...setlist.songIds];
                          [next[flatIdx - 1], next[flatIdx]] = [next[flatIdx], next[flatIdx - 1]];
                          lib.reorderSetlist(setlist.id, next);
                        }}
                        aria-label="Move up"
                        className="font-mono-kignit rounded-lg px-1.5 py-1 text-xs text-[var(--mute)] hover:text-[var(--ink)] disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={flatIdx >= setlist.songIds.length - 1}
                        onClick={() => {
                          if (flatIdx >= setlist.songIds.length - 1) return;
                          const next = [...setlist.songIds];
                          [next[flatIdx], next[flatIdx + 1]] = [next[flatIdx + 1], next[flatIdx]];
                          lib.reorderSetlist(setlist.id, next);
                        }}
                        aria-label="Move down"
                        className="font-mono-kignit rounded-lg px-1.5 py-1 text-xs text-[var(--mute)] hover:text-[var(--ink)] disabled:opacity-30"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        onClick={() => lib.removeSongFromSetlist(setlist.id, song.id)}
                        className="font-mono-kignit px-1.5 py-1 text-xs text-[var(--mute)] hover:text-[var(--ink)]"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
