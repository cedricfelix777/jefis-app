
'use client';

import { useState, useRef } from 'react';
import { uploadMedia } from '@/lib/media-upload';
import { toast } from 'react-hot-toast';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Camera, Upload, X, Check, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MediaCaptureProps {
  onUpload: (url: string) => void;
  type?: 'image' | 'video';
  className?: string;
}

/**
 * @fileOverview High-fidelity cross-platform media capture component.
 * Supports real-time camera stream, photo capture, and gallery selection.
 * Integrated with the Jefis unified upload engine.
 */
export function MediaCapture({ onUpload, type = 'image', className }: MediaCaptureProps) {
  const { user } = useFirebase();
  const [isCapturing, setIsCapturing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: type === 'video'
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCapturing(true);
    } catch (error) {
      toast.error('Camera access denied. Please allow permissions in your settings.');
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
    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx?.drawImage(videoRef.current, 0, 0);
    
    canvasRef.current.toBlob(async (blob) => {
      if (blob) {
        try {
          const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
          const url = await uploadMedia(file, user.uid, 'image', () => {});
          onUpload(url);
          toast.success('Identity Captured! ✨');
          stopCamera();
        } catch (error: any) {
          toast.error(error.message || 'Capture failed');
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
      try {
        const url = await uploadMedia(file, user.uid, type, () => {});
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
          <Button 
            type="button"
            onClick={startCamera} 
            className="rounded-full gap-2 font-black uppercase tracking-widest text-[10px] h-11 px-6 shadow-lg"
            disabled={isUploading}
          >
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            Take {type === 'image' ? 'Photo' : 'Video'}
          </Button>
          <Button 
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()} 
            className="rounded-full gap-2 border-primary/20 text-primary font-black uppercase tracking-widest text-[10px] h-11 px-6"
            disabled={isUploading}
          >
            <Upload className="h-4 w-4" />
            From Gallery
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept={type === 'image' ? 'image/*' : 'video/*'}
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-4 animate-in zoom-in-95 duration-300">
          <div className="relative rounded-[2.5rem] overflow-hidden bg-black aspect-video border-4 border-primary/20 shadow-2xl">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            {isUploading && (
               <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex flex-col items-center justify-center text-white text-center">
                  <Loader2 className="h-10 w-10 text-primary animate-spin mb-2" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Broadcasting...</p>
               </div>
            )}
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <div className="flex gap-3">
            <Button 
              type="button"
              onClick={capturePhoto} 
              className="flex-1 rounded-2xl h-14 bg-primary font-black uppercase italic tracking-widest gap-2 shadow-xl"
              disabled={isUploading}
            >
              <Check className="h-5 w-5" /> Confirm Capture
            </Button>
            <Button 
              type="button"
              variant="outline"
              onClick={stopCamera} 
              className="rounded-2xl h-14 w-14 p-0 border-2"
              disabled={isUploading}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
