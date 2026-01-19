
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useEditorStore } from '@/lib/store';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Save } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const filters = [
    { name: 'None', style: {} },
    { name: 'Vintage', style: { filter: 'sepia(0.6) brightness(1.1) contrast(0.75)' } },
    { name: 'Grayscale', style: { filter: 'grayscale(1)' } },
    { name: 'Warm', style: { filter: 'sepia(0.2) contrast(1.25)' } },
    { name: 'Cool', style: { filter: 'hue-rotate(-15deg) saturate(1.5)' } },
    { name: 'Invert', style: { filter: 'invert(1)' } },
    { name: 'Sharpen', style: { filter: 'contrast(1.5) saturate(1.1)' } },
];

export default function EditPostPage() {
  const router = useRouter();
  const { mediaFile, setMediaFile } = useEditorStore();

  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [blur, setBlur] = useState(0);
  const [activeFilter, setActiveFilter] = useState('None');


  useEffect(() => {
    // If no media is in the store, redirect back to the post creation page
    if (!mediaFile) {
      router.replace('/publish/post');
    }
  }, [mediaFile, router]);

  const imageStyle = useMemo(() => {
    const filterStyle = filters.find(f => f.name === activeFilter)?.style || {};
    return {
      ...filterStyle,
      filter: `${filterStyle.filter || ''} brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`.trim(),
    };
  }, [brightness, contrast, saturation, grayscale, sepia, blur, activeFilter]);


  const handleSaveChanges = () => {
    // In a real app, you would apply these edits to the image data itself
    // using a canvas. For now, we just go back. A more complex implementation
    // is needed to make the edits permanent on the blob.
    router.back();
  };

  if (!mediaFile) {
    return (
        <div className="flex items-center justify-center h-screen">
            <p>Loading editor...</p>
        </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4 pb-24">
       <div className="flex justify-between items-center mb-6">
            <Button variant="ghost" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Post
            </Button>
            <h1 className="text-2xl font-bold">Edit Media</h1>
            <Button onClick={handleSaveChanges}>
                <Save className="mr-2 h-4 w-4" />
                Apply Changes
            </Button>
       </div>
       
       <div className="grid md:grid-cols-2 gap-8">
            <div className="flex-shrink-0">
                <Card>
                    <CardContent className="p-2">
                        <div className="aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center relative">
                            {mediaFile.type === 'image' && (
                                <Image
                                    src={mediaFile.previewUrl}
                                    alt="Preview"
                                    layout="fill"
                                    objectFit="contain"
                                    style={imageStyle}
                                />
                            )}
                             {mediaFile.type === 'video' && (
                                <video
                                    src={mediaFile.previewUrl}
                                    className="w-full h-full object-contain"
                                    style={imageStyle}
                                    controls
                                    autoPlay
                                    loop
                                />
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <Tabs defaultValue="adjust">
                    <CardHeader>
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="adjust">Adjust</TabsTrigger>
                            <TabsTrigger value="filters">Filters</TabsTrigger>
                        </TabsList>
                    </CardHeader>
                    <CardContent>
                        <TabsContent value="adjust" className="space-y-6">
                           <AdjustmentSlider label="Brightness" value={brightness} onValueChange={setBrightness} min={50} max={150} />
                           <AdjustmentSlider label="Contrast" value={contrast} onValueChange={setContrast} min={50} max={150} />
                           <AdjustmentSlider label="Saturation" value={saturation} onValueChange={setSaturation} min={0} max={200} />
                           <AdjustmentSlider label="Grayscale" value={grayscale} onValueChange={setGrayscale} min={0} max={100} />
                           <AdjustmentSlider label="Sepia" value={sepia} onValueChange={setSepia} min={0} max={100} />
                           <AdjustmentSlider label="Blur" value={blur} onValueChange={setBlur} min={0} max={10} step={0.5}/>
                        </TabsContent>
                        <TabsContent value="filters">
                             <div className="grid grid-cols-3 gap-2">
                                {filters.map(filter => (
                                    <button
                                        key={filter.name}
                                        onClick={() => setActiveFilter(filter.name)}
                                        className={cn("p-1 rounded-md border-2", activeFilter === filter.name ? 'border-primary' : 'border-transparent')}
                                    >
                                        <div className="aspect-square w-full bg-muted rounded-md overflow-hidden">
                                           <Image
                                                src={mediaFile.previewUrl}
                                                alt={filter.name}
                                                width={100}
                                                height={100}
                                                className="w-full h-full object-cover"
                                                style={filter.style}
                                            />
                                        </div>
                                        <p className="text-xs font-medium mt-1">{filter.name}</p>
                                    </button>
                                ))}
                            </div>
                        </TabsContent>
                    </CardContent>
                </Tabs>
            </Card>
       </div>
    </div>
  );
}


function AdjustmentSlider({ label, value, onValueChange, min, max, step = 1}: { label: string, value: number, onValueChange: (value: number) => void, min: number, max: number, step?: number}) {
    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <Label>{label}</Label>
                <span className="text-xs text-muted-foreground font-mono">{value}</span>
            </div>
            <Slider
                defaultValue={[value]}
                min={min}
                max={max}
                step={step}
                onValueChange={(values) => onValueChange(values[0])}
            />
        </div>
    )
}
