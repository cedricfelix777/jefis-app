"use client";

import imageCompression from 'browser-image-compression';

/**
 * @fileOverview Universal Image Compression Node for Jefis.
 * Optimizes image payload for ecosystem bandwidth efficiency and device stability.
 * Features a manual canvas fallback for resilient processing.
 */

export async function compressImage(file: File): Promise<File> {
  const options = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true, // CRITICAL: Required for iOS Safari stability
    fileType: 'image/jpeg' as const,
    initialQuality: 0.85,
    onProgress: (p: number) => console.log('Compressing:', p + '%')
  };

  try {
    // Attempt standard library compression
    const compressed = await imageCompression(file, options);
    return new File([compressed], file.name, { type: 'image/jpeg' });
  } catch (error) {
    console.warn('browser-image-compression node failed, engaging manual canvas fallback:', error);
    return manualCanvasCompress(file);
  }
}

/**
 * Manual fallback using native browser canvas.
 * Ensures consistent image optimization if the primary library is unavailable.
 */
async function manualCanvasCompress(file: File): Promise<File> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        let width = img.width;
        let height = img.height;
        const maxSize = 1920;

        // Maintain aspect ratio within 1920px bounds
        if (width > height) {
          if (width > maxSize) {
            height *= maxSize / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width *= maxSize / height;
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(new File([blob], file.name, { type: 'image/jpeg' }));
            } else {
              resolve(file); // Return original if canvas fails
            }
          },
          'image/jpeg',
          0.8
        );
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
}
