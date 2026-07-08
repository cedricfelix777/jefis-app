
'use client';

import React, { useState, useRef } from 'react';
import { uploadMedia } from '@/lib/media-upload';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Video as VideoIcon, Upload, Loader2, Trash2, Zap, Smartphone, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MediaCapture } from './media-capture';
import { audioManager } from '@/lib/audio-manager';

interface VideoEditorProps {
  onSave: (url: string, filter: string) => void;
  userId: string;
  className?: string;
}

const FILTER_STYLES: Record<string, string> = {
  none: "",
  grayscale: "grayscale contrast-125",
  sepia: "sepia brightness-90 contrast-110",
  blur: "blur-sm",
  vibrant: "saturate-150 brightness-110 contrast-110",
  warm: "sepia-25 saturate-125 brightness-105",
  cool: "hue-rotate-15 saturate-110 brightness-95"
};

/**
 * @fileOverview High-Fidelity Video Studio Node.
 * Replaces complex SDKs with native CSS filters for instant browser performance.
 * Mimics Instagram/TikTok creative logic.
 * Features a subtle software visual boost for the live preview.
 */
export function VideoEditor({ onSave, userId, className }: VideoEditorProps) {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [filter, setFilter] = useState('none');
  const [isUploading, setIsUploading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const handleCaptured = (url: string) => {
    setVideoUrl(url);
    audioManager.playSFX('pop');
  };

  const handleApply = () => {
    if (!videoUrl) return;
    onSave(videoUrl, filter);
    toast({ title: "Visual Node Applied ✨", description: "Studio edits successfully archived." });
  };

  return (
    <div className={cn("space-y-8", className)}>
      <div className="flex flex-col items-center justify-center">
        {!videoUrl ? (
          <div className="w-full animate-in zoom-in-95 duration-500">
             <MediaCapture onUpload={handleCaptured} type="video" className="w-full" />
             <div className="mt-8 p-10 rounded-[3rem] border-4 border-dashed border-primary/10 bg-muted/20 text-center space-y-4">
                <div className="h-16 w-16 bg-background rounded-2xl flex items-center justify-center mx-auto shadow-xl text-primary/40"><Smartphone className="h-8 w-8" /></div>
                <div>
                    <h4 className="font-black italic uppercase tracking-tighter text-xl opacity-30">Awaiting Signal</h4>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground opacity-40">Capture or upload a vertical loop</p>
                </div>
             </div>
          </div>
        ) : (
          <div className="w-full space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="relative w-full aspect-[9/16] max-w-[320px] mx-auto rounded-[3rem] overflow-hidden border-8 border-white shadow-2xl bg-black">
                <video
                    ref={videoRef}
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    className={cn("w-full h-full object-cover transition-all duration-700 ease-out jefis-camera-preview", FILTER_STYLES[filter])}
                />
                
                {/* Visual Feedback Overlays */}
                <div className="absolute top-6 left-6 flex flex-col gap-2">
                    <div className="bg-primary/20 backdrop-blur-md px-3 py-1 rounded-full border border-primary/40 flex items-center gap-2">
                        <Sparkles className="h-3 w-3 text-primary animate-pulse" />
                        <span className="text-[8px] font-black uppercase text-white tracking-widest">Studios v1.0</span>
                    </div>
                </div>

                <Button 
                    type="button"
                    variant="destructive" 
                    size="icon" 
                    className="absolute top-6 right-6 rounded-full h-10 w-10 shadow-2xl border-2 border-white/20"
                    onClick={() => setVideoUrl(null)}
                >
                    <Trash2 className="h-5 w-5" />
                </Button>
            </div>

            <div className="space-y-6 max-w-sm mx-auto">
                <div className="bg-card p-6 rounded-[2.5rem] border shadow-xl space-y-6">
                    <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary ml-1">Ecosystem Filter</Label>
                        <Select value={filter} onValueChange={setFilter}>
                            <SelectTrigger className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-black uppercase italic tracking-tighter">
                                <SelectValue placeholder="Standard" />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl p-2">
                                <SelectItem value="none" className="rounded-xl font-bold">Standard Studio</SelectItem>
                                <SelectItem value="vibrant" className="rounded-xl font-bold">✨ High-Vibe</SelectItem>
                                <SelectItem value="warm" className="rounded-xl font-bold">🌅 Golden Hour</SelectItem>
                                <SelectItem value="cool" className="rounded-xl font-bold">❄️ Deep Frost</SelectItem>
                                <SelectItem value="grayscale" className="rounded-xl font-bold">⬛ Noir Archive</SelectItem>
                                <SelectItem value="sepia" className="rounded-xl font-bold">📜 Vintage Node</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Button
                        onClick={handleApply}
                        disabled={isUploading}
                        className="w-full h-14 rounded-2xl font-black uppercase italic tracking-widest gap-2 shadow-xl shadow-primary/20 transition-all active:scale-95"
                    >
                        {isUploading ? <Loader2 className="animate-spin h-5 w-5" /> : <><Zap className="h-5 w-5 fill-current" /> Apply Studio Edits</>}
                    </Button>
                </div>

                <div className="flex items-center justify-center gap-2 opacity-30 text-[8px] font-black uppercase tracking-[0.3em]">
                    <Zap className="h-3 w-3" /> Filters Rendered in Real-time Signal
                </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
