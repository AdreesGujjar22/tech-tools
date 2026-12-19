import Link from "next/link";
import { jsonLd } from "@/lib/json-ld";
import { loadMessages } from "../../messages";
import { getRequestLocale } from "@/lib/server-locale";
import { buildBreadcrumbTrail } from "@/lib/breadcrumbs";

const BASE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://www.ilovetechtools.com"
).replace(/\/$/, "");

type Content = {
  intro: string;
  steps: { title: string; text: string }[];
  details?: { heading: string; text: string }[];
  faqs: { q: string; a: string }[];
  related: string[];
};

// A language without a content file shows nothing (never another language's text),
// so a page is never a copy of its English twin.
async function loadContent(locale: string, id: string): Promise<Content | null> {
  try {
    return (await import(`../../content/tools/${locale}/${id}.json`)).default as Content;
  } catch {
    return null;
  }
}

const paragraphs = (text: string) => text.split(/\n\n+/);

/**
 * The written part of a tool page: intro, how to use, details, FAQ and related tools,
 * rendered on the server. The FAQPage structured data is built from the same FAQ text
 * that is visible on the page.
 */
export default async function ToolContent({ routePath }: { routePath: string }) {
  const locale = await getRequestLocale();
  const id = routePath.replace(/^\//, "");
  const content = await loadContent(locale, id);
  if (!content) return null;

  const messages = (await loadMessages(locale, ["common"])) as Record<string, any>;
  const labels = messages.ToolContent ?? {};
  const trail = buildBreadcrumbTrail(routePath, messages);
  const toolName = trail.length > 1 ? trail[trail.length - 1].name : id;
  const relatedLinks = content.related
    .map((relatedId) => {
      const related = buildBreadcrumbTrail(`/${relatedId}`, messages);
      return related.length > 1 ? { id: relatedId, name: related[related.length - 1].name } : null;
    })
    .filter((item): item is { id: string; name: string } => item !== null);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${BASE_URL}/${locale}${routePath}#faq`,
    mainEntity: content.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <section className="mx-auto max-w-3xl px-6 pb-20 text-[#2D4D35]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
      <p className="text-lg leading-relaxed text-[#4A6857]">{content.intro}</p>

      <h2 className="mt-12 text-2xl font-bold text-[#1F3A26]">{String(labels.howTo ?? "").replace("{tool}", toolName)}</h2>
      <ol className="mt-5 space-y-5">
        {content.steps.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8F0E8] text-sm font-bold text-[#10A968]">
              {index + 1}
            </span>
            <div>
              <h3 className="font-semibold text-[#1F3A26]">{step.title}</h3>
              <p className="mt-1 leading-relaxed text-[#4A6857]">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>

      {content.details?.map((section) => (
        <div key={section.heading} className="mt-12">
          <h2 className="text-2xl font-bold text-[#1F3A26]">{section.heading}</h2>
          {paragraphs(section.text).map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="mt-4 leading-relaxed text-[#4A6857]">{paragraph}</p>
          ))}
        </div>
      ))}

      <h2 className="mt-12 text-2xl font-bold text-[#1F3A26]">{labels.faq}</h2>
      <dl className="mt-5 space-y-6">
        {content.faqs.map((item) => (
          <div key={item.q}>
            <dt><h3 className="font-semibold text-[#1F3A26]">{item.q}</h3></dt>
            <dd className="mt-1 leading-relaxed text-[#4A6857]">{item.a}</dd>
          </div>
        ))}
      </dl>

      {relatedLinks.length > 0 && (
        <>
          <h2 className="mt-12 text-2xl font-bold text-[#1F3A26]">{labels.related}</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {relatedLinks.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/${locale}/${item.id}`}
                  prefetch={false}
                  className="inline-block rounded-xl border border-[#C5DCC9] bg-[#E8F0E8] px-4 py-2 text-sm font-semibold text-[#2D4D35] transition hover:border-[#10A968] hover:text-[#10A968]"
                >
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
