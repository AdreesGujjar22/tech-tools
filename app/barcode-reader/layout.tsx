import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/barcode-reader", "barcodeReader");
}

export default function BarcodeReaderLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/barcode-reader" metadataKey="barcodeReader" />
      {children}
      <ToolContent routePath="/barcode-reader" />
    </>
  );
}
