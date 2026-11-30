"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Camera } from 'react-camera-pro';
import { Button } from './ui/button';
import { 
  X, 
  SwitchCamera, 
  Zap, 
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
 * Optimized for mobile with hardware constraint management.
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
    const timer = setTimeout(() => setIsInitializing(false), 800);
    // Hardened Cleanup: Capture ref in closure
    const currentCamera = cameraRef.current;
    
    return () => {
        clearTimeout(timer);
        if (currentCamera?.video?.srcObject) {
            const stream = currentCamera.video.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, []);

  const capturePhoto = useCallback(async () => {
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
      toast({ variant: 'destructive', title: 'Capture Error' });
    }
  }, [onCapture, toast]);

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
  }, [countdown, capturePhoto]);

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
    if (!stream) return;

    try {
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
      audioManager.vibrate([50, 30, 50]);
    } catch (err) {
      toast({ variant: 'destructive', title: 'Recording Error' });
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
      track.applyConstraints({ advanced: [{ torch: !isFlashOn } as any] });
      setIsFlashOn(!isFlashOn);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] bg-black flex flex-col overflow-hidden animate-in fade-in duration-300">
      <div className="relative flex-1 bg-black">
        <div className="h-full w-full jefis-camera-preview">
          <Camera errorMessages={{ noCameraAccessible: "No camera available", permissionDenied: "Permission denied" }} ref={cameraRef}
            numberOfCamerasCallback={setNumberOfCameras}
            facingMode={facingMode}
            aspectRatio="cover"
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
                className="h-12 w-12 rounded-full bg-black/40 text-white backdrop-blur-md border border-white/10" 
                onClick={onClose}
            >
              <X className="h-6 w-6" />
            </Button>
            
            <div className="flex flex-col gap-4">
                {numberOfCameras > 1 && (
                    <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-black/40 text-white" onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')}><SwitchCamera/></Button>
                )}
                <Button variant="ghost" size="icon" className={cn("h-12 w-12 rounded-full bg-black/40 text-white", isFlashOn && "text-yellow-400")} onClick={toggleFlash}><Zap /></Button>
            </div>
          </div>

          <div className="flex flex-col items-center gap-8">
            <button 
                onClick={handleAction}
                disabled={countdown !== null}
                className="relative h-28 w-28 rounded-full border-[8px] border-white/20 bg-transparent flex items-center justify-center transition-transform active:scale-90"
            >
                <div className={cn(
                    "transition-all duration-300 shadow-inner",
                    mode === 'photo' ? "h-20 w-20 rounded-full bg-white" : (isRecording ? "h-14 w-14 rounded-2xl bg-red-600" : "h-20 w-20 rounded-full bg-red-600")
                )} />
            </button>
          </div>
        </div>
      </div>
      <style jsx global>{`video { object-fit: cover !important; width: 100% !important; height: 100% !important; }`}</style>
    </div>
  );
};

export default CameraCapture;
