// Tell Bing, Yandex and other IndexNow search engines that your pages changed.
//
//   node scripts/indexnow-submit.mjs                 submit every URL in the live sitemap
//   node scripts/indexnow-submit.mjs --file urls.txt submit only the URLs listed in a text file
//
// Run it AFTER deploying (the key file must already be live at KEY_LOCATION).
// Google does not use IndexNow; for Google use Search Console and the sitemap.
const SITE = process.env.SITE_URL || "https://www.ilovetechtools.com";
const KEY = "3364c7439e1cfe9c2ba0620012746c2f";
const KEY_LOCATION = `${SITE}/${KEY}.txt`;

async function urlsFromSitemap() {
  const response = await fetch(`${SITE}/sitemap.xml`);
  if (!response.ok) throw new Error(`sitemap.xml answered ${response.status}`);
  const xml = await response.text();
  return [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].replace(/&amp;/g, "&")))];
}

async function main() {
  const fileIndex = process.argv.indexOf("--file");
  let urls;
  if (fileIndex > -1) {
    const { readFile } = await import("node:fs/promises");
    urls = (await readFile(process.argv[fileIndex + 1], "utf8")).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  } else {
    urls = await urlsFromSitemap();
  }

  const key = await fetch(KEY_LOCATION);
  if (!key.ok || (await key.text()).trim() !== KEY) throw new Error(`Key file not live at ${KEY_LOCATION}. Deploy first.`);

  const host = new URL(SITE).host;
  const own = urls.filter((url) => new URL(url).host === host);
  console.log(`Submitting ${own.length} URLs for ${host}`);
  for (let i = 0; i < own.length; i += 10000) {
    const batch = own.slice(i, i + 10000);
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: KEY, keyLocation: KEY_LOCATION, urlList: batch }),
    });
    // 200 or 202 = accepted. 422 = a URL does not belong to the host. 429 = too many requests.
    console.log(`Batch ${i / 10000 + 1}: HTTP ${response.status}`);
  }
}

main().catch((error) => { console.error(error.message); process.exit(1); });
