import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { loadMessages } from "../messages";
import { getRequestLocale } from "@/lib/server-locale";

type NotFoundCopy = Record<"title" | "description" | "goHome" | "exploreTools" | "imageTools" | "pdfTools" | "allTools", string>;

async function getCopy() {
  const locale = await getRequestLocale();
  const loaded = (await loadMessages(locale, ["common"])) as Record<string, any>;
  return { locale, t: loaded.NotFound as NotFoundCopy };
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getCopy();
  return {
    title: { absolute: `${t.title} | Tech Tools` },
    robots: { index: false, follow: false },
  };
}

export default async function NotFound() {
  const { locale, t } = await getCopy();
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#F0F7F0] via-white to-transparent">
      <div className="max-w-6xl mx-auto px-4 py-20 h-screen flex flex-col items-center justify-center">
        <div className="text-center space-y-6 max-w-2xl">
          <h1 className="text-9xl font-extrabold text-[#10A968]">404</h1>

          <div className="space-y-3">
            <h2 className="text-4xl font-bold text-[#1F3A26]">{t.title}</h2>
            <p className="text-lg text-[#4A6857] leading-relaxed">{t.description}</p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-8">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#10A968] hover:bg-[#0d8f56] text-white font-bold rounded-xl transition duration-200 shadow-lg shadow-[#10A968]/20"
            >
              <Home className="w-5 h-5" />
              {t.goHome}
            </Link>
          </div>

          <div className="pt-12 border-t border-[#C5DCC9] mt-12">
            <p className="text-sm font-semibold text-[#4A6857] mb-6">{t.exploreTools}</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Link
                href={`/${locale}/iloveimg`}
                className="px-6 py-3 bg-[#F0F7F0] hover:bg-[#E8F0E8] text-[#2D4D35] font-semibold rounded-xl transition border border-[#C5DCC9]"
              >
                {t.imageTools}
              </Link>
              <Link
                href={`/${locale}/ilovepdf`}
                className="px-6 py-3 bg-[#F0F7F0] hover:bg-[#E8F0E8] text-[#2D4D35] font-semibold rounded-xl transition border border-[#C5DCC9]"
              >
                {t.pdfTools}
              </Link>
              <Link
                href={`/${locale}#tools`}
                className="px-6 py-3 bg-[#F0F7F0] hover:bg-[#E8F0E8] text-[#2D4D35] font-semibold rounded-xl transition border border-[#C5DCC9]"
              >
                {t.allTools}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
