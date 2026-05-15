
import { initializeFirebase } from '@/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

/**
 * @fileOverview Unified media upload handler for Jefis Ecosystem.
 * Supports images and videos with size validation and cloud persistence.
 */

export async function uploadMedia(
  file: File,
  userId: string,
  type: 'image' | 'video',
  onProgress: (percent: number) => void
) {
  const { storage } = initializeFirebase();

  try {
    // 1. Validate file type
    if (type === 'image' && !file.type.startsWith('image/')) {
      throw new Error('Invalid image file type. Please upload an image.');
    }
    if (type === 'video' && !file.type.startsWith('video/')) {
      throw new Error('Invalid video file type. Please upload a video.');
    }

    // 2. Validate size constraints
    // 5MB for images, 100MB for videos (Ecosystem standard)
    const maxSize = type === 'image' ? 5 * 1024 * 1024 : 100 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new Error(`File too large. Maximum allowed: ${maxSize / (1024 * 1024)}MB`);
    }

    // 3. Generate secure cloud path
    const timestamp = Date.now();
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
    const filename = `${type}s/${userId}/${timestamp}_${cleanFileName}`;
    const storageRef = ref(storage, filename);

    // 4. Perform Atomic Upload
    // Note: uploadBytes is used for simplicity in dev; resumable is preferred for large videos.
    onProgress(10); // Initial progress
    const snapshot = await uploadBytes(storageRef, file);
    onProgress(100);

    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (error: any) {
    console.error('Media upload error:', error);
    throw error;
  }
}
