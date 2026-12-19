import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/svg-placeholder-generator", "SvgPlaceholderGenerator");
}

export default function SvgPlaceholderGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/svg-placeholder-generator" namespace="SvgPlaceholderGenerator" />
      {children}
      <ToolContent routePath="/svg-placeholder-generator" />
    </>
  );
}
