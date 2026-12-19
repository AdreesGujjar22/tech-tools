import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/iban-validator", "IbanValidator");
}

export default function IbanValidatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/iban-validator" namespace="IbanValidator" />
      {children}
      <ToolContent routePath="/iban-validator" />
    </>
  );
}
