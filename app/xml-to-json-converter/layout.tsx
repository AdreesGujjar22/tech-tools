import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/xml-to-json-converter", "XmlToJsonConverter");
}

export default function XmlToJsonConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/xml-to-json-converter" namespace="XmlToJsonConverter" />
      {children}
      <ToolContent routePath="/xml-to-json-converter" />
    </>
  );
}
