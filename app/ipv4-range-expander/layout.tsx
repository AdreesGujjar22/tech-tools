import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/ipv4-range-expander", "Ipv4RangeExpander");
}

export default function Ipv4RangeExpanderLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/ipv4-range-expander" namespace="Ipv4RangeExpander" />
      {children}
      <ToolContent routePath="/ipv4-range-expander" />
    </>
  );
}
