const MAX_DIMENSION = 1080;
const MAX_DATA_URL_LENGTH = 420_000; // safely below 450 KB Firestore rule cap

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid image file'));
    img.src = src;
  });
}

/**
 * Compresses and resizes a user-selected image into a compact base64 Data URL
 * suitable for storing directly in a Firestore message document.
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file');
  }

  const rawDataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(rawDataUrl);

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.max(1, Math.round(width * ratio));
    height = Math.max(1, Math.round(height * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported in this browser');
  ctx.drawImage(img, 0, 0, width, height);

  // Try progressive quality levels (WebP first if supported, fallback JPEG)
  const qualities = [0.82, 0.72, 0.6, 0.48];
  for (const quality of qualities) {
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp;') && webp.length <= MAX_DATA_URL_LENGTH) {
      return webp;
    }
    const jpeg = canvas.toDataURL('image/jpeg', quality);
    if (jpeg.length <= MAX_DATA_URL_LENGTH) {
      return jpeg;
    }
  }

  // Final smaller scale pass for very detailed images
  const scale = 0.65;
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const fallback = canvas.toDataURL('image/jpeg', 0.55);
  if (fallback.length > MAX_DATA_URL_LENGTH) {
    throw new Error('Image is too large even after compression');
  }
  return fallback;
}
