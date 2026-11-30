"use client";

import imageCompression from 'browser-image-compression';

/**
 * @fileOverview Utilities for client-side media optimization and verification.
 * Uses browser-image-compression for high-fidelity resizing and format conversion.
 */

export interface CompressionResult {
  blob: Blob;
  url: string;
  name: string;
  originalSize: number;
  compressedSize: number;
  savedPercent: number;
}

/**
 * Advanced Image Compression: Max 800KB, Max 1920px, PNG->JPEG conversion.
 */
export async function compressImage(file: File): Promise<CompressionResult> {
  const options = {
    maxSizeMB: 0.78, // ~800KB
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: file.type === 'image/png' && file.size > 1024 * 1024 ? 'image/jpeg' : file.type,
  };

  try {
    const compressedBlob = await imageCompression(file, options);
    const compressedUrl = URL.createObjectURL(compressedBlob);
    const savedBytes = file.size - compressedBlob.size;
    const savedPercent = Math.round((savedBytes / file.size) * 100);

    return {
      blob: compressedBlob,
      url: compressedUrl,
      name: file.name.replace(/\.[^/.]+$/, "") + (options.fileType === 'image/jpeg' ? '.jpg' : '.webp'),
      originalSize: file.size,
      compressedSize: compressedBlob.size,
      savedPercent: savedPercent > 0 ? savedPercent : 0
    };
  } catch (error) {
    console.error("Compression Engine Failure:", error);
    throw error;
  }
}

/**
 * Estimates upload time based on connection speed.
 * Uses navigator.connection.downlink (experimental but available in modern Chrome).
 */
export function estimateUploadTime(fileSize: number): string {
  if (typeof navigator === 'undefined') return "Unknown";
  
  const conn = (navigator as any).connection;
  if (!conn || !conn.downlink) return "Standard speed";

  // downlink is in Mbps (MegaBITS per second)
  const bits = fileSize * 8;
  const speedBits = conn.downlink * 1024 * 1024;
  const seconds = bits / speedBits;

  if (seconds < 60) return `~${Math.ceil(seconds)}s`;
  return `~${Math.ceil(seconds / 60)}m`;
}

/**
 * Checks file size and returns detailed constraints.
 */
export function checkFileConstraints(file: File): { 
  isValid: boolean; 
  alert?: string; 
  error?: string 
} {
  const MB = 1024 * 1024;
  
  if (file.type.startsWith('video/')) {
    if (file.size > 200 * MB) {
      return { isValid: false, error: "Video too large (>200MB). Please trim before uploading." };
    }
    if (file.size > 100 * MB) {
      return { isValid: true, alert: "Large file — upload may be slow on mobile connections." };
    }
  }
  
  if (file.type === 'application/pdf' && file.size > 50 * MB) {
    return { isValid: false, error: "Documents are capped at 50MB for ecosystem safety." };
  }

  return { isValid: true };
}
