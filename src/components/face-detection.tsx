'use client';

import { 
  FaceLandmarker, 
  FilesetResolver,
  FaceLandmarkerResult
} from '@mediapipe/tasks-vision';
import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * @fileOverview AI Face Detection & AR Sticker Component.
 * Pins digital assets to facial landmarks using Google's MediaPipe.
 */

const STICKERS = {
  dogEars: { icon: '🐕', url: '/stickers/dog-ears.png' },
  crown: { icon: '👑', url: '/stickers/crown.png' },
  glasses: { icon: '👓', url: '/stickers/glasses.png' },
  sunglasses: { icon: '😎', url: '/stickers/sunglasses.png' }
};

interface FaceDetectionProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  canvasRef: React.RefObject<HTMLCanvasElement>;
}

export function FaceDetection({ videoRef, canvasRef }: FaceDetectionProps) {
  const [landmarker, setLandmarker] = useState<FaceLandmarker | null>(null);
  const [selectedSticker, setSelectedSticker] = useState<keyof typeof STICKERS>('crown');
  const [isModelLoading, setIsModelLoading] = useState(true);
  const animationFrameId = useRef<number>();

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
      
      // 1. Clear and Draw Video Frame
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // 2. Draw AR Stickers based on landmarks
      if (results.faceLandmarks && results.faceLandmarks.length > 0) {
        const landmarks = results.faceLandmarks[0];

        // Specific Landmark Indices for MediaPipe Face Mesh:
        // 1: Nose Tip
        // 33: Left Eye (outer)
        // 263: Right Eye (outer)
        // 10: Forehead / Top of head
        
        const nose = landmarks[1];
        const leftEye = landmarks[33];
        const rightEye = landmarks[263];
        const forehead = landmarks[10];

        // Calculate Sticker Metrics
        const eyeDist = Math.sqrt(
          Math.pow(rightEye.x - leftEye.x, 2) + Math.pow(rightEye.y - leftEye.y, 2)
        );
        
        const faceWidth = eyeDist * canvas.width * 2.5;
        const x = (nose.x * canvas.width) - (faceWidth / 2);
        const y = (forehead.y * canvas.height) - (faceWidth / 2); // Position above forehead for crowns/ears

        const img = new Image();
        img.src = STICKERS[selectedSticker].url;
        // Optimization: Pre-load images in a production app to avoid flickering
        if (img.complete) {
          ctx.drawImage(img, x, y, faceWidth, faceWidth);
        }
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
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 justify-center">
        {Object.entries(STICKERS).map(([key, data]) => (
          <Button
            key={key}
            variant={selectedSticker === key ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedSticker(key as keyof typeof STICKERS)}
            className={cn(
              "rounded-full h-10 w-10 p-0 text-lg transition-all",
              selectedSticker === key && "scale-110 shadow-lg ring-2 ring-primary/20"
            )}
            disabled={isModelLoading}
          >
            {data.icon}
          </Button>
        ))}
      </div>

      <div className="relative rounded-[2.5rem] overflow-hidden border-4 border-primary/10 shadow-2xl bg-black aspect-video max-w-full mx-auto">
        {isModelLoading && (
          <div className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white gap-4">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-widest animate-pulse">Syncing AR Neural Engine</p>
          </div>
        )}
        <canvas 
          ref={canvasRef} 
          width={640} 
          height={480} 
          className="w-full h-full object-cover" 
        />
        <div className="absolute bottom-4 left-4 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
          <Sparkles className="h-3 w-3 text-primary animate-pulse" />
          <span className="text-[8px] font-black uppercase tracking-widest text-white">Neural Face Sync Active</span>
        </div>
      </div>
    </div>
  );
}
