import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/rsa-key-pair-generator", "RsaKeyPairGenerator");
}

export default function RsaKeyPairGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/rsa-key-pair-generator" namespace="RsaKeyPairGenerator" />
      {children}
      <ToolContent routePath="/rsa-key-pair-generator" />
    </>
  );
}
