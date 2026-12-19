import { parse as parseToml } from "smol-toml";
export type ListSort = "none" | "alphabetic" | "numeric" | "length";

function escapeXml(value: string) { return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;"); }
function nodeToJson(node: Element): Record<string, unknown> {
  const output: Record<string, unknown> = {};
  if (node.attributes.length) output["@attributes"] = Object.fromEntries(Array.from(node.attributes, (attribute) => [attribute.name, attribute.value]));
  const childGroups: Record<string, unknown[]> = {};
  let text = "";
  for (const child of Array.from(node.childNodes)) {
    if (child.nodeType === Node.TEXT_NODE || child.nodeType === Node.CDATA_SECTION_NODE) { if (child.textContent?.trim()) text += child.textContent.trim(); continue; }
    if (child.nodeType === Node.ELEMENT_NODE) { const element = child as Element; (childGroups[element.tagName] ||= []).push(nodeToJson(element)); }
  }
  for (const [key, values] of Object.entries(childGroups)) output[key] = values.length === 1 ? values[0] : values;
  if (text) output["#text"] = text;
  return output;
}

export function xmlToJson(input: string) {
  const source = input.trim(); if (!source) return "";
  const document = new DOMParser().parseFromString(source, "application/xml");
  if (document.querySelector("parsererror")) throw new Error("Invalid XML syntax");
  const root = document.documentElement; if (!root) throw new Error("XML root element is required");
  return JSON.stringify({ [root.tagName]: nodeToJson(root) }, null, 2);
}

function jsonValueToXml(name: string, value: unknown): string {
  const tag = name.replace(/[^A-Za-z0-9_.:-]/g, "_").replace(/^[^A-Za-z_:]/, "_") || "item";
  if (Array.isArray(value)) return value.map((item) => jsonValueToXml(tag, item)).join("");
  if (value === null || value === undefined) return `<${tag}/>`;
  if (typeof value !== "object") return `<${tag}>${escapeXml(String(value))}</${tag}>`;
  const record = value as Record<string, unknown>; const attributes = record["@attributes"] && typeof record["@attributes"] === "object" ? Object.entries(record["@attributes"] as Record<string, unknown>).map(([key, item]) => ` ${key.replace(/[^A-Za-z0-9_.:-]/g, "_")}="${escapeXml(String(item))}"`).join("") : "";
  const body = Object.entries(record).filter(([key]) => key !== "@attributes").map(([key, item]) => key === "#text" ? escapeXml(String(item)) : jsonValueToXml(key, item)).join("");
  return body ? `<${tag}${attributes}>${body}</${tag}>` : `<${tag}${attributes}/>`;
}
export function jsonToXml(input: string, rootTag: string) { const parsed = JSON.parse(input) as unknown; const tag = rootTag.trim() || "root"; if (!/^[A-Za-z_][A-Za-z0-9_.:-]*$/.test(tag)) throw new Error("Invalid root element name"); if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return jsonValueToXml(tag, parsed); const entries = Object.entries(parsed as Record<string, unknown>); return `<${tag}>${entries.map(([key, value]) => jsonValueToXml(key, value)).join("")}</${tag}>`; }

export function convertList(input: string, options: { trim: boolean; unique: boolean; sort: ListSort; reverse: boolean; prefix: string; suffix: string; separator: string; listPrefix: string; listSuffix: string }) {
  let items = input.split(/\r?\n/); if (options.trim) items = items.map((item) => item.trim()); items = items.filter(Boolean); if (options.unique) items = [...new Set(items)]; if (options.sort === "alphabetic") items.sort((a, b) => a.localeCompare(b)); if (options.sort === "numeric") { const isNum = (item: string) => item.trim() !== "" && Number.isFinite(Number(item)); const nums = items.filter(isNum).sort((a, b) => Number(a) - Number(b)); items = [...nums, ...items.filter((item) => !isNum(item))]; } if (options.sort === "length") items.sort((a, b) => a.length - b.length); if (options.reverse) items.reverse(); items = items.map((item) => `${options.prefix}${item}${options.suffix}`); return `${options.listPrefix}${items.join(options.separator)}${options.listSuffix}`; }

export function tomlToJson(input: string) {
  if (!input.trim()) return "";
  return JSON.stringify(parseToml(input), null, 2);
}
