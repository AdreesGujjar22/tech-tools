import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/text-to-nato-alphabet", "TextToNatoAlphabet");
}

export default function TextToNatoAlphabetLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/text-to-nato-alphabet" namespace="TextToNatoAlphabet" />
      {children}
      <ToolContent routePath="/text-to-nato-alphabet" />
    </>
  );
}
