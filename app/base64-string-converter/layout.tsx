import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/base64-string-converter", "Base64StringConverter");
}

export default function Base64StringConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/base64-string-converter" namespace="Base64StringConverter" />
      {children}
      <ToolContent routePath="/base64-string-converter" />
    </>
  );
}
