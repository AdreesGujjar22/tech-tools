import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/mac-address-lookup", "MacAddressLookup");
}

export default function MacAddressLookupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/mac-address-lookup" namespace="MacAddressLookup" />
      {children}
      <ToolContent routePath="/mac-address-lookup" />
    </>
  );
}
