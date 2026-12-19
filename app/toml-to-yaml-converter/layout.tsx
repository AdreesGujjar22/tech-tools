import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/toml-to-yaml-converter", "TomlToYamlConverter");
}

export default function TomlToYamlConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/toml-to-yaml-converter" namespace="TomlToYamlConverter" />
      {children}
      <ToolContent routePath="/toml-to-yaml-converter" />
    </>
  );
}
