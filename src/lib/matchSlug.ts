const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHORT_SLUG_REGEX = /^[A-Za-z0-9_-]{22}$/;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(slug: string): Uint8Array | null {
  try {
    const padded = slug
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(slug.length / 4) * 4, "=");
    const binary = atob(padded);
    if (binary.length !== 16) {
      return null;
    }
    const bytes = new Uint8Array(16);
    for (let i = 0; i < 16; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export function encodeMatchId(uuid: string): string {
  if (!UUID_REGEX.test(uuid)) {
    return uuid;
  }
  const hex = uuid.replace(/-/g, "");
  const bytes = new Uint8Array(16);
  for (let i = 0; i < 16; i++) {
    bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytesToBase64Url(bytes);
}

export function decodeMatchId(slug: string): string | null {
  const trimmed = slug.trim();
  if (UUID_REGEX.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  if (!SHORT_SLUG_REGEX.test(trimmed)) {
    return null;
  }
  const bytes = base64UrlToBytes(trimmed);
  if (!bytes) {
    return null;
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
