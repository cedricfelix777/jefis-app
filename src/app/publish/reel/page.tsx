'use client';

import { useState, useRef } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp, getDocs, doc, setDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Video, Sparkles, X, Camera, Clock } from 'lucide-react';
import { VideoEditor } from '@/components/video-editor';
import { AudienceSelector, type AudienceType } from '@/components/audience-selector';
import { estimateUploadTime } from '@/lib/compression';

// Dynamic import for the heavy MediaPipe AR component
const FaceDetection = dynamic(() => import('@/components/face-detection').then(mod => mod.FaceDetection), {
  ssr: false,
  loading: () => (
    <div className="h-64 flex flex-col items-center justify-center bg-muted/40 rounded-[2.5rem] border-2 border-dashed gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary opacity-20" />
      <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Syncing AR Studio Node...</p>
    </div>
  )
});

export default function PublishReelPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    
    const [reelUrl, setReelUrl] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState('none');
    const [isUploading, setIsUploading] = useState(false);
    const [showArStudio, setShowArStudio] = useState(false);
    const [audience, setAudience] = useState<AudienceType>('everyone');
    const [fileSize, setFileSize] = useState<number>(0);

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
            video.onerror = () => resolve('https://picsum.photos/seed/reel/800/600');
        });
    };

    const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !reelUrl || !firestore) return;

        setIsUploading(true);
        const formData = new FormData(e.currentTarget);

        try {
            const thumbnail = await generateThumbnail(reelUrl);
            
            const reelData = {
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                videoUrl: reelUrl,
                thumbnail: thumbnail,
                filter: activeFilter,
                title: formData.get('title'),
                category: formData.get('category'),
                likes: 0,
                likedBy: [],
                recentComments: [],
                commentsCount: 0,
                shares: 0,
                createdAt: serverTimestamp(),
                status: 'active',
                audience
            };

            const reelDoc = await addDocumentNonBlocking(collection(firestore, 'reels'), reelData);
            
            if (audience !== 'private') {
                const followersRef = collection(firestore, 'users', user.uid, 'followers');
                const followersSnap = await getDocs(followersRef);
                followersSnap.forEach(fDoc => {
                    const followerId = fDoc.id;
                    const notifRef = collection(firestore, 'users', followerId, 'notifications');
                    setDoc(doc(notifRef), {
                        type: 'reel',
                        content: `broadcasted a new immersive reel. 🎬`,
                        senderId: user.uid,
                        senderName: user.displayName,
                        senderAvatar: user.photoURL,
                        timestamp: serverTimestamp(),
                        read: false,
                        targetId: reelDoc?.id,
                        targetType: 'reel'
                    });
                });
            }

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
            <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full hover:bg-primary/5">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            
            <form onSubmit={handlePublish}>
                <Card className="rounded-[2.5rem] shadow-2xl overflow-hidden border-none bg-card">
                    <CardHeader className="bg-primary text-white p-10 text-center space-y-2">
                        <div className="h-16 w-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-2 backdrop-blur-md">
                            <Video className="h-8 w-8" />
                        </div>
                        <CardTitle className="text-4xl font-black italic uppercase tracking-tighter leading-none">Broadcast Reel</CardTitle>
                        <CardDescription className="text-white/80 font-medium italic">Share your high-impact vertical moments.</CardDescription>
                    </CardHeader>

                    <CardContent className="p-10 space-y-10">
                        {/* AR Studio Toggle */}
                        <div className="flex gap-4">
                            <Button 
                                type="button" 
                                variant={showArStudio ? "default" : "outline"} 
                                className="flex-1 h-20 rounded-[1.5rem] border-2 border-dashed border-primary/20 text-primary gap-3 text-lg font-black uppercase italic"
                                onClick={() => setShowArStudio(true)}
                            >
                                <Sparkles className="h-6 w-6" /> AR Studio
                            </Button>
                            <Button 
                                type="button" 
                                variant={!showArStudio ? "default" : "outline"} 
                                className="flex-1 h-20 rounded-[1.5rem] border-2 border-dashed border-muted text-muted-foreground gap-3 text-lg font-black uppercase italic"
                                onClick={() => setShowArStudio(false)}
                            >
                                <Camera className="h-6 w-6" /> Direct Clip
                            </Button>
                        </div>

                        {showArStudio ? (
                            <section className="space-y-6 animate-in zoom-in-95">
                                <div className="flex items-center justify-between px-1">
                                    <h3 className="text-xs font-black uppercase tracking-widest text-primary">✨ AR Studio Pro</h3>
                                    <Button variant="ghost" size="icon" onClick={() => setShowArStudio(false)}><X className="h-4 w-4" /></Button>
                                </div>
                                <FaceDetection videoRef={videoRef} canvasRef={canvasRef} />
                                <video ref={videoRef} className="hidden" autoPlay playsInline />
                            </section>
                        ) : (
                            <section className="space-y-6">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Video Component</Label>
                                <VideoEditor 
                                    userId={user?.uid || ''}
                                    onSave={(url, filter) => {
                                        setReelUrl(url);
                                        setActiveFilter(filter);
                                    }} 
                                />
                                {reelUrl && (
                                     <div className="bg-primary/5 p-4 rounded-2xl border border-dashed border-primary/20 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Clock className="h-4 w-4 text-primary" />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Est. Sync Time</span>
                                        </div>
                                        <span className="text-sm font-black italic tracking-tighter text-primary">{estimateUploadTime(fileSize || 50 * 1024 * 1024)}</span>
                                     </div>
                                )}
                            </section>
                        )}

                        <div className="space-y-8 pt-6 border-t">
                            <div className="grid sm:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Reel Title</Label>
                                    <Input name="title" placeholder="A short title..." required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" maxLength={100} />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Channel Category</Label>
                                    <Select name="category" required defaultValue="General">
                                        <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            {['Phone', 'Cars', 'PC', 'Gadget', 'Fashion', 'Home', 'Rentals', 'General'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            <AudienceSelector value={audience} onChange={setAudience} />
                        </div>
                    </CardContent>
                    
                    <CardFooter className="p-10 bg-muted/10 border-t">
                        <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading || !reelUrl}>
                            {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Deploy Broadcast</>}
                        </Button>
                    </CardFooter>
                </Card>
            </form>
        </div>
    );
}