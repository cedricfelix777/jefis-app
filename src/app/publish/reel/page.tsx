'use client';

import { useState } from 'react';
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
import { ArrowLeft, Loader2, Video, Sparkles, X, Plus } from 'lucide-react';
import { MediaPicker } from '@/components/MediaPicker';
import { uploadMedia } from '@/lib/media-upload';
import { AudienceSelector, type AudienceType } from '@/components/audience-selector';

export default function PublishReelPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [audience, setAudience] = useState<AudienceType>('everyone');

    const handleMediaReady = (file: File, type: 'image' | 'video') => {
        if (type !== 'video') {
            toast({ variant: 'destructive', title: "Node Mismatch", description: "Reels must be high-fidelity video loops. 🎬" });
            return;
        }
        setMediaFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user || !mediaFile || !firestore) return;
        setIsUploading(true);
        const formData = new FormData(e.currentTarget);
        try {
            const url = await uploadMedia(mediaFile, user.uid, 'video', () => {});
            await addDocumentNonBlocking(collection(firestore, 'reels'), {
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                videoUrl: url,
                thumbnail: 'https://picsum.photos/seed/reel/800/600', // Server-side function will replace this
                title: formData.get('title'),
                category: formData.get('category'),
                likes: 0,
                likedBy: [],
                recentComments: [],
                commentsCount: 0,
                createdAt: serverTimestamp(),
                status: 'pending', // Waiting for HLS transcoding
                audience
            });
            toast({ title: "Broadcast Anchored! 🎬✨" });
            router.push('/reels');
        } catch (e) { toast({ variant: 'destructive', title: "Publish Failed" }); }
        finally { setIsUploading(false); }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 animate-in fade-in duration-500">
            <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full"><ArrowLeft className="h-4 w-4 mr-2" /> Back</Button>
            <form onSubmit={handlePublish}>
                <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
                    <CardHeader className="bg-primary text-white p-10 text-center">
                        <Video className="mx-auto h-12 w-12 mb-2" />
                        <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">Broadcast Reel</CardTitle>
                        <CardDescription className="text-white/80 font-medium">Immersive high-impact vertical moment.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-10 space-y-10">
                        <div className="space-y-6">
                            <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Video Stream</Label>
                            {!previewUrl ? (
                                <Button type="button" onClick={() => setIsPickerOpen(true)} className="h-64 w-full rounded-[3rem] border-4 border-dashed bg-muted/20 text-muted-foreground flex-col gap-4">
                                    <Plus className="h-12 w-12 opacity-20" />
                                    <span className="font-black uppercase tracking-widest text-[10px]">Open Video Studio</span>
                                </Button>
                            ) : (
                                <div className="relative aspect-[9/16] max-w-[300px] mx-auto rounded-[3rem] overflow-hidden border-8 shadow-2xl bg-black group">
                                    <video src={previewUrl} className="w-full h-full object-cover" autoPlay loop muted />
                                    <button type="button" onClick={() => { setPreviewUrl(null); setMediaFile(null); }} className="absolute top-4 right-4 bg-red-600 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"><X className="h-4 w-4"/></button>
                                </div>
                            )}
                        </div>
                        <div className="space-y-8 pt-6 border-t">
                            <div className="grid sm:grid-cols-2 gap-6">
                                <div className="space-y-2"><Label className="text-[10px] uppercase font-black opacity-60">Reel Title</Label><Input name="title" placeholder="A short title..." required className="h-12 rounded-xl" /></div>
                                <div className="space-y-2"><Label className="text-[10px] uppercase font-black opacity-60">Category</Label><Select name="category" required defaultValue="General"><SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger><SelectContent>{['General', 'Tech', 'Fashion', 'Home', 'Lifestyle'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
                            </div>
                            <AudienceSelector value={audience} onChange={setAudience} />
                        </div>
                    </CardContent>
                    <CardFooter className="p-10 bg-muted/10">
                        <Button className="w-full h-14 rounded-2xl text-lg font-black uppercase italic shadow-xl" type="submit" disabled={isUploading || !mediaFile}>
                            {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Deploy Broadcast</>}
                        </Button>
                    </CardFooter>
                </Card>
            </form>
            <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onMediaReady={handleMediaReady} title="Video Studio" allowVideo={true} allowQR={false} />
        </div>
    );
}
