import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/roman-numeral-converter", "RomanNumeralConverter");
}

export default function RomanNumeralConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/roman-numeral-converter" namespace="RomanNumeralConverter" />
      {children}
      <ToolContent routePath="/roman-numeral-converter" />
    </>
  );
}
