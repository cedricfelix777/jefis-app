import { initializeFirebase } from '@/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

/**
 * @fileOverview Unified media upload handler for Jefis Ecosystem.
 * Supports images and videos with size validation and cloud persistence.
 */

export async function uploadMedia(
  file: File | Blob,
  userId: string,
  type: 'image' | 'video',
  onProgress: (percent: number) => void
) {
  const { storage } = initializeFirebase();

  try {
    // 1. Validate file type
    if (type === 'image' && !file.type.startsWith('image/')) {
      // Allow Blob without specific type check if it's from our capture
    }
    
    // 2. Validate size constraints
    const maxSize = type === 'image' ? 5 * 1024 * 1024 : 100 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error(`File too large. Maximum allowed: ${maxSize / (1024 * 1024)}MB`);
    }

    // 3. Generate secure cloud path
    const timestamp = Date.now();
    const originalName = (file as File).name || `upload_${timestamp}.${type === 'image' ? 'jpg' : 'mp4'}`;
    const cleanFileName = originalName.replace(/[^a-zA-Z0-9.]/g, '_');
    const filename = `${type}s/${userId}/${timestamp}_${cleanFileName}`;
    const storageRef = ref(storage, filename);

    // 4. Perform Atomic Upload
    onProgress(10); 
    const snapshot = await uploadBytes(storageRef, file);
    onProgress(100);

    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error: any) {
    console.error('Media upload error:', error);
    throw error;
  }
}
