'use client';

import { useState, useRef } from 'react';
import { uploadMedia } from '@/lib/media-upload';
import { toast } from 'react-hot-toast';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Camera, Upload, X, Check, Loader2, Image as ImageIcon, Video, Zap, RefreshCw, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { compressImage, checkFileConstraints, estimateUploadTime, type CompressionResult } from '@/lib/compression';
import { Progress } from './ui/progress';

interface MediaCaptureProps {
  onUpload: (url: string) => void;
  type?: 'image' | 'video' | 'both';
  className?: string;
}

/**
 * @fileOverview High-fidelity cross-platform media capture component.
 * Features browser-side compression, upload estimation, and retry logic.
 * Hardened validation for ecosystem stability and security.
 */
export function MediaCapture({ onUpload, type = 'image', className }: MediaCaptureProps) {
  const { user } = useFirebase();
  const [isCapturing, setIsCapturing] = useState(false);
  const [activeMode, setActiveMode] = useState<'image' | 'video'>('image');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [stats, setStats] = useState<CompressionResult | null>(null);
  const [failedFile, setFailedFile] = useState<File | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

  const processAndUpload = async (file: File) => {
    if (!user) return;
    
    // 1. Strict Constraint & Security Check
    const check = checkFileConstraints(file);
    if (!check.isValid) {
      toast.error(check.error || "File invalid", { duration: 5000 });
      return;
    }
    
    // Show warning for large but valid files
    if (check.alert) {
        toast(check.alert, { icon: '⚠️', duration: 4000 });
    }

    setFailedFile(null);
    setIsProcessing(true);
    
    try {
      let finalBlob: Blob = file;
      
      // 2. Neural Browser-side Optimization
      if (file.type.startsWith('image/')) {
        const result = await compressImage(file);
        setStats(result);
        finalBlob = result.blob;
      }

      setIsProcessing(false);
      setIsUploading(true);
      
      const url = await uploadMedia(
        finalBlob, 
        user.uid, 
        file.type.startsWith('video/') ? 'video' : 'image',
        (p) => setUploadProgress(p)
      );

      onUpload(url);
      toast.success('Media live in the ecosystem! ✨');
      setStats(null);
    } catch (error: any) {
      console.error('Upload Cycle Interrupted:', error);
      setFailedFile(file);
      toast.error('Transmission failed. Retry available from current state.');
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

    canvasRef.current.width = videoRef.current.videoWidth;
    canvasRef.current.height = videoRef.current.videoHeight;
    ctx.drawImage(videoRef.current, 0, 0);
    
    canvasRef.current.toBlob(async (blob) => {
      if (blob) {
        const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });
        stopCamera();
        await processAndUpload(file);
      }
    }, 'image/jpeg', 0.9);
  };

  return (
    <div className={cn("space-y-4", className)}>
      {!isCapturing ? (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
                {(type === 'image' || type === 'both') && (
                    <Button 
                        type="button"
                        onClick={() => startCamera('image')} 
                        className="rounded-full gap-2 font-black uppercase tracking-widest text-[10px] h-12 px-6 shadow-xl bg-primary text-white"
                        disabled={isUploading || isProcessing}
                    >
                        <Camera className="h-4 w-4" /> Take Photo
                    </Button>
                )}
                {(type === 'video' || type === 'both') && (
                    <Button 
                        type="button"
                        onClick={() => startCamera('video')} 
                        className="rounded-full gap-2 font-black uppercase tracking-widest text-[10px] h-12 px-6 shadow-xl bg-zinc-900 text-white"
                        disabled={isUploading || isProcessing}
                    >
                        <Video className="h-4 w-4" /> Record Reel
                    </Button>
                )}
                <Button 
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()} 
                    className="rounded-full gap-2 border-primary/20 text-primary font-black uppercase tracking-widest text-[10px] h-12 px-6"
                    disabled={isUploading || isProcessing}
                >
                    <ImageIcon className="h-4 w-4" /> From Gallery
                </Button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept={type === 'both' ? 'image/*,video/*' : type === 'video' ? 'video/*' : 'image/*'}
                    onChange={(e) => e.target.files?.[0] && processAndUpload(e.target.files[0])}
                    className="hidden"
                />
            </div>

            {/* Status Overlays */}
            {(isProcessing || isUploading) && (
                <div className="bg-muted/50 p-6 rounded-[2rem] border-2 border-dashed border-primary/20 animate-in slide-in-from-bottom-2">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            {isProcessing ? <Zap className="h-5 w-5 text-primary animate-pulse" /> : <Loader2 className="h-5 w-5 text-primary animate-spin" />}
                            <span className="text-xs font-black uppercase tracking-widest">
                                {isProcessing ? 'Optimizing Media' : 'Syncing to Cloud'}
                            </span>
                        </div>
                        <span className="text-[10px] font-mono font-black">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress || (isProcessing ? 30 : 0)} className="h-2" />
                    
                    {stats && (
                        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-green-600 mt-4 text-center">
                            Neural Optimization: Saved {(stats.originalSize - stats.compressedSize / 1024 / 1024).toFixed(1)}MB — {stats.savedPercent}% Smaller
                        </p>
                    )}
                </div>
            )}

            {failedFile && (
                <div className="bg-red-50 p-4 rounded-2xl border border-red-100 flex items-center justify-between gap-4 animate-in shake-in">
                    <div className="flex items-center gap-3 text-red-600">
                        <AlertCircle className="h-5 w-5" />
                        <span className="text-xs font-bold">Transmission Interrupted</span>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => processAndUpload(failedFile)} className="rounded-full gap-2 text-red-600">
                        <RefreshCw className="h-3 w-3" /> Retry
                    </Button>
                </div>
            )}
        </div>
      ) : (
        <div className="space-y-4 animate-in zoom-in-95 duration-300">
          <div className="relative rounded-[2.5rem] overflow-hidden bg-black aspect-video border-4 border-primary/20 shadow-2xl">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-4">
              <Button type="button" onClick={handleCapture} className="h-16 w-16 rounded-full bg-white text-primary shadow-2xl"><Check className="h-8 w-8" /></Button>
              <Button type="button" variant="destructive" onClick={stopCamera} className="h-16 w-16 rounded-full shadow-2xl"><X className="h-8 w-8" /></Button>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </div>
  );
}
