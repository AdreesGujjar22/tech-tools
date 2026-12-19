import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/outlook-safelink-decoder", "OutlookSafelinkDecoder");
}

export default function OutlookSafelinkDecoderLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/outlook-safelink-decoder" namespace="OutlookSafelinkDecoder" />
      {children}
      <ToolContent routePath="/outlook-safelink-decoder" />
    </>
  );
}
