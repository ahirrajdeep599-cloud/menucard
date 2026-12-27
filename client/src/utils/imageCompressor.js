/**
 * Compresses an image file client-side using an HTML canvas
 * Downscales to compact dimensions (~15-25 KB) so photos can be saved
 * directly into Firebase Firestore without any external server or storage needed.
 */
const MAX_INPUT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB limit
const ALLOWED_RASTER_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export async function compressToDataUrl(file, maxWidth = 480, quality = 0.72) {
  return new Promise((resolve, reject) => {
    if (!file || !ALLOWED_RASTER_TYPES.includes(file.type)) {
      return reject(new Error('Invalid image format. Only JPG, PNG, and WebP raster images are allowed.'));
    }
    if (file.size > MAX_INPUT_FILE_BYTES) {
      return reject(new Error('Image file is too large. Maximum allowed size is 5 MB.'));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image in browser'));
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxWidth) {
            width = Math.round((width * maxWidth) / height);
            height = maxWidth;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } catch (e) {
          resolve(event.target.result);
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function compressImage(file, maxWidth = 480, quality = 0.72) {
  return compressToDataUrl(file, maxWidth, quality);
}
