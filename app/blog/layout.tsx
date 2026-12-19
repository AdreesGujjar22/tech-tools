import React from "react";
import type { Metadata } from "next";
import { composeMetadata, getRequestLocale } from "@/lib/server-locale";
import { loadMessages } from "../../messages";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const loaded = await loadMessages(locale, ["meta"]);
  const blog = ((loaded as Record<string, { title: string; description: string; keywords: string }>).blog ?? {
    title: "The Craft Blog - Guides, Tactics & Design Insights",
    description: "In-depth investigations, tactical guides, and structural design breakdowns.",
    keywords: "blog, articles, guides, tutorials, tech tools blog",
  });
  return composeMetadata({
    routePath: "/blog",
    title: blog.title,
    description: blog.description,
    images: [{ url: "/images/web-logo.png", width: 1200, height: 630 }],
  });
}

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
