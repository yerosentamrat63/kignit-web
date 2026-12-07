import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { CoachMarkOverlay } from "../components/CoachMarkOverlay";
import { FloatingDock } from "../components/FloatingDock";
import { LanguageModal } from "../components/LanguageModal";
import { OnboardingOverlay } from "../components/OnboardingOverlay";
import { DetectorProvider, useDetector } from "../lib/detector-store";
import { LibraryProvider } from "../lib/library-store";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { capturePageView, initPostHog } from "../lib/posthog";
import { SettingsProvider, useSettings } from "../lib/settings";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-extrabold text-[var(--ink)]">404</h1>
        <h2 className="font-display mt-4 text-xl font-bold text-[var(--ink)]">Page not found</h2>
        <p className="font-mono-kignit mt-2 text-sm text-[var(--mute)]">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="kignit-btn-primary inline-flex items-center justify-center rounded-full px-6 py-3 text-sm"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-bold tracking-tight text-[var(--ink)]">
          This page didn't load
        </h1>
        <p className="font-mono-kignit mt-2 text-sm text-[var(--mute)]">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="kignit-btn-primary inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm"
          >
            Try again
          </button>
          <a
            href="/"
            className="kignit-btn-outline inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      { title: "Kignit — Ethiopian Kignit Detector & Chromatic Tuner" },
      {
        name: "description",
        content:
          "Detect the ቅኝት (kignit) of Ethiopian kirar and begena mezmurs — Tizita, Bati, Ambassel, Anchihoye — by listening or uploading audio.",
      },
      { name: "theme-color", content: "#d8cfbc" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Kignit" },
      { name: "author", content: "Kignit" },
      { property: "og:title", content: "Kignit — Ethiopian Kignit Detector" },
      {
        property: "og:description",
        content: "Identify the Ethiopian modal scale of any kirar or begena mezmur in seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=JetBrains+Mono:wght@400;500;700&family=Noto+Sans+Ethiopic:wght@400;500;700;800&display=swap",
      },
      { rel: "icon", href: "/icons/icon-192.svg", type: "image/svg+xml" },
      {
        rel: "apple-touch-icon",
        href: "/icons/icon-192.svg",
      },
    ],
    scripts: [
      {
        children:
          "try{var t=localStorage.getItem('kignit_theme_mode');if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');var m=document.querySelector('meta[name=\"theme-color\"]');if(m)m.setAttribute('content','#11120d');}else{document.documentElement.setAttribute('data-theme','light');}}catch(e){}",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AppChrome() {
  const location = useLocation();
  const { stopIfRecording } = useDetector();

  useEffect(() => {
    capturePageView(location.pathname);
    if (location.pathname !== "/") {
      stopIfRecording();
    }
  }, [location.pathname, stopIfRecording]);

  const showDock = !location.pathname.startsWith("/strings");

  return (
    <div className="relative min-h-screen bg-[var(--bg)] text-[var(--ink)] transition-colors duration-200">
      <div className="kignit-grain" />
      <main className="relative z-20">
        {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
        <Outlet />
      </main>
      {showDock && <FloatingDock />}
      <OnboardingOverlay />
      <LanguageModal />
      <CoachMarkOverlay />
    </div>
  );
}

function LibraryWithSettings({ children }: { children: ReactNode }) {
  const { isAmharic } = useSettings();
  return <LibraryProvider isAmharic={isAmharic}>{children}</LibraryProvider>;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    initPostHog();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <LibraryWithSettings>
          <DetectorProvider>
            <AppChrome />
          </DetectorProvider>
        </LibraryWithSettings>
      </SettingsProvider>
    </QueryClientProvider>
  );
}
