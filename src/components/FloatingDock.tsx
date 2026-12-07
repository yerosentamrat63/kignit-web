import { Link, useLocation } from "@tanstack/react-router";
import { useSettings } from "@/lib/settings";

type TabId = "detector" | "library" | "scales" | "tuner" | "history";

function DockIcon({ tab, active }: { tab: TabId; active: boolean }) {
  const stroke = active ? "#11120d" : "var(--dock-inactive)";

  if (tab === "detector") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 18V5l11-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="17" cy="16" r="3" />
      </svg>
    );
  }
  if (tab === "library") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19.5v20H6.5a2.5 2.5 0 0 1 0-5H19.5" />
      </svg>
    );
  }
  if (tab === "scales") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 20h4v-4h4v-4h4V8h4V4" />
      </svg>
    );
  }
  if (tab === "tuner") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="2.5" />
      </svg>
    );
  }
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3.2 2.2" />
    </svg>
  );
}

export function FloatingDock() {
  const { strings } = useSettings();
  const { pathname } = useLocation();

  const items: {
    tab: TabId;
    to: "/" | "/library" | "/kignits" | "/tuner" | "/history";
    label: string;
  }[] = [
    { tab: "detector", to: "/", label: strings.navDetector },
    { tab: "library", to: "/library", label: strings.navLibrary },
    { tab: "scales", to: "/kignits", label: strings.navScales },
    { tab: "tuner", to: "/tuner", label: strings.navTuner },
    { tab: "history", to: "/history", label: strings.navHistory },
  ];

  const activeTab: TabId = pathname.startsWith("/library")
    ? "library"
    : pathname === "/kignits"
      ? "scales"
      : pathname === "/tuner"
        ? "tuner"
        : pathname === "/history"
          ? "history"
          : "detector";

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4"
      style={{ paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))" }}
    >
      <nav
        id="kignit-floating-dock"
        aria-label="Primary navigation"
        className="pointer-events-auto flex h-[68px] w-full max-w-md items-center rounded-[34px] border p-1.5 transition-colors"
        style={{
          backgroundColor: "var(--dock-bg)",
          borderColor: "var(--dock-line)",
          boxShadow: "var(--shadow)",
        }}
      >
        {items.map((item) => {
          const isActive = item.tab === activeTab;
          return (
            <Link
              key={item.tab}
              to={item.to}
              aria-current={isActive ? "page" : undefined}
              className="flex h-[54px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[26px] px-1 transition-colors duration-150 hover:opacity-90"
              style={{
                backgroundColor: isActive ? "var(--dock-active)" : "transparent",
                color: isActive ? "#11120d" : "var(--dock-inactive)",
              }}
            >
              <DockIcon tab={item.tab} active={isActive} />
              <span
                className="font-display max-w-full truncate text-[10.5px] leading-[1.05]"
                style={{
                  fontWeight: isActive ? 700 : 500,
                  letterSpacing: strings.isAmharic ? "-0.01em" : "-0.015em",
                }}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
