import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/chmod-calculator", "ChmodCalculator");
}

export default function ChmodCalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/chmod-calculator" namespace="ChmodCalculator" />
      {children}
      <ToolContent routePath="/chmod-calculator" />
    </>
  );
}
