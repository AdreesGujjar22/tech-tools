import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/og-meta-generator", "OgMetaGenerator");
}

export default function OgMetaGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/og-meta-generator" namespace="OgMetaGenerator" />
      {children}
      <ToolContent routePath="/og-meta-generator" />
    </>
  );
}
