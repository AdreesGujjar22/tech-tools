import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/token-generator", "TokenGenerator");
}

export default function TokenGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/token-generator" namespace="TokenGenerator" />
      {children}
      <ToolContent routePath="/token-generator" />
    </>
  );
}
