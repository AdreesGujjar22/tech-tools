import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/ipv4-subnet-calculator", "Ipv4SubnetCalculator");
}

export default function Ipv4SubnetCalculatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/ipv4-subnet-calculator" namespace="Ipv4SubnetCalculator" />
      {children}
      <ToolContent routePath="/ipv4-subnet-calculator" />
    </>
  );
}
