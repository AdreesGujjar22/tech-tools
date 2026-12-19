import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/typing-speed", "typingSpeed");
}

export default function TypingSpeedLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/typing-speed" metadataKey="typingSpeed" />
      {children}
      <ToolContent routePath="/typing-speed" />
    </>
  );
}
