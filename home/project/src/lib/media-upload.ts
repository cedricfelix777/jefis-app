import { initializeFirebase } from '@/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

/**
 * @fileOverview High-Fidelity Media Ingestion Node.
 * Implements Canvas-to-WebP compression and Resumable Upload pulses.
 * Optimized for 60FPS app stability and $0 ingress overhead.
 */

/**
 * Compresses an image client-side using a Canvas node.
 * Converts to image/webp with a 1200px ceiling.
 */
async function compressToWebP(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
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
        const maxDimension = 1200;

        // Maintain aspect ratio within the 1200px boundary
        if (width > height) {
          if (width > maxDimension) {
            height *= maxDimension / width;
            width = maxDimension;
          }
        } else {
          if (height > maxDimension) {
            width *= maxDimension / height;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        ctx?.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Canvas compression node failed.'));
          },
          'image/webp',
          0.85 // High-fidelity quality node
        );
      };
      img.onerror = () => reject(new Error('Image load failure in compression node.'));
    };
    reader.onerror = () => reject(new Error('FileReader failure.'));
  });
}

/**
 * Executes a resilient media upload pulse.
 */
export async function uploadMedia(
  file: File,
  userId: string,
  type: 'image' | 'video',
  onProgress: (percent: number) => void
): Promise<string> {
  const { storage } = initializeFirebase();
  if (!storage) throw new Error('Storage node offline.');

  try {
    let finalPayload: Blob | File = file;

    // 1. Image Optimization Pulse
    if (type === 'image') {
      onProgress(5);
      finalPayload = await compressToWebP(file);
    }

    // 2. Secure Path Allocation
    const timestamp = Date.now();
    const extension = type === 'image' ? 'webp' : 'mp4';
    const filePath = `${type}s/${userId}/${timestamp}_jefis_node.${extension}`;
    const storageRef = ref(storage, filePath);

    // 3. Metadata Configuration (Aggressive CDN Caching)
    const metadata = {
      contentType: type === 'image' ? 'image/webp' : 'video/mp4',
      cacheControl: 'public,max-age=31536000,immutable',
    };

    // 4. Establish Resumable Transmission
    return new Promise((resolve, reject) => {
      const uploadTask = uploadBytesResumable(storageRef, finalPayload, metadata);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          onProgress(Math.max(15, progress)); // Start UI feedback at 15%
        },
        (error) => {
          console.error('Transmission Node Failure:', error);
          reject(error);
        },
        async () => {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadUrl);
        }
      );
    });
  } catch (error) {
    console.error('Media ingestion sequence failed:', error);
    throw error;
  }
}
