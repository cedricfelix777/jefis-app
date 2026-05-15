
'use server';

'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Video, Upload, X, PlayCircle, Sparkles, AlertTriangle, RefreshCw, Camera, Check } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { FaceDetection } from '@/components/face-detection';
import { cn } from '@/lib/utils';

export default function PublishReelPage() {
    const { user, storage, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [videoFile, setVideoFile] = useState<{ file: File | Blob; preview: string } | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [showArStudio, setShowArStudio] = useState(false);
    const [isRecordingAr, setIsRecordingAr] = useState(false);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 50 * 1024 * 1024) {
            toast({ variant: 'destructive', title: "File too large", description: "Max size is 50MB for optimized playback." });
            return;
        }

        setVideoFile({ file, preview: URL.createObjectURL(file) });
    };

    const startArCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: 1080, height: 1920 },
                audio: true
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setShowArStudio(true);
        } catch (error) {
            toast({ variant: 'destructive', title: "Camera Error", description: "Could not access camera for AR Studio." });
        }
    };

    const captureWithFilter = () => {
        if (!canvasRef.current) return;
        
        setIsRecordingAr(true);
        const stream = canvasRef.current.captureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
        const chunks: Blob[] = [];

        recorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'video/webm' });
            setVideoFile({ 
                file: blob, 
                preview: URL.createObjectURL(blob) 
            });
            setIsRecordingAr(false);
            setShowArStudio(false);
            // Stop camera tracks
            if (videoRef.current?.srcObject) {
                (videoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
            }
            toast({ title: "AR Reel Recorded! ✨" });
        };

        recorder.start();
        toast({ title: "Recording AR Content...", description: "Recording will stop automatically in 6 seconds." });
        
        // Auto-stop after a short reel duration
        setTimeout(() => {
            if (recorder.state === 'recording') recorder.stop();
        }, 6000);
    };

    const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user) return router.push('/login');
        if (!videoFile) return toast({ title: "Please select or record a video" });

        setIsUploading(true);
        const formData = new FormData(e.currentTarget);

        try {
            setIsProcessing(true);
            await new Promise(r => setTimeout(r, 1500)); 
            setIsProcessing(false);

            const fileName = `${Date.now()}_reel.mp4`;
            const storageRef = ref(storage, `reels/${user.uid}/${fileName}`);
            const uploadTask = uploadBytesResumable(storageRef, videoFile.file);

            uploadTask.on('state_changed', 
                (snap) => setUploadProgress((snap.bytesTransferred / snap.totalBytes) * 100),
                (err) => { setIsUploading(false); toast({ variant: 'destructive', title: "Upload Failed" }); },
                async () => {
                    const videoUrl = await getDownloadURL(uploadTask.snapshot.ref);
                    
                    await addDocumentNonBlocking(collection(firestore, 'reels'), {
                        userId: user.uid,
                        sellerId: user.uid,
                        sellerName: user.displayName || "Community Member",
                        sellerAvatar: user.photoURL || "",
                        videoUrl,
                        title: formData.get('title'),
                        description: formData.get('description'),
                        category: formData.get('category'),
                        likes: 0,
                        commentsCount: 0,
                        shares: 0,
                        createdAt: serverTimestamp()
                    });

                    toast({ title: "Reel Published! 🎬✨", description: "Your vertical story is now live." });
                    router.push('/reels');
                }
            );
        } catch (e) {
            setIsUploading(false);
            toast({ variant: 'destructive', title: "Something went wrong" });
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
            <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full h-10 px-4"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
            
            <form onSubmit={handlePublish}>
                <Card className="rounded-[2.5rem] shadow-2xl overflow-hidden border-none bg-card">
                    <CardHeader className="bg-primary text-white p-10 text-center space-y-2">
                        <div className="h-16 w-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-2 backdrop-blur-md">
                            <Video className="h-8 w-8" />
                        </div>
                        <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">Publish Reel</CardTitle>
                        <CardDescription className="text-white/80 font-medium">Post immersive 9:16 content with AI filters.</CardDescription>
                    </CardHeader>

                    <CardContent className="p-10 space-y-10">
                        {/* AR STUDIO SECTION */}
                        {!videoFile && !showArStudio && (
                            <div className="flex flex-col gap-4">
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    className="h-20 rounded-[1.5rem] border-2 border-dashed border-primary/20 text-primary gap-3 text-lg font-black uppercase italic tracking-widest"
                                    onClick={startArCamera}
                                >
                                    <Sparkles className="h-6 w-6" /> Open AR Filter Studio
                                </Button>
                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
                                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground font-black">or upload from gallery</span></div>
                                </div>
                            </div>
                        )}

                        {showArStudio && (
                            <section className="space-y-6 animate-in zoom-in-95">
                                <div className="flex items-center justify-between px-1">
                                    <h3 className="text-xs font-black uppercase tracking-widest text-primary">✨ AR Studio Active</h3>
                                    <Button variant="ghost" size="sm" onClick={() => setShowArStudio(false)}><X className="h-4 w-4" /></Button>
                                </div>
                                <FaceDetection 
                                    videoRef={videoRef}
                                    canvasRef={canvasRef}
                                />
                                <video ref={videoRef} className="hidden" autoPlay playsInline />
                                <Button 
                                    type="button" 
                                    onClick={captureWithFilter} 
                                    disabled={isRecordingAr}
                                    className="w-full h-14 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black uppercase italic tracking-widest shadow-xl gap-2"
                                >
                                    {isRecordingAr ? <Loader2 className="animate-spin" /> : <><Camera className="h-5 w-5" /> Start AR Recording (6s)</>}
                                </Button>
                            </section>
                        )}

                        {/* PREVIEW / UPLOAD SECTION */}
                        {!showArStudio && (
                            <div 
                                className="aspect-[9/16] max-w-[280px] mx-auto rounded-[2.5rem] border-4 border-dashed border-muted flex flex-col items-center justify-center relative overflow-hidden bg-muted/30 cursor-pointer group shadow-inner"
                                onClick={() => !isUploading && fileInputRef.current?.click()}
                            >
                                {videoFile ? (
                                    <video src={videoFile.preview} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="text-center p-6 space-y-3">
                                        <Upload className="h-10 w-10 text-muted-foreground mx-auto group-hover:text-primary transition-colors" />
                                        <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Select From Gallery</p>
                                        <p className="text-[10px] text-muted-foreground opacity-60 uppercase">MP4/MOV, Target 1080x1920</p>
                                    </div>
                                )}
                                {isUploading && (
                                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-white text-center z-20">
                                        {isProcessing ? (
                                            <>
                                                <RefreshCw className="h-8 w-8 text-primary animate-spin mb-4" />
                                                <p className="text-sm font-black uppercase tracking-widest">Optimizing Frames</p>
                                            </>
                                        ) : (
                                            <>
                                                <Sparkles className="h-8 w-8 text-primary animate-pulse mb-4" />
                                                <p className="text-sm font-black uppercase tracking-widest mb-4">Broadcasting Now</p>
                                                <Progress value={uploadProgress} className="h-1.5 w-full bg-white/20" />
                                                <span className="mt-2 font-mono text-xs">{Math.round(uploadProgress)}%</span>
                                            </>
                                        )}
                                    </div>
                                )}
                                {videoFile && !isUploading && (
                                    <Button 
                                        type="button" 
                                        variant="destructive" 
                                        size="icon" 
                                        className="absolute top-4 right-4 rounded-full shadow-lg"
                                        onClick={(e) => { e.stopPropagation(); setVideoFile(null); }}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        )}
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="video/mp4,video/quicktime" />

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Reel Title</Label>
                                <Input name="title" placeholder="A catchy hook..." required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" maxLength={100} />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Business Category</Label>
                                <Select name="category" required defaultValue="Phone">
                                    <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {['Phone', 'Cars and Motors', 'PC', 'Gadget', 'Fashion', 'Home', 'Rentals'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Description / Tags</Label>
                                <Textarea name="description" placeholder="Add more details or #hashtags..." className="min-h-[100px] rounded-2xl bg-muted/30 border-none shadow-inner p-4" maxLength={500} />
                            </div>
                        </div>
                    </CardContent>
                    
                    <CardFooter className="p-10 bg-muted/10 border-t">
                        <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading || !videoFile}>
                            {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Broadcast Reel</>}
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}
