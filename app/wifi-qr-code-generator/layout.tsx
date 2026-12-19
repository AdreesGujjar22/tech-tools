import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/wifi-qr-code-generator", "WifiQrCodeGenerator");
}

export default function WifiQrCodeGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/wifi-qr-code-generator" namespace="WifiQrCodeGenerator" />
      {children}
      <ToolContent routePath="/wifi-qr-code-generator" />
    </>
  );
}
