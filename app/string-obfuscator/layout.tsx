import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/string-obfuscator", "StringObfuscator");
}

export default function StringObfuscatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/string-obfuscator" namespace="StringObfuscator" />
      {children}
      <ToolContent routePath="/string-obfuscator" />
    </>
  );
}
