import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/hash-text", "HashText");
}

export default function HashTextLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/hash-text" namespace="HashText" />
      {children}
      <ToolContent routePath="/hash-text" />
    </>
  );
}
