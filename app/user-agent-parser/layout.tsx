import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/user-agent-parser", "UserAgentParser");
}

export default function UserAgentParserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/user-agent-parser" namespace="UserAgentParser" />
      {children}
      <ToolContent routePath="/user-agent-parser" />
    </>
  );
}
