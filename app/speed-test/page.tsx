"use client";

import SpeedTest from "@/components/speed-test/SpeedTest";

// Rendered on the server like every other tool page, so the first HTML already has
// the tool's heading and text. Browser-only code lives in effects and handlers inside.
export default function Page() {
  return <SpeedTest />;
}
