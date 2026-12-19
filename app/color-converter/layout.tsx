import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/color-converter", "ColorConverter");
}

export default function ColorConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/color-converter" namespace="ColorConverter" />
      {children}
      <ToolContent routePath="/color-converter" />
    </>
  );
}
