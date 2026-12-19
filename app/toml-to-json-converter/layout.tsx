import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/toml-to-json-converter", "TomlToJsonConverter");
}

export default function TomlToJsonConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/toml-to-json-converter" namespace="TomlToJsonConverter" />
      {children}
      <ToolContent routePath="/toml-to-json-converter" />
    </>
  );
}
