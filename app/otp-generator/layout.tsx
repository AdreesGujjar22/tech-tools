import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/otp-generator", "OtpGenerator");
}

export default function OtpGeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/otp-generator" namespace="OtpGenerator" />
      {children}
      <ToolContent routePath="/otp-generator" />
    </>
  );
}
