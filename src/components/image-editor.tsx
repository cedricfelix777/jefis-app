
'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { fabric } from 'fabric';
import { 
  X, 
  Check, 
  Pencil, 
  Type, 
  Smile, 
  Crop as CropIcon, 
  RotateCw, 
  Undo2, 
  Redo2, 
  Eraser, 
  Sun, 
  Sparkles,
  Loader2,
  Trash2,
  Minus,
  Plus,
  Type as TypeIcon,
  Palette as PaletteIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';

interface ImageEditorProps {
  imageUrl: string;
  imageFile?: File; // Optional if starting from File
  onSave?: (editedFile: File) => void;
  onSaveBlob?: (blob: Blob, previewUrl: string) => void;
  onClose?: () => void;
  userId: string;
  className?: string;
}

const EMOJIS = [
  "🔥", "❤️", "😂", "🚀", "✨", 
  "💯", "✅", "📍", "📱", "🎁", 
  "💰", "🏠", "🛍️", "👗", "👟", 
  "🚗", "⚡", "🌿", "⭐", "💎"
];

const COLORS = [
  "#d9480f", "#ef4444", "#3b82f6", "#10b981", 
  "#f59e0b", "#8b5cf6", "#ffffff", "#000000"
];

type Tool = 'draw' | 'text' | 'sticker' | 'crop' | 'filter' | 'none';

export function ImageEditor({ imageUrl, imageFile, onSave, onSaveBlob, onClose, userId, className }: ImageEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<Tool>('none');
  const [isSaving, setIsSaving] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const { toast } = useToast();

  // Tool Settings
  const [brushColor, setBrushColor] = useState('#d9480f');
  const [brushWidth, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [fontSize, setFontSize] = useState(40);
  const [isBold, setIsBold] = useState(false);

  // Filter Settings (Local state for sliders)
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [saturation, setSaturation] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<fabric.Canvas | null>(null);
  const imageObj = useRef<fabric.Image | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const saveState = useCallback(() => {
    if (!fabricCanvas.current || isSaving) return;
    const json = JSON.stringify(fabricCanvas.current.toObject());
    
    setHistory(prev => {
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push(json);
        if (newHistory.length > 20) newHistory.shift();
        return newHistory;
    });
    setHistoryIndex(prev => {
        const next = prev + 1;
        return next > 19 ? 19 : next;
    });
  }, [historyIndex, isSaving]);

  // Initial Load
  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;

    // Use responsive sizing
    const width = window.innerWidth;
    const height = window.innerHeight * 0.7;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width,
      height,
      backgroundColor: '#111',
      preserveObjectStacking: true,
    });

    fabricCanvas.current = canvas;

    const sourceUrl = imageFile ? URL.createObjectURL(imageFile) : imageUrl;

    fabric.Image.fromURL(sourceUrl, (img) => {
      imageObj.current = img;
      
      const scale = Math.min(
        (width * 0.9) / (img.width || 1),
        (height * 0.9) / (img.height || 1)
      );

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
      canvas.renderAll();
      saveState();
    }, { crossOrigin: 'anonymous' });

    // Events
    canvas.on('object:modified', saveState);
    canvas.on('object:added', (e) => {
        if (e.target && !e.target.get('isInternal')) saveState();
    });

    return () => {
      canvas.dispose();
      fabricCanvas.current = null;
    };
  }, [isOpen, imageUrl, imageFile, saveState]);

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

    // Toggle selection ability
    canvas.forEachObject(obj => {
        if (obj === imageObj.current) {
            obj.selectable = false;
            obj.evented = false;
        } else {
            obj.selectable = (tool === 'none' || tool === 'text' || tool === 'sticker');
        }
    });
    
    canvas.discardActiveObject();
    canvas.renderAll();
    audioManager.playSFX('click');
  };

  const addText = () => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;
    
    const text = new fabric.IText('New Text', {
      left: canvas.width! / 2,
      top: canvas.height! / 2,
      fontFamily: 'PT Sans',
      fill: brushColor,
      fontSize: fontSize,
      fontWeight: isBold ? 'bold' : 'normal',
      originX: 'center',
      originY: 'center',
    });
    canvas.add(text);
    canvas.setActiveObject(text);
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
      originY: 'center',
    });
    canvas.add(sticker);
    canvas.setActiveObject(sticker);
    setActiveTool('none');
  };

  const handleRotate = () => {
    const img = imageObj.current;
    const canvas = fabricCanvas.current;
    if (!img || !canvas) return;

    img.rotate((img.angle || 0) + 90);
    canvas.renderAll();
    saveState();
    audioManager.vibrate(20);
  };

  const applyFilter = (type: 'Brightness' | 'Contrast' | 'Saturation', value: number) => {
    const img = imageObj.current;
    if (!img) return;

    // Map to fabric filters
    let filter;
    if (type === 'Brightness') {
        filter = new fabric.Image.filters.Brightness({ brightness: value / 100 });
        setBrightness(value);
    } else if (type === 'Contrast') {
        filter = new fabric.Image.filters.Contrast({ contrast: value / 100 });
        setContrast(value);
    } else {
        filter = new fabric.Image.filters.Saturation({ saturation: value / 100 });
        setSaturation(value);
    }

    // Replace or add filter
    const index = img.filters!.findIndex(f => f.type === type);
    if (index > -1) img.filters![index] = filter;
    else img.filters!.push(filter);

    img.applyFilters();
    fabricCanvas.current?.renderAll();
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prev = historyIndex - 1;
      setHistoryIndex(prev);
      fabricCanvas.current?.loadFromJSON(history[prev], () => {
        fabricCanvas.current?.renderAll();
        // Relink image ref
        imageObj.current = fabricCanvas.current?.getObjects().find(o => o.type === 'image') as fabric.Image;
      });
      audioManager.playSFX('pop');
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const next = historyIndex + 1;
      setHistoryIndex(next);
      fabricCanvas.current?.loadFromJSON(history[next], () => {
        fabricCanvas.current?.renderAll();
        imageObj.current = fabricCanvas.current?.getObjects().find(o => o.type === 'image') as fabric.Image;
      });
      audioManager.playSFX('pop');
    }
  };

  const handleDone = async () => {
    const canvas = fabricCanvas.current;
    if (!canvas) return;

    setIsSaving(true);
    audioManager.vibrate(50);
    
    canvas.discardActiveObject();
    canvas.renderAll();

    // Export high-quality JPEG
    const dataUrl = canvas.toDataURL({
        format: 'jpeg',
        quality: 0.92,
        multiplier: 1.5 // Better resolution export
    });

    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const fileName = `jefis_studio_${Date.now()}.jpg`;
    const editedFile = new File([blob], fileName, { type: 'image/jpeg' });

    if (onSave) onSave(editedFile);
    if (onSaveBlob) onSaveBlob(blob, dataUrl);
    
    setIsOpen(false);
    setIsSaving(false);
    toast({ title: "Studio Render Complete! ✨" });
  };

  const deleteSelected = () => {
      const canvas = fabricCanvas.current;
      if (!canvas) return;
      const active = canvas.getActiveObject();
      if (active && active !== imageObj.current) {
          canvas.remove(active);
          saveState();
      }
  };

  return (
    <>
      <Button 
        variant="outline" 
        onClick={() => setIsOpen(true)} 
        className={cn("rounded-full gap-2 font-black uppercase tracking-tighter h-11 px-6", className)}
        type="button"
      >
        <Sparkles className="h-4 w-4 text-primary" />
        Studio Edit
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-[2000] bg-black flex flex-col animate-in fade-in duration-300 overflow-hidden text-white font-sans">
          {/* Top Bar */}
          <header className="h-16 flex items-center justify-between px-4 border-b border-white/5 bg-zinc-900/90 backdrop-blur-xl">
            <Button variant="ghost" onClick={() => { setIsOpen(false); onClose?.(); }} className="text-white/40 hover:text-white uppercase font-black tracking-widest text-[10px]">
              Cancel
            </Button>
            
            <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" disabled={historyIndex <= 0} onClick={undo} className="text-white disabled:opacity-10"><Undo2 className="h-5 w-5" /></Button>
                <Button variant="ghost" size="icon" disabled={historyIndex >= history.length - 1} onClick={redo} className="text-white disabled:opacity-10"><Redo2 className="h-5 w-5" /></Button>
                <div className="w-px h-6 bg-white/10 mx-2" />
                <Button variant="ghost" size="icon" className="text-red-500" onClick={deleteSelected}><Trash2 className="h-5 w-5" /></Button>
            </div>

            <Button onClick={handleDone} disabled={isSaving} className="bg-primary text-white rounded-xl px-6 font-black uppercase italic tracking-widest h-10 shadow-lg">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Done"}
            </Button>
          </header>

          {/* Main Canvas Node */}
          <main ref={containerRef} className="flex-1 relative flex items-center justify-center bg-[#111] overflow-hidden">
            <div className="relative shadow-2xl border-4 border-white/5 rounded-sm overflow-hidden">
              <canvas ref={canvasRef} />
            </div>
          </main>

          {/* Contextual Sub-Tools */}
          <AnimatePresence>
            {activeTool !== 'none' && (
                <div className="bg-zinc-900/95 backdrop-blur-2xl border-t border-white/10 p-6 animate-in slide-in-from-bottom-2">
                    <div className="max-w-md mx-auto space-y-6">
                        {activeTool === 'draw' && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex-1 space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-40">Brush Size</Label>
                                        <Slider value={[brushWidth]} onValueChange={([v]) => { setBrushSize(v); if (fabricCanvas.current) fabricCanvas.current.freeDrawingBrush.width = v; }} max={50} min={1} />
                                    </div>
                                    <div className="flex gap-2 bg-black/40 p-1 rounded-xl">
                                        <Button size="icon" variant={!isEraser ? 'default' : 'ghost'} onClick={() => { setIsEraser(false); handleToolChange('draw'); }} className="h-10 w-10"><Pencil className="h-4 w-4"/></Button>
                                        <Button size="icon" variant={isEraser ? 'default' : 'ghost'} onClick={() => { setIsEraser(true); handleToolChange('draw'); }} className="h-10 w-10"><Eraser className="h-4 w-4"/></Button>
                                    </div>
                                </div>
                                <ColorGrid selected={brushColor} onSelect={(c) => { setBrushColor(c); if (fabricCanvas.current) fabricCanvas.current.freeDrawingBrush.color = c; }} />
                            </div>
                        )}
                        {activeTool === 'text' && (
                             <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase opacity-40">Size</Label>
                                        <Slider value={[fontSize]} onValueChange={([v]) => setFontSize(v)} max={120} min={10} />
                                    </div>
                                    <Button variant={isBold ? 'default' : 'outline'} className="h-12 rounded-xl mt-auto" onClick={() => setIsBold(!isBold)}><Bold className="h-5 w-5" /></Button>
                                </div>
                                <ColorGrid selected={brushColor} onSelect={setBrushColor} />
                                <Button className="w-full h-12 rounded-xl font-black uppercase italic" onClick={addText}>Insert Text Node</Button>
                             </div>
                        )}
                        {activeTool === 'sticker' && (
                            <ScrollArea className="w-full whitespace-nowrap">
                                <div className="flex gap-4 pb-2">
                                    {EMOJIS.map(emoji => (
                                        <button key={emoji} onClick={() => addSticker(emoji)} className="text-4xl hover:scale-125 transition-transform active:scale-95">{emoji}</button>
                                    ))}
                                </div>
                                <ScrollBar orientation="horizontal" />
                            </ScrollArea>
                        )}
                        {activeTool === 'filter' && (
                             <div className="space-y-6">
                                <FilterSlider label="Brightness" value={brightness} onChange={(v) => applyFilter('Brightness', v)} />
                                <FilterSlider label="Contrast" value={contrast} onChange={(v) => applyFilter('Contrast', v)} />
                                <FilterSlider label="Saturation" value={saturation} onChange={(v) => applyFilter('Saturation', v)} />
                             </div>
                        )}
                    </div>
                </div>
            )}
          </AnimatePresence>

          {/* Bottom Toolbar */}
          <footer className="h-24 bg-zinc-900 border-t border-white/5 px-4 flex items-center justify-around pb-6">
             <ToolAction active={activeTool === 'draw'} onClick={() => handleToolChange('draw')} icon={<Pencil />} label="Draw" />
             <ToolAction active={activeTool === 'text'} onClick={() => handleToolChange('text')} icon={<TypeIcon />} label="Text" />
             <ToolAction active={activeTool === 'sticker'} onClick={() => handleToolChange('sticker')} icon={<Smile />} label="Stickers" />
             <ToolAction active={activeTool === 'filter'} onClick={() => handleToolChange('filter')} icon={<Sun />} label="Filters" />
             <ToolAction active={false} onClick={handleRotate} icon={<RotateCw />} label="Rotate" />
             <ToolAction active={false} onClick={() => { setActiveTool('none'); handleToolChange('none'); }} icon={<X />} label="Select" />
          </footer>
        </div>
      )}
    </>
  );
}

function ColorGrid({ selected, onSelect }: { selected: string, onSelect: (c: string) => void }) {
    return (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {COLORS.map(c => (
                <button 
                    key={c} 
                    onClick={() => onSelect(c)}
                    className={cn(
                        "h-8 w-8 rounded-full border-2 transition-transform active:scale-90 flex-shrink-0",
                        selected === c ? "border-white scale-110 shadow-lg" : "border-white/20"
                    )}
                    style={{ backgroundColor: c }}
                />
            ))}
        </div>
    );
}

function FilterSlider({ label, value, onChange }: { label: string, value: number, onChange: (v: number) => void }) {
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center text-[9px] font-black uppercase opacity-60">
                <span>{label}</span>
                <span>{value}</span>
            </div>
            <Slider value={[value]} onValueChange={([v]) => onChange(v)} min={-100} max={100} step={1} />
        </div>
    );
}

function ToolAction({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "flex flex-col items-center gap-1.5 min-w-[50px] transition-all",
                active ? "text-primary scale-110" : "text-white/40 hover:text-white"
            )}
        >
            <div className={cn("h-11 w-11 rounded-2xl flex items-center justify-center shadow-inner transition-colors", active ? "bg-primary/20" : "bg-white/5")}>
                {React.cloneElement(icon as React.ReactElement, { className: "h-5 w-5" })}
            </div>
            <span className="text-[8px] font-black uppercase tracking-widest">{label}</span>
        </button>
    );
}

function AnimatePresence({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
}
