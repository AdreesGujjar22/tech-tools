import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/crontab-generator", "CrontabGenerator");
}

export default function CrontabGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/crontab-generator" namespace="CrontabGenerator" />
      {children}
      <ToolContent routePath="/crontab-generator" />
    </>
  );
}
