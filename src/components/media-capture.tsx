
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
 * Standardized for use across all Jefis publishing nodes.
 */
export function MediaCapture({ onUpload, type = 'image', className }: MediaCaptureProps) {
  const { user } = useFirebase();
  const [isCapturing, setIsCapturing] = useState(false);
  const [activeMode, setActiveMode] = useState<'image' | 'video'>('image');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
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
      setUploadProgress(0);
    } catch (error: any) {
      toast.error('Transmission failed. Ecosystem signal interrupted.');
    } finally {
      setIsProcessing(false);
      setIsUploading(false);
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
    }, 'image/jpeg', 0.95); 
  };

  return (
    <div className={cn("space-y-4", className)}>
      {!isCapturing ? (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
                {(type === 'image' || type === 'both') && (
                    <Button 
                        type="button"
                        onClick={() => startCamera('image')} 
                        className="rounded-2xl h-24 flex-col gap-2 font-black uppercase tracking-widest italic bg-primary text-white shadow-xl hover:scale-[1.02] transition-all"
                        disabled={isUploading || isProcessing}
                    >
                        <Camera className="h-8 w-8" />
                        <span className="text-[10px]">Take Photo</span>
                    </Button>
                )}
                {(type === 'video' || type === 'both') && (
                    <Button 
                        type="button"
                        onClick={() => startCamera('video')} 
                        className="rounded-2xl h-24 flex-col gap-2 font-black uppercase tracking-widest italic bg-zinc-900 text-white shadow-xl hover:scale-[1.02] transition-all"
                        disabled={isUploading || isProcessing}
                    >
                        <Video className="h-8 w-8" />
                        <span className="text-[10px]">Record Clip</span>
                    </Button>
                )}
                <Button 
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()} 
                    className="rounded-2xl h-14 col-span-full gap-2 border-primary/20 text-primary font-black uppercase tracking-widest italic"
                    disabled={isUploading || isProcessing}
                >
                    <ImageIcon className="h-5 w-5" /> Import from Gallery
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
                            <span className="text-xs font-black uppercase tracking-widest text-primary italic">
                                {isProcessing ? 'Enhancing Node' : 'Syncing Archive'}
                            </span>
                        </div>
                        <span className="text-[10px] font-mono font-black">{Math.round(uploadProgress)}%</span>
                    </div>
                    <Progress value={uploadProgress || 30} className="h-2" />
                </div>
            )}
        </div>
      ) : (
        <div className="fixed inset-0 z-[1000] bg-black flex flex-col p-4 animate-in fade-in duration-300">
          <div className="relative flex-1 rounded-[3rem] overflow-hidden bg-black border-4 border-white/10 shadow-2xl">
            <video ref={videoRef} autoPlay playsInline className="h-full w-full object-cover" />
            
            <div className="absolute inset-0 pointer-events-none border-[30px] border-black/10 flex items-center justify-center">
                <div className="w-full h-full border border-white/20 rounded-[2rem] relative">
                    <div className="absolute top-6 left-6 text-white/40"><Zap className="h-5 w-5" /></div>
                    <div className="absolute top-6 right-6 text-white/40 font-mono text-[9px] font-black uppercase tracking-[0.3em]">Neural 1080p</div>
                </div>
            </div>

            {showFlash && <div className="absolute inset-0 bg-white z-50 animate-out fade-out duration-100" />}

            <div className="absolute bottom-12 left-0 right-0 z-20 flex items-center justify-center gap-12">
              <Button type="button" variant="ghost" onClick={stopCamera} className="h-16 w-16 rounded-full bg-black/40 text-white backdrop-blur-md border border-white/10">
                <X className="h-8 w-8" />
              </Button>
              <button 
                type="button" 
                onClick={handleCapture} 
                className="h-28 w-28 rounded-full border-[10px] border-white/20 bg-white shadow-2xl flex items-center justify-center active:scale-90 transition-transform"
              >
                  <div className="h-20 w-20 rounded-full border-4 border-black/5 bg-primary/10" />
              </button>
              <div className="w-16" />
            </div>

            <div className="absolute top-12 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/40 backdrop-blur-md px-5 py-2 rounded-full border border-white/10 shadow-xl">
                <Sparkles className="h-4 w-4 text-primary animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white italic">Neural Precision Active</span>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </div>
  );
}

