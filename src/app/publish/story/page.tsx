'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, BookOpen, Sparkles, Users, Globe, Lock, ShieldCheck, Zap, Trash2 } from 'lucide-react';
import { MediaCapture } from '@/components/media-capture';
import { ImageEditor } from '@/components/image-editor';
import Image from 'next/image';

/**
 * @fileOverview Publish Story Page.
 * Allows members to create ephemeral 24-hour updates.
 */

export default function PublishStoryPage() {
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { toast } = useToast();
    
    const [mediaUrl, setMediaUrl] = useState<string | null>(null);
    const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [visibleTo, setVisibleTo] = useState('both');
    const [caption, setCaption] = useState('');

    const handlePublish = async () => {
        if (!user || !mediaUrl || !firestore) return;

        setIsUploading(true);
        try {
            const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

            const storyData = {
                userId: user.uid,
                userName: user.displayName || "Member",
                userAvatar: user.photoURL || "",
                mediaUrl: mediaUrl,
                mediaType: mediaUrl.includes('.mp4') || mediaUrl.includes('.mov') ? 'video' : 'image',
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
            
            toast({ title: "Story Published! 📖✨", description: "Visible for the next 24 hours." });
            router.push('/stories');
        } catch (e) {
            console.error(e);
            toast({ variant: 'destructive', title: "Publish Failed" });
        } finally {
            setIsUploading(false);
        }
    };

    const isVideo = mediaUrl?.includes('.mp4') || mediaUrl?.includes('.mov');

    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 animate-in fade-in duration-500">
            <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full hover:bg-primary/5">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            
            <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
                <CardHeader className="bg-primary text-white p-10 text-center space-y-2">
                    <div className="h-16 w-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-2 backdrop-blur-md">
                        <BookOpen className="h-8 w-8" />
                    </div>
                    <CardTitle className="text-4xl font-black italic uppercase tracking-tighter leading-none">Share a Moment</CardTitle>
                    <CardDescription className="text-white/80 font-medium italic">Ephemeral 24-hour visual updates.</CardDescription>
                </CardHeader>

                <CardContent className="p-10 space-y-10">
                    <section className="space-y-6">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Media Source</Label>
                        <MediaCapture 
                            onUpload={(url) => setMediaUrl(url)} 
                            className="w-full"
                            type="both"
                        />
                        
                        {mediaUrl && (
                            <div className="relative aspect-[9/16] max-w-[280px] mx-auto rounded-[2rem] overflow-hidden shadow-2xl border-4 border-muted animate-in zoom-in-95 group">
                                {isVideo ? (
                                    <video src={mediaUrl} className="w-full h-full object-cover" />
                                ) : (
                                    <Image src={mediaUrl} alt="Preview" fill className="object-cover" />
                                )}
                                
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                                    {!isVideo && (
                                        <ImageEditor 
                                            imageUrl={mediaUrl}
                                            userId={user?.uid || ''}
                                            onSaveBlob={(blob, url) => {
                                                setMediaUrl(url);
                                                setMediaBlob(blob);
                                            }}
                                            className="h-10 px-6 rounded-full bg-white text-black font-black uppercase tracking-tighter italic"
                                        />
                                    )}
                                    <Button 
                                        type="button" 
                                        variant="destructive" 
                                        className="h-10 px-6 rounded-full font-black uppercase tracking-tighter italic"
                                        onClick={() => { setMediaUrl(null); setMediaBlob(null); }}
                                    >
                                        <Trash2 className="h-4 w-4 mr-2" /> Remove
                                    </Button>
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-6">
                                     <p className="text-white text-xs font-bold italic line-clamp-2">"{caption || 'Moment pending...'}"</p>
                                </div>
                            </div>
                        )}
                    </section>

                    <div className="space-y-6 pt-6 border-t">
                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Story Caption (Optional)</Label>
                            <Textarea 
                                placeholder="Add a short punchy caption..." 
                                value={caption}
                                onChange={e => setCaption(e.target.value.substring(0, 100))}
                                className="rounded-2xl bg-muted/30 border-none shadow-inner p-4 min-h-[80px]"
                            />
                            <p className="text-[9px] text-right font-bold opacity-30 px-2">{caption.length}/100</p>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Visibility Permission</Label>
                            <Select value={visibleTo} onValueChange={setVisibleTo}>
                                <SelectTrigger className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="both">
                                        <div className="flex items-center gap-2">
                                            <Globe className="h-4 w-4 text-blue-500" />
                                            <span>Followers & Following</span>
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="followers">
                                        <div className="flex items-center gap-2">
                                            <Users className="h-4 w-4 text-green-500" />
                                            <span>Followers Only</span>
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="following">
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck className="h-4 w-4 text-primary" />
                                            <span>People I Follow Only</span>
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
                
                <CardFooter className="p-10 bg-muted/10 border-t">
                    <Button 
                        onClick={handlePublish}
                        className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" 
                        disabled={isUploading || !mediaUrl}
                    >
                        {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Zap className="mr-2 h-5 w-5" /> Deploy Story</>}
                    </Button>
                </CardFooter>
            </Card>

            <div className="mt-8 bg-primary/5 p-6 rounded-[2rem] border border-dashed border-primary/20 text-center">
                <p className="text-xs font-bold text-primary/80 leading-relaxed italic">
                    "Stories disappear automatically after 24 hours. Perfect for flash sales, daily vibes, or quick updates! 🌿"
                </p>
            </div>
        </div>
    );
}
