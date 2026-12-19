import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/json-diff", "JsonDiff");
}

export default function JsonDiffLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/json-diff" namespace="JsonDiff" />
      {children}
      <ToolContent routePath="/json-diff" />
    </>
  );
}
