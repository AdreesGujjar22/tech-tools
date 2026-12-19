import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/temperature-converter", "TemperatureConverter");
}

export default function TemperatureConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/temperature-converter" namespace="TemperatureConverter" />
      {children}
      <ToolContent routePath="/temperature-converter" />
    </>
  );
}
