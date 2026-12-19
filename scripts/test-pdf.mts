import assert from "node:assert/strict";
import { inspectPdfSignatures } from "../client/lib/crypto-sec-4.ts";
let n = 0; const ok = (_: string, fn: () => void) => { fn(); n++; };
const buf = (s: string) => new TextEncoder().encode(s).buffer as ArrayBuffer;
const sig = "3082" + "0010" + "ab".repeat(16); // DER: 30 82 0010 -> 4 + 16 = 20 bytes
const padded = sig + "00".repeat(100);
ok("byterange before contents", () => { const r = inspectPdfSignatures(buf(`%PDF-1.7\n1 0 obj\n<< /Type /Sig /Filter /Adobe.PPKLite /ByteRange [0 100 300 50] /Contents <${padded}> >>\nendobj\n%%EOF`)); assert.equal(r.length, 1); assert.equal(r[0].byteRange, "0 100 300 50"); assert.equal(r[0].contentsLength, 20); assert.equal(r[0].hasSignatureObject, true); });
ok("contents before byterange", () => { const r = inspectPdfSignatures(buf(`%PDF-1.7\n1 0 obj\n<< /Contents <${padded}> /Type /Sig /ByteRange [0 100 300 50] >>\nendobj`)); assert.equal(r.length, 1); assert.equal(r[0].contentsLength, 20); });
ok("two signatures", () => { const one = `<< /Type /Sig /ByteRange [0 1 2 3] /Contents <${padded}> >>`; const two = `<< /Type /Sig /ByteRange [0 5 6 7] /Contents <3003${"cd".repeat(3)}${"00".repeat(40)}> >>`; const r = inspectPdfSignatures(buf(`%PDF-1.7\n${one}\n${"x".repeat(300)}\n${two}\n`)); assert.equal(r.length, 2); assert.equal(r[0].contentsLength, 20); assert.equal(r[1].contentsLength, 5); assert.equal(r[1].byteRange, "0 5 6 7"); });
ok("no signature", () => assert.deepEqual(inspectPdfSignatures(buf("%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj")), []));
ok("not a pdf", () => assert.throws(() => inspectPdfSignatures(buf("hello")), /not a PDF/));
ok("short form length", () => { const r = inspectPdfSignatures(buf(`%PDF-1.7\n<< /Type /Sig /ByteRange [0 1 2 3] /Contents <3005aabbccddee${"00".repeat(20)}> >>`)); assert.equal(r[0].contentsLength, 7); });
ok("non der contents", () => { const r = inspectPdfSignatures(buf(`%PDF-1.7\n<< /Type /Sig /ByteRange [0 1 2 3] /Contents <ffeeddcc> >>`)); assert.equal(r[0].contentsLength, 4); });
console.log(`All ${n} checks passed`);
