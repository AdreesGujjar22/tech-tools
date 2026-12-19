import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/markdown-to-html", "MarkdownToHtml");
}

export default function MarkdownToHtmlLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/markdown-to-html" namespace="MarkdownToHtml" />
      {children}
      <ToolContent routePath="/markdown-to-html" />
    </>
  );
}
