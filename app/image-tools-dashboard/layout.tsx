import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/image-tools-dashboard", "DashboardCategories", "image");
}

export default function ImageToolsDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/image-tools-dashboard" namespace="DashboardCategories" subKey="image" />
      {children}
    </>
  );
}
