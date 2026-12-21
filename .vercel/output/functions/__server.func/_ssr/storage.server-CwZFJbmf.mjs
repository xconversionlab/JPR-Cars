// node_modules/.nitro/vite/services/ssr/assets/storage.server-CwZFJbmf.js
var ALLOWED_IMAGE_MIME = /* @__PURE__ */ new Set([
	"image/jpeg",
	"image/png",
	"image/webp"
]);
function isSafeImageUrl(raw) {
	const value = raw.trim();
	if (!value) return false;
	if (value.startsWith("/") && !value.startsWith("//")) return true;
	try {
		const parsed = new URL(value);
		return parsed.protocol === "https:" || parsed.protocol === "http:";
	} catch {
		return false;
	}
}
/** Detect allowed raster image MIME from file signature magic bytes. */
function detectAllowedImageMime(bytes) {
	if (bytes.length < 12) return null;
	if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
	if (bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) return "image/png";
	if (bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80) return "image/webp";
	return null;
}
function validateVehicleImageUpload(input) {
	const claimed = input.mime.trim().toLowerCase();
	if (!ALLOWED_IMAGE_MIME.has(claimed)) throw new Error("Only JPG, PNG, and WEBP vehicle images are allowed.");
	const cleanBase64 = input.base64.replace(/^data:[^;]+;base64,/, "").trim();
	const bytes = Buffer.from(cleanBase64, "base64");
	if (bytes.length < 32 || bytes.length > 3145728) throw new Error("Optimized vehicle image must be between 32 bytes and 3 MB.");
	const detected = detectAllowedImageMime(bytes);
	if (!detected) throw new Error("Uploaded file is not a valid JPG, PNG, or WEBP image.");
	return {
		mime: detected,
		base64: bytes.toString("base64"),
		sizeBytes: bytes.length
	};
}
export { isSafeImageUrl, validateVehicleImageUpload };
