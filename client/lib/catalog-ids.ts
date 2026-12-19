/**
 * Plain list of the PDF and image catalog tool ids.
 *
 * middleware.ts uses it to answer an unknown tool address with a real 404
 * (a page cannot change its status after it has started streaming). Keep it in
 * step with PDF_TOOLS and IMAGE_TOOLS; app/sitemap.ts logs a warning when the
 * lists differ.
 */
export const PDF_TOOL_IDS: readonly string[] = [
  "merge-pdf",
  "split-pdf",
  "compress-pdf",
  "pdf-to-word",
  "word-to-pdf",
  "pdf-to-powerpoint",
  "powerpoint-to-pdf",
  "pdf-to-excel",
  "excel-to-pdf",
  "pdf-to-jpg",
  "jpg-to-pdf",
  "rotate-pdf",
  "unlock-pdf",
  "protect-pdf",
  "repair-pdf",
  "edit-pdf",
];

export const IMAGE_TOOL_IDS: readonly string[] = [
  "compress-image",
  "resize-image",
  "crop-image",
  "rotate-image",
  "watermark-image",
  "remove-background",
  "upscale-image",
  "image-to-jpg",
  "image-to-png",
  "image-to-webp",
  "image-to-avif",
  "jpg-to-png",
  "png-to-jpg",
  "webp-to-jpg",
  "webp-to-png",
  "gif-to-jpg",
  "svg-to-png",
  "batch-convert",
  "image-editor",
];
