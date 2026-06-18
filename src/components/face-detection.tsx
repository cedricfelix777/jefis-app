'use client';

import { 
  FaceLandmarker, 
  FilesetResolver,
} from '@mediapipe/tasks-vision';
import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { Loader2, Sparkles, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Neural Face Detection & AR Studio.
 * Pins digital assets to facial landmarks using Google's MediaPipe.
 * Features a visual boost filter for high-fidelity AR rendering.
 */

const STICKERS: Record<string, { icon: string, name: string }> = {
  crown: { icon: '👑', name: 'Royal' },
  glasses: { icon: '👓', name: 'Vision' },
  sunglasses: { icon: '😎', name: 'Cool' },
  stars: { icon: '✨', name: 'Vibe' }
};

interface FaceDetectionProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function FaceDetection({ videoRef, canvasRef }: FaceDetectionProps) {
  const [landmarker, setLandmarker] = useState<FaceLandmarker | null>(null);
  const [selectedSticker, setSelectedSticker] = useState<string>('crown');
  const [isModelLoading, setIsModelLoading] = useState(true);
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    const initLandmarker = async () => {
      try {
        const filesetResolver = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        const faceLandmarker = await FaceLandmarker.createFromOptions(filesetResolver, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
            delegate: "GPU"
          },
          outputFaceBlendshapes: true,
          runningMode: "VIDEO",
          numFaces: 1
        });
        setLandmarker(faceLandmarker);
        setIsModelLoading(false);
      } catch (error) {
        console.error("MediaPipe Init Error:", error);
      }
    };
    initLandmarker();
  }, []);

  const drawLoop = () => {
    if (!landmarker || !videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (video.readyState >= 2) {
      const results = landmarker.detectForVideo(video, performance.now());
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      if (results.faceLandmarks && results.faceLandmarks.length > 0) {
        const landmarks = results.faceLandmarks[0];
        
        const nose = landmarks[1];
        const forehead = landmarks[10];
        const leftEye = landmarks[33];
        const rightEye = landmarks[263];

        const eyeDist = Math.sqrt(
          Math.pow(rightEye.x - leftEye.x, 2) + Math.pow(rightEye.y - leftEye.y, 2)
        );
        
        const scale = eyeDist * canvas.width * 2.5;
        const y = (forehead.y * canvas.height) - (scale * 0.8);

        ctx.font = `${scale}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(STICKERS[selectedSticker].icon, nose.x * canvas.width, y);
      }
    }

    animationFrameId.current = requestAnimationFrame(drawLoop);
  };

  useEffect(() => {
    if (landmarker) {
      drawLoop();
    }
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [landmarker, selectedSticker]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 justify-center">
        {Object.entries(STICKERS).map(([key, data]) => (
          <Button
            key={key}
            variant={selectedSticker === key ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedSticker(key)}
            className={cn(
              "rounded-full h-12 px-6 gap-2 transition-all",
              selectedSticker === key && "scale-110 shadow-xl bg-primary"
            )}
            disabled={isModelLoading}
          >
            <span>{data.icon}</span>
            <span className="text-[10px] font-black uppercase tracking-widest">{data.name}</span>
          </Button>
        ))}
      </div>

      <div className="relative rounded-[3rem] overflow-hidden border-4 border-primary/20 shadow-2xl bg-black aspect-[9/16] max-w-[300px] mx-auto">
        {isModelLoading && (
          <div className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-4">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] animate-pulse">Syncing AR Neural Engine</p>
          </div>
        )}
        {/* Apply visual software boost to the AR canvas for professional-grade clarity */}
        <canvas 
          ref={canvasRef} 
          width={720} 
          height={1280} 
          className="w-full h-full object-cover jefis-camera-preview" 
        />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
          <Sparkles className="h-3 w-3 text-primary animate-pulse" />
          <span className="text-[8px] font-black uppercase tracking-widest text-white">Neural Studio Active</span>
        </div>
      </div>
    </div>
  );
}
