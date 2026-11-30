"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { collection, serverTimestamp, doc, setDoc } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Video, Sparkles, Plus, Trash2, ShieldCheck, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';

/**
 * @fileOverview High-Fidelity Reel Deployment Portal.
 * Enforces 9:16 aspect ratio and 60s duration limits.
 * Logic: All uploads trigger the Cloud Transcoder to generate adaptive HLS tiers.
 */
export default function PublishReelPage() {
    const { user, firestore, storage } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [caption, setCaption] = useState('');

    useEffect(() => {
        return () => {
            if (previewUrl?.startsWith('blob:')) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const validateVideo = (file: File): Promise<string | null> => {
        return new Promise((resolve) => {
            if (!file.type.includes('mp4') && !file.type.includes('quicktime')) {
                resolve("Format Mismatch: Use MP4 or MOV format.");
                return;
            }
            if (file.size > 100 * 1024 * 1024) {
                resolve("Capacity Alert: 100MB maximum reached.");
                return;
            }

            const video = document.createElement('video');
            video.preload = 'metadata';
            video.onloadedmetadata = () => {
                window.URL.revokeObjectURL(video.src);
                
                // Enforce 60s duration
                if (video.duration > 60) {
                    resolve("Duration Alert: 60s ecosystem limit. Please trim your video.");
                    return;
                }

                // Enforce 9:16 Aspect Ratio
                const ratio = video.videoWidth / video.videoHeight;
                if (ratio > 0.65) { // Vertical check (0.56 is 9/16)
                    resolve("Aspect Ratio Alert: Please upload a vertical 9:16 video.");
                    return;
                }

                resolve(null);
            };
            video.src = URL.createObjectURL(file);
        });
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const error = await validateVideo(file);
        if (error) {
            toast({ variant: 'destructive', title: "Validation Error", description: error });
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }

        setMediaFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        audioManager.playSFX('click');
    };

    const handlePublish = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !mediaFile || !firestore || !storage) return;

        setIsUploading(true);
        audioManager.vibrate(30);

        try {
            const reelsCollection = collection(firestore, 'reels');
            const newReelRef = doc(reelsCollection);
            const videoId = newReelRef.id;

            const storagePath = `reels/${user.uid}/${videoId}.mp4`;
            const storageRef = ref(storage, storagePath);
            
            const uploadTask = uploadBytesResumable(storageRef, mediaFile);

            uploadTask.on('state_changed', 
                (snapshot) => {
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setUploadProgress(progress);
                },
                (error) => {
                    console.error("Storage upload failure:", error);
                    toast({ variant: 'destructive', title: "Archive Failure" });
                    setIsUploading(false);
                },
                async () => {
                    const sourceUrl = await getDownloadURL(uploadTask.snapshot.ref);
                    
                    await setDoc(newReelRef, {
                        id: videoId,
                        userId: user.uid,
                        username: user.displayName || "Member",
                        userPhoto: user.photoURL || "",
                        videoUrl: sourceUrl,
                        caption: caption.trim(),
                        likesCount: 0,
                        commentsCount: 0,
                        sharesCount: 0,
                        likedBy: [],
                        createdAt: serverTimestamp(),
                        status: 'pending' 
                    });

                    toast({ 
                        title: "Transmission Received! ✨", 
                        description: "Optimizing for discovery feed..." 
                    });
                    
                    // Route Harmonization: Standardized deep-link parameter
                    router.push(`/reels?id=${videoId}`);
                }
            );
        } catch (e) {
            toast({ variant: 'destructive', title: "Deployment Error" });
            setIsUploading(false);
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
            <Button variant="ghost" onClick={() => router.back()} className="mb-8 rounded-full gap-2 hover:bg-muted/20">
                <ArrowLeft className="h-4 w-4" /> Exit Studio
            </Button>

            <form onSubmit={handlePublish}>
                <Card className="rounded-[3rem] shadow-2xl overflow-hidden border-none bg-card">
                    <CardHeader className="bg-zinc-950 text-white p-10 text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-20 rotate-12">
                            <Video className="h-32 w-32" />
                        </div>
                        <CardTitle className="text-4xl font-black italic uppercase tracking-tighter relative z-10 leading-none">Broadcast Reel</CardTitle>
                        <CardDescription className="text-white/60 font-medium relative z-10 italic mt-2">"Standardized 9:16 Vertical Node"</CardDescription>
                    </CardHeader>
                    
                    <CardContent className="p-10 space-y-10">
                        <div className="space-y-6">
                            <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Video Node (Vertical / Max 60s)</Label>
                            {!previewUrl ? (
                                <Button 
                                    type="button" 
                                    onClick={() => fileInputRef.current?.click()} 
                                    className="h-64 w-full rounded-[3rem] border-4 border-dashed bg-muted/20 text-muted-foreground flex-col gap-4 hover:bg-muted/30 transition-all"
                                >
                                    <Plus className="h-12 w-12 opacity-20" />
                                    <span className="font-black uppercase tracking-widest text-xs">Establish 9:16 Signal</span>
                                </Button>
                            ) : (
                                <div className="relative aspect-[9/16] max-w-[260px] mx-auto rounded-[2.5rem] overflow-hidden border-8 shadow-2xl bg-black group border-background">
                                    <video src={previewUrl} className="w-full h-full object-cover" autoPlay loop muted />
                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                        <Button 
                                            type="button" 
                                            variant="destructive" 
                                            size="icon" 
                                            className="rounded-full shadow-xl" 
                                            onClick={() => { setPreviewUrl(null); setMediaFile(null); }}
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                            <input ref={fileInputRef} type="file" className="hidden" accept="video/mp4,video/quicktime" onChange={handleFileSelect} />
                        </div>

                        {isUploading && (
                            <div className="space-y-4 animate-in slide-in-from-bottom-2">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black uppercase text-primary italic">Broadcasting Signal...</span>
                                    <span className="text-[10px] font-mono font-black">{Math.round(uploadProgress)}%</span>
                                </div>
                                <Progress value={uploadProgress} className="h-1 bg-primary/20" />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-black opacity-60 ml-1">Caption</Label>
                            <Input 
                                value={caption} 
                                onChange={e => setCaption(e.target.value.substring(0, 150))} 
                                placeholder="Establish the context..." 
                                className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold px-6 text-lg" 
                            />
                        </div>

                        <div className="bg-primary/5 p-6 rounded-[2rem] border border-dashed border-primary/20 flex items-start gap-4">
                            <ShieldCheck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <p className="text-xs font-black uppercase tracking-tighter text-primary">Protocol Compliance</p>
                                <p className="text-[10px] font-medium italic text-muted-foreground leading-relaxed">
                                    "Nodes exceeding 60 seconds or non-vertical aspect ratios are rejected by the ingestion engine to maintain global experience standards."
                                </p>
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="p-10 bg-muted/10">
                        <Button 
                            className="w-full h-18 rounded-[1.8rem] text-2xl font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 bg-primary text-white" 
                            type="submit" 
                            disabled={isUploading || !mediaFile}
                        >
                            {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-6 w-6" /> Deploy Broadcast</>}
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
