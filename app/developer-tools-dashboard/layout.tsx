import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/developer-tools-dashboard", "DashboardCategories", "developer");
}

export default function DeveloperToolsDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/developer-tools-dashboard" namespace="DashboardCategories" subKey="developer" />
      {children}
    </>
  );
}
