"use client";

import { stripLocalePrefix, useLocation } from "@/lib/router-compat";

// Spacer under the fixed navbar. The BreadcrumbList structured data is no longer
// built here: client/lib/breadcrumbs.ts is the single source (see app/layout.tsx).
export default function Breadcrumbs() {
  const { pathname } = useLocation();
  if (stripLocalePrefix(pathname).startsWith("/admin")) return null;
  return <div className="pt-20"></div>;
}
