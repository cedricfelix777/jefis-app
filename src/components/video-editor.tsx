'use client';

import React, { useState, useRef, useEffect } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Loader2, 
  Rewind, 
  Play, 
  Video as VideoIcon, 
  Sparkles, 
  Zap,
  Wind
} from 'lucide-react';
import { useFirebase } from '@/firebase';
import { uploadMedia } from '@/lib/media-upload';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface VideoEditorProps {
  videoFile?: File;
  videoUrl?: string;
  onSave: (url: string) => void;
  onCancel: () => void;
}

type EffectType = 'none' | 'reverse' | 'slow-motion' | 'fast-forward' | 'grayscale' | 'sepia';

const EFFECTS = [
  { id: 'reverse', label: 'Reverse', icon: Rewind, color: 'text-indigo-500' },
  { id: 'slow-motion', label: 'Slow Mo', icon: Wind, color: 'text-blue-500' },
  { id: 'fast-forward', label: 'Turbo', icon: Zap, color: 'text-yellow-500' },
  { id: 'grayscale', label: 'B&W', icon: Sparkles, color: 'text-slate-400' },
  { id: 'sepia', label: 'Vintage', icon: Sparkles, color: 'text-amber-600' },
];

/**
 * @fileOverview Cinematic Video Editor using FFmpeg WASM.
 * Supports both local Files and Cloud URLs for non-destructive processing.
 */
export function VideoEditor({ videoFile, videoUrl, onSave, onCancel }: VideoEditorProps) {
  const [activeEffect, setActiveEffect] = useState<EffectType>('none');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const { user } = useFirebase();
  const { toast } = useToast();
  const ffmpegRef = useRef(new FFmpeg());

  const loadFFmpeg = async () => {
    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
    const ffmpeg = ffmpegRef.current;
    
    ffmpeg.on('progress', ({ progress }) => {
      setProgress(Math.round(progress * 100));
    });

    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'application/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });
  };

  const applyEffect = async () => {
    if (activeEffect === 'none' || !user) return;

    setIsProcessing(true);
    setProgress(0);
    toast({ title: "Applying Cinematic Effect... 🎬" });

    try {
      const ffmpeg = ffmpegRef.current;
      if (!ffmpeg.loaded) await loadFFmpeg();

      const inputName = 'input.mp4';
      const outputName = 'output.mp4';

      // Load data from file or url
      const fileData = videoFile ? await fetchFile(videoFile) : await fetchFile(videoUrl!);
      await ffmpeg.writeFile(inputName, fileData);

      const commands = ['-i', inputName];
      
      switch (activeEffect) {
        case 'reverse':
          commands.push('-vf', 'reverse', '-af', 'areverse');
          break;
        case 'slow-motion':
          commands.push('-filter:v', 'setpts=2*PTS', '-filter:a', 'atempo=0.5');
          break;
        case 'fast-forward':
          commands.push('-filter:v', 'setpts=0.5*PTS', '-filter:a', 'atempo=2.0');
          break;
        case 'grayscale':
          commands.push('-vf', 'format=gray');
          break;
        case 'sepia':
          commands.push('-vf', 'colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131');
          break;
      }

      commands.push(outputName);
      await ffmpeg.exec(commands);

      const data = await ffmpeg.readFile(outputName);
      const blob = new Blob([data as any], { type: 'video/mp4' });
      const processedFile = new File([blob], `jefis_cinematic_${Date.now()}.mp4`, { type: 'video/mp4' });

      const uploadedUrl = await uploadMedia(processedFile, user.uid, 'video', () => {});

      onSave(uploadedUrl);
      toast({ title: "Cinematic Sync Complete! ✨" });
    } catch (error: any) {
      console.error("FFmpeg Processing Error:", error);
      toast({ variant: 'destructive', title: "Processing Failed" });
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  return (
    <Card className="rounded-[2rem] shadow-xl overflow-hidden border-none bg-slate-900 text-white animate-in zoom-in-95 duration-500">
      <CardContent className="p-6 space-y-6">
        <div className="grid grid-cols-5 gap-2">
          {EFFECTS.map((effect) => (
            <button
              key={effect.id}
              onClick={() => setActiveEffect(effect.id as EffectType)}
              disabled={isProcessing}
              className={cn(
                "flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all",
                activeEffect === effect.id 
                  ? "bg-white/10 ring-1 ring-primary shadow-lg scale-105" 
                  : "bg-white/5 hover:bg-white/10"
              )}
            >
              <div className={cn("h-7 w-7 rounded-lg bg-slate-800 flex items-center justify-center transition-transform group-hover:rotate-12", effect.color)}>
                <effect.icon className="h-4 w-4" />
              </div>
              <span className="text-[7px] font-black uppercase tracking-tighter truncate w-full text-center">{effect.label}</span>
            </button>
          ))}
        </div>

        {isProcessing && (
            <div className="space-y-2">
                <div className="flex justify-between items-center text-[8px] font-black uppercase opacity-60">
                    <span>Rendering...</span>
                    <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-1 bg-white/10" />
            </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Button variant="ghost" onClick={onCancel} className="h-10 rounded-xl font-black uppercase tracking-widest text-[9px] text-slate-400" disabled={isProcessing}>Discard</Button>
          <Button onClick={applyEffect} disabled={isProcessing || activeEffect === 'none'} className="h-10 rounded-xl font-black uppercase italic tracking-widest text-[9px] bg-primary">
            {isProcessing ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Sparkles className="h-3 w-3 mr-1" /> Process</>}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
