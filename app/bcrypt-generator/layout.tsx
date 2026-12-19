import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/bcrypt-generator", "BcryptGenerator");
}

export default function BcryptGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/bcrypt-generator" namespace="BcryptGenerator" />
      {children}
      <ToolContent routePath="/bcrypt-generator" />
    </>
  );
}
