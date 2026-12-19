import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/json-to-toml-converter", "JsonToTomlConverter");
}

export default function JsonToTomlConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/json-to-toml-converter" namespace="JsonToTomlConverter" />
      {children}
      <ToolContent routePath="/json-to-toml-converter" />
    </>
  );
}
