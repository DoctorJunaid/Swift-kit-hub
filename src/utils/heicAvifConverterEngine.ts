// src/utils/heicAvifConverterEngine.ts
// 100% Client-Side Bulk HEIC & AVIF Image Batch Converter

import JSZip from 'jszip';

export interface BatchImageItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  originalType: string;
  previewUrl: string;
  status: 'queued' | 'converting' | 'completed' | 'error';
  convertedBlob?: Blob;
  convertedUrl?: string;
  convertedSize?: number;
  convertedFormat?: 'image/jpeg' | 'image/png' | 'image/webp';
  errorMessage?: string;
}

export interface BatchConvertOptions {
  format: 'image/jpeg' | 'image/png' | 'image/webp';
  quality: number; // 0.6 - 1.0
  scalePercent: number; // 50, 75, 100
  maxWidth?: number; // optional clamp e.g. 1920
}

/**
 * Checks if a file is an Apple HEIC / HEIF container by inspecting file header bytes
 */
export async function isHeicFile(file: File): Promise<boolean> {
  if (file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif')) {
    return true;
  }
  const slice = file.slice(0, 32);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const text = new TextDecoder('latin1').decode(bytes);
  return (
    text.includes('ftypheic') ||
    text.includes('ftypheix') ||
    text.includes('ftypmif1') ||
    text.includes('ftypmsf1')
  );
}

/**
 * Converts an image file to the target format and quality entirely client-side on HTML5 Canvas
 */
export async function convertSingleImage(
  item: BatchImageItem,
  options: BatchConvertOptions
): Promise<{ convertedBlob: Blob; convertedUrl: string; convertedSize: number }> {
  return new Promise(async (resolve, reject) => {
    try {
      const file = item.file;
      let imgBitmap: ImageBitmap | null = null;

      // Try createImageBitmap (hardware-accelerated in modern browsers)
      try {
        imgBitmap = await createImageBitmap(file);
      } catch (bmpErr) {
        // Fallback to HTMLImageElement
      }

      if (imgBitmap) {
        let targetWidth = imgBitmap.width * (options.scalePercent / 100);
        let targetHeight = imgBitmap.height * (options.scalePercent / 100);

        if (options.maxWidth && targetWidth > options.maxWidth) {
          const ratio = options.maxWidth / targetWidth;
          targetWidth = options.maxWidth;
          targetHeight = targetHeight * ratio;
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(targetWidth);
        canvas.height = Math.round(targetHeight);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Canvas 2D context unavailable');
        }

        // Fill white background for JPEGs (handling transparent PNGs converted to JPG)
        if (options.format === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(imgBitmap, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Conversion failed: unable to create image blob'));
              return;
            }
            const convertedUrl = URL.createObjectURL(blob);
            resolve({
              convertedBlob: blob,
              convertedUrl,
              convertedSize: blob.size,
            });
          },
          options.format,
          options.quality
        );
        return;
      }

      // Fallback via Image element
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.src = objectUrl;

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        let targetWidth = img.naturalWidth * (options.scalePercent / 100);
        let targetHeight = img.naturalHeight * (options.scalePercent / 100);

        if (options.maxWidth && targetWidth > options.maxWidth) {
          const ratio = options.maxWidth / targetWidth;
          targetWidth = options.maxWidth;
          targetHeight = targetHeight * ratio;
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.round(targetWidth);
        canvas.height = Math.round(targetHeight);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas 2D context unavailable'));
          return;
        }

        if (options.format === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Conversion to blob failed'));
              return;
            }
            const convertedUrl = URL.createObjectURL(blob);
            resolve({
              convertedBlob: blob,
              convertedUrl,
              convertedSize: blob.size,
            });
          },
          options.format,
          options.quality
        );
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Browser could not decode format. Modern browser (Chrome 116+, Safari 17+, Edge) required for native decoding.'));
      };
    } catch (err: any) {
      reject(err);
    }
  });
}

/**
 * Packages multiple converted image blobs into a single downloadable .zip archive
 */
export async function createBatchDownloadZip(items: BatchImageItem[]): Promise<Blob> {
  const zip = new JSZip();

  for (const item of items) {
    if (item.convertedBlob && item.status === 'completed') {
      const ext =
        item.convertedFormat === 'image/png'
          ? 'png'
          : item.convertedFormat === 'image/webp'
          ? 'webp'
          : 'jpg';

      const baseName = item.name.replace(/\.[^/.]+$/, '');
      const finalFileName = `${baseName}.${ext}`;
      zip.file(finalFileName, item.convertedBlob);
    }
  }

  return zip.generateAsync({ type: 'blob' });
}
