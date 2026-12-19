import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/xml-formatter", "XmlFormatter");
}

export default function XmlFormatterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/xml-formatter" namespace="XmlFormatter" />
      {children}
      <ToolContent routePath="/xml-formatter" />
    </>
  );
}
