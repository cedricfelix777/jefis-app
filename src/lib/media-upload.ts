import { initializeFirebase } from '@/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { compressImage } from './compressMedia';

/**
 * @fileOverview Hardened Media Ingestion Node.
 * refactor: Integrated client-side compression and Cache-Control enforcement.
 * cost: Reduces storage space and egress fees by optimizing assets before transmission.
 */

export async function uploadMedia(
  file: File | Blob,
  userId: string,
  type: 'image' | 'video',
  onProgress: (percent: number) => void
) {
  const { storage } = initializeFirebase();

  try {
    let finalFile = file;

    // 1. Mandatory Client-Side Optimization (Cost: $0)
    if (type === 'image' && file instanceof File) {
        onProgress(5);
        finalFile = await compressImage(file);
    }
    
    // 2. Size Validation Node
    const maxSize = type === 'image' ? 1 * 1024 * 1024 : 100 * 1024 * 1024;
    if (finalFile.size > maxSize) {
      throw new Error(`Capacity Alert: File exceeds ecosystem limit (${maxSize / 1024 / 1024}MB)`);
    }

    // 3. Secure Path Generation
    const timestamp = Date.now();
    const filename = `${type}s/${userId}/${timestamp}_jefis_node.${type === 'image' ? 'jpg' : 'mp4'}`;
    const storageRef = ref(storage, filename);

    // 4. Atomic Upload with CDN-Optimized Metadata
    onProgress(15);
    const metadata = {
        contentType: type === 'image' ? 'image/jpeg' : 'video/mp4',
        cacheControl: 'public, max-age=31536000, immutable', // Aggressive CDN caching
        customMetadata: {
            'node-origin': 'jefis-ecosystem-v1'
        }
    };

    const snapshot = await uploadBytes(storageRef, finalFile, metadata);
    onProgress(100);

    return await getDownloadURL(snapshot.ref);
  } catch (error: any) {
    console.error('Media ingestion failure:', error);
    throw error;
  }
}
