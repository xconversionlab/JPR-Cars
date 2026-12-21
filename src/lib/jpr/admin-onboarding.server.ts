import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

export function safeEqualSecret(a: string, b: string): boolean {
  return timingSafeEqual(digest(a), digest(b));
}

export function hashInviteCode(code: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(code, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyInviteCode(code: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  const expected = Buffer.from(hexHash, "hex");
  if (expected.length === 0) return false;
  const derived = scryptSync(code, salt, expected.length);
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

export function getAdminEnv(): { email: string; setupCode: string } {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const setupCode = process.env.ADMIN_SETUP_CODE?.trim() ?? "";
  return { email, setupCode };
}
