export const ASSET_VERSION = "2";

const VERSIONED_PREFIXES = [
  "/agents/",
  "/banners/",
  "/maps/",
  "/weapons/",
  "/callouts/",
];

export function withAssetVersion(src: string): string {
  if (!src || src.includes("?")) {
    return src;
  }
  if (
    src === "/logo.webp" ||
    VERSIONED_PREFIXES.some((prefix) => src.startsWith(prefix))
  ) {
    return `${src}?v=${ASSET_VERSION}`;
  }
  return src;
}
