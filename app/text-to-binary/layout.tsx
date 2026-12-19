import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/text-to-binary", "TextToBinary");
}

export default function TextToBinaryLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/text-to-binary" namespace="TextToBinary" />
      {children}
      <ToolContent routePath="/text-to-binary" />
    </>
  );
}
