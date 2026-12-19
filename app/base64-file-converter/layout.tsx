import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/base64-file-converter", "Base64FileConverter");
}

export default function Base64FileConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/base64-file-converter" namespace="Base64FileConverter" />
      {children}
      <ToolContent routePath="/base64-file-converter" />
    </>
  );
}
