import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/pdf-tools-dashboard", "DashboardCategories", "pdf");
}

export default function PdfToolsDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/pdf-tools-dashboard" namespace="DashboardCategories" subKey="pdf" />
      {children}
    </>
  );
}
