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
import { ArrowLeft, Loader2, Video, Sparkles, Plus, Trash2, ShieldCheck, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { audioManager } from '@/lib/audio-manager';
import { cn } from '@/lib/utils';

/**
 * @fileOverview AUDIT: Professional Reel Deployment Node.
 * Manages the high-fidelity upload and archival of vertical video loops.
 * 
 * AUDIT LOG:
 * - Storage path strictly anchored to /reels/{userId} to trigger cloud transcoder.
 * - Enforces status: 'pending' to trigger the HLS generation engine.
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

    const validateVideo = (file: File): Promise<string | null> => {
        return new Promise((resolve) => {
            if (!file.type.includes('mp4') && !file.type.includes('quicktime')) {
                resolve("Format Mismatch: Use MP4 or MOV format.");
                return;
            }
            if (file.size > 100 * 1024 * 1024) {
                resolve("Size Alert: 100MB capacity reached.");
                return;
            }

            const video = document.createElement('video');
            video.preload = 'metadata';
            video.onloadedmetadata = () => {
                window.URL.revokeObjectURL(video.src);
                if (video.duration > 90) resolve("Duration Alert: 90s limit exceeded.");
                else resolve(null);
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
                    console.error("Storage upload node failure:", error);
                    toast({ variant: 'destructive', title: "Archive Failure", description: "Check your connection." });
                    setIsUploading(false);
                },
                async () => {
                    const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
                    
                    // AUDIT: Document entry established in 'reels' collection.
                    // Status 'pending' triggers the cloud transcoder for HLS adaptive delivery.
                    await addDocumentNonBlocking(collection(firestore, 'reels'), {
                        userId: user.uid,
                        username: user.displayName || "Member",
                        userPhoto: user.photoURL || "",
                        videoUrl: downloadUrl, // Source MP4
                        hlsUrl: '', // To be populated by transcoder
                        thumbnailUrl: '', // To be populated by transcoder
                        caption: caption.trim(),
                        likesCount: 0,
                        commentsCount: 0,
                        sharesCount: 0,
                        likedBy: [],
                        createdAt: serverTimestamp(),
                        status: 'pending'
                    });

                    toast({ title: "Signal Synced ✨", description: "Your reel is being optimized for delivery." });
                    router.push('/reels');
                }
            );
        } catch (e) {
            toast({ variant: 'destructive', title: "Deployment Error" });
            setIsUploading(false);
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
            <Button variant="ghost" onClick={() => router.back()} className="mb-8 rounded-full gap-2">
                <ArrowLeft className="h-4 w-4" /> Back
            </Button>

            <form onSubmit={handlePublish}>
                <Card className="rounded-[3rem] shadow-2xl overflow-hidden border-none bg-card">
                    <CardHeader className="bg-primary text-white p-10 text-center relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Video className="h-32 w-32" /></div>
                        <CardTitle className="text-4xl font-black italic uppercase tracking-tighter relative z-10">Deploy Reel</CardTitle>
                        <CardDescription className="text-white/80 font-medium relative z-10 italic">"90 seconds to capture the community vibe."</CardDescription>
                    </CardHeader>
                    
                    <CardContent className="p-10 space-y-10">
                        <div className="space-y-6">
                            <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Video Source (MP4 / Max 100MB)</Label>
                            {!previewUrl ? (
                                <Button 
                                    type="button" 
                                    onClick={() => fileInputRef.current?.click()} 
                                    className="h-64 w-full rounded-[3rem] border-4 border-dashed bg-muted/20 text-muted-foreground flex-col gap-4"
                                >
                                    <Plus className="h-12 w-12 opacity-20" />
                                    <span className="font-black uppercase tracking-widest text-xs">Establish Video Node</span>
                                </Button>
                            ) : (
                                <div className="relative aspect-[9/16] max-w-[280px] mx-auto rounded-[2.5rem] overflow-hidden border-8 shadow-2xl bg-black group border-background">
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
                                    <span className="text-[10px] font-black uppercase text-primary italic">Syncing Node...</span>
                                    <span className="text-[10px] font-mono font-black">{Math.round(uploadProgress)}%</span>
                                </div>
                                <Progress value={uploadProgress} className="h-1.5 bg-primary/10" />
                            </div>
                        )}

                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-black opacity-60 ml-1">Archive Caption</Label>
                            <Input 
                                value={caption} 
                                onChange={e => setCaption(e.target.value.substring(0, 150))} 
                                placeholder="Describe the moment..." 
                                className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold px-6" 
                            />
                            <div className="flex justify-between px-1">
                                <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-40">Verified Transmission</p>
                                <p className={cn("text-[8px] font-black", caption.length > 140 ? "text-red-500" : "opacity-20")}>{caption.length}/150</p>
                            </div>
                        </div>
                    </CardContent>

                    <CardFooter className="p-10 bg-muted/10 flex flex-col gap-6">
                        <Button 
                            className="w-full h-16 rounded-[1.8rem] text-xl font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20" 
                            type="submit" 
                            disabled={isUploading || !mediaFile}
                        >
                            {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-6 w-6" /> Deploy Broadcast</>}
                        </Button>
                        <div className="flex items-center gap-2 opacity-40 justify-center">
                            <ShieldCheck className="h-4 w-4" />
                            <span className="text-[9px] font-black uppercase tracking-widest">Protocol V1.2 Verified</span>
                        </div>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
