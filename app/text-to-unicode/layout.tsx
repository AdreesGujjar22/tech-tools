import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/text-to-unicode", "TextToUnicode");
}

export default function TextToUnicodeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/text-to-unicode" namespace="TextToUnicode" />
      {children}
      <ToolContent routePath="/text-to-unicode" />
    </>
  );
}
