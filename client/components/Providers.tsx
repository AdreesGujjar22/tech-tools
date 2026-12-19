"use client";

import React, { Suspense, useState } from "react";
import dynamic from "next/dynamic";
import { ThemeProvider } from "@/lib/theme";
import { AuthProvider } from "@/lib/auth";
import { LocaleProvider } from "@/lib/locale";
import Breadcrumbs from "@/components/Breadcrumbs";
// Navbar and footer render on the server so their links are in the first HTML.
import AuthenticatedNavbar from "@/components/AuthenticatedNavbar";
import Footer from "@/components/Footer";
import AnalyticsPageViews from "@/components/AnalyticsPageViews";
import ConsentBanner from "@/components/ConsentBanner";

const Toaster = dynamic(() => import("sonner").then(({ Toaster: Sonner }) => Sonner), {
  ssr: false,
});

export default function Providers({
  children,
  initialMessages,
  initialKey,
}: {
  children: React.ReactNode;
  initialMessages?: Record<string, any>;
  initialKey?: string;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);

  return (
    <LocaleProvider initialMessages={initialMessages} initialKey={initialKey}>
      <ThemeProvider>
        <AuthProvider>
          <AnalyticsPageViews />
          <ConsentBanner />
          <Toaster position="bottom-right" richColors theme="light" />
          <div className="min-h-screen flex flex-col">
            <AuthenticatedNavbar collapsed={sidebarCollapsed} onCollapsedChange={setSidebarCollapsed} />
            <div className={sidebarCollapsed ? "transition-[margin] duration-300 lg:ml-0" : "transition-[margin] duration-300 lg:ml-72"}>
              <Breadcrumbs />
              <main className="min-h-[calc(100vh-4rem)] pt-20 lg:pt-0">
                <Suspense fallback={<div className="h-[80vh] bg-background" />}>
                  {children}
                </Suspense>
              </main>
              <Footer />
            </div>
          </div>
        </AuthProvider>
      </ThemeProvider>
    </LocaleProvider>
  );
}
