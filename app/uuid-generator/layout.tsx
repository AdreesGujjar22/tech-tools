import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/uuid-generator", "UuidGenerator");
}

export default function UuidGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/uuid-generator" namespace="UuidGenerator" />
      {children}
      <ToolContent routePath="/uuid-generator" />
    </>
  );
}
