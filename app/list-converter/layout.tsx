import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/list-converter", "ListConverter");
}

export default function ListConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/list-converter" namespace="ListConverter" />
      {children}
      <ToolContent routePath="/list-converter" />
    </>
  );
}
