import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/sql-prettify", "SqlPrettify");
}

export default function SqlPrettifyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/sql-prettify" namespace="SqlPrettify" />
      {children}
      <ToolContent routePath="/sql-prettify" />
    </>
  );
}
