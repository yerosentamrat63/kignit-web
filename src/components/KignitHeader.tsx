import { LyreLogo } from "./LyreLogo";
import { useSettings } from "@/lib/settings";

export function GlobeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" />
    </svg>
  );
}

interface KignitHeaderProps {
  showBrand?: boolean;
  eyebrow?: string;
  titleA: string;
  titleB: string;
  lead?: string;
}

export function KignitHeader({
  showBrand = false,
  eyebrow,
  titleA,
  titleB,
  lead,
}: KignitHeaderProps) {
  const { strings, openLanguageModal } = useSettings();
  const isAm = strings.isAmharic;

  return (
    <header className="mb-4">
      <div className="flex h-11 items-center justify-between">
        {showBrand ? (
          <div className="flex items-center gap-2.5">
            <LyreLogo size={30} color="var(--acc)" />
            <span
              className="font-display text-[22px] font-extrabold leading-none text-[var(--ink)]"
              style={{ letterSpacing: isAm ? "-0.01em" : "-0.04em" }}
            >
              {strings.brand}
            </span>
          </div>
        ) : (
          <span
            className="font-mono-kignit text-[11px] font-medium uppercase text-[var(--mute)]"
            style={{ letterSpacing: isAm ? "0.05em" : "0.16em" }}
          >
            {(eyebrow ?? "").toUpperCase()}
          </span>
        )}

        <button
          type="button"
          id="kignit-lang-button"
          aria-label={strings.langLabel}
          onClick={openLanguageModal}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--card)] text-[var(--ink)] transition hover:bg-[var(--card2)] active:scale-95"
        >
          <GlobeIcon size={22} />
        </button>
      </div>

      <h1
        className={`font-display font-extrabold leading-[1.05] text-[var(--ink)] ${
          showBrand ? "mt-6" : "mt-3.5"
        } ${
          isAm
            ? showBrand
              ? "text-[38px] sm:text-[42px]"
              : "text-[36px] sm:text-[40px]"
            : showBrand
              ? "text-[42px] sm:text-[46px]"
              : "text-[40px] sm:text-[44px]"
        }`}
        style={{ letterSpacing: isAm ? "-0.01em" : "-0.04em" }}
      >
        {titleA} <span className="text-[var(--acc)]">{titleB}</span>
      </h1>

      {lead && (
        <p className="font-mono-kignit mt-3 text-[13px] leading-[1.6] text-[var(--mute)] sm:text-sm">
          {lead}
        </p>
      )}
    </header>
  );
}
