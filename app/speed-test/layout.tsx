import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/speed-test", "speedTest");
}

export default function SpeedTestLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/speed-test" metadataKey="speedTest" />
      {children}
    </>
  );
}
