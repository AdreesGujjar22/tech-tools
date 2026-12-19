import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/qr-generator", "qrGenerator");
}

export default function QRGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/qr-generator" metadataKey="qrGenerator" />
      {children}
      <ToolContent routePath="/qr-generator" />
    </>
  );
}
