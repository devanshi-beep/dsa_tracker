export const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export function getMaxImageSizeBytes() {
  const mb = Number(process.env.MAX_IMAGE_SIZE_MB) || 10;
  return Math.max(1, mb) * 1024 * 1024;
}

export function getMaxImagesPerMessage() {
  const count = Number(process.env.MAX_IMAGES_PER_MESSAGE) || 4;
  return Math.min(8, Math.max(1, count));
}

/**
 * Verifies actual file header magic bytes match the declared image format
 * so spoofed extensions or non-image payloads cannot pass as images.
 */
export function detectImageMimeFromBytes(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // WebP: "RIFF" ???? "WEBP"
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'image/webp';
  }

  return null;
}

export function validateAndNormalizeImageBuffer(file) {
  const maxBytes = getMaxImageSizeBytes();
  if (!file || !Buffer.isBuffer(file.buffer)) {
    const err = new Error('Invalid uploaded image file.');
    err.status = 400;
    throw err;
  }

  if (file.size > maxBytes || file.buffer.length > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    const err = new Error(`Image "${file.originalname}" exceeds the ${mb} MB limit.`);
    err.status = 413;
    throw err;
  }

  if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
    const err = new Error(
      `Unsupported image format for "${file.originalname}". Only PNG, JPG/JPEG, and WEBP are allowed.`
    );
    err.status = 400;
    throw err;
  }

  const detectedMime = detectImageMimeFromBytes(file.buffer);
  if (!detectedMime || !ALLOWED_IMAGE_MIMES.has(detectedMime)) {
    const err = new Error(
      `File "${file.originalname}" content does not match a valid PNG, JPEG, or WEBP image.`
    );
    err.status = 400;
    throw err;
  }

  const base64 = file.buffer.toString('base64');
  return {
    filename: String(file.originalname || 'image').slice(0, 120),
    mimeType: detectedMime,
    size: file.buffer.length,
    base64,
    dataUrl: `data:${detectedMime};base64,${base64}`,
  };
}
