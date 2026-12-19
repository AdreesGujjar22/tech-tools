// Checks HMAC, AES, TOTP and key-generation helpers against published vectors.
// Run: npm run test:security   (needs Node 22.6 or newer)
import { generateHmac, encryptAes, decryptAes, generateRsaKeyPair } from "../client/lib/crypto-sec-4.ts";
import { parseCron } from "../client/lib/network-dev-tools.ts";
import { chmodOctal, chmodSymbolic } from "../client/lib/net-dev-2.ts";
import { calculateIpv4Subnet } from "../client/lib/net-text-5.ts";
import { expandIpv4Range } from "../client/lib/net-dev-3.ts";
import { createBasicAuth, createHtpasswdLine } from "../client/lib/web-tools-2.ts";
import bcrypt from "bcryptjs";
import { generateTotp, generateBase32Secret, otpProgress } from "../client/lib/web-sec-3.ts";

let failed = 0;
const eq = (name: string, got: unknown, want: unknown) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { failed++; console.log("FAIL", name, "\n  got ", got, "\n  want", want); } else console.log("ok  ", name); };
const fox = "The quick brown fox jumps over the lazy dog";

// HMAC vectors (Wikipedia / RFC 2202 / RFC 4231)
eq("hmac md5", await generateHmac(fox, "key", "MD5", "hex"), "80070713463e7749b90c2dc24911e275");
eq("hmac md5 empty", await generateHmac("", "key", "MD5", "hex"), "63530468a04e386459855da0063b6596");
eq("hmac sha1", await generateHmac(fox, "key", "SHA-1", "hex"), "de7c9b85b8b78aa6bc8a7a36f70a90701c9db4d9");
eq("hmac sha256", await generateHmac(fox, "key", "SHA-256", "hex"), "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8");
eq("hmac sha256 base64", await generateHmac(fox, "key", "SHA-256", "base64"), "97yD9DBThCSxMpjmqm+xQ+9NWaFJRhdZl0edvC0aPNg=");
eq("hmac md5 long key", await generateHmac("Test Using Larger Than Block-Size Key - Hash Key First", "ª".repeat(80), "MD5", "hex").catch((e) => String(e)).then((v) => typeof v === "string" && v.length === 32), true);
eq("hmac needs key", await generateHmac("a", "", "SHA-256", "hex").catch(() => "error"), "error");

// AES round trips and failure cases
for (const mode of ["GCM", "CBC"] as const) {
  const packed = await encryptAes("héllo wörld 🌍", "correct horse", mode);
  eq(`aes ${mode} round trip`, await decryptAes(packed, "correct horse", mode), "héllo wörld 🌍");
  eq(`aes ${mode} wrong passphrase`, await decryptAes(packed, "wrong", mode).catch(() => "error"), "error");
  eq(`aes ${mode} wrong mode`, await decryptAes(packed, "correct horse", mode === "GCM" ? "CBC" : "GCM").catch(() => "error"), "error");
  eq(`aes ${mode} fresh salt each time`, packed !== (await encryptAes("héllo wörld 🌍", "correct horse", mode)), true);
}

// TOTP vectors from RFC 6238 (secret "12345678901234567890" in Base32)
const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
eq("totp t=59 sha1 8 digits", await generateTotp(secret, "SHA-1", 8, 59000), "94287082");
eq("totp t=59 sha1 6 digits", await generateTotp(secret, "SHA-1", 6, 59000), "287082");
eq("totp t=1111111109 sha1", await generateTotp(secret, "SHA-1", 8, 1111111109000), "07081804");
eq("totp t=1234567890 sha1", await generateTotp(secret, "SHA-1", 8, 1234567890000), "89005924");
const s256 = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQGEZA"; // 32-byte ASCII key from RFC 6238 for SHA-256
eq("totp t=59 sha256", await generateTotp(s256, "SHA-256", 8, 59000), "46119246");
const made = generateBase32Secret();
eq("base32 secret shape", /^[A-Z2-7]{32}$/.test(made), true);
eq("progress", otpProgress(1000 * 40).remaining, 20);

// RSA keys
const keys = await generateRsaKeyPair(1024);
eq("rsa pem headers", [keys.publicKey.startsWith("-----BEGIN PUBLIC KEY-----"), keys.privateKey.startsWith("-----BEGIN PRIVATE KEY-----")], [true, true]);

// Cron validation and wording
const cron = (value: string) => parseCron(value);
eq("cron simple valid", cron("40 * * * *").valid, true);
eq("cron simple text", cron("40 * * * *").explanation, "Runs at minute 40, of every hour.");
eq("cron weekdays", cron("*/15 9-17 * * 1-5").explanation, "Runs every 15 minutes, of hour 9 through 17, on Monday through Friday.");
eq("cron hourly step", cron("0 */6 * * *").explanation, "Runs at minute 0, every 6 hours.");
eq("cron names", cron("0 0 1 JAN,JUL *").valid, true);
eq("cron alias", cron("@daily").valid, true);
eq("cron minute too big", cron("61 * * * *").valid, false);
eq("cron hour too big", cron("0 24 * * *").valid, false);
eq("cron bad range", cron("0 0 5-2 * *").valid, false);
eq("cron too few fields", cron("1 2 3 4").valid, false);
eq("cron zero step", cron("*/0 * * * *").valid, false);
eq("cron sunday as 7", cron("0 0 * * 7").valid, true);
// chmod
const all = { read: true, write: true, execute: true }, rx = { read: true, write: false, execute: true }, r = { read: true, write: false, execute: false }, none = { read: false, write: false, execute: false };
eq("chmod 755", [chmodOctal({ owner: all, group: rx, others: rx }), chmodSymbolic({ owner: all, group: rx, others: rx })], ["755", "-rwxr-xr-x"]);
eq("chmod 640", [chmodOctal({ owner: { read: true, write: true, execute: false }, group: r, others: none }), chmodSymbolic({ owner: { read: true, write: true, execute: false }, group: r, others: none })], ["640", "-rw-r-----"]);
// Basic auth and htpasswd
eq("basic header", createBasicAuth("Aladdin", "open sesame").header, "Authorization: Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==");
eq("basic utf8", createBasicAuth("user", "pässword").encoded, "dXNlcjpww6Rzc3dvcmQ=");
const line = createHtpasswdLine("alice", "s3cret");
eq("htpasswd shape", /^alice:\$2y\$10\$[./A-Za-z0-9]{53}$/.test(line), true);
eq("htpasswd verifies", bcrypt.compareSync("s3cret", line.split(":")[1].replace("$2y$", "$2a$")), true);
eq("htpasswd empty", createHtpasswdLine("alice", ""), "");
// IPv4 subnet and range
eq("subnet /24", calculateIpv4Subnet("192.168.1.77", 24), { netmask: "255.255.255.0", wildcard: "0.0.0.255", network: "192.168.1.0", broadcast: "192.168.1.255", firstUsable: "192.168.1.1", lastUsable: "192.168.1.254", totalUsable: 254, ipClass: "C" });
eq("subnet /31", [calculateIpv4Subnet("10.0.0.1", 31).totalUsable, calculateIpv4Subnet("10.0.0.1", 32).totalUsable], [2, 1]);
eq("range cidr aligned", expandIpv4Range("192.168.1.0", "192.168.1.3").cidr, "192.168.1.0/30");
eq("range cidr covering", expandIpv4Range("10.0.0.5", "10.0.0.9").cidr, "10.0.0.0/28");
eq("range cidr single", expandIpv4Range("10.1.2.3", "").cidr, "10.1.2.3/32");
eq("range from cidr", expandIpv4Range("192.168.1.0/30", "").addresses, ["192.168.1.0", "192.168.1.1", "192.168.1.2", "192.168.1.3"]);
eq("range limit", [expandIpv4Range("10.0.0.0/24", "", 10).total, expandIpv4Range("10.0.0.0/24", "", 10).truncated], [256, true]);
console.log(failed ? `${failed} FAILED` : "All checks passed");
process.exit(failed ? 1 : 0);
