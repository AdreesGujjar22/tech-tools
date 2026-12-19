import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/emoji-picker", "emojiPicker");
}

export default function EmojiPickerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/emoji-picker" metadataKey="emojiPicker" />
      {children}
      <ToolContent routePath="/emoji-picker" />
    </>
  );
}
