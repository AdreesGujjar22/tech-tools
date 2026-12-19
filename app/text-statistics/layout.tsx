import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/text-statistics", "TextStatistics");
}

export default function TextStatisticsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/text-statistics" namespace="TextStatistics" />
      {children}
      <ToolContent routePath="/text-statistics" />
    </>
  );
}
