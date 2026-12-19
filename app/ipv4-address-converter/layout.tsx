import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/ipv4-address-converter", "Ipv4AddressConverter");
}

export default function Ipv4AddressConverterLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/ipv4-address-converter" namespace="Ipv4AddressConverter" />
      {children}
      <ToolContent routePath="/ipv4-address-converter" />
    </>
  );
}
