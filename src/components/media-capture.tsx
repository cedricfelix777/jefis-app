'use client';

import { useState, useRef, useEffect } from 'react';
import { uploadMedia } from '@/lib/media-upload';
import { toast } from 'react-hot-toast';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Camera, Upload, X, Check, Loader2, Image as ImageIcon, Video, Zap, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { compressImage, checkFileConstraints, type CompressionResult } from '@/lib/compression';
import { Progress } from './ui/progress';
import { audioManager } from '@/lib/audio-manager';

interface MediaCaptureProps {
  onUpload: (url: string, metadata?: any) => void;
  type?: 'image' | 'video' | 'both';
  className?: string;
  maxFiles?: number;
}

/**
 * @fileOverview High-fidelity cross-platform media capture component.
 * Features 1080p "Neural" clarity, browser-side compression, and shutter SFX.
 */
export function MediaCapture({ onUpload, type = 'image', className }: MediaCaptureProps) {
  const { user } = useFirebase();
  const [isCapturing, setIsCapturing] = useState(false);
  const [activeMode, setActiveMode] = useState<'image' | 'video'>('image');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [stats, setStats] = useState<CompressionResult | null>(null);
  const [showFlash, setShowFlash] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async (mode: 'image' | 'video') => {
    setActiveMode(mode);
    try {
      // High-Fidelity Camera Constraints for 1080p clarity
      const constraints = {
        video: { 
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            frameRate: { ideal: 30 }
        },
        audio: mode === 'video'
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCapturing(true);
      audioManager.playSFX('click');
    } catch (error) {
      toast.error('Camera node unreachable. Check ecosystem permissions. 🌿');
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
    }
    setIsCapturing(false);
  };

  const processAndUpload = async (file: File) => {
    if (!user) return;
    
    const check = checkFileConstraints(file);
    if (!check.isValid) {
      toast.error(check.error || "File invalid");
      return;
    }

    setIsProcessing(true);
    
    try {
      let finalBlob: Blob = file;
      let metadata: any = { originalName: file.name, size: file.size, type: file.type };
      
      if (file.type.startsWith('image/')) {
        const result = await compressImage(file);
        setStats(result);
        finalBlob = result.blob;
        metadata.compressedSize = result.compressedSize;
      }

      setIsProcessing(false);
      setIsUploading(true);
      
      const url = await uploadMedia(
        finalBlob, 
        user.uid, 
        file.type.startsWith('video/') ? 'video' : 'image',
        (p) => setUploadProgress(p)
      );

      onUpload(url, metadata);
      toast.success('Media node established! ✨');
      setStats(null);
    } catch (error: any) {
      toast.error('Transmission failed. Ecosystem signal interrupted.');
    } finally {
      setIsProcessing(false);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleCapture = async () => {
    if (!canvasRef.current || !videoRef.current) return;
    
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    // Trigger Visual Flash & Shutter SFX
    setShowFlash(true);
    audioManager.playSFX('pop');
    audioManager.vibrate(50);
    setTimeout(() => setShowFlash(false), 100);

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    
    canvasRef.current.toBlob(async (blob) => {
      if (blob) {
        const file = new File([blob], `jefis_capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
        stopCamera();
        await processAndUpload(file);
      }
    }, 'image/jpeg', 0.95); // High quality JPEG
  };

  return (
    <div className={cn("space-y-4", className)}>
      {!isCapturing ? (
        <div className="space-y-4">
            <div className="grid grid-cols-2 xs:flex xs:flex-wrap gap-3">
                {(type === 'image' || type === 'both') && (
                    <Button 
                        type="button"
                        onClick={() => startCamera('image')} 
                        className="rounded-2xl gap-2 font-black uppercase tracking-tighter italic h-14 px-6 shadow-xl bg-primary text-white"
                        disabled={isUploading || isProcessing}
                    >
                        <Camera className="h-5 w-5" /> Take Photo
                    </Button>
                )}
                {(type === 'video' || type === 'both') && (
                    <Button 
                        type="button"
                        onClick={() => startCamera('video')} 
                        className="rounded-2xl gap-2 font-black uppercase tracking-tighter italic h-14 px-6 shadow-xl bg-zinc-900 text-white"
                        disabled={isUploading || isProcessing}
                    >
                        <Video className="h-5 w-5" /> Record
                    </Button>
                )}
                <Button 
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()} 
                    className="rounded-2xl gap-2 border-primary/20 text-primary font-black uppercase tracking-tighter italic h-14 px-6"
                    disabled={isUploading || isProcessing}
                >
                    <ImageIcon className="h-5 w-5" /> Gallery
                </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={type === 'both' ? 'image/*,video/*' : type === 'video' ? 'video/*' : 'image/*'}
                    onChange={(e) => e.target.files?.[0] && processAndUpload(e.target.files[0])}
                    className="hidden"
                />
            </div>

            {(isProcessing || isUploading) && (
                <div className="bg-primary/5 p-6 rounded-[2rem] border-2 border-dashed border-primary/20 animate-in slide-in-from-bottom-2">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <Loader2 className="h-5 w-5 text-primary animate-spin" />
                            <span className="text-xs font-black uppercase tracking-widest text-primary">
                                {isProcessing ? 'Enhancing Node' : 'Syncing to Cloud'}
                            </span>
                        </div>
                        <span className="text-[10px] font-mono font-black">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress || 30} className="h-2" />
                </div>
            )}
        </div>
      ) : (
        <div className="space-y-4 animate-in zoom-in-95 duration-300 relative z-50">
          <div className="relative rounded-[2.5rem] overflow-hidden bg-black aspect-[3/4] sm:aspect-video border-4 border-primary/20 shadow-2xl">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            
            {/* Camera Overlay */}
            <div className="absolute inset-0 pointer-events-none border-[20px] border-black/10 flex items-center justify-center">
                <div className="w-full h-full border border-white/20 rounded-2xl relative">
                    <div className="absolute top-4 left-4 text-white/40"><Zap className="h-4 w-4" /></div>
                    <div className="absolute top-4 right-4 text-white/40 font-mono text-[8px] uppercase tracking-widest">1080p • 30fps</div>
                </div>
            </div>

            {showFlash && <div className="absolute inset-0 bg-white z-50 animate-out fade-out duration-100" />}

            <div className="absolute bottom-8 left-0 right-0 z-20 flex items-center justify-center gap-8">
              <Button type="button" variant="ghost" onClick={stopCamera} className="h-14 w-14 rounded-full bg-black/40 text-white backdrop-blur-md">
                <X className="h-6 w-6" />
              </Button>
              <button 
                type="button" 
                onClick={handleCapture} 
                className="h-24 w-24 rounded-full border-8 border-white/20 bg-white shadow-2xl flex items-center justify-center active:scale-90 transition-transform"
              >
                  <div className="h-16 w-16 rounded-full border-4 border-black/5 bg-primary/10" />
              </button>
              <div className="w-14" />
            </div>

            <div className="absolute top-10 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10">
                <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-widest text-white">Neural Engine Active</span>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </div>
  );
}
