import { getRequestConfig } from "next-intl/server";
import { headers } from "next/headers";
import { loadMessages, supportedLocales, type Locale } from "../messages";

export default getRequestConfig(async () => {
  const requestedLocale = (await headers()).get("x-locale");
  const locale = supportedLocales.includes(requestedLocale as Locale) ? requestedLocale as Locale : "en";

  return {
    locale,
    // Fixed so server and browser format dates identically (and next-intl stops warning).
    timeZone: "UTC",
    messages: await loadMessages(locale),
  };
});
