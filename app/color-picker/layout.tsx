import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/color-picker", "colorPicker");
}

export default function ColorPickerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/color-picker" metadataKey="colorPicker" />
      {children}
      <ToolContent routePath="/color-picker" />
    </>
  );
}
