"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/router-compat";
import { ANALYTICS_ENABLED, CONSENT_OPEN_EVENT, readConsent, saveConsent } from "@/lib/analytics";

// Asks once, and again whenever the footer's "Privacy choices" is clicked.
// Until the visitor accepts, Google Analytics runs with analytics_storage "denied"
// (Consent Mode v2, set in app/layout.tsx): no analytics cookies are written.
export default function ConsentBanner() {
  const t = useTranslations("Consent");
  const footer = useTranslations("Footer");
  const routes = useTranslations("Routes");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ANALYTICS_ENABLED) return;
    if (readConsent() === null) setOpen(true);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
  }, []);

  if (!ANALYTICS_ENABLED || !open) return null;

  const choose = (choice: "granted" | "denied") => {
    saveConsent(choice);
    setOpen(false);
  };
  const button =
    "inline-flex min-w-[9rem] items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition";

  return (
    <div
      role="dialog"
      aria-labelledby="consent-title"
      aria-describedby="consent-text"
      className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-3xl rounded-2xl border border-[#C5DCC9] bg-white p-5 shadow-2xl sm:bottom-5"
    >
      <h2 id="consent-title" className="text-base font-bold text-[#1F3A26]">{t("title")}</h2>
      <p id="consent-text" className="mt-1 text-sm leading-relaxed text-[#4A6857]">
        {t("text")}{" "}
        <Link to={routes("privacy")} className="font-semibold text-[#10A968] underline underline-offset-2">
          {footer("privacyPolicy")}
        </Link>
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={() => choose("denied")} className={`${button} border border-[#C5DCC9] bg-[#E8F0E8] text-[#2D4D35] hover:bg-[#D4E8D8]`}>
          {t("reject")}
        </button>
        <button type="button" onClick={() => choose("granted")} className={`${button} bg-[#10A968] text-white hover:bg-[#0d8f56]`}>
          {t("accept")}
        </button>
      </div>
    </div>
  );
}
