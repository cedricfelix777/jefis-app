'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Video, Sparkles, X, Camera } from 'lucide-react';
import { MediaCapture } from '@/components/media-capture';
import { VideoEditor } from '@/components/video-editor';
import { FaceDetection } from '@/components/face-detection';

/**
 * @fileOverview Refined Publish Reel Page.
 * Integrates MediaCapture, VideoEditor, and Expanded Firestore Schema.
 */

export default function PublishReelPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    
    const [reelUrl, setReelUrl] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [showArStudio, setShowArStudio] = useState(false);
    const [appliedEffects, setAppliedEffects] = useState<string[]>([]);

    // AR Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const generateThumbnail = async (videoUrl: string): Promise<string> => {
        return new Promise((resolve) => {
            const video = document.createElement('video');
            video.src = videoUrl;
            video.crossOrigin = 'anonymous';
            video.currentTime = 1;
            video.onloadeddata = () => {
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(video, 0, 0);
                resolve(canvas.toDataURL('image/jpeg', 0.7));
            };
        });
    };

    const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !reelUrl) return;

        setIsUploading(true);
        const formData = new FormData(e.currentTarget);

        try {
            const thumbnail = await generateThumbnail(reelUrl);
            
            await addDocumentNonBlocking(collection(firestore!, 'reels'), {
                userId: user.uid,
                sellerId: user.uid,
                sellerName: user.displayName || "Member",
                sellerAvatar: user.photoURL || "",
                videoUrl: reelUrl,
                thumbnail: thumbnail,
                hasEdits: appliedEffects.length > 0,
                effects: appliedEffects,
                title: formData.get('title'),
                category: formData.get('category'),
                likes: 0,
                commentsCount: 0,
                shares: 0,
                createdAt: serverTimestamp(),
                status: 'active'
            });

            toast({ title: "Reel Published! 🎬✨" });
            router.push('/reels');
        } catch (e) {
            console.error(e);
            setIsUploading(false);
            toast({ variant: 'destructive', title: "Publish Failed" });
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 animate-in fade-in duration-500">
            <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            
            <form onSubmit={handlePublish}>
                <Card className="rounded-[2.5rem] shadow-2xl overflow-hidden border-none bg-card">
                    <CardHeader className="bg-primary text-white p-10 text-center space-y-2">
                        <div className="h-16 w-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-2 backdrop-blur-md">
                            <Video className="h-8 w-8" />
                        </div>
                        <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">Broadcast Your Reel</CardTitle>
                        <CardDescription className="text-white/80 font-medium italic">High-fidelity vertical video delivery.</CardDescription>
                    </CardHeader>

                    <CardContent className="p-10 space-y-10">
                        {/* 1. AR Studio Entry */}
                        {!reelUrl && !showArStudio && (
                            <Button type="button" variant="outline" className="w-full h-20 rounded-[1.5rem] border-2 border-dashed border-primary/20 text-primary gap-3 text-lg font-black uppercase italic" onClick={() => setShowArStudio(true)}>
                                <Sparkles className="h-6 w-6" /> Open AR Filter Studio
                            </Button>
                        )}

                        {showArStudio && (
                            <section className="space-y-6 animate-in zoom-in-95">
                                <div className="flex items-center justify-between px-1">
                                    <h3 className="text-xs font-black uppercase tracking-widest text-primary">✨ AR Studio Active</h3>
                                    <Button variant="ghost" size="icon" onClick={() => setShowArStudio(false)}><X className="h-4 w-4" /></Button>
                                </div>
                                <FaceDetection videoRef={videoRef} canvasRef={canvasRef} />
                                <video ref={videoRef} className="hidden" autoPlay playsInline />
                                <p className="text-[10px] text-center font-bold text-muted-foreground uppercase">AR recording captures the canvas stream directly to the cloud.</p>
                            </section>
                        )}

                        {/* 2. Unified Capture Component */}
                        {!showArStudio && (
                            <section className="space-y-6">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Video Source</Label>
                                <MediaCapture 
                                    type="video" 
                                    onUpload={(url) => setReelUrl(url)} 
                                    className="w-full"
                                />
                            </section>
                        )}

                        {/* 3. Video Editor Integration */}
                        {reelUrl && !showArStudio && (
                            <section className="space-y-6 animate-in slide-in-from-bottom-4">
                                <div className="flex items-center justify-between px-1">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-primary flex items-center gap-2">
                                        <Sparkles className="h-4 w-4" /> Cinematic Edits (Optional)
                                    </Label>
                                </div>
                                <div className="aspect-[9/16] max-w-[300px] mx-auto rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-muted">
                                    <video src={reelUrl} controls className="w-full h-full object-cover" />
                                </div>
                                <VideoEditor 
                                    videoUrl={reelUrl} 
                                    onSave={(url) => {
                                        setReelUrl(url);
                                        setAppliedEffects(prev => [...prev, 'custom-edit']);
                                    }}
                                    onCancel={() => {}}
                                />
                            </section>
                        )}

                        <div className="space-y-6 pt-6 border-t">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Reel Hook / Title</Label>
                                <Input name="title" placeholder="A short, punchy title..." required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" maxLength={100} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Market Category</Label>
                                <Select name="category" required defaultValue="General">
                                    <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {['Phone', 'Cars', 'PC', 'Gadget', 'Fashion', 'Home', 'Rentals', 'General'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </CardContent>
                    
                    <CardFooter className="p-10 bg-muted/10 border-t">
                        <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading || !reelUrl}>
                            {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Deploy Reel</>}
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
