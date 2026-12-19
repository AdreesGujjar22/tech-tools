// Checks the hashing, UUID and random helpers against published test vectors.
// Run: npm run test:crypto   (needs Node 22.6 or newer)
import { hashText, generateUuid, secureRandomInt, createToken } from "../client/lib/crypto-tools.ts";

let failed = 0;
const check = (name: string, actual: unknown, expected: unknown) => {
  const ok = actual === expected;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : `\n     got      ${actual}\n     expected ${expected}`}`);
};

// Hashes: FIPS/RFC examples for "abc" and the empty string.
check("MD5 empty", await hashText("", "MD5", "Hex"), "d41d8cd98f00b204e9800998ecf8427e");
check("MD5 abc", await hashText("abc", "MD5", "Hex"), "900150983cd24fb0d6963f7d28e17f72");
check("SHA1 abc", await hashText("abc", "SHA1", "Hex"), "a9993e364706816aba3e25717850c26c9cd0d89d");
check("SHA224 abc", await hashText("abc", "SHA224", "Hex"), "23097d223405d8228642a477bda255b32aadbce4bda0b3f7e36c9da7");
check("SHA256 abc", await hashText("abc", "SHA256", "Hex"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
check("SHA384 abc", await hashText("abc", "SHA384", "Hex"), "cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7");
check("SHA512 abc", await hashText("abc", "SHA512", "Hex"), "ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f");
check("SHA3-512 abc", await hashText("abc", "SHA3", "Hex"), "b751850b1a57168a5693cd924b6b096e08f621827444f70d884f5d0240d2712e10e116e9192af3c91a7ec57647e3934057340b4cf408d5a56592f8274eec53f0");
check("RIPEMD160 abc", await hashText("abc", "RIPEMD160", "Hex"), "8eb208f7e05d987a9b044a8e98c6b087f15a0bfc");
check("SHA256 abc base64", await hashText("abc", "SHA256", "Base64"), "ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0=");
check("SHA256 abc base64url", await hashText("abc", "SHA256", "Base64url"), "ungWv48Bz-pBQUDeXa4iI7ADYaOWF3qctBD_YfIAFa0");
check("MD5 binary length", (await hashText("abc", "MD5", "Bin")).length, 128);
check("MD5 differs from SHA256", (await hashText("abc", "MD5", "Hex")) !== (await hashText("abc", "SHA256", "Hex")), true);
check("SHA224 differs from SHA256", (await hashText("abc", "SHA224", "Hex")).length, 56);

// UUIDs: python.org in the DNS namespace is the standard example from the Python docs.
const DNS = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";
check("UUID v3 python.org", await generateUuid("v3", "python.org", DNS), "6fa459ea-ee8a-3ca4-894e-db77e160355e");
check("UUID v5 python.org", await generateUuid("v5", "python.org", DNS), "886313e1-3b8a-5372-9b90-0c9aee199e5d");
check("UUID NIL", await generateUuid("NIL"), "00000000-0000-0000-0000-000000000000");
const v4 = await generateUuid("v4");
check("UUID v4 shape", /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v4), true);
const v1 = await generateUuid("v1");
check("UUID v1 shape", /^[0-9a-f]{8}-[0-9a-f]{4}-1[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(v1), true);
// Decode the v1 timestamp: it must be the current time.
const hex = v1.replace(/-/g, "");
const ticks = (BigInt("0x" + hex.slice(13, 16)) << 48n) | (BigInt("0x" + hex.slice(8, 12)) << 32n) | BigInt("0x" + hex.slice(0, 8));
const ms = Number(ticks / 10000n - 12219292800000n);
check("UUID v1 timestamp is now", Math.abs(ms - Date.now()) < 5000, true);
check("UUID v1 node has multicast bit", (parseInt(hex.slice(20, 22), 16) & 1) === 1, true);
const batch = await Promise.all(Array.from({ length: 50 }, (_, i) => generateUuid("v1", "", DNS, i)));
check("UUID v1 batch is unique", new Set(batch).size, 50);

// Random helpers.
const counts = new Array(6).fill(0);
for (let i = 0; i < 60000; i++) counts[secureRandomInt(6)]++;
check("secureRandomInt stays in range and is even", counts.every((n) => n > 9000 && n < 11000), true);
check("secureRandomInt(1) is 0", secureRandomInt(1), 0);
check("token length", createToken(40, { uppercase: true, lowercase: true, numbers: true, symbols: false }).length, 40);

if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
