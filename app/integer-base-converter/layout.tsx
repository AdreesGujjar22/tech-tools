import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/integer-base-converter", "IntegerBaseConverter");
}

export default function IntegerBaseConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/integer-base-converter" namespace="IntegerBaseConverter" />
      {children}
      <ToolContent routePath="/integer-base-converter" />
    </>
  );
}
