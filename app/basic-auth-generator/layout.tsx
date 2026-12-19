import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/basic-auth-generator", "BasicAuthGenerator");
}

export default function BasicAuthGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/basic-auth-generator" namespace="BasicAuthGenerator" />
      {children}
      <ToolContent routePath="/basic-auth-generator" />
    </>
  );
}
