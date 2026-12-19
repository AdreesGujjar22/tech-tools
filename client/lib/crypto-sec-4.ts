import { hmac } from "@noble/hashes/hmac";
import { md5 } from "@noble/hashes/legacy";
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64(bytes: Uint8Array) { let binary = ""; for (const byte of bytes) binary += String.fromCharCode(byte); return btoa(binary); }
function base64ToBytes(value: string) { const binary = atob(value); return Uint8Array.from(binary, (character) => character.charCodeAt(0)); }
function bytesToHex(bytes: Uint8Array) { return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(""); }
function concat(...arrays: Uint8Array[]) { const output = new Uint8Array(arrays.reduce((total, array) => total + array.length, 0)); let offset = 0; for (const array of arrays) { output.set(array, offset); offset += array.length; } return output; }

async function deriveAesKey(passphrase: string, salt: Uint8Array, mode: "GCM" | "CBC", usage: KeyUsage[]) {
  const material = await crypto.subtle.importKey("raw", encoder.encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", salt: salt as unknown as BufferSource, iterations: 100000, hash: "SHA-256" }, material, { name: `AES-${mode}`, length: 256 }, false, usage);
}

export type AesMode = "GCM" | "CBC";
export async function encryptAes(plainText: string, passphrase: string, mode: AesMode) {
  if (!passphrase) throw new Error("Passphrase is required");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(mode === "GCM" ? 12 : 16));
  const key = await deriveAesKey(passphrase, salt, mode, ["encrypt"]);
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({ name: `AES-${mode}`, iv }, key, encoder.encode(plainText)));
  return bytesToBase64(concat(new Uint8Array([1, mode === "GCM" ? 1 : 2]), salt, iv, encrypted));
}

export async function decryptAes(payload: string, passphrase: string, mode: AesMode) {
  if (!passphrase) throw new Error("Passphrase is required");
  const bytes = base64ToBytes(payload.trim());
  const expectedMode = mode === "GCM" ? 1 : 2;
  if (bytes.length < 20 || bytes[0] !== 1 || bytes[1] !== expectedMode) throw new Error("Invalid encrypted payload");
  const salt = bytes.slice(2, 18);
  const ivLength = mode === "GCM" ? 12 : 16;
  const iv = bytes.slice(18, 18 + ivLength);
  const encrypted = bytes.slice(18 + ivLength);
  const key = await deriveAesKey(passphrase, salt, mode, ["decrypt"]);
  try { return decoder.decode(await crypto.subtle.decrypt({ name: `AES-${mode}`, iv }, key, encrypted)); } catch { throw new Error("Unable to decrypt: check the passphrase and mode"); }
}

function hmacMd5(message: Uint8Array, secret: Uint8Array) { return hmac(md5, secret, message); }

export type HmacAlgorithm = "SHA-1" | "SHA-384" | "SHA-256" | "SHA-512" | "MD5";
export type HmacEncoding = "hex" | "base64";
export async function generateHmac(message: string, secret: string, algorithm: HmacAlgorithm, encoding: HmacEncoding) { if (!secret) throw new Error("Secret key is required"); const digest = algorithm === "MD5" ? hmacMd5(encoder.encode(message), encoder.encode(secret)) : new Uint8Array(await crypto.subtle.sign({ name: "HMAC" }, await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: algorithm }, false, ["sign"]), encoder.encode(message))); return encoding === "hex" ? bytesToHex(digest) : bytesToBase64(digest); }

function pem(label: string, bytes: ArrayBuffer) { const base64 = bytesToBase64(new Uint8Array(bytes)); return `-----BEGIN ${label}-----\n${base64.match(/.{1,64}/g)!.join("\n")}\n-----END ${label}-----`; }
export async function generateRsaKeyPair(bits: 1024 | 2048 | 4096) { const pair = await crypto.subtle.generateKey({ name: "RSA-OAEP", modulusLength: bits, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["encrypt", "decrypt"]); return { publicKey: pem("PUBLIC KEY", await crypto.subtle.exportKey("spki", pair.publicKey)), privateKey: pem("PRIVATE KEY", await crypto.subtle.exportKey("pkcs8", pair.privateKey)) }; }

export type PdfSignatureInfo = { index: number; byteRange: string; contentsLength: number; hasSignatureObject: boolean };
export function inspectPdfSignatures(bytes: ArrayBuffer): PdfSignatureInfo[] {
  const text = new TextDecoder("latin1").decode(bytes);
  if (!text.startsWith("%PDF-")) throw new Error("The selected file is not a PDF");
  // A signature dictionary holds /ByteRange and /Contents in either order, so look at each /ByteRange and the nearest /Contents hex string around it.
  const found: PdfSignatureInfo[] = [];
  for (const match of text.matchAll(/\/ByteRange\s*\[([^\]]+)\]/g)) {
    const at = match.index ?? 0;
    const window = text.slice(Math.max(0, at - 70000), at + 70000);
    const local = at - Math.max(0, at - 70000);
    const contents = [...window.matchAll(/\/Contents\s*<([0-9a-fA-F\s]+)>/g)].map((entry) => ({ distance: Math.abs((entry.index ?? 0) - local), hex: entry[1].replace(/\s/g, "") })).sort((a, b) => a.distance - b.distance)[0];
    if (!contents) continue;
    // /Contents is padded with zeros up to a reserved size; the real signature length is in its DER header.
    const hex = contents.hex;
    let length = hex.length / 2;
    if (hex.startsWith("30")) {
      const first = parseInt(hex.slice(2, 4), 16);
      if (first < 0x80) length = 2 + first;
      else { const count = first & 0x7f; if (count >= 1 && count <= 4) length = 2 + count + parseInt(hex.slice(4, 4 + count * 2), 16); }
      if (!Number.isFinite(length) || length > hex.length / 2) length = hex.length / 2;
    }
    found.push({ index: found.length + 1, byteRange: match[1].trim(), contentsLength: length, hasSignatureObject: /\/Sig\b/.test(window.slice(Math.max(0, local - 1500), local + 1500)) });
  }
  return found;
}
