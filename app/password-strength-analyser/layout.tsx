import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/password-strength-analyser", "PasswordStrengthAnalyser");
}

export default function PasswordStrengthAnalyserLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/password-strength-analyser" namespace="PasswordStrengthAnalyser" />
      {children}
      <ToolContent routePath="/password-strength-analyser" />
    </>
  );
}
