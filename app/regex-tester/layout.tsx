import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/regex-tester", "RegexTester");
}

export default function RegexTesterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/regex-tester" namespace="RegexTester" />
      {children}
      <ToolContent routePath="/regex-tester" />
    </>
  );
}
