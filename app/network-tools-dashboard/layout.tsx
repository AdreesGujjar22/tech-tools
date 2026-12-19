import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/network-tools-dashboard", "DashboardCategories", "network");
}

export default function NetworkToolsDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/network-tools-dashboard" namespace="DashboardCategories" subKey="network" />
      {children}
    </>
  );
}
