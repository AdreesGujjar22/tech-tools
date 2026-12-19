import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/web-tools-dashboard", "DashboardCategories", "web");
}

export default function WebToolsDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/web-tools-dashboard" namespace="DashboardCategories" subKey="web" />
      {children}
    </>
  );
}
