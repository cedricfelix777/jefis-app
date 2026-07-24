'use client';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { 
  ImageIcon, 
  Loader2, 
  Video, 
  FileText, 
  Type, 
  Bold, 
  Italic, 
  X,
  Zap,
  Sparkles,
  Trash2,
  ShieldCheck,
  HelpCircle,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  Send
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useFirebase } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp, getDocs, doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { AudienceSelector, type AudienceType } from "@/components/audience-selector";
import { ImageEditor } from "@/components/image-editor";
import { VideoEditor } from "@/components/video-editor";
import { MediaCapture } from "@/components/media-capture";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { m, AnimatePresence } from 'framer-motion';
import { audioManager } from '@/lib/audio-manager';

/**
 * @fileOverview Refined Publish Post Page.
 * Optimized with LazyMotion m.div nodes and spring physics staggering.
 * Hardened: Memory Hygiene Node – Revokes Object URLs on unmount or replace.
 */

export default function PublishPostPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [caption, setCaption] = useState('');
  const [activeTab, setActiveTab] = useState('framez');
  const [audience, setAudience] = useState<AudienceType>('everyone');
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaMetadata, setMediaMetadata] = useState<any>(null);
  const [activeFilter, setActiveFilter] = useState('none');
  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);
  
  const [textStyle, setTextStyle] = useState({
    fontWeight: 'normal',
    fontStyle: 'normal',
    fontFamily: 'font-sans',
    textAlign: 'left' as 'left' | 'center' | 'right',
  });

  const { toast } = useToast();
  const { user, firestore } = useFirebase();
  const router = useRouter();

  /**
   * MEMORY HYGIENE PROTOCOL
   * Ensures generated blob URLs are purged from the device hardware nodes.
   */
  useEffect(() => {
    return () => {
        if (mediaUrl?.startsWith('blob:')) {
            URL.revokeObjectURL(mediaUrl);
        }
    };
  }, [mediaUrl]);

  const handleUpload = (url: string, metadata?: any) => {
    // Purge old node if replacing
    if (mediaUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(mediaUrl);
    }
    setMediaUrl(url);
    if (metadata) setMediaMetadata(metadata);
    toast({ title: "Media Anchored ⚓", description: "Node established on the stage." });
  };

  const isFormValid = useMemo(() => {
    if (activeTab === 'framez') return postContent.trim().length > 0;
    return !!mediaUrl;
  }, [activeTab, postContent, mediaUrl]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return router.push('/login');
    
    if (!isFormValid) {
        toast({ variant: 'destructive', title: "Signal Missing", description: "Please add content or media before broadcasting." });
        return;
    }

    audioManager.vibrate(50);
    setIsUploading(true);

    try {
        const newPost = {
            userId: user.uid,
            userName: user.displayName || "Member",
            userAvatar: user.photoURL || "",
            type: activeTab,
            content: postContent.trim(),
            contentStyle: activeTab === 'framez' ? textStyle : null,
            caption: caption.trim(),
            mediaUrl,
            mediaType: activeTab === 'photo' ? 'image' : activeTab === 'video' ? 'video' : (activeTab === 'document' ? 'file' : null),
            mediaMetadata: mediaMetadata,
            filter: activeFilter,
            createdAt: serverTimestamp(),
            likes: 0,
            views: 0,
            commentsCount: 0,
            status: 'active',
            audience
        };

        const postDoc = await addDocumentNonBlocking(collection(firestore, 'socialPosts'), newPost);
        
        if (audience !== 'private' && user.uid) {
            const followersRef = collection(firestore, 'users', user.uid, 'followers');
            const followersSnap = await getDocs(followersRef);
            
            followersSnap.forEach(fDoc => {
                const followerId = fDoc.id;
                const notifRef = collection(firestore, 'users', followerId, 'notifications');
                setDoc(doc(notifRef), {
                    type: 'social',
                    content: `published a new ${activeTab} transmission. 🌿`,
                    senderId: user.uid,
                    senderName: user.displayName,
                    senderAvatar: user.photoURL,
                    timestamp: serverTimestamp(),
                    read: false,
                    targetId: postDoc?.id,
                    targetType: 'post'
                });
            });
        }

        toast({ title: "Signal Broadcasted! ✨" });
        router.push('/socialize');
    } catch (err) {
        toast({ variant: 'destructive', title: "Broadcast Failed" });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-8 px-4 pb-32 space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <m.div whileTap={{ scale: 0.9 }}>
            <Button variant="ghost" onClick={() => router.back()} className="rounded-full gap-2">
                <ArrowLeft className="h-4 w-4" /> Back
            </Button>
        </m.div>
        <div className="text-center">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter text-primary">Creative Studio</h1>
            <p className="text-muted-foreground font-medium text-[9px] uppercase tracking-widest opacity-60">Broadcast your ecosystem vibe</p>
        </div>
        <m.div whileTap={{ scale: 0.9 }}>
            <Button variant="ghost" size="icon" className="h-10 w-10 text-primary/40" onClick={() => setIsExplainModalOpen(true)}>
                <HelpCircle className="h-6 w-6" />
            </Button>
        </m.div>
      </header>

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setMediaUrl(null); }} className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-6">
            <TabsTrigger value="framez" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                <Type className="h-3.5 w-3.5" /> Framez
            </TabsTrigger>
            <TabsTrigger value="photo" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                <ImageIcon className="h-3.5 w-3.5" /> Photo
            </TabsTrigger>
            <TabsTrigger value="video" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                <Video className="h-3.5 w-3.5" /> Video
            </TabsTrigger>
            <TabsTrigger value="document" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                <FileText className="h-3.5 w-3.5" /> Doc
            </TabsTrigger>
        </TabsList>

        <form onSubmit={handlePublish} className="space-y-8">
          <div className="space-y-6">
            <TabsContent value="framez" className="m-0">
                <m.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }}>
                    <Card className="rounded-[2.5rem] shadow-xl border-none bg-card overflow-hidden">
                        <CardHeader className="bg-primary/5 p-4 flex flex-row items-center gap-2">
                            <Button type="button" variant="ghost" size="sm" className={cn("rounded-lg h-9 px-4 font-black uppercase italic text-[10px]", textStyle.fontWeight === 'bold' && "bg-primary text-white")} onClick={() => setTextStyle(s => ({...s, fontWeight: s.fontWeight === 'bold' ? 'normal' : 'bold'}))}>Bold</Button>
                            <Button type="button" variant="ghost" size="sm" className={cn("rounded-lg h-9 px-4 font-black uppercase italic text-[10px]", textStyle.fontStyle === 'italic' && "bg-primary text-white")} onClick={() => setTextStyle(s => ({...s, fontStyle: s.fontStyle === 'italic' ? 'normal' : 'italic'}))}>Italic</Button>
                        </CardHeader>
                        <CardContent className="p-8">
                            <Textarea 
                                placeholder="Type your strategic vision... 🌿" 
                                value={postContent}
                                onChange={e => setPostContent(e.target.value)}
                                className={cn(
                                    "min-h-[300px] rounded-[1.8rem] bg-muted/10 border-none p-10 text-2xl placeholder:italic focus-visible:ring-1 focus-visible:ring-primary/10 transition-all",
                                    textStyle.fontWeight === 'bold' && "font-bold",
                                    textStyle.fontStyle === 'italic' && "italic"
                                )}
                            />
                        </CardContent>
                    </Card>
                </m.div>
            </TabsContent>

            <TabsContent value="photo" className="m-0 space-y-6">
                <AnimatePresence mode="wait">
                    {!mediaUrl ? (
                        <m.div key="capture" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <MediaCapture onUpload={handleUpload} type="image" className="w-full" />
                        </m.div>
                    ) : (
                        <m.div key="preview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                            <div className="relative aspect-square w-full rounded-[3rem] overflow-hidden shadow-2xl border-4 border-muted/20 group bg-black">
                                <Image src={mediaUrl} alt="Preview" fill sizes="100vw" className="object-contain" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-4">
                                    <ImageEditor 
                                        imageUrl={mediaUrl} 
                                        userId={user?.uid || ''} 
                                        onSave={(url) => setMediaUrl(url)} 
                                        className="h-12 px-8 rounded-full bg-white text-black font-black uppercase italic shadow-xl hover:scale-105 transition-transform"
                                    />
                                    <Button type="button" variant="destructive" onClick={() => setMediaUrl(null)} className="h-12 px-8 rounded-full shadow-xl font-black uppercase italic">
                                        <Trash2 className="h-4 w-4 mr-2" /> Discard
                                    </Button>
                                </div>
                            </div>
                        </m.div>
                    )}
                </AnimatePresence>
            </TabsContent>

            <TabsContent value="video" className="m-0 space-y-6">
                <AnimatePresence mode="wait">
                    {!mediaUrl ? (
                        <m.div key="capture-video" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <MediaCapture onUpload={handleUpload} type="video" className="w-full" />
                        </m.div>
                    ) : (
                        <m.div key="preview-video" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                            <VideoEditor 
                                userId={user?.uid || ''}
                                onSave={(url, filter) => {
                                    setMediaUrl(url);
                                    setActiveFilter(filter);
                                }} 
                            />
                            <div className="flex justify-center">
                                <Button type="button" variant="ghost" onClick={() => setMediaUrl(null)} className="rounded-full gap-2 text-destructive font-black uppercase italic text-[10px]">
                                    <Trash2 className="h-3 w-3" /> Reshoot Transmission
                                </Button>
                            </div>
                        </m.div>
                    )}
                </AnimatePresence>
            </TabsContent>

            <TabsContent value="document" className="m-0 space-y-6">
                {!mediaUrl ? (
                    <div className="animate-in zoom-in-95">
                        <MediaCapture onUpload={handleUpload} type="both" className="w-full" />
                    </div>
                ) : (
                    <m.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-10 rounded-[3rem] bg-indigo-950 text-white border-none flex flex-col items-center justify-center text-center space-y-6 shadow-2xl">
                        <div className="h-20 w-20 rounded-[2rem] bg-white/10 flex items-center justify-center shadow-inner">
                            <FileText className="h-10 w-10 text-indigo-400" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-2xl font-black italic uppercase tracking-tighter">Transmission Node Ready</p>
                            <p className="text-[10px] text-indigo-200 uppercase font-black tracking-widest">{mediaMetadata?.originalName || 'Unlabeled Resource'}</p>
                        </div>
                        <Button type="button" variant="ghost" className="text-indigo-300 hover:bg-white/5 rounded-full" onClick={() => setMediaUrl(null)}>
                            <X className="h-5 w-5 mr-2" /> Discard Resource
                        </Button>
                    </m.div>
                )}
            </TabsContent>

            <div className="grid sm:grid-cols-2 gap-8 pt-8 border-t border-dashed">
                <div className="space-y-3">
                    <div className="flex justify-between px-1">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Archive Caption</Label>
                        <span className="text-[9px] font-bold opacity-30">{caption.length}/280</span>
                    </div>
                    <Input 
                        placeholder="Establish the context for this vibe..." 
                        value={caption} 
                        onChange={e => setCaption(e.target.value.substring(0, 280))} 
                        className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold px-6" 
                    />
                </div>
                <div className="space-y-4">
                    <AudienceSelector value={audience} onChange={setAudience} />
                    <div className="flex items-center gap-2 px-1 opacity-40">
                        <ShieldCheck className="h-4 w-4 text-primary" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Protocol Verified Deployment</span>
                    </div>
                </div>
            </div>

            <m.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                <Button 
                    onClick={handlePublish}
                    disabled={isUploading || !isFormValid}
                    className="w-full h-18 py-8 rounded-[2.5rem] text-2xl font-black uppercase italic tracking-widest shadow-2xl shadow-primary/20 transition-all group"
                >
                    {isUploading ? (
                        <div className="flex items-center gap-3"><Loader2 className="h-6 w-6 animate-spin" /> ARCHIVING SIGNAL...</div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Zap className="h-6 w-6 fill-current group-hover:animate-pulse" />
                            BROADCAST TO ECOSYSTEM
                        </div>
                    )}
                </Button>
            </m.div>
          </div>
        </form>
      </Tabs>
    </div>
  );
}
