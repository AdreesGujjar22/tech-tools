import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/url-parser", "UrlParser");
}

export default function UrlParserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/url-parser" namespace="UrlParser" />
      {children}
      <ToolContent routePath="/url-parser" />
    </>
  );
}
