import { storage } from '../config/firebase';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import imageCompression from 'browser-image-compression';

export interface UploadProgress {
  bytesTransferred: number;
  totalBytes: number;
  percentage: number;
  state: 'running' | 'success' | 'error';
}

async function compress(file: File): Promise<File> {
  if (file.size < 512 * 1024) return file; // <512KB skip
  const blob = await imageCompression(file, {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1024,
    useWebWorker: true,
  });
  return new File([blob], file.name, { type: blob.type });
}

export async function uploadAvatar(userId: string, file: File, onProgress?: (p: UploadProgress) => void): Promise<string> {
  const c = await compress(file);
  const avatarRef = ref(storage, `users/${userId}/avatar.jpg`);
  const result = await uploadBytes(avatarRef, c, { contentType: c.type });
  onProgress?.({ bytesTransferred: result.metadata.size ?? c.size, totalBytes: c.size, percentage: 100, state: 'success' });
  return await getDownloadURL(avatarRef);
}

export async function deleteAvatar(userId: string): Promise<void> {
  const avatarRef = ref(storage, `users/${userId}/avatar.jpg`);
  try { await deleteObject(avatarRef); } catch { /* ignore if not exists */ }
}

export async function getAvatarURL(userId: string): Promise<string | null> {
  const avatarRef = ref(storage, `users/${userId}/avatar.jpg`);
  try { return await getDownloadURL(avatarRef); } catch { return null; }
}

// Thumbnail generation (150x150)
async function generateThumbnail(file: File): Promise<File> {
  const blob = await imageCompression(file, {
    maxSizeMB: 0.1,
    maxWidthOrHeight: 150,
    useWebWorker: true,
  });
  return new File([blob], file.name.replace(/\.\w+$/, '_thumb.jpg'), { type: 'image/jpeg' });
}

export async function uploadAvatarWithThumbnail(userId: string, file: File, onProgress?: (p: UploadProgress) => void): Promise<{ url: string; thumbUrl: string }> {
  const [compressed, thumb] = await Promise.all([compress(file), generateThumbnail(file)]);
  
  const avatarRef = ref(storage, `users/${userId}/avatar.jpg`);
  const thumbRef = ref(storage, `users/${userId}/avatar_thumb.jpg`);
  
  await Promise.all([
    uploadBytes(avatarRef, compressed, { contentType: compressed.type }),
    uploadBytes(thumbRef, thumb, { contentType: thumb.type }),
  ]);
  
  onProgress?.({ bytesTransferred: compressed.size + thumb.size, totalBytes: compressed.size + thumb.size, percentage: 100, state: 'success' });
  
  const [url, thumbUrl] = await Promise.all([
    getDownloadURL(avatarRef),
    getDownloadURL(thumbRef),
  ]);
  
  return { url, thumbUrl };
}

// Background images (custom per weather type)
export async function uploadBackground(userId: string, file: File, weatherType: 'sunny' | 'rainy' | 'cloudy' | 'snowy' | 'night'): Promise<string> {
  const c = await compress(file);
  const bgRef = ref(storage, `users/${userId}/custom-backgrounds/${weatherType}.jpg`);
  await uploadBytes(bgRef, c, { contentType: c.type });
  return await getDownloadURL(bgRef);
}

export async function deleteBackground(userId: string, weatherType: string): Promise<void> {
  const bgRef = ref(storage, `users/${userId}/custom-backgrounds/${weatherType}.jpg`);
  try { await deleteObject(bgRef); } catch { /* ignore if not exists */ }
}

export async function getBackgroundURL(userId: string, weatherType: string): Promise<string | null> {
  const bgRef = ref(storage, `users/${userId}/custom-backgrounds/${weatherType}.jpg`);
  try { return await getDownloadURL(bgRef); } catch { return null; }
}
