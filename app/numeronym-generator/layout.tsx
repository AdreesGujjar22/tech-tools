import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/numeronym-generator", "NumeronymGenerator");
}

export default function NumeronymGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/numeronym-generator" namespace="NumeronymGenerator" />
      {children}
      <ToolContent routePath="/numeronym-generator" />
    </>
  );
}
