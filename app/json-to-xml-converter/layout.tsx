import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/json-to-xml-converter", "JsonToXmlConverter");
}

export default function JsonToXmlConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/json-to-xml-converter" namespace="JsonToXmlConverter" />
      {children}
      <ToolContent routePath="/json-to-xml-converter" />
    </>
  );
}
