import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/math-media-dashboard", "DashboardCategories", "mathMedia");
}

export default function MathMediaDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/math-media-dashboard" namespace="DashboardCategories" subKey="mathMedia" />
      {children}
    </>
  );
}
