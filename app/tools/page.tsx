import Link from "next/link";
import { loadMessages } from "../../messages";
import { getRequestLocale } from "@/lib/server-locale";
import { DASHBOARD_CATEGORIES } from "@/lib/dashboards-config";

// A real page for /tools: one heading and a link to every tool category.
// (It used to be an empty page that pushed the browser to the home page.)
export default async function ToolsPage() {
  const locale = await getRequestLocale();
  const messages = (await loadMessages(locale, ["common"])) as Record<string, any>;
  const home = messages.Home ?? {};
  const heading: string = messages.Navbar?.links?.tools ?? "Tools";

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#F0F7F0] via-white to-transparent px-4 pb-20 pt-24 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header className="mx-auto mb-12 max-w-3xl text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#1F3A26] sm:text-5xl">{heading}</h1>
          <p className="mt-4 text-base leading-relaxed text-[#4A6857] sm:text-lg">{home.toolsDescription}</p>
        </header>

        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DASHBOARD_CATEGORIES.map((category) => {
            const Icon = category.icon;
            const card = home.dashboardCards?.[category.titleKey] ?? {};
            return (
              <li key={category.slug}>
                <Link
                  href={`/${locale}/${category.slug}`}
                  prefetch={false}
                  className="group relative block h-full rounded-2xl border border-[#10A968]/30 bg-gradient-to-br from-[#F0F7F0] to-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0E8] text-[#10A968]">
                    <Icon size={25} />
                  </div>
                  <h2 className="text-lg font-bold text-[#1F3A26] group-hover:text-[#10A968]">{card.title ?? category.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#4A6857]">{card.description ?? category.description}</p>
                  <span className="mt-4 block text-xs font-bold text-[#10A968]">
                    {category.badgeCount} {home.toolsCount}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
