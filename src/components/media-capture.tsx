"use client";

import { useState } from 'react';
import { uploadMedia } from '@/lib/media-upload';
import { useFirebase } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Camera, Loader2, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from './ui/progress';
import { useToast } from '@/hooks/use-toast';
import { MediaPicker } from './MediaPicker';

interface MediaCaptureProps {
  onUpload: (url: string, metadata?: any) => void;
  type?: 'image' | 'video' | 'both';
  className?: string;
}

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
      toast({ title: "Node Archived ✨" });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Transmission failed' });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      <Button 
          type="button"
          onClick={() => setIsPickerOpen(true)} 
          className="rounded-[1.8rem] h-20 w-full flex-col gap-1.5 font-black uppercase tracking-widest italic bg-primary text-white shadow-xl"
          disabled={isUploading}
      >
          <Camera className="h-6 w-6" />
          <span className="text-[10px]">Ingest Media Node</span>
      </Button>

      {isUploading && (
          <div className="space-y-2">
              <div className="flex justify-between items-end">
                  <span className="text-[10px] font-black uppercase text-primary italic">Syncing...</span>
                  <span className="text-[10px] font-mono font-black">{Math.round(uploadProgress)}%</span>
              </div>
              <Progress value={uploadProgress} className="h-1 bg-primary/10" />
          </div>
      )}

      <MediaPicker 
        isOpen={isPickerOpen} 
        onClose={() => setIsPickerOpen(false)} 
        onMediaReady={handleMediaReady}
        allowVideo={type === 'video' || type === 'both'}
      />

      <div className="flex items-center justify-center gap-2 opacity-20">
        <ShieldCheck className="h-3.5 w-3.5" />
        <span className="text-[7px] font-black uppercase tracking-[0.4em]">Ecosystem Capture Protocol</span>
      </div>
    </div>
  );
}