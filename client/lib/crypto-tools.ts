import { md5, sha1, ripemd160 } from "@noble/hashes/legacy";
import { sha224, sha256, sha384, sha512 } from "@noble/hashes/sha2";
import { sha3_512 } from "@noble/hashes/sha3";

export type UuidVersion = "NIL" | "v1" | "v3" | "v4" | "v5";

const encoder = new TextEncoder();

function bytesToHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

function formatUuid(bytes: Uint8Array) {
  const hex = bytesToHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

// Whole-number random choice from 0 to max-1 without modulo bias (rejection sampling).
export function secureRandomInt(max: number) {
  if (!Number.isInteger(max) || max <= 0 || max > 2 ** 32) throw new RangeError("max must be an integer from 1 to 2^32");
  const limit = Math.floor(2 ** 32 / max) * max;
  const value = new Uint32Array(1);
  do {
    crypto.getRandomValues(value);
  } while (value[0] >= limit);
  return value[0] % max;
}

// Milliseconds between the UUID epoch (1582-10-15) and the Unix epoch (1970-01-01).
const UUID_EPOCH_OFFSET_MS = 12219292800000n;

export async function generateUuid(version: UuidVersion, name = "", namespace = "6ba7b811-9dad-11d1-80b4-00c04fd430c8", index = 0) {
  if (version === "NIL") return "00000000-0000-0000-0000-000000000000";
  const bytes = new Uint8Array(16);
  if (version === "v4") {
    crypto.getRandomValues(bytes);
  } else if (version === "v1") {
    // RFC 4122 time-based UUID: 60-bit count of 100 ns ticks since 1582-10-15, random clock sequence,
    // random 48-bit node with the multicast bit set (the RFC's way to say "not a real MAC address").
    const ticks = (BigInt(Date.now()) + UUID_EPOCH_OFFSET_MS) * 10000n + BigInt(index);
    const timeLow = Number(ticks & 0xffffffffn);
    const timeMid = Number((ticks >> 32n) & 0xffffn);
    const timeHigh = Number((ticks >> 48n) & 0x0fffn);
    bytes[0] = (timeLow >>> 24) & 255; bytes[1] = (timeLow >>> 16) & 255; bytes[2] = (timeLow >>> 8) & 255; bytes[3] = timeLow & 255;
    bytes[4] = (timeMid >>> 8) & 255; bytes[5] = timeMid & 255;
    bytes[6] = (timeHigh >>> 8) & 255; bytes[7] = timeHigh & 255;
    crypto.getRandomValues(bytes.subarray(8));
    bytes[10] |= 0x01;
  } else {
    // v3 = MD5 and v5 = SHA-1 of (namespace bytes + name bytes), then the version and variant bits are set.
    const namespaceBytes = uuidToBytes(namespace);
    const nameBytes = encoder.encode(name);
    const input = new Uint8Array(namespaceBytes.length + nameBytes.length);
    input.set(namespaceBytes);
    input.set(nameBytes, namespaceBytes.length);
    const digest = version === "v3" ? md5(input) : sha1(input);
    const out = digest.slice(0, 16);
    out[6] = (out[6] & 0x0f) | (version === "v3" ? 0x30 : 0x50);
    out[8] = (out[8] & 0x3f) | 0x80;
    return formatUuid(out);
  }
  bytes[6] = (bytes[6] & 0x0f) | (version === "v1" ? 0x10 : 0x40);
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return formatUuid(bytes);
}

function uuidToBytes(uuid: string) {
  const clean = uuid.replace(/-/g, "");
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 16; i++) bytes[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16) || 0;
  return bytes;
}

export type HashAlgorithm = "MD5" | "SHA1" | "SHA256" | "SHA224" | "SHA512" | "SHA384" | "SHA3" | "RIPEMD160";
export type HashEncoding = "Bin" | "Hex" | "Base64" | "Base64url";

// Every algorithm is computed by @noble/hashes (MD5, SHA-1, RIPEMD-160 from its "legacy" set).
// "SHA3" is SHA3-512 as defined in FIPS 202; "SHA224" is SHA-224, a different function from SHA-256.
const hashers: Record<HashAlgorithm, (data: Uint8Array) => Uint8Array> = {
  MD5: md5,
  SHA1: sha1,
  SHA224: sha224,
  SHA256: sha256,
  SHA384: sha384,
  SHA512: sha512,
  SHA3: sha3_512,
  RIPEMD160: ripemd160,
};

export async function hashText(value: string, algorithm: HashAlgorithm, encoding: HashEncoding) {
  const digest = hashers[algorithm](encoder.encode(value));
  if (encoding === "Bin") return Array.from(digest, (byte) => byte.toString(2).padStart(8, "0")).join("");
  if (encoding === "Base64") return bytesToBase64(digest);
  if (encoding === "Base64url") return bytesToBase64(digest).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return bytesToHex(digest);
}

const tokenSets = { uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", lowercase: "abcdefghijklmnopqrstuvwxyz", numbers: "0123456789", symbols: ".,;:!?./-\"'#{([-|\\@)]=}*+" } as const;
export function createToken(length: number, options: Record<keyof typeof tokenSets, boolean>) {
  const alphabet = Array.from(new Set(Array.from(Object.entries(tokenSets).filter(([key]) => options[key as keyof typeof tokenSets]).map(([, value]) => value).join("")))).join("");
  if (!alphabet) return "";
  return Array.from({ length }, () => alphabet[secureRandomInt(alphabet.length)]).join("");
}

export function getPasswordStrength(password: string, guessesPerSecond = 1e9) {
  let charsetLength = 0;
  if (/[a-z]/.test(password)) charsetLength += 26;
  if (/[A-Z]/.test(password)) charsetLength += 26;
  if (/\d/.test(password)) charsetLength += 10;
  if (/\W|_/.test(password)) charsetLength += 32;
  const entropy = password ? Math.log2(charsetLength) * password.length : 0;
  const seconds = 2 ** entropy / guessesPerSecond;
  return { passwordLength: password.length, charsetLength, entropy, score: Math.min(entropy / 128, 1), crackDuration: formatDuration(seconds) };
}

function formatDuration(seconds: number) {
  if (seconds <= 0.001) return "Instantly";
  if (seconds <= 1) return "Less than a second";
  const units = [[31536000000, "millennium", "millennia"], [3153600000, "century", "centuries"], [315360000, "decade", "decades"], [31536000, "year", "years"], [2592000, "month", "months"], [604800, "week", "weeks"], [86400, "day", "days"], [3600, "hour", "hours"], [60, "minute", "minutes"], [1, "second", "seconds"]] as const;
  let remaining = seconds;
  return units.map(([size, singular, plural]) => { const quantity = Math.floor(remaining / size); remaining %= size; return quantity ? `${quantity > 1000000 ? quantity.toExponential(2) : quantity.toLocaleString()} ${quantity === 1 ? singular : plural}` : ""; }).filter(Boolean).slice(0, 2).join(", ");
}
