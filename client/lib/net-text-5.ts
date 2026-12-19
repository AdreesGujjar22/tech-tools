import { stringify as stringifyToml } from "smol-toml";

export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

// TOML has no null, so null members are dropped (and nulls inside arrays are removed).
function dropNulls(value: JsonValue): JsonValue | undefined {
  if (value === null) return undefined;
  if (Array.isArray(value)) return value.map(dropNulls).filter((item): item is JsonValue => item !== undefined);
  if (typeof value === "object") {
    const out: Record<string, JsonValue> = {};
    for (const [key, nested] of Object.entries(value)) {
      const cleaned = dropNulls(nested);
      if (cleaned !== undefined) out[key] = cleaned;
    }
    return out;
  }
  return value;
}

export function jsonToToml(input: string): string {
  const parsed = JSON.parse(input) as JsonValue;
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("TOML needs a JSON object at the top level, for example {\"key\": \"value\"}.");
  }
  return stringifyToml(dropNulls(parsed) as Record<string, JsonValue>).trim();
}

export type DiffLine = { left?: string; right?: string; status: "same" | "added" | "removed" | "modified" };
export function compareLines(left: string, right: string): DiffLine[] {
  const original = left.split("\n");
  const changed = right.split("\n");
  const matrix = Array.from({ length: original.length + 1 }, () => Array<number>(changed.length + 1).fill(0));
  for (let i = original.length - 1; i >= 0; i--) for (let j = changed.length - 1; j >= 0; j--) matrix[i][j] = original[i] === changed[j] ? matrix[i + 1][j + 1] + 1 : Math.max(matrix[i + 1][j], matrix[i][j + 1]);
  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < original.length || j < changed.length) {
    if (i < original.length && j < changed.length && original[i] === changed[j]) lines.push({ left: original[i++], right: changed[j++], status: "same" });
    else if (j < changed.length && (i === original.length || matrix[i][j + 1] > matrix[i + 1][j])) lines.push({ right: changed[j++], status: "added" });
    else lines.push({ left: original[i++], status: "removed" });
  }
  const merged: DiffLine[] = [];
  for (let index = 0; index < lines.length; index++) {
    const current = lines[index];
    const next = lines[index + 1];
    if (current.status === "removed" && next?.status === "added") { merged.push({ left: current.left, right: next.right, status: "modified" }); index++; }
    else merged.push(current);
  }
  return merged;
}

const toNumber = (ip: string) => { const octets = ip.trim().split(".").map(Number); if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) throw new Error("Enter a valid IPv4 address."); return (((octets[0] * 256 + octets[1]) * 256 + octets[2]) * 256 + octets[3]) >>> 0; };
const toIp = (value: number) => [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join(".");
export function calculateIpv4Subnet(ipAddress: string, cidr: number) {
  if (!Number.isInteger(cidr) || cidr < 0 || cidr > 32) throw new Error("CIDR prefix must be between 0 and 32.");
  const ip = toNumber(ipAddress);
  const netmaskValue = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
  const networkValue = (ip & netmaskValue) >>> 0;
  const broadcastValue = (networkValue | (~netmaskValue >>> 0)) >>> 0;
  const hostCount = 2 ** (32 - cidr);
  const totalUsable = cidr === 32 ? 1 : cidr === 31 ? 2 : hostCount - 2;
  const first = cidr >= 31 ? networkValue : networkValue + 1;
  const last = cidr >= 31 ? broadcastValue : broadcastValue - 1;
  const firstOctet = ip >>> 24;
  return { netmask: toIp(netmaskValue), wildcard: toIp(~netmaskValue >>> 0), network: toIp(networkValue), broadcast: toIp(broadcastValue), firstUsable: toIp(first), lastUsable: toIp(last), totalUsable, ipClass: firstOctet < 128 ? "A" : firstOctet < 192 ? "B" : firstOctet < 224 ? "C" : firstOctet < 240 ? "D" : "E" };
}

export function calculateCompletionEta(total: number, completed: number, speed: number, unitMs: number, now = Date.now()) {
  const remaining = Math.max(0, total - completed);
  const remainingMs = speed > 0 ? remaining / speed * unitMs : null;
  return { remaining, remainingMs, finishAt: remainingMs === null ? null : now + remainingMs, progress: total > 0 ? Math.min(100, Math.max(0, completed / total * 100)) : 0 };
}

export function formatDuration(milliseconds: number | null) {
  if (milliseconds === null || !Number.isFinite(milliseconds)) return "—";
  const total = Math.ceil(Math.max(0, milliseconds) / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const parts = [days && `${days}d`, hours && `${hours}h`, minutes && `${minutes}m`, seconds && `${seconds}s`].filter(Boolean);
  return parts.length ? parts.join(" ") : "0s";
}
