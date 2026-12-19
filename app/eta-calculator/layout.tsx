import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/eta-calculator", "EtaCalculator");
}

export default function EtaCalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/eta-calculator" namespace="EtaCalculator" />
      {children}
      <ToolContent routePath="/eta-calculator" />
    </>
  );
}
