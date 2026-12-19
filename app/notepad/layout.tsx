import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/notepad", "notepad");
}

export default function NotepadLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/notepad" metadataKey="notepad" />
      {children}
      <ToolContent routePath="/notepad" />
    </>
  );
}
