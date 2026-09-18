'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { 
  Camera, 
  Video, 
  ImageIcon, 
  QrCode, 
  X, 
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetDescription
} from '@/components/ui/select'; // Fixed incorrect import
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { compressImage } from '@/lib/compressMedia';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { createResilientLoader } from '@/lib/safe-dynamic';

const CameraCapture = dynamic(
  createResilientLoader(() => import('@/components/CameraCapture')), 
  { 
    ssr: false,
    loading: () => <MediaNodeLoader label="Camera" />
  }
);
const ImageEditorOverlay = dynamic(
  createResilientLoader(() => import('@/components/image-editor').then(m => m.ImageEditorOverlay)), 
  { 
    ssr: false,
    loading: () => <MediaNodeLoader label="Studio Editor" />
  }
);
const QRScanner = dynamic(
  createResilientLoader(() => import('@/components/QRScanner').then(m => m.QRScanner)), 
  { 
    ssr: false,
    loading: () => <MediaNodeLoader label="Optical Link" />
  }
);

interface MediaPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onMediaReady: (file: File, type: 'image' | 'video') => void;
  onQRResult?: (text: string) => void;
  title?: string;
  allowVideo?: boolean;
  allowQR?: boolean;
}

export function MediaPicker({ 
  isOpen, 
  onClose, 
  onMediaReady, 
  onQRResult,
  title = "Add Media",
  allowVideo = true,
  allowQR = true
}: MediaPickerProps) {
  const { toast } = useToast();
  const [activeLayer, setActiveLayer] = useState<'picker' | 'camera-photo' | 'camera-video' | 'editor' | 'qr'>('picker');
  const [tempFile, setTempFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setActiveLayer('picker');
      onClose();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === 'image') {
      setTempFile(file);
      setActiveLayer('editor');
    } else {
      onMediaReady(file, 'video');
      onClose();
    }
  };

  const handleCapture = (file: File) => {
    if (activeLayer === 'camera-photo') {
      setTempFile(file);
      setActiveLayer('editor');
    } else {
      onMediaReady(file, 'video');
      onClose();
    }
  };

  const handleEditorSave = async (file: File) => {
    setIsProcessing(true);
    try {
      const compressed = await compressImage(file);
      onMediaReady(compressed, 'image');
      onClose();
    } catch (err) {
      toast({ variant: 'destructive', title: "Process Error" });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={cn("fixed inset-0 z-[3000] pointer-events-none transition-all", isOpen ? "opacity-100" : "opacity-0 invisible")}>
        <div className="absolute inset-0 bg-black/60 pointer-events-auto" onClick={onClose} />
        <div className={cn(
            "absolute bottom-0 left-0 right-0 bg-background rounded-t-[3rem] p-0 overflow-hidden shadow-2xl transition-transform duration-500 pointer-events-auto h-[80vh]",
            isOpen ? "translate-y-0" : "translate-y-full"
        )}>
            {isProcessing && (
              <div className="absolute inset-0 z-[60] bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
                <p className="text-sm font-black italic uppercase tracking-tighter">Optimizing Node...</p>
              </div>
            )}

            <div className="flex flex-col h-full min-h-[400px]">
              {activeLayer === 'picker' && (
                <div className="p-8 space-y-8">
                  <div className="text-center space-y-1">
                    <h3 className="text-3xl font-black italic uppercase tracking-tighter">{title}</h3>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Select Signal Source</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <MediaOption 
                      icon={<Camera className="h-7 w-7" />} 
                      label="Take Photo" 
                      onClick={() => setActiveLayer('camera-photo')} 
                      className="bg-primary/5 text-primary border-primary/20"
                    />
                    {allowVideo && (
                      <MediaOption 
                        icon={<Video className="h-7 w-7" />} 
                        label="Record Reel" 
                        onClick={() => setActiveLayer('camera-video')} 
                        className="bg-zinc-900 text-white border-none"
                      />
                    )}
                    <MediaOption 
                      icon={<ImageIcon className="h-7 w-7" />} 
                      label="Gallery" 
                      onClick={() => document.getElementById('pick-photo-input')?.click()} 
                    />
                    {allowQR && onQRResult && (
                      <MediaOption 
                        icon={<QrCode className="h-7 w-7" />} 
                        label="Scan QR" 
                        onClick={() => setActiveLayer('qr')} 
                        className="border-dashed bg-muted/20"
                      />
                    )}
                  </div>

                  <input id="pick-photo-input" type="file" className="hidden" accept="image/*" onChange={(e) => handleFileSelect(e, 'image')} />
                  
                  <div className="pt-4 flex flex-col items-center gap-4">
                    <Button variant="ghost" className="w-full h-12 rounded-xl uppercase font-black tracking-widest text-[10px] opacity-40" onClick={onClose}>Cancel</Button>
                    <div className="flex items-center justify-center gap-2 opacity-20">
                        <ShieldCheck className="h-3 w-3 text-primary" />
                        <span className="text-[8px] font-black uppercase tracking-[0.3em]">Encrypted Pipeline</span>
                    </div>
                  </div>
                </div>
              )}

              {activeLayer === 'camera-photo' && (
                <CameraCapture mode="photo" onCapture={handleCapture} onClose={() => setActiveLayer('picker')} />
              )}

              {activeLayer === 'camera-video' && (
                <CameraCapture mode="video" onCapture={handleCapture} onClose={() => setActiveLayer('picker')} />
              )}

              {activeLayer === 'editor' && tempFile && (
                <ImageEditorOverlay imageFile={tempFile} onSave={handleEditorSave} onClose={() => setActiveLayer('picker')} />
              )}

              {activeLayer === 'qr' && onQRResult && (
                <QRScanner onResult={(txt) => { onQRResult(txt); onClose(); }} onClose={() => setActiveLayer('picker')} />
              )}
            </div>
        </div>
    </div>
  );
}

function MediaOption({ icon, label, onClick, className }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-3 p-6 rounded-[2.2rem] border-2 transition-all active:scale-95 bg-card",
        className
      )}
    >
      <div className="h-12 w-12 rounded-2xl bg-current/10 flex items-center justify-center">
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}

function MediaNodeLoader({ label }: { label: string }) {
    return (
        <div className="h-[400px] w-full flex flex-col items-center justify-center gap-4 bg-background">
            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing {label}...</p>
        </div>
    );
}
