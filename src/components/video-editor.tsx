'use client';

import React, { useState, useRef } from 'react';
import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Loader2, 
  Rewind, 
  Play, 
  Video as VideoIcon, 
  Sparkles, 
  Zap,
  Trash2,
  Wind
} from 'lucide-react';
import { useFirebase } from '@/firebase';
import { uploadMedia } from '@/lib/media-upload';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface VideoEditorProps {
  videoFile: File;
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

export function VideoEditor({ videoFile, onSave, onCancel }: VideoEditorProps) {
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
    toast({ title: "Processing Video... 🎬" });

    try {
      const ffmpeg = ffmpegRef.current;
      if (!ffmpeg.loaded) await loadFFmpeg();

      const inputName = 'input.mp4';
      const outputName = 'output.mp4';

      await ffmpeg.writeFile(inputName, await fetchFile(videoFile));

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
      const processedFile = new File([blob], `jefis_edit_${Date.now()}.mp4`, { type: 'video/mp4' });

      const uploadedUrl = await uploadMedia(processedFile, user.uid, 'video', (p) => {});

      onSave(uploadedUrl);
      toast({ title: "Sync Successful! ✨" });
    } catch (error: any) {
      console.error("FFmpeg Error:", error);
      toast({ variant: 'destructive', title: "Processing Failed" });
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  return (
    <Card className="rounded-[2.5rem] shadow-2xl overflow-hidden border-none bg-slate-900 text-white animate-in zoom-in-95 duration-500">
      <CardHeader className="p-8 pb-4 text-center border-b border-white/5">
        <div className="h-14 w-14 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
          <VideoIcon className="h-7 w-7 text-primary" />
        </div>
        <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Cinematic Studio</CardTitle>
      </CardHeader>
      
      <CardContent className="p-8 space-y-8">
        <div className="relative aspect-video rounded-3xl overflow-hidden bg-black border-4 border-white/5 shadow-inner">
           <video 
              src={URL.createObjectURL(videoFile)} 
              className="w-full h-full object-cover" 
              controls={!isProcessing} 
              autoPlay 
              loop 
              muted 
            />
           
           {isProcessing && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-8 text-center z-10">
                 <Loader2 className="h-12 w-12 text-primary animate-spin mb-6" />
                 <div className="space-y-2 w-full max-w-[200px]">
                    <Progress value={progress} className="h-1.5 bg-white/20" />
                    <p className="text-[10px] font-mono text-primary animate-pulse">{progress}% COMPLETE</p>
                 </div>
              </div>
           )}
        </div>

        <div className="grid grid-cols-5 gap-3">
          {EFFECTS.map((effect) => (
            <button
              key={effect.id}
              onClick={() => setActiveEffect(effect.id as EffectType)}
              disabled={isProcessing}
              className={cn(
                "flex flex-col items-center gap-2 p-3 rounded-2xl transition-all group",
                activeEffect === effect.id 
                  ? "bg-white/10 ring-2 ring-primary shadow-lg scale-105" 
                  : "bg-white/5 hover:bg-white/10"
              )}
            >
              <div className={cn("h-8 w-8 rounded-lg bg-slate-800 flex items-center justify-center transition-transform group-hover:rotate-12", effect.color)}>
                <effect.icon className="h-4 w-4" />
              </div>
              <span className="text-[8px] font-black uppercase tracking-tighter truncate w-full text-center">{effect.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
          <Button variant="ghost" onClick={onCancel} className="rounded-xl h-14 font-black uppercase tracking-widest text-slate-400 hover:text-white" disabled={isProcessing}>Discard</Button>
          <Button onClick={applyEffect} disabled={isProcessing || activeEffect === 'none'} className="rounded-xl h-14 font-black uppercase italic tracking-widest bg-primary shadow-xl">
            {isProcessing ? <Loader2 className="animate-spin" /> : <><Play className="h-4 w-4 mr-2" /> Process & Sync</>}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
