import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/percentage-calculator", "PercentageCalculator");
}

export default function PercentageCalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/percentage-calculator" namespace="PercentageCalculator" />
      {children}
      <ToolContent routePath="/percentage-calculator" />
    </>
  );
}
