// Turns data into text that is safe to place inside <script type="application/ld+json">.
// A plain JSON.stringify would let a "</script>" inside any title or description end the script early.
export function jsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
