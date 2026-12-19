import type { Metadata } from "next";
import ToolContent from "@/components/ToolContent";
import ToolSchema from "@/components/ToolSchema";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/device-information", "DeviceInformation");
}

export default function DeviceInformationLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/device-information" namespace="DeviceInformation" />
      {children}
      <ToolContent routePath="/device-information" />
    </>
  );
}
