import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/random-port-generator", "RandomPortGenerator");
}

export default function RandomPortGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/random-port-generator" namespace="RandomPortGenerator" />
      {children}
      <ToolContent routePath="/random-port-generator" />
    </>
  );
}
