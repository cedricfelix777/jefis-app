"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fabric } from 'fabric';
import { 
  X, 
  Check, 
  Pencil, 
  Type, 
  Smile, 
  RotateCw, 
  Undo2, 
  Loader2,
  Trash2,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface ImageEditorProps {
  userId?: string;
  imageUrl?: string;
  imageFile?: File;
  onSave?: (editedFile: File) => void;
  onSaveBlob?: (blob: Blob, previewUrl: string) => void;
  onClose?: () => void;
  className?: string;
}

const EMOJIS = ["🔥", "❤️", "😂", "🚀", "✨", "💯", "✅", "📍", "📱", "💰", "🏠", "🛍️", "👗", "👟", "🚗", "⚡", "🌿", "⭐", "💎", "👍"];
const COLORS = ["#d9480f", "#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ffffff", "#000000"];

type Tool = 'draw' | 'text' | 'sticker' | 'none';

/**
 * @fileOverview High-Fidelity Jefis Media Studio.
 * Powered by Fabric.js for professional-grade image manipulation.
 * Features vector drawing nodes, text identity, and ecosystem emoji stamps.
 */
export function ImageEditorOverlay({ imageFile, imageUrl, onSave, onSaveBlob, onClose }: ImageEditorProps) {
  const [activeTool, setActiveTool] = useState<Tool>('none');
  const [isSaving, setIsSaving] = useState(false);
  const [brushColor, setBrushColor] = useState('#d9480f');
  const { toast } = useToast();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<fabric.Canvas | null>(null);
  const sourceImage = useRef<fabric.Image | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    
    // 1. Calculate high-performance canvas coordinates
    const width = window.innerWidth;
    const height = window.innerHeight * 0.7;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width,
      height,
      backgroundColor: '#0a0a0a',
      preserveObjectStacking: true,
    });
    fabricCanvas.current = canvas;

    // 2. Ingest Source Media Node
    const source = imageFile ? URL.createObjectURL(imageFile) : imageUrl;
    if (source) {
      fabric.Image.fromURL(source, (img) => {
        sourceImage.current = img;
        const scale = Math.min((width * 0.9) / (img.width || 1), (height * 0.9) / (img.height || 1));
        
        img.set({
          scaleX: scale,
          scaleY: scale,
          left: width / 2,
          top: height / 2,
          originX: 'center',
          originY: 'center',
          selectable: false,
          evented: false,
          crossOrigin: 'anonymous'
        });

        canvas.add(img);
        canvas.centerObject(img);
        canvas.renderAll();
      }, { crossOrigin: 'anonymous' });
    }

    return () => {
        canvas.dispose();
        if (imageFile) URL.revokeObjectURL(source!);
    };
  }, [imageFile, imageUrl]);

  const handleToolChange = (tool: Tool) => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    setActiveTool(tool);
    canvas.isDrawingMode = (tool === 'draw');
    
    if (tool === 'draw') {
      canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      canvas.freeDrawingBrush.color = brushColor;
      canvas.freeDrawingBrush.width = 5;
    }
    
    canvas.forEachObject(obj => {
        obj.selectable = (tool === 'none' || tool === 'text' || tool === 'sticker');
    });
    canvas.discardActiveObject().renderAll();
  };

  const addText = () => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    const text = new fabric.IText('TRANSMIT VIBE', {
      left: canvas.width! / 2,
      top: canvas.height! / 2,
      fontFamily: 'var(--font-sans)',
      fill: brushColor,
      fontSize: 40,
      fontWeight: '900',
      originX: 'center',
      originY: 'center'
    });
    canvas.add(text)._activeObject = text;
    setActiveTool('none');
  };

  const addSticker = (emoji: string) => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    const sticker = new fabric.Text(emoji, {
      left: canvas.width! / 2,
      top: canvas.height! / 2,
      fontSize: 80,
      originX: 'center',
      originY: 'center'
    });
    canvas.add(sticker)._activeObject = sticker;
    setActiveTool('none');
    audioManager.playSFX('pop');
  };

  const handleRotate = () => {
    if (sourceImage.current && fabricCanvas.current) {
        sourceImage.current.rotate((sourceImage.current.angle || 0) + 90);
        fabricCanvas.current.renderAll();
        audioManager.vibrate(20);
    }
  };

  const handleDone = async () => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    
    setIsSaving(true);
    audioManager.vibrate(50);
    canvas.discardActiveObject().renderAll();
    
    const dataUrl = canvas.toDataURL({ format: 'jpeg', quality: 0.92, multiplier: 1.5 });
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], `jefis_studio_${Date.now()}.jpg`, { type: 'image/jpeg' });
    
    if (onSave) onSave(file);
    if (onSaveBlob) onSaveBlob(blob, dataUrl);
    setIsSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[6000] bg-black flex flex-col text-white font-sans animate-in fade-in duration-300 select-none overflow-hidden">
      <header className="h-16 flex items-center justify-between px-6 border-b border-white/5 bg-zinc-900/90 backdrop-blur-xl">
        <Button variant="ghost" onClick={onClose} className="text-white/40 uppercase font-black tracking-widest text-[10px]">Cancel</Button>
        
        <div className="flex items-center gap-4">
             <div className="flex items-center gap-1.5 opacity-40">
                <ShieldCheck className="h-3 w-3 text-primary" />
                <span className="text-[8px] font-black uppercase tracking-[0.2em]">Studio Node</span>
             </div>
        </div>

        <Button onClick={handleDone} disabled={isSaving} className="bg-primary px-8 rounded-xl font-black uppercase italic tracking-widest shadow-xl">
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Done"}
        </Button>
      </header>

      <main className="flex-1 relative flex items-center justify-center bg-[#0a0a0a]">
        <canvas ref={canvasRef} />
      </main>

      <div className="bg-zinc-900/95 backdrop-blur-2xl border-t border-white/10 pb-12 pt-6 px-6 space-y-6">
         {activeTool === 'sticker' && (
            <ScrollArea className="w-full whitespace-nowrap py-2">
                <div className="flex gap-6 px-2">
                    {EMOJIS.map(emoji => (
                        <button key={emoji} onClick={() => addSticker(emoji)} className="text-5xl transition-transform active:scale-90 hover:scale-110">{emoji}</button>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
         )}

         <footer className="flex items-center justify-around gap-2 max-w-lg mx-auto">
            <ToolBtn active={activeTool === 'draw'} onClick={() => handleToolChange('draw')} icon={<Pencil />} label="Draw" />
            <ToolBtn active={activeTool === 'text'} onClick={addText} icon={<Type />} label="Text" />
            <ToolBtn active={activeTool === 'sticker'} onClick={() => handleToolChange('sticker')} icon={<Smile />} label="Emoji" />
            <ToolBtn active={false} onClick={handleRotate} icon={<RotateCw />} label="Rotate" />
            <ToolBtn active={activeTool === 'none'} onClick={() => handleToolChange('none')} icon={<Sparkles />} label="Select" />
         </footer>
      </div>
    </div>
  );
}

export function ImageEditor({ imageUrl, ...props }: ImageEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setIsOpen(true)} className={cn("rounded-full gap-2", props.className)}>
        <Sparkles className="h-4 w-4 text-primary" /> Studio Edit
      </Button>
      {isOpen && <ImageEditorOverlay {...props} imageUrl={imageUrl} onClose={() => setIsOpen(false)} />}
    </>
  );
}

function ToolBtn({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
    return (
        <button onClick={onClick} className={cn("flex flex-col items-center gap-2 min-w-[60px] transition-all", active ? "text-primary scale-110" : "text-white/40")}>
            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center transition-all", active ? "bg-primary/20 shadow-inner" : "bg-white/5")}>
                {React.cloneElement(icon as React.ReactElement, { className: "h-6 w-6" })}
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
        </button>
    );
}
