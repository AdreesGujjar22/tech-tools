import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/barcode-generator", "barcodeGenerator");
}

export default function BarcodeGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/barcode-generator" metadataKey="barcodeGenerator" />
      {children}
      <ToolContent routePath="/barcode-generator" />
    </>
  );
}
