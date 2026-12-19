import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/case-converter", "CaseConverter");
}

export default function CaseConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/case-converter" namespace="CaseConverter" />
      {children}
      <ToolContent routePath="/case-converter" />
    </>
  );
}
