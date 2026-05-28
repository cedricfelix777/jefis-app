'use client';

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
  Redo2, 
  Eraser, 
  Sun, 
  Sparkles,
  Loader2,
  Trash2,
  Bold
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';

interface ImageEditorProps {
  imageUrl?: string;
  imageFile?: File;
  onSave?: (editedFile: File) => void;
  onSaveBlob?: (blob: Blob, previewUrl: string) => void;
  onClose: () => void;
  className?: string;
}

const EMOJIS = ["🔥", "❤️", "😂", "🚀", "✨", "💯", "✅", "📍", "📱", "💰", "🏠", "🛍️", "👗", "👟", "🚗", "⚡", "🌿", "⭐", "💎", "👍"];
const COLORS = ["#d9480f", "#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ffffff", "#000000"];

type Tool = 'draw' | 'text' | 'sticker' | 'filter' | 'none';

/**
 * @fileOverview Refined Image Editor Overlay.
 * Separated from the trigger button for use in the MediaPicker pipeline.
 */
export function ImageEditorOverlay({ imageFile, imageUrl, onSave, onSaveBlob, onClose }: ImageEditorProps) {
  const [activeTool, setActiveTool] = useState<Tool>('none');
  const [isSaving, setIsSaving] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const { toast } = useToast();

  const [brushColor, setBrushColor] = useState('#d9480f');
  const [brushWidth, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [fontSize, setFontSize] = useState(40);
  const [isBold, setIsBold] = useState(false);

  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<fabric.Canvas | null>(null);
  const imageObj = useRef<fabric.Image | null>(null);

  const saveState = useCallback(() => {
    if (!fabricCanvas.current || isSaving) return;
    const json = JSON.stringify(fabricCanvas.current.toObject());
    setHistory(prev => {
        const next = prev.slice(0, historyIndex + 1);
        next.push(json);
        return next.slice(-20);
    });
    setHistoryIndex(prev => Math.min(prev + 1, 19));
  }, [historyIndex, isSaving]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const width = window.innerWidth;
    const height = window.innerHeight * 0.7;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width,
      height,
      backgroundColor: '#111',
      preserveObjectStacking: true,
    });
    fabricCanvas.current = canvas;

    const source = imageFile ? URL.createObjectURL(imageFile) : imageUrl;
    if (source) {
      fabric.Image.fromURL(source, (img) => {
        imageObj.current = img;
        const scale = Math.min((width * 0.9) / (img.width || 1), (height * 0.9) / (img.height || 1));
        img.set({ scaleX: scale, scaleY: scale, left: width / 2, top: height / 2, originX: 'center', originY: 'center', selectable: false, evented: false, crossOrigin: 'anonymous' });
        canvas.add(img);
        canvas.renderAll();
        saveState();
      }, { crossOrigin: 'anonymous' });
    }

    canvas.on('object:modified', saveState);
    canvas.on('object:added', (e) => { if (e.target && !(e.target as any).isInternal) saveState(); });

    return () => canvas.dispose();
  }, [imageFile, imageUrl, saveState]);

  const handleToolChange = (tool: Tool) => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    setActiveTool(tool);
    canvas.isDrawingMode = (tool === 'draw');
    if (tool === 'draw') {
      const brush = new fabric.PencilBrush(canvas);
      brush.color = isEraser ? '#111' : brushColor;
      brush.width = brushWidth;
      canvas.freeDrawingBrush = brush;
    }
    canvas.forEachObject(obj => { obj.selectable = (tool === 'none' || tool === 'text' || tool === 'sticker'); });
    canvas.discardActiveObject().renderAll();
  };

  const addText = () => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    const text = new fabric.IText('TRANSMIT VIBE', { left: canvas.width! / 2, top: canvas.height! / 2, fontFamily: 'PT Sans', fill: brushColor, fontSize, fontWeight: isBold ? 'bold' : 'normal', originX: 'center', originY: 'center' });
    canvas.add(text).setActiveObject(text);
    setActiveTool('none');
  };

  const addSticker = (emoji: string) => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    const sticker = new fabric.Text(emoji, { left: canvas.width! / 2, top: canvas.height! / 2, fontSize: 80, originX: 'center', originY: 'center' });
    canvas.add(sticker).setActiveObject(sticker);
    setActiveTool('none');
  };

  const handleRotate = () => {
    if (imageObj.current && fabricCanvas.current) {
        imageObj.current.rotate((imageObj.current.angle || 0) + 90);
        fabricCanvas.current.renderAll();
        saveState();
        audioManager.vibrate(20);
    }
  };

  const handleDone = async () => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    setIsSaving(true);
    canvas.discardActiveObject().renderAll();
    const dataUrl = canvas.toDataURL({ format: 'jpeg', quality: 0.92, multiplier: 1.5 });
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], `jefis_studio_${Date.now()}.jpg`, { type: 'image/jpeg' });
    if (onSave) onSave(file);
    if (onSaveBlob) onSaveBlob(blob, dataUrl);
    setIsSaving(false);
  };

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(h => h - 1);
      fabricCanvas.current?.loadFromJSON(history[historyIndex - 1], () => {
        fabricCanvas.current?.renderAll();
        imageObj.current = fabricCanvas.current?.getObjects().find(o => o.type === 'image') as fabric.Image;
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[5000] bg-black flex flex-col text-white font-sans animate-in fade-in duration-300">
      <header className="h-16 flex items-center justify-between px-4 bg-zinc-900 border-b border-white/5">
        <Button variant="ghost" onClick={onClose} className="text-[10px] font-black uppercase opacity-40">Cancel</Button>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={undo} disabled={historyIndex <= 0}><Undo2 className="h-5 w-5"/></Button>
          <Button variant="ghost" size="icon" onClick={() => {}} className="text-red-500" onClick={() => {
            const active = fabricCanvas.current?.getActiveObject();
            if (active && active !== imageObj.current) { fabricCanvas.current?.remove(active); saveState(); }
          }}><Trash2 className="h-5 w-5"/></Button>
        </div>
        <Button onClick={handleDone} className="bg-primary px-6 rounded-xl font-black italic uppercase tracking-widest">{isSaving ? <Loader2 className="animate-spin h-4 w-4"/> : "Done"}</Button>
      </header>
      <main className="flex-1 relative flex items-center justify-center bg-[#0a0a0a]">
        <canvas ref={canvasRef} />
      </main>
      <footer className="bg-zinc-900/95 p-6 border-t border-white/5 pb-10">
        <div className="flex justify-around items-center max-w-lg mx-auto">
          <ToolBtn active={activeTool === 'draw'} onClick={() => handleToolChange('draw')} icon={<Pencil/>} label="Draw" />
          <ToolBtn active={activeTool === 'text'} onClick={addText} icon={<Type/>} label="Text" />
          <ToolBtn active={activeTool === 'sticker'} onClick={() => handleToolChange('sticker')} icon={<Smile/>} label="Emoji" />
          <ToolBtn active={false} onClick={handleRotate} icon={<RotateCw/>} label="Rotate" />
          <ToolBtn active={false} onClick={() => handleToolChange('none')} icon={<X/>} label="Select" />
        </div>
      </footer>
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

function ToolBtn({ active, onClick, icon, label }: any) {
  return (
    <button onClick={onClick} className={cn("flex flex-col items-center gap-1.5", active ? "text-primary" : "text-white/40")}>
      <div className={cn("h-11 w-11 rounded-2xl flex items-center justify-center", active ? "bg-primary/20" : "bg-white/5")}>
        {React.cloneElement(icon, { className: "h-5 w-5" })}
      </div>
      <span className="text-[8px] font-black uppercase">{label}</span>
    </button>
  );
}
