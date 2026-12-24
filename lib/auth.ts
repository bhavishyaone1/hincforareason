/**
 * Edge-compatible HMAC-SHA256 signed session cookie helpers (Web Crypto API).
 * Used in both middleware.ts (Edge runtime) and Node API routes.
 */

export const ADMIN_COOKIE_NAME = "hinc_admin_session";
export const ADMIN_SESSION_TTL_SEC = 60 * 60 * 8; // 8 hours

export interface AdminTokenPayload {
  email: string;
  name: string;
  role: "owner" | "staff";
  exp: number; // unix seconds
}

function getSecret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 16) return null;
  return s;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let str = "";
  for (let i = 0; i < bytes.length; i++) {
    str += String.fromCharCode(bytes[i]);
  }
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(input: string): Uint8Array | null {
  try {
    const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
    const bin = atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signAdminToken(
  payload: Omit<AdminTokenPayload, "exp">
): Promise<string | null> {
  const secret = getSecret();
  if (!secret) return null;

  const full: AdminTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_SEC,
  };
  const bodyBytes = new TextEncoder().encode(JSON.stringify(full));
  const bodyB64 = base64UrlEncode(bodyBytes);
  const key = await importHmacKey(secret);
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(bodyB64));
  const sigB64 = base64UrlEncode(new Uint8Array(sigBuf));
  return `${bodyB64}.${sigB64}`;
}

export async function verifyAdminToken(
  token: string | undefined | null
): Promise<AdminTokenPayload | null> {
  if (!token) return null;
  const secret = getSecret();
  if (!secret) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [bodyB64, sigB64] = parts;
  if (!bodyB64 || !sigB64) return null;

  const sigBytes = base64UrlDecode(sigB64);
  if (!sigBytes) return null;

  try {
    const key = await importHmacKey(secret);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      new TextEncoder().encode(bodyB64)
    );
    if (!valid) return null;

    const decoded = base64UrlDecode(bodyB64);
    if (!decoded) return null;
    const payload = JSON.parse(new TextDecoder().decode(decoded)) as AdminTokenPayload;

    if (
      !payload ||
      typeof payload.email !== "string" ||
      typeof payload.exp !== "number" ||
      (payload.role !== "owner" && payload.role !== "staff")
    ) {
      return null;
    }

    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
