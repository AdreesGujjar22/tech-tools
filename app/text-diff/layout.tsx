import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/text-diff", "TextDiff");
}

export default function TextDiffLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/text-diff" namespace="TextDiff" />
      {children}
      <ToolContent routePath="/text-diff" />
    </>
  );
}
