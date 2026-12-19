export type SubnetInfo = { cidr: string; netmask: string; network: string; broadcast: string; wildcard: string; firstUsable: string; lastUsable: string; totalUsable: number; prefix: number; ipClass: string };
function ipToNumber(ip: string) { const parts = ip.split(".").map(Number); if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) throw new Error("Invalid IPv4 address"); return (((parts[0] * 256 + parts[1]) * 256 + parts[2]) * 256 + parts[3]) >>> 0; }
function numberToIp(value: number) { return [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join("."); }
export function calculateSubnet(value: string): SubnetInfo { const [rawIp, rawPrefix] = value.trim().split("/"); const ip = ipToNumber(rawIp); const prefix = rawPrefix === undefined || rawPrefix === "" ? 32 : Number(rawPrefix); if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) throw new Error("Invalid CIDR prefix"); const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0; const network = (ip & mask) >>> 0; const wildcard = (~mask) >>> 0; const broadcast = (network | wildcard) >>> 0; const usable = prefix >= 31 ? 0 : Math.max(0, broadcast - network - 1); const first = prefix >= 31 ? network : network + 1; const last = prefix >= 31 ? broadcast : broadcast - 1; const firstOctet = network >>> 24; return { cidr: `${numberToIp(network)}/${prefix}`, netmask: numberToIp(mask), network: numberToIp(network), broadcast: numberToIp(broadcast), wildcard: numberToIp(wildcard), firstUsable: numberToIp(first), lastUsable: numberToIp(last), totalUsable: usable, prefix, ipClass: firstOctet < 128 ? "A" : firstOctet < 192 ? "B" : firstOctet < 224 ? "C" : firstOctet < 240 ? "D" : "E" }; }
export function shiftSubnet(value: string, count: number) { const info = calculateSubnet(value); const next = (ipToNumber(info.network) + count * (2 ** (32 - info.prefix))) >>> 0; return `${numberToIp(next)}/${info.prefix}`; }

export type CronFields = { minute: string; hour: string; day: string; month: string; weekday: string };
const cronAliases: Record<string, string> = { "@hourly": "0 * * * *", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@weekly": "0 0 * * 0", "@monthly": "0 0 1 * *", "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *" };
const cronMonths = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const cronMonthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const cronDays = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const cronDayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const cronLimits: Record<keyof CronFields, [number, number]> = { minute: [0, 59], hour: [0, 23], day: [1, 31], month: [1, 12], weekday: [0, 7] };
function cronNumber(field: keyof CronFields, token: string): number | null {
  const upper = token.toUpperCase();
  if (field === "month" && cronMonths.includes(upper)) return cronMonths.indexOf(upper) + 1;
  if (field === "weekday" && cronDays.includes(upper)) return cronDays.indexOf(upper);
  return /^\d{1,2}$/.test(token) ? Number(token) : null;
}
function cronFieldValid(field: keyof CronFields, value: string) {
  const [min, max] = cronLimits[field];
  return value !== "" && value.split(",").every((item) => {
    const match = item.match(/^([^/]+)(?:\/(\d+))?$/);
    if (!match) return false;
    const [, base, step] = match;
    if (step !== undefined && Number(step) < 1) return false;
    if (base === "*") return true;
    if (base === "?") return (field === "day" || field === "weekday") && step === undefined;
    const range = base.split("-");
    if (range.length > 2) return false;
    const numbers = range.map((token) => cronNumber(field, token));
    return numbers.every((number) => number !== null && number >= min && number <= max) && (numbers.length === 1 || numbers[0]! <= numbers[1]!);
  });
}
function cronWord(field: keyof CronFields, token: string) {
  const number = cronNumber(field, token);
  if (number === null) return token;
  if (field === "month") return cronMonthNames[number - 1];
  if (field === "weekday") return cronDayNames[number % 7];
  return String(number);
}
function cronPhrase(field: keyof CronFields, value: string) {
  if (value === "*" || value === "?") return "";
  return value.split(",").map((item) => {
    const [base, step] = item.split("/");
    if (base === "*") return `every ${step}`;
    const text = base.split("-").map((token) => cronWord(field, token)).join(" through ");
    return step ? `${text}, every ${step}` : text;
  }).join(" and ");
}
export function parseCron(value: string): { valid: boolean; fields: CronFields; explanation: string } {
  const normalized = cronAliases[value.trim().toLowerCase()] || value.trim();
  const parts = normalized.split(/\s+/);
  const fields = { minute: parts[0] || "", hour: parts[1] || "", day: parts[2] || "", month: parts[3] || "", weekday: parts[4] || "" };
  const valid = parts.length === 5 && (Object.keys(fields) as Array<keyof CronFields>).every((key) => cronFieldValid(key, fields[key]));
  if (!valid) return { valid, fields, explanation: "" };
  const pieces = [
    fields.minute === "*" ? "every minute" : /^\*\/\d+$/.test(fields.minute) ? `every ${fields.minute.slice(2)} minutes` : `at minute ${cronPhrase("minute", fields.minute)}`,
    fields.hour === "*" ? "of every hour" : /^\*\/\d+$/.test(fields.hour) ? `every ${fields.hour.slice(2)} hours` : `of hour ${cronPhrase("hour", fields.hour)}`,
    cronPhrase("day", fields.day) ? `on day of month ${cronPhrase("day", fields.day)}` : "",
    cronPhrase("month", fields.month) ? `in ${cronPhrase("month", fields.month)}` : "",
    cronPhrase("weekday", fields.weekday) ? `on ${cronPhrase("weekday", fields.weekday)}` : "",
  ].filter(Boolean);
  return { valid, fields, explanation: `Runs ${pieces.join(", ")}.` };
}
export function buildCron(fields: CronFields) { return [fields.minute, fields.hour, fields.day, fields.month, fields.weekday].join(" "); }

export function formatJson(value: string, indent: "2" | "4" | "tab") { const parsed = JSON.parse(value); return JSON.stringify(parsed, null, indent === "tab" ? "\t" : Number(indent)); }
export function minifyJson(value: string) { return JSON.stringify(JSON.parse(value)); }
const sqlKeywords = /\b(SELECT|FROM|WHERE|JOIN|LEFT JOIN|RIGHT JOIN|INNER JOIN|OUTER JOIN|ON|GROUP BY|ORDER BY|HAVING|LIMIT|UNION|VALUES|SET|INSERT INTO|UPDATE|DELETE FROM|CREATE TABLE|AND|OR)\b/gi;
// Quoted text, quoted names and comments are kept exactly as typed; only SQL code between them is reflowed.
const sqlProtected = /('(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|--[^\n]*|\/\*[\s\S]*?\*\/)/;
export function prettifySql(value: string) {
  const parts = value.split(sqlProtected).map((part, index) => {
    if (index % 2 === 1) return part;
    let sql = part.replace(/[ \t\r\n]+/g, " ").replace(/\s*,\s*/g, ", ");
    sql = sql.replace(sqlKeywords, (keyword) => `\n${keyword.toUpperCase()}`);
    sql = sql.replace(/\n(AND|OR)\b/g, "\n  $1");
    return sql.replace(/ +\n/g, "\n");
  });
  return parts.join("").trim();
}
