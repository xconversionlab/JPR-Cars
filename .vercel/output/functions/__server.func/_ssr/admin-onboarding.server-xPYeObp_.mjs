import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
// node_modules/.nitro/vite/services/ssr/assets/admin-onboarding.server-xPYeObp_.js
function digest(value) {
	return createHash("sha256").update(value).digest();
}
function safeEqualSecret(a, b) {
	return timingSafeEqual(digest(a), digest(b));
}
function hashInviteCode(code) {
	const salt = randomBytes(16).toString("hex");
	return `${salt}:${scryptSync(code, salt, 64).toString("hex")}`;
}
function verifyInviteCode(code, stored) {
	const parts = stored.split(":");
	if (parts.length !== 2) return false;
	const [salt, hexHash] = parts;
	if (!salt || !hexHash) return false;
	const expected = Buffer.from(hexHash, "hex");
	if (expected.length === 0) return false;
	const derived = scryptSync(code, salt, expected.length);
	return derived.length === expected.length && timingSafeEqual(derived, expected);
}
function getAdminEnv() {
	return {
		email: process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "",
		setupCode: process.env.ADMIN_SETUP_CODE?.trim() ?? ""
	};
}
export { getAdminEnv, hashInviteCode, safeEqualSecret, verifyInviteCode };
