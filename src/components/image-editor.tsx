'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Edit, Loader2, Sparkles, Zap } from 'lucide-react';
import { uploadMedia } from '@/lib/media-upload';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Use dynamic import for the heavy FilerobotImageEditor library (~1MB)
const FilerobotImageEditor = dynamic(() => import('filerobot-image-editor'), {
  loading: () => (
    <div className="h-10 w-32 flex items-center justify-center bg-muted rounded-full gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span className="text-[10px] font-black uppercase">Studio</span>
    </div>
  ),
  ssr: false
});

interface ImageEditorProps {
  imageUrl: string;
  onSave?: (newUrl: string) => void;
  onSaveBlob?: (blob: Blob, previewUrl: string) => void;
  userId: string;
  className?: string;
}

/**
 * @fileOverview Sophisticated in-app image studio using Filerobot.
 * Hardened for Jefis Ecosystem branding and high-performance mobile UX.
 */
export function ImageEditor({ imageUrl, onSave, onSaveBlob, userId, className }: ImageEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async (editedImageObject: any) => {
    setIsSaving(true);
    toast({ title: "Archiving Studio Node... 📡", description: "Applying filters and transformations." });

    try {
      const response = await fetch(editedImageObject.imageBase64);
      const blob = await response.blob();
      const previewUrl = URL.createObjectURL(blob);

      if (onSaveBlob) {
        onSaveBlob(blob, previewUrl);
        setIsOpen(false);
        setIsSaving(false);
        toast({ title: "Draft Updated ✨" });
        return;
      }

      if (onSave) {
        const file = new File([blob], `jefis_edit_${Date.now()}.jpg`, { type: 'image/jpeg' });
        const uploadedUrl = await uploadMedia(file, userId, 'image', () => {});
        onSave(uploadedUrl);
        toast({ title: "Studio Edit Successful! 🌿" });
      }

      setIsOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: "Studio Sync Error" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(true); }} 
        className={cn("rounded-full gap-2 font-black uppercase tracking-tighter italic shadow-sm", className)}
        disabled={isSaving}
        type="button"
      >
        {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-primary" />}
        Studio Refine
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in duration-300 p-0 sm:p-8">
          <div className="w-full h-full bg-background rounded-none sm:rounded-[3rem] overflow-hidden shadow-2xl relative border-4 border-white/10">
             <FilerobotImageEditor
                source={imageUrl}
                onSave={handleSave}
                onClose={() => setIsOpen(false)}
                annotationsCommon={{
                  fill: '#d9480f', 
                }}
                Text={{ text: 'Jefis Ecosystem' }}
                Rotate={{ angle: 90, componentType: 'slider' }}
                Crop={{
                  presetsItems: [
                    { title: 'Marketplace (4:3)', ratio: 4 / 3 },
                    { title: 'Reels (9:16)', ratio: 9 / 16 },
                    { title: 'Square (1:1)', ratio: 1 },
                  ],
                }}
                tabsIds={['Adjust', 'Filters', 'Annotate', 'Watermark', 'Resize']}
                defaultTabId="Adjust"
                theme={{
                  palette: {
                    'bg-primary': '#0a0a0a',
                    'bg-secondary': '#1a1a1a',
                    'accent-primary': '#d9480f',
                    'link-primary': '#d9480f',
                    'text-primary': '#ffffff',
                    'text-secondary': '#a0a0a0',
                  },
                  typography: {
                    fontFamily: 'PT Sans, sans-serif',
                  }
                }}
              />
              
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[2001] pointer-events-none">
                 <div className="bg-primary/20 backdrop-blur-md border border-primary/40 px-4 py-1.5 rounded-full flex items-center gap-2">
                    <Zap className="h-3 w-3 text-primary fill-current" />
                    <span className="text-[10px] font-black uppercase text-white tracking-[0.2em]">Jefis Neural Studio</span>
                 </div>
              </div>
          </div>
        </div>
      )}
    </>
  );
}
