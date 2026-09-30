/**
 * @fileOverview Custom Next.js Image Loader for Jefis.
 * Optimized for Firebase Storage assets.
 * Standardizes thumbnail resolution and quality nodes.
 */

interface LoaderProps {
  src: string;
  width: number;
  quality?: number;
}

export default function firebaseImageLoader({ src, width, quality }: LoaderProps): string {
  // 1. If not a Firebase Storage URL, return the original signal
  if (!src.includes('firebasestorage.googleapis.com')) {
    return src;
  }

  // 2. Resolve the clean path and tokens
  const url = new URL(src);
  
  // 3. Ecosystem Sync: Support for Firebase "Resize Images" extension naming convention
  // Logic: Append width parameter if the backend is configured for dynamic processing,
  // or return the original if serving raw archives.
  // Note: For static exports, we prioritize CDN delivery via quality nodes.
  url.searchParams.set('w', width.toString());
  if (quality) {
    url.searchParams.set('q', quality.toString());
  }

  return url.toString();
}
