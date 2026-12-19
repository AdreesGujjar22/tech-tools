import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/yaml-to-json-toml", "YamlToJsonToml");
}

export default function YamlToJsonTomlLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/yaml-to-json-toml" namespace="YamlToJsonToml" />
      {children}
      <ToolContent routePath="/yaml-to-json-toml" />
    </>
  );
}
