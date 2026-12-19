import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/benchmark-builder", "BenchmarkBuilder");
}

export default function BenchmarkBuilderLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/benchmark-builder" namespace="BenchmarkBuilder" />
      {children}
      <ToolContent routePath="/benchmark-builder" />
    </>
  );
}
