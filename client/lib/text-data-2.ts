import { parsePhoneNumberFromString } from "libphonenumber-js/min";
export type TextStats = { characters: number; words: number; sentences: number; lines: number; paragraphs: number; readingMinutes: number; speakingMinutes: number; bytes: number; frequency: Array<{ character: string; count: number; percentage: number }> };

export function textStatistics(value: string): TextStats { const words = value.trim() ? value.trim().split(/\s+/).length : 0; const frequencies = new Map<string, number>(); for (const character of value.toLocaleLowerCase()) if (/\S/.test(character)) frequencies.set(character, (frequencies.get(character) || 0) + 1); return { characters: value.length, words, sentences: value.trim() ? (value.match(/[.!?]+(?:\s|$)/g) || []).length || 1 : 0, lines: value ? value.split(/\r\n|\r|\n/).length : 0, paragraphs: value.trim() ? value.trim().split(/\n\s*\n/).length : 0, readingMinutes: words / 200, speakingMinutes: words / 130, bytes: new TextEncoder().encode(value).byteLength, frequency: [...frequencies.entries()].sort((a, b) => b[1] - a[1]).map(([character, count]) => ({ character, count, percentage: value.length ? count / value.length * 100 : 0 })) }; }

const utf8Bytes = (value: string) => Array.from(new TextEncoder().encode(value));
export function obfuscateHex(value: string) { return utf8Bytes(value).map(byte => byte.toString(16).padStart(2, "0")).join(" "); }
export function obfuscateCharCode(value: string) { return `String.fromCharCode(${Array.from({ length: value.length }, (_, i) => value.charCodeAt(i)).join(", ")})`; }
export function obfuscateHtml(value: string) { return Array.from(value, character => `&#${character.codePointAt(0)};`).join(""); }
export function obfuscateBase64(value: string) {
  const bytes = utf8Bytes(value);
  const encoded = btoa(String.fromCharCode(...bytes));
  if (bytes.every(byte => byte < 128)) return `atob(${JSON.stringify(encoded)})`;
  return `new TextDecoder().decode(Uint8Array.from(atob(${JSON.stringify(encoded)}), c => c.charCodeAt(0)))`;
}

export function createNumeronym(value: string, minimumLength = 4) { return value.split(/(\s+)/).map(part => { if (/^\s+$/.test(part) || part.length < minimumLength) return part; return `${part[0]}${[...part].length - 2}${part.at(-1)}`; }).join(""); }

export type PhoneDetails = { valid: boolean; possible: boolean; digits: string; countryCode: string; country: string; nationalPrefix: string; international: string; national: string; e164: string; rfc3966: string; error?: string };
const regionNames = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
export function parsePhone(value: string): PhoneDetails {
  const empty: PhoneDetails = { valid: false, possible: false, digits: "", countryCode: "", country: "Unknown", nationalPrefix: "", international: value, national: "", e164: "", rfc3966: "" };
  let text = value.trim();
  if (text.startsWith("00")) text = `+${text.slice(2)}`;
  if (!/^\+[\d\s().\-]+$/.test(text)) return { ...empty, digits: text.replace(/\D/g, ""), error: "Use an international number beginning with + and digits." };
  const parsed = parsePhoneNumberFromString(text);
  const digits = text.replace(/\D/g, "");
  if (!parsed) return { ...empty, digits, error: "This number could not be read. Check the country code." };
  const country = parsed.country ? (regionNames?.of(parsed.country) ?? parsed.country) : "Unknown";
  const valid = parsed.isValid();
  return {
    valid, possible: parsed.isPossible(), digits,
    countryCode: `+${parsed.countryCallingCode}`, country,
    nationalPrefix: String(parsed.nationalNumber).slice(0, 3),
    international: parsed.formatInternational(), national: parsed.formatNational(),
    e164: valid ? parsed.number : "", rfc3966: valid ? parsed.getURI() : "",
  };
}
