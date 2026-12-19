import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/lorem-ipsum-generator", "loremGenerator");
}

export default function LoremIpsumLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/lorem-ipsum-generator" metadataKey="loremGenerator" />
      {children}
      <ToolContent routePath="/lorem-ipsum-generator" />
    </>
  );
}
