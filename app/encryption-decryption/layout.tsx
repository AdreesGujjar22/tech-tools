import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/encryption-decryption", "EncryptionDecryption");
}

export default function EncryptionDecryptionLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/encryption-decryption" namespace="EncryptionDecryption" />
      {children}
      <ToolContent routePath="/encryption-decryption" />
    </>
  );
}
