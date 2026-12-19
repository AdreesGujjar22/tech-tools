import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/json-formatter-minifier", "JsonFormatterMinifier");
}

export default function JsonFormatterMinifierLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/json-formatter-minifier" namespace="JsonFormatterMinifier" />
      {children}
      <ToolContent routePath="/json-formatter-minifier" />
    </>
  );
}
