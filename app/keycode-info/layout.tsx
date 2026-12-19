import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/keycode-info", "KeycodeInfo");
}

export default function KeycodeInfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/keycode-info" namespace="KeycodeInfo" />
      {children}
      <ToolContent routePath="/keycode-info" />
    </>
  );
}
