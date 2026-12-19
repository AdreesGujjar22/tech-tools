import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/http-status-codes", "HttpStatusCodes");
}

export default function HttpStatusCodesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/http-status-codes" namespace="HttpStatusCodes" />
      {children}
      <ToolContent routePath="/http-status-codes" />
    </>
  );
}
