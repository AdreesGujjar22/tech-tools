"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ANALYTICS_ENABLED } from "@/lib/analytics";

// The site changes pages without a full reload, so Google Analytics would only see the
// first page of each visit. This sends one page_view for the first page and for every
// later navigation. (gtag is set to send_page_view: false in app/layout.tsx.)
export default function AnalyticsPageViews() {
  const pathname = usePathname();
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (!ANALYTICS_ENABLED || !pathname || sent.current === pathname) return;
    // Wait a moment so document.title is already the new page's title.
    const timer = window.setTimeout(() => {
      sent.current = pathname;
      window.gtag?.("event", "page_view", {
        page_path: pathname,
        page_location: window.location.href,
        page_title: document.title,
      });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
