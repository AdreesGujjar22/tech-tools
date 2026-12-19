import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/jwt-parser", "JwtParser");
}

export default function JwtParserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/jwt-parser" namespace="JwtParser" />
      {children}
      <ToolContent routePath="/jwt-parser" />
    </>
  );
}
