import { VALIDATION_LIMITS } from '../types';

export interface CompressResult {
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

/**
 * Compresses an uploaded image file in the browser so it stays comfortably
 * within Firestore's document size limit while preserving high visual clarity.
 */
export async function compressImageToDataUrl(file: File): Promise<CompressResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('File yang dipilih harus berupa gambar (JPG, PNG, atau WebP).');
  }

  const imageBitmap = await loadImageElement(file);
  const maxDimension = 1400;
  let targetWidth = imageBitmap.naturalWidth || imageBitmap.width;
  let targetHeight = imageBitmap.naturalHeight || imageBitmap.height;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    const ratio = Math.min(maxDimension / targetWidth, maxDimension / targetHeight);
    targetWidth = Math.round(targetWidth * ratio);
    targetHeight = Math.round(targetHeight * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Gagal memproses gambar di browser.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);

  // Try progressive quality levels to guarantee dataUrl fits Firestore validation limit
  const qualities = [0.85, 0.74, 0.62, 0.48];
  const maxChars = Math.min(VALIDATION_LIMITS.IMAGE_URL_MAX - 5000, 620000);

  for (const quality of qualities) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length <= maxChars) {
      return {
        dataUrl,
        width: targetWidth,
        height: targetHeight,
        sizeBytes: Math.round((dataUrl.length * 3) / 4),
      };
    }
  }

  // Fallback downscale if the image was ultra-detailed
  const fallbackScale = 0.7;
  canvas.width = Math.round(targetWidth * fallbackScale);
  canvas.height = Math.round(targetHeight * fallbackScale);
  const fallbackCtx = canvas.getContext('2d');
  if (!fallbackCtx) {
    throw new Error('Gagal memproses gambar di browser.');
  }
  fallbackCtx.drawImage(imageBitmap, 0, 0, canvas.width, canvas.height);
  const finalDataUrl = canvas.toDataURL('image/jpeg', 0.65);

  if (finalDataUrl.length > VALIDATION_LIMITS.IMAGE_URL_MAX) {
    throw new Error('Ukuran gambar terlalu besar. Gunakan gambar di bawah 5 MB.');
  }

  return {
    dataUrl: finalDataUrl,
    width: canvas.width,
    height: canvas.height,
    sizeBytes: Math.round((finalDataUrl.length * 3) / 4),
  };
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Gambar tidak dapat dibaca. Coba format JPG atau PNG.'));
    };
    img.src = objectUrl;
  });
}
