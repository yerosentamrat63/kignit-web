import { LyreLogo } from "./LyreLogo";
import { useSettings } from "@/lib/settings";

export function LanguageModal() {
  const {
    languageModalOpen,
    closeLanguageModal,
    language,
    setLanguage,
    isDark,
    setThemeMode,
    strings,
  } = useSettings();

  if (!languageModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Language and appearance settings"
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ backgroundColor: "var(--bg)" }}
    >
      <div className="kignit-grain" />
      <div
        className="relative z-20 mx-auto flex min-h-screen max-w-lg flex-col px-6 pb-8"
        style={{
          paddingTop: "calc(16px + env(safe-area-inset-top, 0px))",
          paddingBottom: "calc(32px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="Close"
            onClick={closeLanguageModal}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] transition hover:bg-[var(--card2)] active:scale-95"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div
          className="mt-6 flex h-[84px] w-[84px] items-center justify-center rounded-[26px]"
          style={{ backgroundColor: "var(--mark-bg)" }}
        >
          <LyreLogo size={56} color="var(--mark-fg)" />
        </div>

        <h2
          className="font-display mt-9 whitespace-pre-line text-[40px] font-extrabold leading-[1.05] text-[var(--ink)]"
          style={{ letterSpacing: "-0.04em" }}
        >
          {"Language\nቋንቋ"}
        </h2>

        <div className="mt-8 space-y-3.5">
          <button
            type="button"
            onClick={() => {
              setLanguage("en");
              closeLanguageModal();
            }}
            className="flex w-full items-center justify-between rounded-[22px] border px-5 py-[18px] text-left transition active:scale-[0.99]"
            style={{
              backgroundColor: language === "en" ? "var(--res-top)" : "var(--card)",
              borderColor: language === "en" ? "var(--acc)" : "var(--line)",
              borderWidth: language === "en" ? "1.5px" : "1px",
            }}
          >
            <div>
              <div
                className="font-display text-[22px] font-bold text-[var(--ink)]"
                style={{ letterSpacing: "-0.02em" }}
              >
                English
              </div>
              <div
                className="font-mono-kignit mt-1 text-[10.5px] font-medium uppercase text-[var(--mute)]"
                style={{ letterSpacing: "0.14em" }}
              >
                CONTINUE IN ENGLISH
              </div>
            </div>
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full border"
              style={{
                backgroundColor: language === "en" ? "var(--acc)" : "transparent",
                borderColor: language === "en" ? "var(--acc)" : "var(--dim)",
              }}
            >
              {language === "en" && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--on-acc)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setLanguage("am");
              closeLanguageModal();
            }}
            className="flex w-full items-center justify-between rounded-[22px] border px-5 py-[18px] text-left transition active:scale-[0.99]"
            style={{
              backgroundColor: language === "am" ? "var(--res-top)" : "var(--card)",
              borderColor: language === "am" ? "var(--acc)" : "var(--line)",
              borderWidth: language === "am" ? "1.5px" : "1px",
            }}
          >
            <div>
              <div className="font-display text-[22px] font-bold text-[var(--ink)]">አማርኛ</div>
              <div className="font-mono-kignit mt-1 text-[10.5px] font-medium text-[var(--mute)]">
                በአማርኛ ቀጥል
              </div>
            </div>
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full border"
              style={{
                backgroundColor: language === "am" ? "var(--acc)" : "transparent",
                borderColor: language === "am" ? "var(--acc)" : "var(--dim)",
              }}
            >
              {language === "am" && (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--on-acc)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
          </button>
        </div>

        <div className="mt-7">
          <p
            className="font-mono-kignit mb-2.5 text-[10.5px] font-medium uppercase text-[var(--mute)]"
            style={{ letterSpacing: strings.isAmharic ? "0.04em" : "0.14em" }}
          >
            {strings.appearanceLabel.toUpperCase()}
          </p>
          <div className="grid grid-cols-2 gap-1.5 rounded-[22px] border border-[var(--line)] bg-[var(--card)] p-1.5">
            <button
              type="button"
              onClick={() => setThemeMode("light")}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl transition"
              style={{
                backgroundColor: !isDark ? "var(--acc)" : "transparent",
                color: !isDark ? "var(--on-acc)" : "var(--ink)",
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
              <span className="font-display text-[15px] font-bold">{strings.lightModeLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setThemeMode("dark")}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl transition"
              style={{
                backgroundColor: isDark ? "var(--acc)" : "transparent",
                color: isDark ? "var(--on-acc)" : "var(--ink)",
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
              <span className="font-display text-[15px] font-bold">{strings.darkModeLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
