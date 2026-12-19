import type { Locale } from "../../messages";

// One place that says how each site language is written in HTML, hreflang and
// Open Graph. The URL folder stays /pt; the Portuguese copy is Brazilian
// (arquivo, voce, usuario), so every signal says pt-BR.
export function htmlLangFor(locale: Locale): string {
  return locale === "pt" ? "pt-BR" : locale;
}

export const hreflangFor = htmlLangFor;

export const ogLocales: Record<Locale, string> = {
  de: "de_DE",
  en: "en_US",
  es: "es_ES",
  fr: "fr_FR",
  id: "id_ID",
  it: "it_IT",
  nl: "nl_NL",
  pt: "pt_BR",
  tr: "tr_TR",
};
