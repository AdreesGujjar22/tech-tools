import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/mime-types", "MimeTypes");
}

export default function MimeTypesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/mime-types" namespace="MimeTypes" />
      {children}
      <ToolContent routePath="/mime-types" />
    </>
  );
}
