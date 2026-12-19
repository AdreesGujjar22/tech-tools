import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/email-normalizer", "EmailNormalizer");
}

export default function EmailNormalizerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/email-normalizer" namespace="EmailNormalizer" />
      {children}
      <ToolContent routePath="/email-normalizer" />
    </>
  );
}
