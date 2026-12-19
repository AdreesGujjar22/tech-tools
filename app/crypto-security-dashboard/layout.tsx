import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/crypto-security-dashboard", "DashboardCategories", "cryptoSecurity");
}

export default function CryptoSecurityDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/crypto-security-dashboard" namespace="DashboardCategories" subKey="cryptoSecurity" />
      {children}
    </>
  );
}
