import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/bip39-generator", "Bip39Generator");
}

export default function Bip39GeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/bip39-generator" namespace="Bip39Generator" />
      {children}
      <ToolContent routePath="/bip39-generator" />
    </>
  );
}
