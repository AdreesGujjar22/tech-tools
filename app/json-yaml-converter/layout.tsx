import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/json-yaml-converter", "JsonYamlConverter");
}

export default function JsonYamlConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/json-yaml-converter" namespace="JsonYamlConverter" />
      {children}
      <ToolContent routePath="/json-yaml-converter" />
    </>
  );
}
