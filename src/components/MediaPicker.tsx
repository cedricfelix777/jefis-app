'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { 
  Camera, 
  Video, 
  ImageIcon, 
  Film, 
  QrCode, 
  X, 
  Loader2,
  Plus,
  ArrowLeft,
  Zap,
  ShieldCheck
} from 'lucide-react';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetDescription
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { compressImage } from '@/lib/compressMedia';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

// Strict Dynamic Imports for heavy hardware/logic nodes
const CameraCapture = dynamic(() => import('@/components/CameraCapture'), { 
  ssr: false,
  loading: () => <MediaNodeLoader label="Camera" />
});
const ImageEditorOverlay = dynamic(() => import('@/components/image-editor').then(m => m.ImageEditorOverlay), { 
  ssr: false,
  loading: () => <MediaNodeLoader label="Studio Editor" />
});
const QRScanner = dynamic(() => import('@/components/QRScanner').then(m => m.QRScanner), { 
  ssr: false,
  loading: () => <MediaNodeLoader label="Optical Link" />
});

interface MediaPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onMediaReady: (file: File, type: 'image' | 'video') => void;
  onQRResult?: (text: string) => void;
  title?: string;
  allowVideo?: boolean;
  allowQR?: boolean;
}

/**
 * @fileOverview Unified Media Entry Point.
 * Orchestrates Capture, Selection, Editing, and Compression nodes.
 * Hardened with unconditional accessibility titles to prevent Radix runtime errors.
 */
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
  const [activeView, setActiveLayer] = useState<'picker' | 'camera-photo' | 'camera-video' | 'editor' | 'qr'>('picker');
  const [tempFile, setTempFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
      setHasCamera(true);
    }
  }, []);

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
    if (activeView === 'camera-photo') {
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
      toast({ variant: 'destructive', title: "Process Error", description: "Could not process media, please try again." });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => { if(!open) { setActiveLayer('picker'); onClose(); } }}>
      <SheetContent side="bottom" className="rounded-t-[3rem] border-none p-0 overflow-hidden bg-background max-h-[90vh] z-[3000]">
        {/* Unconditional Accessibility Node: Prevents "DialogTitle required" crash */}
        <div className="sr-only">
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            <SheetDescription>Jefis Creative Studio media capture and selection portal.</SheetDescription>
          </SheetHeader>
        </div>

        {isProcessing && (
          <div className="absolute inset-0 z-[60] bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <div className="text-center">
                <p className="text-sm font-black italic uppercase tracking-tighter">Optimizing Node</p>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Applying ecosystem standards</p>
            </div>
          </div>
        )}

        <div className="flex flex-col h-full min-h-[400px]">
          {activeView === 'picker' && (
            <div className="p-8 space-y-10 animate-in slide-in-from-bottom-4 duration-500">
              <div className="text-center space-y-2">
                <div className="mx-auto h-12 w-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-2 shadow-inner">
                    <Zap className="h-6 w-6" />
                </div>
                <h3 className="text-3xl font-black italic uppercase tracking-tighter">{title}</h3>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Select Transmission Source</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {hasCamera && (
                  <>
                    <MediaOption 
                      icon={<Camera className="h-7 w-7" />} 
                      label="Take Photo" 
                      onClick={() => { audioManager.playSFX('click'); setActiveLayer('camera-photo'); }} 
                      className="bg-primary/5 text-primary border-primary/20"
                    />
                    {allowVideo && (
                      <MediaOption 
                        icon={<Video className="h-7 w-7" />} 
                        label="Record Video" 
                        onClick={() => { audioManager.playSFX('click'); setActiveLayer('camera-video'); }} 
                        className="bg-zinc-900 text-white border-none"
                      />
                    )}
                  </>
                )}
                
                <MediaOption 
                  icon={<ImageIcon className="h-7 w-7" />} 
                  label="Pick Photo" 
                  onClick={() => document.getElementById('pick-photo-input')?.click()} 
                />
                {allowVideo && (
                  <MediaOption 
                    icon={<Film className="h-7 w-7" />} 
                    label="Pick Video" 
                    onClick={() => document.getElementById('pick-video-input')?.click()} 
                  />
                )}
                {allowQR && onQRResult && (
                  <MediaOption 
                    icon={<QrCode className="h-7 w-7" />} 
                    label="Scan QR" 
                    onClick={() => { audioManager.playSFX('click'); setActiveLayer('qr'); }} 
                    className="col-span-full border-dashed bg-muted/20"
                  />
                )}
              </div>

              <input id="pick-photo-input" type="file" className="hidden" accept="image/*" onChange={(e) => handleFileSelect(e, 'image')} />
              <input id="pick-video-input" type="file" className="hidden" accept="video/*" onChange={(e) => handleFileSelect(e, 'video')} />
              
              <div className="pt-4 flex flex-col items-center gap-4">
                <Button variant="ghost" className="w-full h-12 rounded-xl uppercase font-black tracking-widest text-[10px] opacity-40" onClick={onClose}>Exit Studio</Button>
                <div className="flex items-center gap-2 opacity-20">
                    <ShieldCheck className="h-3 w-3" />
                    <span className="text-[8px] font-black uppercase tracking-[0.3em]">Secure Media Pipeline</span>
                </div>
              </div>
            </div>
          )}

          {activeView === 'camera-photo' && (
            <CameraCapture mode="photo" onCapture={handleCapture} onClose={() => setActiveLayer('picker')} />
          )}

          {activeView === 'camera-video' && (
            <CameraCapture mode="video" onCapture={handleCapture} onClose={() => setActiveLayer('picker')} />
          )}

          {activeView === 'editor' && tempFile && (
            <ImageEditorOverlay imageFile={tempFile} onSave={handleEditorSave} onClose={() => setActiveLayer('picker')} />
          )}

          {activeView === 'qr' && onQRResult && (
            <QRScanner onResult={(txt) => { onQRResult(txt); onClose(); }} onClose={() => setActiveLayer('picker')} />
          )}
        </div>
      </div>
    </Sheet>
  );
}

function MediaOption({ icon, label, onClick, className }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-3 p-6 rounded-[2.2rem] border-2 transition-all active:scale-95 hover:shadow-xl bg-card group",
        className
      )}
    >
      <div className="h-14 w-14 rounded-2xl bg-current/10 flex items-center justify-center transition-transform group-hover:scale-110">
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}

function MediaNodeLoader({ label }: { label: string }) {
    return (
        <div className="h-[400px] w-full flex flex-col items-center justify-center gap-4 bg-background">
            <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
            <p className="text-[10px] font-black uppercase tracking-widest opacity-40 italic">Establishing {label} Node...</p>
        </div>
    );
}