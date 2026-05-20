'use client';

import { useState, useRef } from 'react';
import { uploadMedia } from '@/lib/media-upload';
import { toast } from 'react-hot-toast';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Camera, Upload, X, Check, Loader2, Image as ImageIcon, Video } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MediaCaptureProps {
  onUpload: (url: string) => void;
  type?: 'image' | 'video' | 'both';
  className?: string;
}

/**
 * @fileOverview High-fidelity cross-platform media capture component.
 * Supports real-time camera stream, photo capture, and gallery selection.
 */
export function MediaCapture({ onUpload, type = 'image', className }: MediaCaptureProps) {
  const { user } = useFirebase();
  const [isCapturing, setIsCapturing] = useState(false);
  const [activeMode, setActiveMode] = useState<'image' | 'video'>('image');
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startCamera = async (mode: 'image' | 'video') => {
    setActiveMode(mode);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: mode === 'video'
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCapturing(true);
    } catch (error) {
      toast.error('Camera access denied. Please check permissions. 🌿');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    }
    setIsCapturing(false);
  };

  const capturePhoto = async () => {
    if (!canvasRef.current || !videoRef.current || !user) return;
    
    setIsUploading(true);
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    
    canvasRef.current.toBlob(async (blob) => {
      if (blob) {
        try {
          const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
          const url = await uploadMedia(file, user.uid, 'image', () => {});
          onUpload(url);
          toast.success('Identity Captured! ✨');
          stopCamera();
        } catch (error: any) {
          toast.error(error.message || 'Capture failed.');
        } finally {
          setIsUploading(false);
        }
      }
    }, 'image/jpeg', 0.8);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && user) {
      setIsUploading(true);
      const fileType = file.type.startsWith('video/') ? 'video' : 'image';
      try {
        const url = await uploadMedia(file, user.uid, fileType, () => {});
        onUpload(url);
        toast.success('Media Uploaded! 🌿');
      } catch (error: any) {
        toast.error(error.message || 'Upload failed');
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {!isCapturing ? (
        <div className="flex flex-wrap gap-3">
          {(type === 'image' || type === 'both') && (
            <Button 
                type="button"
                onClick={() => startCamera('image')} 
                className="rounded-full gap-2 font-black uppercase tracking-widest text-[10px] h-12 px-6 shadow-xl bg-primary text-white"
                disabled={isUploading}
            >
                {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                Take Photo
            </Button>
          )}
          {(type === 'video' || type === 'both') && (
            <Button 
                type="button"
                onClick={() => startCamera('video')} 
                className="rounded-full gap-2 font-black uppercase tracking-widest text-[10px] h-12 px-6 shadow-xl bg-zinc-900 text-white"
                disabled={isUploading}
            >
                <Video className="h-4 w-4" />
                Record Video
            </Button>
          )}
          <Button 
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()} 
            className="rounded-full gap-2 border-primary/20 text-primary font-black uppercase tracking-widest text-[10px] h-12 px-6 bg-background/50 backdrop-blur-sm"
            disabled={isUploading}
          >
            <ImageIcon className="h-4 w-4" />
            From Gallery
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={type === 'both' ? 'image/*,video/*' : type === 'video' ? 'video/*' : 'image/*'}
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-4 animate-in zoom-in-95 duration-300">
          <div className="relative rounded-[2.5rem] overflow-hidden bg-black aspect-video border-4 border-primary/20 shadow-2xl">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            {isUploading && (
               <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white text-center z-10">
                  <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] animate-pulse">Broadcasting to Cloud</p>
               </div>
            )}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-4">
              <Button 
                type="button"
                onClick={capturePhoto} 
                className="h-16 w-16 rounded-full bg-white text-primary shadow-2xl hover:scale-110 active:scale-95 transition-transform"
                disabled={isUploading || activeMode === 'video'}
              >
                <Check className="h-8 w-8" />
              </Button>
              <Button 
                type="button"
                variant="destructive"
                onClick={stopCamera} 
                className="h-16 w-16 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-transform"
                disabled={isUploading}
              >
                <X className="h-8 w-8" />
              </Button>
            </div>
            {activeMode === 'video' && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-1 rounded-full text-[9px] font-black uppercase animate-pulse">
                    Live Stream Active
                </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <p className="text-[9px] font-black uppercase tracking-widest text-center opacity-40">Capture your {activeMode} for the Jefis Community</p>
        </div>
      )}
    </div>
  );
}
