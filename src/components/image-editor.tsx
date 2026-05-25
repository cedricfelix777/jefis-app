'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Edit, Loader2 } from 'lucide-react';
import { uploadMedia } from '@/lib/media-upload';
import { useToast } from '@/hooks/use-toast';

// Use dynamic import for the heavy FilerobotImageEditor library (~1MB)
const FilerobotImageEditor = dynamic(() => import('filerobot-image-editor'), {
  loading: () => <Loader2 className="h-10 w-10 animate-spin text-primary" />,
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
 * @fileOverview Sophisticated in-app image editor using Filerobot.
 * Features dynamic loading to preserve ecosystem initial load speed.
 */
export function ImageEditor({ imageUrl, onSave, onSaveBlob, userId, className }: ImageEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async (editedImageObject: any) => {
    setIsSaving(true);

    try {
      // 1. Extract base64 and convert to Blob
      const response = await fetch(editedImageObject.imageBase64);
      const blob = await response.blob();
      const previewUrl = URL.createObjectURL(blob);

      // 2. Handle single-file store update (Social/Story)
      if (onSaveBlob) {
        onSaveBlob(blob, previewUrl);
        setIsOpen(false);
        setIsSaving(false);
        return;
      }

      // 3. Handle direct cloud sync (Marketplace)
      if (onSave) {
        toast({ title: "Applying Changes... ✨", description: "Your edits are being processed and synced to the cloud." });
        const file = new File([blob], `edited_${Date.now()}.jpg`, { type: 'image/jpeg' });
        
        const uploadedUrl = await uploadMedia(file, userId, 'image', (percent) => {
          console.log(`Edit Sync Progress: ${percent}%`);
        });

        onSave(uploadedUrl);
        toast({ title: "Edit Successful! 🌿" });
      }

      setIsOpen(false);
    } catch (error: any) {
      console.error("Image Editor Save Error:", error);
      toast({ 
        variant: 'destructive', 
        title: "Sync Failed", 
        description: error.message || "We couldn't save your edits. Please try again." 
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(true); }} 
        className={className}
        disabled={isSaving}
        type="button"
      >
        {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Edit className="h-4 w-4 mr-2" />}
        Edit Image
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="w-full h-full md:w-[90vw] md:h-[90vh] bg-background rounded-none md:rounded-[2.5rem] overflow-hidden shadow-2xl relative">
             <FilerobotImageEditor
                source={imageUrl}
                onSave={handleSave}
                onClose={() => setIsOpen(false)}
                annotationsCommon={{
                  fill: '#d9480f', // Jefis Primary
                }}
                Text={{ text: 'Jefis Ecosystem' }}
                Rotate={{ angle: 90, componentType: 'slider' }}
                Crop={{
                  presetsItems: [
                    { title: 'Square', ratio: 1 },
                    { title: 'Marketplace', ratio: 4 / 3 },
                    { title: 'Reels (9:16)', ratio: 9 / 16 },
                  ],
                }}
                tabsIds={['Adjust', 'Filters', 'Annotate', 'Watermark', 'Resize']}
                defaultTabId="Adjust"
                theme={{
                  palette: {
                    'bg-primary': '#1a1a1a',
                    'bg-secondary': '#2a2a2a',
                    'accent-primary': '#d9480f',
                    'link-primary': '#d9480f',
                  },
                }}
              />
          </div>
        </div>
      )}
    </>
  );
}
