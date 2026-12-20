const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export function formatFileSize(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Validates format & size, then gently compresses oversized photos (>1.5 MB or >1800px)
 * while preserving crisp text/code legibility.
 */
export async function prepareImageForUpload(file, maxSizeMb = 10) {
  const maxBytes = maxSizeMb * 1024 * 1024;
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error(`Unsupported format "${file.name}". Please upload PNG, JPG/JPEG, or WEBP.`);
  }
  if (file.size > maxBytes) {
    throw new Error(`"${file.name}" exceeds the ${maxSizeMb} MB limit.`);
  }

  const previewUrl = URL.createObjectURL(file);

  // Small/medium PNG screenshots keep exact lossless sharpness without re-encoding
  if (file.size <= 1.5 * 1024 * 1024) {
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      previewUrl,
      name: file.name || 'pasted-image.png',
      size: file.size,
      compressed: false,
    };
  }

  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = previewUrl;
    });

    const maxDim = 1800;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      const scale = maxDim / Math.max(width, height);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const targetMime = file.type === 'image/png' ? 'image/webp' : file.type;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, targetMime, 0.86));

    if (!blob || blob.size >= file.size) {
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl,
        name: file.name || 'image.png',
        size: file.size,
        compressed: false,
      };
    }

    const ext = targetMime === 'image/webp' ? '.webp' : targetMime === 'image/jpeg' ? '.jpg' : '.png';
    const baseName = (file.name || 'image').replace(/\.[^.]+$/, '');
    const compressedFile = new File([blob], `${baseName}${ext}`, { type: targetMime });
    URL.revokeObjectURL(previewUrl);

    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      file: compressedFile,
      previewUrl: URL.createObjectURL(compressedFile),
      name: compressedFile.name,
      size: compressedFile.size,
      compressed: true,
    };
  } catch {
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      file,
      previewUrl,
      name: file.name || 'image.png',
      size: file.size,
      compressed: false,
    };
  }
}
