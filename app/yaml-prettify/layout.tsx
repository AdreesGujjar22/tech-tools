import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/yaml-prettify", "YamlPrettify");
}

export default function YamlPrettifyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/yaml-prettify" namespace="YamlPrettify" />
      {children}
      <ToolContent routePath="/yaml-prettify" />
    </>
  );
}
