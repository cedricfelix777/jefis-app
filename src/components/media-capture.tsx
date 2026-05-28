'use client';

import { useState } from 'react';
import { uploadMedia } from '@/lib/media-upload';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Camera, Loader2, Sparkles, Zap, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from './ui/progress';
import { useToast } from '@/hooks/use-toast';
import { MediaPicker } from './MediaPicker';

interface MediaCaptureProps {
  onUpload: (url: string, metadata?: any) => void;
  type?: 'image' | 'video' | 'both';
  className?: string;
  maxFiles?: number;
}

/**
 * @fileOverview High-fidelity ecosystem component for media ingestion.
 * Re-engineered to act as a trigger for the Unified MediaPicker.
 */
export function MediaCapture({ onUpload, type = 'image', className }: MediaCaptureProps) {
  const { user } = useFirebase();
  const { toast } = useToast();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleMediaReady = async (file: File, fileType: 'image' | 'video') => {
    if (!user) return;
    
    setIsUploading(true);
    setUploadProgress(10);
    
    try {
      const url = await uploadMedia(
        file, 
        user.uid, 
        fileType,
        (p) => setUploadProgress(p)
      );

      onUpload(url, { originalName: file.name, size: file.size, type: file.type });
      toast({ title: "Node Archived ✨", description: "Signal successfully synced to ecosystem." });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Transmission failed', description: 'Ecosystem signal interrupted.' });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-col gap-4">
        <Button 
            type="button"
            onClick={() => setIsPickerOpen(true)} 
            className="rounded-[1.8rem] h-20 w-full flex-col gap-1.5 font-black uppercase tracking-widest italic bg-primary text-white shadow-xl hover:scale-[1.01] transition-all border-4 border-background"
            disabled={isUploading}
        >
            <Camera className="h-6 w-6" />
            <span className="text-[10px]">Ingest Media Node</span>
        </Button>

        {isUploading && (
            <div className="bg-primary/5 p-6 rounded-[2rem] border-2 border-dashed border-primary/20 animate-in slide-in-from-bottom-2">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <Loader2 className="h-5 w-5 text-primary animate-spin" />
                        <span className="text-xs font-black uppercase tracking-widest text-primary italic">Syncing Archive</span>
                    </div>
                    <span className="text-[10px] font-mono font-black">{Math.round(uploadProgress)}%</span>
                </div>
                <Progress value={uploadProgress || 30} className="h-1.5 bg-primary/10" />
            </div>
        )}
      </div>

      <MediaPicker 
        isOpen={isPickerOpen} 
        onClose={() => setIsPickerOpen(false)} 
        onMediaReady={handleMediaReady}
        allowVideo={type === 'video' || type === 'both'}
        allowQR={false} 
      />

      <div className="flex items-center justify-center gap-2 opacity-20 pointer-events-none">
        <ShieldCheck className="h-3.5 w-3.5" />
        <span className="text-[7px] font-black uppercase tracking-[0.4em]">Ecosystem Capture Protocol</span>
      </div>
    </div>
  );
}
