import posthog from "posthog-js";

const POSTHOG_KEY =
  (import.meta.env.VITE_POSTHOG_KEY as string | undefined) ||
  "phc_AcadATARGcckCcgRsgsdqberiSAZ3YoZqUMRu3TgsGLz";

const POSTHOG_HOST =
  (import.meta.env.VITE_POSTHOG_HOST as string | undefined) ||
  "https://us.i.posthog.com";

let isInitialized = false;

export function initPostHog(): void {
  if (typeof window === "undefined" || isInitialized) return;

  if (POSTHOG_KEY) {
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      person_profiles: "identified_only",
      capture_pageview: false, // Explicitly tracked via TanStack Router
      capture_pageleave: true,
      autocapture: true,
      session_recording: {
        maskAllInputs: true,
      },
    });
    isInitialized = true;
  }
}

export function capturePageView(pathname: string, search = ""): void {
  if (typeof window === "undefined" || !isInitialized) return;
  const currentUrl =
    window.location.origin + pathname + (search ? `?${search}` : "");
  posthog.capture("$pageview", {
    $current_url: currentUrl,
  });
}

export function trackEvent(
  eventName: string,
  properties?: Record<string, unknown>,
): void {
  if (typeof window === "undefined" || !isInitialized) return;
  posthog.capture(eventName, properties);
}

export { posthog };
