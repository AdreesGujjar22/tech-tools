import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/chronometer", "Chronometer");
}

export default function ChronometerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/chronometer" namespace="Chronometer" />
      {children}
      <ToolContent routePath="/chronometer" />
    </>
  );
}
