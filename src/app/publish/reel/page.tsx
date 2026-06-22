'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Video, Sparkles, X, Plus, ShieldCheck, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Production-ready Reel Upload Node.
 * Enforces strict validation: MP4, <100MB, <90s.
 * Aligned with requested Storage paths and Firestore schema.
 */

export default function PublishReelPage() {
    const { user, firestore, storage } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [caption, setCaption] = useState('');

    const validateVideoNode = (file: File): Promise<string | null> => {
        return new Promise((resolve) => {
            // 1. Type Validation
            if (!file.type.includes('mp4')) {
                resolve("Signal Mismatch: Reels must be in MP4 format. 🎬");
                return;
            }
            // 2. Size Validation (100MB)
            if (file.size > 100 * 1024 * 1024) {
                resolve("Capacity Exceeded: Video must be less than 100MB.");
                return;
            }

            // 3. Duration Validation (90s)
            const video = document.createElement('video');
            video.preload = 'metadata';
            video.onloadedmetadata = () => {
                window.URL.revokeObjectURL(video.src);
                if (video.duration > 90) {
                    resolve("Transmission Timeout: Video must be 90 seconds or less.");
                } else {
                    resolve(null);
                }
            };
            video.onerror = () => resolve("Corrupt Node: Failed to read video metadata.");
            video.src = URL.createObjectURL(file);
        });
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const error = await validateVideoNode(file);
        if (error) {
            toast({ variant: 'destructive', title: "Validation Failed", description: error });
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
            // 1. Storage Node Deployment: reels/{userId}/{timestamp}.mp4
            const timestamp = Date.now();
            const storagePath = `reels/${user.uid}/${timestamp}.mp4`;
            const storageRef = ref(storage, storagePath);
            
            const uploadTask = uploadBytesResumable(storageRef, mediaFile);

            uploadTask.on('state_changed', 
                (snapshot) => {
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setUploadProgress(progress);
                },
                (error) => {
                    console.error("Storage Sync Error:", error);
                    toast({ variant: 'destructive', title: "Transmission Failed", description: "Storage node unreachable. Retrying suggested." });
                    setIsUploading(false);
                },
                async () => {
                    const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                    
                    // 2. Firestore Archive Creation
                    await addDocumentNonBlocking(collection(firestore, 'reels'), {
                        userId: user.uid,
                        username: user.displayName || "Member",
                        userPhoto: user.photoURL || "",
                        videoUrl: downloadUrl,
                        thumbnailUrl: 'https://picsum.photos/seed/reel/800/600', // Replaced by cloud function transcoder
                        caption: caption.trim(),
                        likesCount: 0,
                        commentsCount: 0,
                        sharesCount: 0,
                        likedBy: [],
                        createdAt: serverTimestamp(),
                        status: 'pending' // Triggers cloud transcoding engine
                    });

                    toast({ title: "Broadcast Established! ✨" });
                    router.push('/reels');
                }
            );
        } catch (e) {
            toast({ variant: 'destructive', title: "Deployment Failure" });
            setIsUploading(false);
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 animate-in fade-in duration-500">
            <header className="mb-8 flex items-center justify-between">
                <Button variant="ghost" onClick={() => router.back()} className="rounded-full gap-2">
                    <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
                    <ShieldCheck className="h-3 w-3 text-primary" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-primary">Secure Upload Protocol</span>
                </div>
            </header>

            <form onSubmit={handlePublish}>
                <Card className="rounded-[3rem] shadow-2xl overflow-hidden border-none bg-card">
                    <CardHeader className="bg-primary text-white p-10 text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Video className="h-32 w-32" /></div>
                        <CardTitle className="text-4xl font-black italic uppercase tracking-tighter relative z-10">Broadcast Reel</CardTitle>
                        <CardDescription className="text-white/80 font-medium relative z-10 italic">"90 seconds to capture the ecosystem's attention."</CardDescription>
                    </CardHeader>
                    
                    <CardContent className="p-10 space-y-10">
                        <div className="space-y-6">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Video Stream (MP4 / Max 100MB)</Label>
                            {!previewUrl ? (
                                <Button 
                                    type="button" 
                                    onClick={() => fileInputRef.current?.click()} 
                                    className="h-64 w-full rounded-[3rem] border-4 border-dashed bg-muted/20 text-muted-foreground flex-col gap-4 transition-all hover:bg-muted/30"
                                >
                                    <Plus className="h-12 w-12 opacity-20" />
                                    <div className="text-center">
                                        <p className="font-black uppercase tracking-widest text-xs">Establish Video Node</p>
                                        <p className="text-[9px] opacity-60 mt-1 uppercase">Supports vertical high-fidelity loops</p>
                                    </div>
                                </Button>
                            ) : (
                                <div className="relative aspect-[9/16] max-w-[300px] mx-auto rounded-[3rem] overflow-hidden border-8 shadow-2xl bg-black group border-background">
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
                            <input ref={fileInputRef} type="file" className="hidden" accept="video/mp4" onChange={handleFileSelect} />
                        </div>

                        {isUploading && (
                            <div className="space-y-4 animate-in slide-in-from-bottom-2">
                                <div className="flex justify-between items-end">
                                    <div className="flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-primary italic">Archiving Stream...</span>
                                    </div>
                                    <span className="text-[10px] font-mono font-black">{Math.round(uploadProgress)}%</span>
                                </div>
                                <Progress value={uploadProgress} className="h-1.5 bg-primary/10" />
                            </div>
                        )}

                        <div className="space-y-6 pt-6 border-t border-dashed">
                            <div className="space-y-2">
                                <Label className="text-[10px] uppercase font-black opacity-60 ml-1">Archive Caption</Label>
                                <Input 
                                    value={caption} 
                                    onChange={e => setCaption(e.target.value.substring(0, 150))} 
                                    placeholder="Briefly describe the transmission..." 
                                    className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold px-6" 
                                />
                                <div className="flex justify-between px-1">
                                    <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">Markdown & Emoji Supported</p>
                                    <p className={cn("text-[8px] font-black", caption.length > 140 ? "text-red-500" : "opacity-20")}>{caption.length}/150</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="p-10 bg-muted/10 flex flex-col gap-6">
                        <Button 
                            className="w-full h-16 rounded-[1.8rem] text-xl font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 transition-all hover:scale-[1.01] active:scale-95" 
                            type="submit" 
                            disabled={isUploading || !mediaFile}
                        >
                            {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-6 w-6" /> Deploy Transmission</>}
                        </Button>
                        
                        <div className="flex items-start gap-3 opacity-40">
                             <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                             <p className="text-[9px] font-bold uppercase leading-relaxed">
                                By deploying this node, you agree to our Community Guidelines. High-fidelity reels are audited for ecosystem safety within 30 minutes.
                             </p>
                        </div>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
