import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/converter-tools-dashboard", "DashboardCategories", "converters");
}

export default function ConverterToolsDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/converter-tools-dashboard" namespace="DashboardCategories" subKey="converters" />
      {children}
    </>
  );
}
