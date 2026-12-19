import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/hmac-generator", "HmacGenerator");
}

export default function HmacGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/hmac-generator" namespace="HmacGenerator" />
      {children}
      <ToolContent routePath="/hmac-generator" />
    </>
  );
}
