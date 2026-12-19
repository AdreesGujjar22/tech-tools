import type { Metadata } from "next";
import Index from "@/pages/Index";
import { buildPageMetadata } from "@/lib/server-locale";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata("/", "home");
}

export default function Page() {
  return <Index />;
}
