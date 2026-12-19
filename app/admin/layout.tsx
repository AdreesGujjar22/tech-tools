import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "Admin Dashboard | Tech Tools" },
  description: "Admin dashboard for managing Tech Tools.",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
