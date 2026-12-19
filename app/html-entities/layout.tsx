import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/html-entities", "HtmlEntities");
}

export default function HtmlEntitiesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/html-entities" namespace="HtmlEntities" />
      {children}
      <ToolContent routePath="/html-entities" />
    </>
  );
}
