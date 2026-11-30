"use client";

import React, { useState, useEffect, useRef } from 'react';
import { fabric } from 'fabric';
import { 
  X, 
  Pencil, 
  Type, 
  Smile, 
  RotateCw, 
  Undo2, 
  Loader2,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface ImageEditorProps {
  userId?: string;
  imageFile: File;
  onSave: (fileOrUrl: any) => void;
  onClose?: () => void;
}

const EMOJIS = ["🔥", "❤️", "😂", "🚀", "✨", "💯", "✅", "📍", "📱", "💰", "🏠", "🛍️", "⚡", "🌿", "⭐", "💎", "👍"];

type Tool = 'draw' | 'text' | 'sticker' | 'none';

export default function ImageEditor({ imageFile, onSave, onClose }: ImageEditorProps) {
  const [activeTool, setActiveTool] = useState<Tool>('none');
  const [isSaving, setIsSaving] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<fabric.Canvas | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const width = window.innerWidth;
    const height = window.innerHeight * 0.7;
    const canvas = new fabric.Canvas(canvasRef.current, { width, height, backgroundColor: '#0a0a0a' });
    fabricCanvas.current = canvas;
    return () => canvas.dispose();
  }, [imageFile]);

  const handleDone = async () => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    setIsSaving(true);
    const dataUrl = canvas.toDataURL({ format: 'jpeg', quality: 0.92 });
    const blob = await (await fetch(dataUrl)).blob();
    onSave(new File([blob], `edit_${Date.now()}.jpg`, { type: 'image/jpeg' }));
    setIsSaving(false);
  };

  return (
    <div className="fixed inset-0 z-[6000] bg-black flex flex-col text-white overflow-hidden">
      <header className="h-16 flex items-center justify-between px-6 bg-zinc-900/90 backdrop-blur-xl border-b">
        <Button variant="ghost" onClick={onClose} className="text-white/40 uppercase font-black text-[10px]">Cancel</Button>
        <div className="flex items-center gap-1.5 opacity-40">
           <ShieldCheck className="h-3 w-3 text-primary" />
           <span className="text-[8px] font-black uppercase tracking-[0.2em]">Studio Node</span>
        </div>
        <Button onClick={handleDone} disabled={isSaving} className="bg-primary rounded-xl font-black uppercase italic">
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Done"}
        </Button>
      </header>
      <main className="flex-1 relative bg-[#0a0a0a]"><canvas ref={canvasRef} /></main>
      <footer className="bg-zinc-900/95 p-6 border-t flex justify-around">
         <ToolBtn active={activeTool === 'draw'} onClick={() => setActiveTool('draw')} icon={<Pencil />} label="Draw" />
         <ToolBtn active={activeTool === 'text'} onClick={() => setActiveTool('text')} icon={<Type />} label="Text" />
         <ToolBtn active={activeTool === 'sticker'} onClick={() => setActiveTool('sticker')} icon={<Smile />} label="Emoji" />
      </footer>
    </div>
  );
}

function ToolBtn({ active, onClick, icon, label }: any) {
    return (
        <button onClick={onClick} className={cn("flex flex-col items-center gap-2", active ? "text-primary" : "text-white/40")}>
            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center", active ? "bg-primary/20" : "bg-white/5")}>{icon}</div>
            <span className="text-[9px] font-black uppercase">{label}</span>
        </button>
    );
}
