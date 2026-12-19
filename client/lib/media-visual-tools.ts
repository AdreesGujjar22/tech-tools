import QRCode from "qrcode";
export type WifiSecurity = "nopass" | "WPA" | "WEP";
function wifiEscape(value: string) { return value.replace(/([\\;,:\"])/g, "\\$1"); }
export function wifiUri(ssid: string, password: string, security: WifiSecurity, hidden: boolean) { if (!ssid) return ""; if (security === "nopass") return `WIFI:S:${wifiEscape(ssid)};${hidden ? "H:true;" : ""};`; return `WIFI:S:${wifiEscape(ssid)};T:${security};P:${wifiEscape(password)};${hidden ? "H:true;" : ""};`; }
export async function wifiQrDataUrl(value: string, dark: string, light: string) { return value ? QRCode.toDataURL(value, { width: 600, margin: 2, errorCorrectionLevel: "M", color: { dark, light } }) : ""; }
const safeColor = (value: string, fallback: string) => /^#[0-9a-f]{3,8}$/i.test(value) ? value : fallback;
export function svgPlaceholder(width: number, height: number, fontSize: number, background: string, foreground: string, customText: string, exactSize: boolean) { const bound = (n: number, min: number, max: number, fallback: number) => Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback; width = bound(width, 1, 10000, 600); height = bound(height, 1, 10000, 350); fontSize = bound(fontSize, 1, 1000, 26); background = safeColor(background, "#cccccc"); foreground = safeColor(foreground, "#333333"); const text = customText || `${width}x${height}`; const safeText = text.replace(/[&<>\"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[char] || char)); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"${exactSize ? ` width="${width}" height="${height}"` : ""}><rect width="${width}" height="${height}" fill="${background}"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-size="${fontSize}px" fill="${foreground}">${safeText}</text></svg>`; }
export function svgDataUri(svg: string) { let binary = ""; new TextEncoder().encode(svg).forEach(byte => { binary += String.fromCharCode(byte); }); return `data:image/svg+xml;base64,${btoa(binary)}`; }
export type Color = { r: number; g: number; b: number; a: number };
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export function parseHex(value: string): Color | null { const hex = value.trim().replace(/^#/, ""); if (![3, 4, 6, 8].includes(hex.length) || !/^[\da-f]+$/i.test(hex)) return null; const expanded = hex.length < 5 ? hex.split("").map(x => x + x).join("") : hex; return { r: parseInt(expanded.slice(0, 2), 16), g: parseInt(expanded.slice(2, 4), 16), b: parseInt(expanded.slice(4, 6), 16), a: expanded.length === 8 ? parseInt(expanded.slice(6, 8), 16) / 255 : 1 }; }
export function colorToHex(c: Color) { const hex = [c.r, c.g, c.b].map(x => Math.round(x).toString(16).padStart(2, "0")).join(""); return c.a < 1 ? `#${hex}${Math.round(c.a * 255).toString(16).padStart(2, "0")}` : `#${hex}`; }
export function colorToRgb(c: Color) { return c.a < 1 ? `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${Number(c.a.toFixed(3))})` : `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`; }
export function colorToHsl(c: Color) { const r = c.r / 255, g = c.g / 255, b = c.b / 255, max = Math.max(r, g, b), min = Math.min(r, g, b); let h = 0, s = 0; const l = (max + min) / 2; if (max !== min) { const d = max - min; s = l > .5 ? d / (2 - max - min) : d / (max + min); h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return c.a < 1 ? `hsla(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%, ${Number(c.a.toFixed(3))})` : `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`; }
export function colorToHsv(c: Color) { const r = c.r / 255, g = c.g / 255, b = c.b / 255, max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min; let h = 0; if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; if (h < 0) h += 6; const body = `${Math.round(h * 60)}, ${Math.round((max ? d / max : 0) * 100)}%, ${Math.round(max * 100)}%`; return c.a < 1 ? `hsva(${body}, ${Number(c.a.toFixed(3))})` : `hsv(${body})`; }
export function colorToCmyk(c: Color) { const r = c.r / 255, g = c.g / 255, b = c.b / 255, k = 1 - Math.max(r, g, b); const divisor = 1 - k || 1; const body = `${Math.round((1 - r - k) / divisor * 100)}%, ${Math.round((1 - g - k) / divisor * 100)}%, ${Math.round((1 - b - k) / divisor * 100)}%, ${Math.round(k * 100)}%`; return c.a < 1 ? `cmyka(${body}, ${Number(c.a.toFixed(3))})` : `cmyk(${body})`; }
export function parseColor(value: string, format: "hex" | "rgb" | "hsl" | "hsv" | "cmyk"): Color | null {
  if (format === "hex") return parseHex(value);
  const numbers = value.match(/-?\d*\.?\d+/g)?.map(Number);
  if (!numbers || numbers.some((n) => !Number.isFinite(n))) return null;
  const need = format === "cmyk" ? 4 : 3;
  if (numbers.length < need || numbers.length > need + 1) return null;
  const alpha = numbers[need] ?? 1;
  if (alpha < 0 || alpha > 1) return null;
  const inRange = (list: number[], max: number) => list.every((n) => n >= 0 && n <= max);
  if (format === "rgb") { if (!inRange(numbers.slice(0, 3), 255)) return null; return { r: numbers[0], g: numbers[1], b: numbers[2], a: alpha }; }
  if (format === "hsl") {
    if (!inRange(numbers.slice(1, 3), 100)) return null;
    const h = (((numbers[0] % 360) + 360) % 360) / 360, s = numbers[1] / 100, l = numbers[2] / 100;
    const hue = (n: number) => { const k = (n + h * 12) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return { r: hue(0) * 255, g: hue(8) * 255, b: hue(4) * 255, a: alpha };
  }
  if (format === "hsv") {
    if (!inRange(numbers.slice(1, 3), 100)) return null;
    const h = (((numbers[0] % 360) + 360) % 360) / 60, s = numbers[1] / 100, v = numbers[2] / 100;
    const f = (n: number) => v - v * s * Math.max(0, Math.min((n + h) % 6, 4 - (n + h) % 6, 1));
    return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255, a: alpha };
  }
  if (!inRange(numbers.slice(0, 4), 100)) return null;
  const [c, m, y, k] = numbers.slice(0, 4).map((n) => n / 100);
  return { r: 255 * (1 - c) * (1 - k), g: 255 * (1 - m) * (1 - k), b: 255 * (1 - y) * (1 - k), a: alpha };
}
const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export function escapeHtmlEntities(value: string) { return value.replace(/[&<>"']/g, char => entities[char]); }
// Named entities this page understands: the basic five, the whole Latin-1 set and common typographic marks.
const latin1Names = "nbsp iexcl cent pound curren yen brvbar sect uml copy ordf laquo not shy reg macr deg plusmn sup2 sup3 acute micro para middot cedil sup1 ordm raquo frac14 frac12 frac34 iquest Agrave Aacute Acirc Atilde Auml Aring AElig Ccedil Egrave Eacute Ecirc Euml Igrave Iacute Icirc Iuml ETH Ntilde Ograve Oacute Ocirc Otilde Ouml times Oslash Ugrave Uacute Ucirc Uuml Yacute THORN szlig agrave aacute acirc atilde auml aring aelig ccedil egrave eacute ecirc euml igrave iacute icirc iuml eth ntilde ograve oacute ocirc otilde ouml divide oslash ugrave uacute ucirc uuml yacute thorn yuml".split(" ");
const namedEntities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", ...Object.fromEntries(latin1Names.map((name, index) => [name, String.fromCodePoint(160 + index)])), ...{ ensp: String.fromCodePoint(0x2002), emsp: String.fromCodePoint(0x2003), thinsp: String.fromCodePoint(0x2009), zwnj: String.fromCodePoint(0x200c), zwj: String.fromCodePoint(0x200d), ndash: String.fromCodePoint(0x2013), mdash: String.fromCodePoint(0x2014), lsquo: String.fromCodePoint(0x2018), rsquo: String.fromCodePoint(0x2019), sbquo: String.fromCodePoint(0x201a), ldquo: String.fromCodePoint(0x201c), rdquo: String.fromCodePoint(0x201d), bdquo: String.fromCodePoint(0x201e), dagger: String.fromCodePoint(0x2020), bull: String.fromCodePoint(0x2022), hellip: String.fromCodePoint(0x2026), permil: String.fromCodePoint(0x2030), prime: String.fromCodePoint(0x2032), lsaquo: String.fromCodePoint(0x2039), rsaquo: String.fromCodePoint(0x203a), euro: String.fromCodePoint(0x20ac), trade: String.fromCodePoint(0x2122), larr: String.fromCodePoint(0x2190), uarr: String.fromCodePoint(0x2191), rarr: String.fromCodePoint(0x2192), darr: String.fromCodePoint(0x2193), harr: String.fromCodePoint(0x2194), minus: String.fromCodePoint(0x2212), infin: String.fromCodePoint(0x221e), ne: String.fromCodePoint(0x2260), le: String.fromCodePoint(0x2264), ge: String.fromCodePoint(0x2265), hearts: String.fromCodePoint(0x2665) } };
function entityFromCodePoint(codePoint: number) { return Number.isInteger(codePoint) && codePoint > 0 && codePoint <= 0x10ffff && !(codePoint >= 0xd800 && codePoint <= 0xdfff) ? String.fromCodePoint(codePoint) : null; }
export function unescapeHtmlEntities(value: string) {
  return value.replace(/&(#\d+|#x[\da-f]+|[a-z][a-z\d]*);/gi, (whole, entity: string) => {
    if (entity.startsWith("#")) return entityFromCodePoint(entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10)) ?? whole;
    return namedEntities[entity] ?? namedEntities[entity.toLowerCase()] ?? whole;
  });
}
