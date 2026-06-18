'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Camera } from 'react-camera-pro';
import { Button } from './ui/button';
import { 
  X, 
  Camera as CameraIcon, 
  SwitchCamera, 
  Zap, 
  ZapOff, 
  Loader2,
  Upload,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { motion, AnimatePresence } from 'framer-motion';

interface CameraCaptureProps {
  mode: 'photo' | 'video';
  onCapture: (file: File) => void;
  onClose: () => void;
}

/**
 * @fileOverview High-fidelity Camera Node for Jefis Ecosystem.
 * Optimized for mobile with torch control, countdown, and pinch-to-zoom.
 * Hardened with advanced hardware constraints (AF/AE) for the GLOBAL DIGITAL COMMUNITY.
 * Features a subtle software visual boost for poor camera hardware.
 */
const CameraCapture: React.FC<CameraCaptureProps> = ({ mode, onCapture, onClose }) => {
  const [numberOfCameras, setNumberOfCameras] = useState(0);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isInitializing, setIsInitializing] = useState(true);
  
  const cameraRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const touchStartDist = useRef<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Artificial warm-up to ensure library has loaded its internal nodes
    const timer = setTimeout(() => setIsInitializing(false), 800);
    return () => {
        clearTimeout(timer);
        // Safety: Explicitly release camera hardware on unmount
        if (cameraRef.current?.video?.srcObject) {
            const stream = cameraRef.current.video.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, []);

  // Apply Advanced Hardware Constraints (AF/AE) when ready
  useEffect(() => {
    if (isInitializing || !cameraRef.current?.video?.srcObject) return;

    const stream = cameraRef.current.video.srcObject as MediaStream;
    const videoTrack = stream.getVideoTracks()[0];
    
    if (videoTrack && videoTrack.getCapabilities) {
        try {
            const capabilities = videoTrack.getCapabilities() as any;
            const advancedConstraints: any = {};

            if (capabilities.focusMode?.includes('continuous')) {
                advancedConstraints.focusMode = 'continuous';
            }
            if (capabilities.exposureMode?.includes('continuous')) {
                advancedConstraints.exposureMode = 'continuous';
            }
            
            if (Object.keys(advancedConstraints).length > 0) {
                videoTrack.applyConstraints({ advanced: [advancedConstraints] })
                    .catch(e => console.warn("Advanced hardware constraints rejected by node:", e));
            }
        } catch (e) {
            console.warn("Capability check failed on this device node.");
        }
    }
  }, [isInitializing, facingMode]);

  // Photo Countdown Node
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setCountdown(null);
      capturePhoto();
      return;
    }
    const timer = setTimeout(() => {
        audioManager.playSFX('click');
        setCountdown(countdown - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const capturePhoto = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = cameraRef.current.takePhoto();
      audioManager.playSFX('pop');
      audioManager.vibrate(100);

      const response = await fetch(photo);
      const blob = await response.blob();
      const file = new File([blob], `jefis_photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
      onCapture(file);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Capture Error', description: 'Failed to render high-fidelity image.' });
    }
  };

  const handleAction = () => {
    if (mode === 'photo') {
      setCountdown(3);
    } else {
      if (isRecording) stopRecording();
      else startRecording();
    }
  };

  const startRecording = async () => {
    const videoElement = cameraRef.current?.video;
    if (!videoElement) return;

    const stream = videoElement.srcObject as MediaStream;
    if (!stream) {
        toast({ variant: 'destructive', title: "Signal Lost", description: "Camera stream unreachable." });
        return;
    }

    try {
      // Use standard MP4 mimeType for broad ecosystem compatibility
      const mimeType = MediaRecorder.isTypeSupported('video/mp4') ? 'video/mp4' : 'video/webm';
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const file = new File([blob], `jefis_video_${Date.now()}.${mimeType === 'video/mp4' ? 'mp4' : 'webm'}`, { type: mimeType });
        onCapture(file);
      };

      mediaRecorder.start(1000);
      setIsRecording(true);
      audioManager.playSFX('click');
      audioManager.vibrate([50, 30, 50]);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Recording Error', description: 'Video capture node failed to initialize.' });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      audioManager.playSFX('pop');
    }
  };

  const toggleFlash = () => {
    const video = cameraRef.current?.video;
    if (!video) return;
    const stream = video.srcObject as MediaStream;
    const track = stream?.getVideoTracks()[0];
    
    if (track && track.getCapabilities && (track.getCapabilities() as any).torch) {
      track.applyConstraints({
        advanced: [{ torch: !isFlashOn } as any]
      });
      setIsFlashOn(!isFlashOn);
      audioManager.playSFX('click');
    } else {
      toast({ title: 'Flash Locked', description: 'Torch controls not supported on this node.' });
    }
  };

  // Pinch-to-zoom logic for mobile precision
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      touchStartDist.current = Math.hypot(
        e.touches[0].pageX - e.touches[1].pageX,
        e.touches[0].pageY - e.touches[1].pageY
      );
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartDist.current !== null) {
      const dist = Math.hypot(
        e.touches[0].pageX - e.touches[1].pageX,
        e.touches[0].pageY - e.touches[1].pageY
      );
      const zoomFactor = dist / touchStartDist.current;
      const newZoom = Math.min(Math.max(1, zoom * zoomFactor), 4);
      
      const video = cameraRef.current?.video;
      const stream = video?.srcObject as MediaStream;
      const track = stream?.getVideoTracks()[0];
      
      if (track?.getCapabilities && (track.getCapabilities() as any).zoom) {
        track.applyConstraints({
          advanced: [{ zoom: newZoom } as any]
        });
        setZoom(newZoom);
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartDist.current = null;
  };

  return (
    <div 
        className="fixed inset-0 z-[10000] bg-black flex flex-col overflow-hidden animate-in fade-in duration-300"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
    >
      <div className="relative flex-1 bg-black">
        <div className="h-full w-full jefis-camera-preview">
          <Camera
            ref={cameraRef}
            numberOfCamerasCallback={setNumberOfCameras}
            facingMode={facingMode}
            aspectRatio="cover"
            errorMessages={{
              noCameraAccessible: 'No camera hardware detected.',
              permissionDenied: 'Identity Protocol: Camera access denied.',
              switchCamera: 'Failed to toggle between camera nodes.',
              canvas: 'Visual render system failed.',
            }}
          />
        </div>

        {isInitializing && (
             <div className="absolute inset-0 bg-black z-50 flex flex-col items-center justify-center gap-4">
                 <Loader2 className="h-10 w-10 animate-spin text-primary" />
                 <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40">Syncing Hardware Node</p>
             </div>
        )}

        <div className="absolute inset-0 z-20 flex flex-col justify-between p-6 pb-12">
          <div className="flex justify-between items-start pt-4">
            <Button 
                variant="ghost" 
                size="icon" 
                className="h-12 w-12 rounded-full bg-black/40 text-white backdrop-blur-md border border-white/10 shadow-2xl" 
                onClick={onClose}
            >
              <X className="h-6 w-6" />
            </Button>
            
            <div className="flex flex-col gap-4">
                {numberOfCameras > 1 && (
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-12 w-12 rounded-full bg-black/40 text-white backdrop-blur-md border border-white/10 shadow-2xl" 
                        onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')}
                    >
                        <SwitchCamera className="h-6 w-6" />
                    </Button>
                )}
                <Button 
                    variant="ghost" 
                    size="icon" 
                    className={cn(
                        "h-12 w-12 rounded-full bg-black/40 text-white backdrop-blur-md border border-white/10 shadow-2xl transition-all",
                        isFlashOn && "text-yellow-400 border-yellow-400/50 bg-yellow-400/10"
                    )} 
                    onClick={toggleFlash}
                >
                    <Zap className={cn("h-6 w-6", isFlashOn && "fill-current")} />
                </Button>
            </div>
          </div>

          <AnimatePresence>
            {countdown !== null && (
                <motion.div 
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
                >
                    <div className="h-40 w-40 rounded-full bg-black/40 border-8 border-primary flex items-center justify-center text-8xl font-black text-white italic drop-shadow-2xl backdrop-blur-sm">
                        {countdown}
                    </div>
                </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col items-center gap-8">
             {mode === 'video' && isRecording && (
                <div className="flex items-center gap-3 bg-red-600/90 backdrop-blur-md px-6 py-2 rounded-full shadow-2xl border border-red-500/50 animate-pulse">
                    <div className="h-2 w-2 rounded-full bg-white" />
                    <span className="text-xs font-black uppercase text-white tracking-[0.2em]">Transmission Active</span>
                </div>
             )}

            <div className="flex items-center justify-center gap-12 w-full max-w-sm">
                <div className="flex-1 flex justify-center">
                    <button 
                        type="button"
                        onClick={() => document.getElementById('camera-fallback-input')?.click()}
                        className="h-12 w-12 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white backdrop-blur-sm"
                    >
                        <Upload className="h-5 w-5" />
                    </button>
                    <input id="camera-fallback-input" type="file" className="hidden" accept={mode === 'photo' ? 'image/*' : 'video/*'} onChange={e => e.target.files?.[0] && onCapture(e.target.files[0])} />
                </div>

                <button 
                    onClick={handleAction}
                    disabled={countdown !== null}
                    className="relative h-28 w-28 rounded-full border-[8px] border-white/20 bg-transparent flex items-center justify-center transition-transform active:scale-90 disabled:opacity-50 shadow-2xl"
                >
                    <div className={cn(
                        "transition-all duration-300 shadow-inner",
                        mode === 'photo' 
                            ? "h-20 w-20 rounded-full bg-white" 
                            : (isRecording ? "h-14 w-14 rounded-2xl bg-red-600" : "h-20 w-20 rounded-full bg-red-600")
                    )} />
                </button>

                <div className="flex-1 flex justify-center">
                    <div className="h-12 w-12 rounded-full bg-white/10 border border-white/20 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                        <span className="text-[10px] font-black uppercase leading-none">{mode === 'photo' ? 'JPG' : 'MP4'}</span>
                        <span className="text-[7px] font-bold opacity-40">NODE</span>
                    </div>
                </div>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-10 opacity-30">
            <div className="w-full h-full border-2 border-white/20 rounded-[3rem] relative">
                <div className="absolute top-8 left-8"><Clock className="h-4 w-4 text-white" /></div>
                <div className="absolute top-8 right-8 font-mono text-[8px] font-black uppercase tracking-[0.4em] text-white">Ecosystem Capture v2.0</div>
            </div>
        </div>
      </div>

      <style jsx global>{`
        video {
            object-fit: cover !important;
            width: 100% !important;
            height: 100% !important;
        }
      `}</style>
    </div>
  );
};

export default CameraCapture;
