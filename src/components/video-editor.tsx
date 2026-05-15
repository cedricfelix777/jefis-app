
'use client';

import React, { useState, useRef } from 'react';
import { uploadMedia } from '@/lib/media-upload';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Video as VideoIcon, Upload, Loader2, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VideoEditorProps {
  onSave: (url: string, filter: string) => void;
  userId: string;
  className?: string;
}

const FILTER_STYLES: Record<string, string> = {
  none: "",
  grayscale: "grayscale",
  sepia: "sepia",
  blur: "blur-sm",
  brightness: "brightness-125"
};

/**
 * @fileOverview Lightweight Native Video Editor for the Jefis Ecosystem.
 * Replaces FFmpeg with a simple native upload flow and CSS-based filter previews.
 */
export function VideoEditor({ onSave, userId, className }: VideoEditorProps) {
  const [video, setVideo] = useState<File | null>(null);
  const [filter, setFilter] = useState('none');
  const [isUploading, setIsUploading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 100 * 1024 * 1024) {
      toast({ variant: 'destructive', title: "File too large", description: "Videos are capped at 100MB for optimal ecosystem playback." });
      return;
    }

    setVideo(file);
  };

  const handleUpload = async () => {
    if (!video) return;

    setIsUploading(true);
    toast({ title: "Broadcasting Video... 📡", description: "Uploading to the Jefis cloud network." });

    try {
      const url = await uploadMedia(video, userId, 'video', () => {});
      onSave(url, filter);
      toast({ title: "Video Uploaded! ✨" });
    } catch (error) {
      toast({ variant: 'destructive', title: "Upload Failed", description: "We couldn't reach the cloud. Check your connection." });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex flex-col items-center justify-center">
        {!video ? (
          <button 
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full aspect-[9/16] max-w-[280px] rounded-[2.5rem] border-4 border-dashed border-primary/20 bg-primary/5 flex flex-col items-center justify-center gap-4 hover:bg-primary/10 transition-all group"
          >
            <div className="h-16 w-16 rounded-2xl bg-primary text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
              <VideoIcon className="h-8 w-8" />
            </div>
            <div className="text-center">
              <p className="font-black uppercase italic tracking-tighter text-primary">Choose Reel Video</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">MP4, MOV (Max 100MB)</p>
            </div>
          </button>
        ) : (
          <div className="relative w-full aspect-[9/16] max-w-[280px] rounded-[2.5rem] overflow-hidden border-4 border-muted shadow-2xl bg-black animate-in zoom-in-95">
            <video
              ref={videoRef}
              src={URL.createObjectURL(video)}
              controls
              className={cn("w-full h-full object-cover transition-all duration-500", FILTER_STYLES[filter])}
            />
            <Button 
              type="button"
              variant="destructive" 
              size="icon" 
              className="absolute top-4 right-4 rounded-full h-8 w-8 shadow-lg"
              onClick={() => setVideo(null)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*"
          onChange={handleVideoSelect}
          className="hidden"
        />
      </div>

      {video && (
        <div className="space-y-4 animate-in slide-in-from-bottom-2">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Visual Filter (Preview)</Label>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="rounded-xl h-11 bg-muted/40 border-none shadow-inner font-bold mt-1">
                  <SelectValue placeholder="No Filter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Standard Style</SelectItem>
                  <SelectItem value="grayscale">⬜ Grayscale</SelectItem>
                  <SelectItem value="sepia">🟤 Sepia</SelectItem>
                  <SelectItem value="blur">💨 Blur Focus</SelectItem>
                  <SelectItem value="brightness">☀️ High Contrast</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col justify-end">
              <Button
                onClick={handleUpload}
                disabled={isUploading}
                className="h-11 rounded-xl px-8 font-black uppercase italic tracking-tighter gap-2"
              >
                {isUploading ? <Loader2 className="animate-spin h-4 w-4" /> : <Upload className="h-4 w-4" />}
                Sync to Cloud
              </Button>
            </div>
          </div>
          <p className="text-[9px] text-center text-muted-foreground italic font-medium">
            Note: Filters are saved as playback instructions for high efficiency. 🌿
          </p>
        </div>
      )}
    </div>
  );
}
