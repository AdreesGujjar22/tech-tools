import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/html-wysiwyg-editor", "HtmlWysiwygEditor");
}

export default function HtmlWysiwygEditorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/html-wysiwyg-editor" namespace="HtmlWysiwygEditor" />
      {children}
      <ToolContent routePath="/html-wysiwyg-editor" />
    </>
  );
}
