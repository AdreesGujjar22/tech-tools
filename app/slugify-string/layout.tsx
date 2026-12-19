import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/slugify-string", "SlugifyString");
}

export default function SlugifyStringLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/slugify-string" namespace="SlugifyString" />
      {children}
      <ToolContent routePath="/slugify-string" />
    </>
  );
}
