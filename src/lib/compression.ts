
'use client';

/**
 * @fileOverview Utilities for client-side media compression and verification.
 * Implements Image resizing/webp conversion and file size constraints.
 */

export interface CompressionResult {
  blob: Blob;
  url: string;
  name: string;
}

/**
 * Compresses an image: Max width 1080px, WebP format, 70% quality.
 */
export async function compressImage(file: File | Blob): Promise<CompressionResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Maintain aspect ratio with max width of 1080px
      if (width > 1080) {
        height = (1080 / width) * height;
        width = 1080;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas context failed'));

      ctx.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error('Compression failed'));
        const fileName = (file instanceof File ? file.name : 'upload.jpg').replace(/\.[^/.]+$/, "") + ".webp";
        resolve({
          blob,
          url: URL.createObjectURL(blob),
          name: fileName
        });
      }, 'image/webp', 0.7);
    };
    img.onerror = reject;
  });
}

/**
 * Checks file size and returns meta-data/alerts.
 */
export function checkFileConstraints(file: File): { 
  isValid: boolean; 
  alert?: string; 
  error?: string 
} {
  const MB = 1024 * 1024;
  
  if (file.type.startsWith('video/') && file.size > 50 * MB) {
    return { isValid: false, error: "Video exceeds 50MB limit. Please trim or compress before uploading." };
  }
  
  if (file.type === 'application/pdf' && file.size > 10 * MB) {
    return { isValid: true, alert: "Large document detected. Compression is suggested for faster loading." };
  }
  
  if (file.size > 20 * MB) {
     return { isValid: false, error: "File exceeds 20MB limit." };
  }

  return { isValid: true };
}
