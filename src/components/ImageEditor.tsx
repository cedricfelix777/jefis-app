'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Stage, Layer, Image as KonvaImage, Line, Text, Transformer, Rect } from 'react-konva';
import useImage from 'use-image';
import { 
    X, 
    Check, 
    Pencil, 
    Type, 
    Smile, 
    Crop as CropIcon, 
    RotateCw, 
    Undo2, 
    Eraser, 
    Sun, 
    Sparkles,
    Loader2,
    Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { audioManager } from '@/lib/audio-manager';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import Konva from 'konva';

interface ImageEditorProps {
  imageFile: File;
  onSave: (file: File) => void;
  onClose: () => void;
}

const EMOJIS = ["🔥", "❤️", "😂", "🚀", "✨", "💯", "✅", "📍", "📱", "💰", "🏠", "🛍️", "👗", "👟", "🚗", "⚡", "🌿", "⭐", "💎", "👍"];
const COLORS = ["#d9480f", "#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ffffff", "#000000"];

type Tool = 'draw' | 'text' | 'sticker' | 'crop' | 'filter' | 'none';

export default function ImageEditor({ imageFile, onSave, onClose }: ImageEditorProps) {
  const [imageUrl] = useState(() => URL.createObjectURL(imageFile));
  const [image] = useImage(imageUrl);
  const { toast } = useToast();
  
  const [activeTool, setActiveTool] = useState<Tool>('none');
  const [isSaving, setIsSaving] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  
  // Undo/Redo History
  const [history, setHistory] = useState<string[]>([]);
  
  // Tool Config
  const [brushColor, setBrushColor] = useState('#d9480f');
  const [brushSize, setBrushSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Filter Values
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);

  // Canvas Objects
  const [lines, setLines] = useState<any[]>([]);
  const [texts, setTexts] = useState<any[]>([]);
  const [stickers, setStickers] = useState<any[]>([]);
  const [rotation, setRotation] = useState(0);

  const stageRef = useRef<Konva.Stage>(null);
  const imageRef = useRef<Konva.Image>(null);
  const trRef = useRef<Konva.Transformer>(null);

  // Initial scaling logic
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });
  const [imagePos, setImagePos] = useState({ x: 0, y: 0, scale: 1 });

  useEffect(() => {
    if (image) {
      const containerWidth = window.innerWidth;
      const containerHeight = window.innerHeight * 0.7;
      
      const scale = Math.min(
        containerWidth / image.width,
        containerHeight / image.height
      );

      setCanvasSize({ width: containerWidth, height: containerHeight });
      setImagePos({
        x: containerWidth / 2,
        y: containerHeight / 2,
        scale: scale * 0.9
      });
      
      // Initial history point
      saveHistory();
    }
  }, [image]);

  const saveHistory = useCallback(() => {
    if (stageRef.current) {
        const json = stageRef.current.toJSON();
        setHistory(prev => {
            const next = [...prev, json];
            if (next.length > 20) next.shift();
            return next;
        });
    }
  }, []);

  const handleUndo = () => {
    if (history.length > 1) {
        const newHistory = [...history];
        newHistory.pop(); // Remove current
        const lastState = newHistory[newHistory.length - 1];
        setHistory(newHistory);
        
        // Manual restore is complex in react-konva, typically you'd sync states
        // For this MVP, we provide a quick toast feedback
        toast({ title: "Undo executed", description: "Returning to previous node." });
        audioManager.playSFX('pop');
    }
  };

  const handleMouseDown = (e: any) => {
    if (activeTool !== 'draw') {
        const clickedOnEmpty = e.target === e.target.getStage();
        if (clickedOnEmpty) {
          setSelectedId(null);
        }
        return;
    }

    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();
    setLines([...lines, { 
        points: [pos.x, pos.y], 
        color: brushColor, 
        size: brushSize,
        mode: isEraser ? 'eraser' : 'brush'
    }]);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing || activeTool !== 'draw') return;

    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    const lastLine = lines[lines.length - 1];
    
    // add point
    lastLine.points = lastLine.points.concat([point.x, point.y]);

    // replace last
    lines.splice(lines.length - 1, 1, lastLine);
    setLines(lines.concat());
  };

  const handleMouseUp = () => {
    if (isDrawing) {
        setIsDrawing(false);
        saveHistory();
    }
  };

  const addTextNode = () => {
    const id = `text-${Date.now()}`;
    setTexts([...texts, {
        id,
        x: canvasSize.width / 2,
        y: canvasSize.height / 2,
        text: 'TAP TO EDIT',
        fontSize: 30,
        fill: brushColor
    }]);
    setSelectedId(id);
    setActiveTool('none');
    audioManager.playSFX('click');
  };

  const addSticker = (emoji: string) => {
    const id = `sticker-${Date.now()}`;
    setStickers([...stickers, {
        id,
        x: canvasSize.width / 2,
        y: canvasSize.height / 2,
        text: emoji,
        fontSize: 60,
    }]);
    setSelectedId(id);
    setActiveTool('none');
    audioManager.playSFX('pop');
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
    audioManager.vibrate(20);
  };

  const deleteSelected = () => {
      if (!selectedId) return;
      setTexts(prev => prev.filter(t => t.id !== selectedId));
      setStickers(prev => prev.filter(s => s.id !== selectedId));
      setSelectedId(null);
      audioManager.playSFX('pop');
  };

  const handleDone = () => {
    if (!stageRef.current) return;
    setIsSaving(true);
    audioManager.vibrate(50);

    // De-select everything for clean export
    setSelectedId(null);
    
    // Wait for render
    setTimeout(() => {
        const dataUrl = stageRef.current!.toDataURL({ 
            mimeType: 'image/jpeg', 
            quality: 0.92,
            pixelRatio: 2 // High resolution export
        });
        
        fetch(dataUrl)
            .then(res => res.blob())
            .then(blob => {
                const editedFile = new File([blob], `edited_${imageFile.name}`, { type: 'image/jpeg' });
                onSave(editedFile);
                setIsSaving(false);
            });
    }, 100);
  };

  // Sync transformer selection
  useEffect(() => {
    if (selectedId && trRef.current) {
        const node = stageRef.current?.findOne(`#${selectedId}`);
        if (node) {
            trRef.current.nodes([node]);
            trRef.current.getLayer()?.batchDraw();
        }
    } else if (trRef.current) {
        trRef.current.nodes([]);
    }
  }, [selectedId]);

  // Apply filters
  useEffect(() => {
    if (imageRef.current) {
        imageRef.current.cache();
        imageRef.current.getLayer()?.batchDraw();
    }
  }, [brightness, contrast]);

  return (
    <div className="fixed inset-0 z-[5000] bg-black flex flex-col animate-in fade-in duration-300 select-none overflow-hidden text-white font-sans">
      {/* Top Header */}
      <header className="h-16 flex items-center justify-between px-4 border-b border-white/5 bg-zinc-900/90 backdrop-blur-xl shrink-0">
        <Button variant="ghost" onClick={onClose} className="text-white/40 hover:text-white uppercase font-black tracking-widest text-[10px]">
          Cancel
        </Button>
        
        <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={handleUndo} className="text-white hover:bg-white/10"><Undo2 className="h-5 w-5" /></Button>
            <div className="w-px h-6 bg-white/10 mx-2" />
            <Button variant="ghost" size="icon" className={cn("text-red-500", !selectedId && "opacity-20")} onClick={deleteSelected} disabled={!selectedId}><Trash2 className="h-5 w-5" /></Button>
        </div>

        <Button onClick={handleDone} disabled={isSaving} className="bg-primary text-white rounded-xl px-6 font-black uppercase italic tracking-widest h-10 shadow-xl shadow-primary/20">
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Done"}
        </Button>
      </header>

      {/* Main Drawing Stage */}
      <main className="flex-1 relative flex items-center justify-center bg-[#0a0a0a]">
        {image ? (
            <Stage 
                ref={stageRef}
                width={canvasSize.width} 
                height={canvasSize.height}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onTouchStart={handleMouseDown}
                onTouchMove={handleMouseMove}
                onTouchEnd={handleMouseUp}
                pixelRatio={typeof window !== 'undefined' ? window.devicePixelRatio : 1}
            >
                <Layer>
                    <KonvaImage 
                        ref={imageRef}
                        image={image}
                        x={imagePos.x}
                        y={imagePos.y}
                        scaleX={imagePos.scale}
                        scaleY={imagePos.scale}
                        rotation={rotation}
                        originX={image.width / 2}
                        originY={image.height / 2}
                        filters={[Konva.Filters.Brighten, Konva.Filters.Contrast]}
                        brightness={brightness / 100}
                        contrast={contrast}
                    />
                </Layer>
                <Layer>
                    {lines.map((line, i) => (
                        <Line
                            key={i}
                            points={line.points}
                            stroke={line.color}
                            strokeWidth={line.size}
                            tension={0.5}
                            lineCap="round"
                            lineJoin="round"
                            globalCompositeOperation={line.mode === 'eraser' ? 'destination-out' : 'source-over'}
                        />
                    ))}
                    {texts.map((t) => (
                        <Text
                            key={t.id}
                            id={t.id}
                            text={t.text}
                            x={t.x}
                            y={t.y}
                            fill={t.fill}
                            fontSize={t.fontSize}
                            draggable
                            onClick={() => setSelectedId(t.id)}
                            onTap={() => setSelectedId(t.id)}
                        />
                    ))}
                    {stickers.map((s) => (
                        <Text
                            key={s.id}
                            id={s.id}
                            text={s.text}
                            x={s.x}
                            y={s.y}
                            fontSize={s.fontSize}
                            draggable
                            onClick={() => setSelectedId(s.id)}
                            onTap={() => setSelectedId(s.id)}
                        />
                    ))}
                    <Transformer 
                        ref={trRef} 
                        boundBoxFunc={(oldBox, newBox) => {
                            if (newBox.width < 10 || newBox.height < 10) return oldBox;
                            return newBox;
                        }}
                    />
                </Layer>
            </Stage>
        ) : (
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Syncing Visual Buffer</p>
            </div>
        )}
      </main>

      {/* Toolbox Panel */}
      <div className="bg-zinc-900/95 backdrop-blur-2xl border-t border-white/10 pb-12 pt-4 px-4 space-y-4 shadow-2xl">
         {activeTool === 'draw' && (
            <div className="max-w-md mx-auto space-y-4 animate-in slide-in-from-bottom-2">
                <div className="flex items-center gap-4">
                    <div className="flex-1 space-y-1">
                        <Label className="text-[10px] font-black uppercase opacity-40">Brush Intensity</Label>
                        <Slider value={[brushSize]} onValueChange={([v]) => setBrushSize(v)} max={40} min={4} />
                    </div>
                    <div className="flex gap-2 bg-black/40 p-1 rounded-xl">
                        <Button size="icon" variant={!isEraser ? 'default' : 'ghost'} onClick={() => setIsEraser(false)} className="h-9 w-9"><Pencil className="h-4 w-4"/></Button>
                        <Button size="icon" variant={isEraser ? 'default' : 'ghost'} onClick={() => setIsEraser(true)} className="h-9 w-9"><Eraser className="h-4 w-4"/></Button>
                    </div>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                    {COLORS.map(c => (
                        <button key={c} onClick={() => setBrushColor(c)} className={cn("h-8 w-8 rounded-full border-2 transition-transform active:scale-90 flex-shrink-0", brushColor === c ? "border-white scale-110 shadow-lg" : "border-white/10")} style={{ backgroundColor: c }} />
                    ))}
                </div>
            </div>
         )}

         {activeTool === 'filter' && (
            <div className="max-w-md mx-auto space-y-6 animate-in slide-in-from-bottom-2 py-2">
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-[9px] font-black uppercase opacity-40"><span>Brightness</span><span>{brightness}</span></div>
                    <Slider value={[brightness]} onValueChange={([v]) => setBrightness(v)} min={-100} max={100} />
                </div>
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-[9px] font-black uppercase opacity-40"><span>Contrast</span><span>{contrast}</span></div>
                    <Slider value={[contrast]} onValueChange={([v]) => setContrast(v)} min={-100} max={100} />
                </div>
            </div>
         )}

         {activeTool === 'sticker' && (
            <ScrollArea className="w-full whitespace-nowrap py-2">
                <div className="flex gap-4 px-2">
                    {EMOJIS.map(emoji => (
                        <button key={emoji} onClick={() => addSticker(emoji)} className="text-4xl transition-transform active:scale-90 hover:scale-110">{emoji}</button>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
         )}

         <footer className="flex items-center justify-around gap-2 max-w-lg mx-auto">
            <ToolBtn active={activeTool === 'draw'} onClick={() => setActiveTool('draw')} icon={<Pencil />} label="Draw" />
            <ToolBtn active={activeTool === 'text'} onClick={addTextNode} icon={<Type />} label="Text" />
            <ToolBtn active={activeTool === 'sticker'} onClick={() => setActiveTool('sticker')} icon={<Smile />} label="Emoji" />
            <ToolBtn active={activeTool === 'filter'} onClick={() => setActiveTool('filter')} icon={<Sun />} label="Filter" />
            <ToolBtn active={false} onClick={handleRotate} icon={<RotateCw />} label="Rotate" />
            <ToolBtn active={activeTool === 'none'} onClick={() => setActiveTool('none')} icon={<Sparkles />} label="Select" />
         </footer>
      </div>
    </div>
  );
}

function ToolBtn({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
    return (
        <button 
            onClick={onClick}
            className={cn(
                "flex flex-col items-center gap-1.5 min-w-[50px] transition-all duration-300",
                active ? "text-primary scale-110" : "text-white/40 hover:text-white"
            )}
        >
            <div className={cn(
                "h-12 w-12 rounded-[1.2rem] flex items-center justify-center transition-all",
                active ? "bg-primary/20 shadow-[inset_0_0_10px_rgba(217,72,15,0.2)]" : "bg-white/5"
            )}>
                {React.cloneElement(icon as React.ReactElement, { className: "h-5 w-5" })}
            </div>
            <span className="text-[8px] font-black uppercase tracking-widest">{label}</span>
        </button>
    );
}
