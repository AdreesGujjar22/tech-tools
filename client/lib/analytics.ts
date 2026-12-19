// Google Analytics settings and the visitor's consent choice, in one place.
// The measurement ID is public by design; it can be changed with NEXT_PUBLIC_GA_ID.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-KPHLTKW84R";
// Analytics runs only in a production build, so local work and previews never count as visits.
export const ANALYTICS_ENABLED = process.env.NODE_ENV === "production" && Boolean(GA_ID);

export const CONSENT_KEY = "techtools-consent";
export const CONSENT_OPEN_EVENT = "techtools:consent-open";
export type ConsentChoice = "granted" | "denied";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function readConsent(): ConsentChoice | null {
  try {
    const value = window.localStorage.getItem(CONSENT_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice) {
  try {
    window.localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage blocked: the choice still applies for this visit.
  }
  window.gtag?.("consent", "update", { analytics_storage: choice });
}
