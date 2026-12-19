import type { Metadata } from "next";
import ToolSchema from "@/components/ToolSchema";
import ToolContent from "@/components/ToolContent";
import { buildToolMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildToolMetadata("/url-encoder-decoder", "UrlEncoderDecoder");
}

export default function UrlEncoderDecoderLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ToolSchema routePath="/url-encoder-decoder" namespace="UrlEncoderDecoder" />
      {children}
      <ToolContent routePath="/url-encoder-decoder" />
    </>
  );
}
