import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/phone-parser", "PhoneParser");
}

export default function PhoneParserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/phone-parser" namespace="PhoneParser" />
      {children}
      <ToolContent routePath="/phone-parser" />
    </>
  );
}
