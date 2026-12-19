import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/git-memo", "GitMemo");
}

export default function GitMemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/git-memo" namespace="GitMemo" />
      {children}
      <ToolContent routePath="/git-memo" />
    </>
  );
}
