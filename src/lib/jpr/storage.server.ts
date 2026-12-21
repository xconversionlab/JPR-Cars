const ALLOWED_IMAGE_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

/** Maximum accepted server-side optimized vehicle image size (3 MB). */
export const MAX_VEHICLE_IMAGE_BYTES = 3 * 1024 * 1024;

export function isSafeImageUrl(raw: string): boolean {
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
export function detectAllowedImageMime(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  // WEBP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export function validateVehicleImageUpload(input: {
  mime: string;
  base64: string;
}): { mime: "image/jpeg" | "image/png" | "image/webp"; base64: string; sizeBytes: number } {
  const claimed = input.mime.trim().toLowerCase();
  if (!ALLOWED_IMAGE_MIME.has(claimed)) {
    throw new Error("Only JPG, PNG, and WEBP vehicle images are allowed.");
  }
  const cleanBase64 = input.base64.replace(/^data:[^;]+;base64,/, "").trim();
  const bytes = Buffer.from(cleanBase64, "base64");
  if (bytes.length < 32 || bytes.length > MAX_VEHICLE_IMAGE_BYTES) {
    throw new Error("Optimized vehicle image must be between 32 bytes and 3 MB.");
  }
  const detected = detectAllowedImageMime(bytes);
  if (!detected) {
    throw new Error("Uploaded file is not a valid JPG, PNG, or WEBP image.");
  }
  return {
    mime: detected,
    base64: bytes.toString("base64"),
    sizeBytes: bytes.length,
  };
}
