'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp, Timestamp, doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, BookOpen, Globe, Users, ShieldCheck, Zap, Trash2, Plus } from 'lucide-react';
import { MediaPicker } from '@/components/MediaPicker';
import { uploadMedia } from '@/lib/media-upload';
import Image from 'next/image';

/**
 * @fileOverview Story Publication Node.
 * Hardened with Identity Verification and recursive write-path matching.
 */

export default function PublishStoryPage() {
    const { user, firestore } = useFirebase() || {};
    const router = useRouter();
    const { toast } = useToast();
    
    const [mediaUrl, setMediaUrl] = useState<string | null>(null);
    const [mediaFile, setMediaFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [visibleTo, setVisibleTo] = useState('both');
    const [caption, setCaption] = useState('');

    const handleMediaReady = (file: File, type: 'image' | 'video') => {
        setMediaFile(file);
        setMediaUrl(URL.createObjectURL(file));
        toast({ title: "Node Synchronized! 🌿" });
    };

    const handlePublish = async () => {
        // IDENTITY GUARD: Block anonymous writes
        if (!user || !mediaFile || !firestore) {
            toast({ variant: 'destructive', title: "Identity Error", description: "You must be signed in to establish a moment node." });
            return;
        }

        setIsUploading(true);
        try {
            const type = mediaFile.type.startsWith('video/') ? 'video' : 'image';
            const url = await uploadMedia(mediaFile, user.uid, type, () => {});
            const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

            // PATH ALIGNMENT: Matching rulesusers/{userId}/stories/{id}
            const storyData = {
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                mediaUrl: url,
                mediaType: type,
                caption: caption.trim(),
                visibleTo,
                createdAt: serverTimestamp(),
                expiresAt: Timestamp.fromDate(expiresAt),
                status: 'active',
                views: [],
                likes: [],
                commentsCount: 0
            };

            await addDocumentNonBlocking(collection(firestore, 'users', user.uid, 'stories'), storyData);
            
            toast({ title: "Story Published! 📖✨" });
            router.push('/socialize');
        } catch (e: any) { 
            console.error("❌ [Firestore Permission Audit] Story Publication Failure:", {
                code: e.code,
                message: e.message,
                userId: user?.uid
            });
            toast({ variant: 'destructive', title: "Signal Failure", description: "Ecosystem rejected the transmission node." }); 
        } finally { 
            setIsUploading(false); 
        }
    };

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 animate-in fade-in duration-500">
            <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full"><ArrowLeft className="h-4 w-4 mr-2" /> Back</Button>
            <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
                <CardHeader className="bg-primary text-white p-10 text-center">
                    <BookOpen className="mx-auto h-12 w-12 mb-2" />
                    <CardTitle className="text-4xl font-black italic uppercase tracking-tighter">Share Moment</CardTitle>
                    <CardDescription className="text-white/80 font-medium">Ephemeral 24-hour transmission.</CardDescription>
                </CardHeader>
                <CardContent className="p-10 space-y-10">
                    <div className="space-y-6">
                        <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Media Archive</Label>
                        {!mediaUrl ? (
                            <Button 
                                type="button" 
                                onClick={() => setIsPickerOpen(true)} 
                                className="h-48 w-full rounded-[2rem] border-4 border-dashed bg-muted/20 text-muted-foreground flex-col gap-3"
                            >
                                <Plus className="h-10 w-10 opacity-20" />
                                <span className="font-black uppercase tracking-widest text-[10px]">Open Studio Node</span>
                            </Button>
                        ) : (
                            <div className="relative aspect-[9/16] max-w-[280px] mx-auto rounded-[2rem] overflow-hidden shadow-2xl border-4 group">
                                {mediaFile?.type.startsWith('video') ? (
                                    <video src={mediaUrl} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="relative w-full h-full">
                                        <Image src={mediaUrl} alt="Preview" fill sizes="280px" className="object-cover" />
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                                    <Button variant="destructive" className="rounded-full font-black uppercase italic" onClick={() => { setMediaUrl(null); setMediaFile(null); }}>
                                        <Trash2 className="h-4 w-4 mr-2" /> Discard
                                    </Button>
                                    <Button variant="secondary" className="rounded-full font-black uppercase italic" onClick={() => setIsPickerOpen(true)}>Replace</Button>
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="space-y-6 pt-6 border-t border-dashed">
                        <Textarea placeholder="Archive caption (optional)..." value={caption} onChange={e => setCaption(e.target.value)} className="rounded-2xl min-h-[80px]" />
                        <Select value={visibleTo} onValueChange={setVisibleTo}>
                            <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none font-bold">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="rounded-2xl">
                                <SelectItem value="both" className="rounded-xl">Followers & Following</SelectItem>
                                <SelectItem value="followers" className="rounded-xl">Followers Only</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
                <CardFooter className="p-10 bg-muted/10">
                    <Button onClick={handlePublish} className="w-full h-14 rounded-2xl text-lg font-black uppercase italic tracking-widest shadow-xl bg-primary text-white" disabled={isUploading || !mediaFile}>
                        {isUploading ? <Loader2 className="animate-spin h-5 w-5" /> : <><Zap className="mr-2 h-5 w-5" /> Deploy Story</>}
                    </Button>
                </CardFooter>
            </Card>
            <MediaPicker isOpen={isPickerOpen} onClose={() => setIsPickerOpen(false)} onMediaReady={handleMediaReady} title="Studio Moment" allowQR={false} />
        </div>
    );
}