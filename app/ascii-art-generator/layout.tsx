import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/ascii-art-generator", "AsciiArtGenerator");
}

export default function AsciiArtGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/ascii-art-generator" namespace="AsciiArtGenerator" />
      {children}
      <ToolContent routePath="/ascii-art-generator" />
    </>
  );
}
