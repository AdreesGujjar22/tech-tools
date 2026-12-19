import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/pdf-signature-checker", "PdfSignatureChecker");
}

export default function PdfSignatureCheckerLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/pdf-signature-checker" namespace="PdfSignatureChecker" />
      {children}
      <ToolContent routePath="/pdf-signature-checker" />
    </>
  );
}
