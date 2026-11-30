"use client";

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
import { useSocializeStore } from '@/lib/stores/socializeStore';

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
  
  const { upsertPosts } = useSocializeStore();
  const { toast } = useToast();
  const { user, firestore } = useFirebase();
  const router = useRouter();

  const [textStyle, setTextStyle] = useState({
    fontWeight: 'normal',
    fontStyle: 'normal',
    fontFamily: 'font-sans',
    textAlign: 'left' as 'left' | 'center' | 'right',
  });

  useEffect(() => {
    return () => {
        if (mediaUrl?.startsWith('blob:')) {
            URL.revokeObjectURL(mediaUrl);
        }
    };
  }, [mediaUrl]);

  const handleUpload = (url: string, metadata?: any) => {
    if (mediaUrl?.startsWith('blob:')) URL.revokeObjectURL(mediaUrl);
    setMediaUrl(url);
    if (metadata) setMediaMetadata(metadata);
  };

  const isFormValid = useMemo(() => {
    if (activeTab === 'framez') return postContent.trim().length > 0;
    return !!mediaUrl;
  }, [activeTab, postContent, mediaUrl]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return router.push('/login');
    
    if (!isFormValid) return;

    audioManager.vibrate(50);
    setIsUploading(true);

    try {
        const postId = Math.random().toString(36).substring(7);
        const newPost = {
            id: postId,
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
            createdAt: new Date(),
            likes: 0,
            views: 0,
            commentsCount: 0,
            status: 'active',
            audience,
            isOptimistic: true
        };

        // 1. OPTIMISTIC UI INGESTION
        upsertPosts([newPost as any]);

        // 2. BACKEND PERSISTENCE
        const { isOptimistic, id, ...dbData } = newPost;
        const postDoc = await addDocumentNonBlocking(collection(firestore, 'socialPosts'), {
            ...dbData,
            createdAt: serverTimestamp()
        });

        toast({ title: "Signal Broadcasted! ✨" });
        // Route Harmonization
        router.push(`/socialize?postId=${(postDoc as any)?.id || postId}`);
    } catch (err) {
        toast({ variant: 'destructive', title: "Broadcast Failed" });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-8 px-4 pb-32 space-y-8 animate-in fade-in duration-500">
      <header className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()} className="rounded-full gap-2"><ArrowLeft className="h-4 w-4" /> Back</Button>
        <div className="text-center">
            <h1 className="text-3xl font-black italic uppercase tracking-tighter text-primary">Creative Studio</h1>
            <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Establish Ecosystem Signal</p>
        </div>
        <Button variant="ghost" size="icon" className="h-10 w-10 text-primary/40" onClick={() => setIsExplainModalOpen(true)}><HelpCircle className="h-6 w-6" /></Button>
      </header>

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setMediaUrl(null); }} className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-14 p-1 bg-muted/50 rounded-2xl mb-6">
            <TabsTrigger value="framez" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2"><Type className="h-3.5 w-3.5" /> Framez</TabsTrigger>
            <TabsTrigger value="photo" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2"><ImageIcon className="h-3.5 w-3.5" /> Photo</TabsTrigger>
            <TabsTrigger value="video" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2"><Video className="h-3.5 w-3.5" /> Video</TabsTrigger>
            <TabsTrigger value="document" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2"><FileText className="h-3.5 w-3.5" /> Doc</TabsTrigger>
        </TabsList>

        <form onSubmit={handlePublish} className="space-y-8">
            <TabsContent value="framez" className="m-0">
                <Card className="rounded-[2.5rem] shadow-xl border-none bg-card overflow-hidden">
                    <CardHeader className="bg-primary/5 p-4 flex flex-row items-center gap-2">
                        <Button type="button" variant="ghost" size="sm" className={cn("rounded-lg h-9 px-4 font-black uppercase text-[10px]", textStyle.fontWeight === 'bold' && "bg-primary text-white")} onClick={() => setTextStyle(s => ({...s, fontWeight: s.fontWeight === 'bold' ? 'normal' : 'bold'}))}>Bold</Button>
                        <Button type="button" variant="ghost" size="sm" className={cn("rounded-lg h-9 px-4 font-black uppercase text-[10px]", textStyle.fontStyle === 'italic' && "bg-primary text-white")} onClick={() => setTextStyle(s => ({...s, fontStyle: s.fontStyle === 'italic' ? 'normal' : 'italic'}))}>Italic</Button>
                    </CardHeader>
                    <CardContent className="p-8">
                        <Textarea 
                            placeholder="Type your strategic vision... 🌿" 
                            value={postContent}
                            onChange={e => setPostContent(e.target.value)}
                            className={cn(
                                "min-h-[300px] rounded-[1.8rem] bg-muted/10 border-none p-10 text-2xl placeholder:italic transition-all",
                                textStyle.fontWeight === 'bold' && "font-bold",
                                textStyle.fontStyle === 'italic' && "italic"
                            )}
                        />
                    </CardContent>
                </Card>
            </TabsContent>

            <TabsContent value="photo" className="m-0">
                {!mediaUrl ? (
                    <MediaCapture onUpload={handleUpload} type="image" className="w-full" />
                ) : (
                    <div className="relative aspect-square w-full rounded-[3rem] overflow-hidden border-4 border-muted/20 group bg-black">
                        <Image src={mediaUrl} alt="Preview" fill sizes="100vw" className="object-contain" />
                        <Button type="button" variant="destructive" onClick={() => setMediaUrl(null)} className="absolute top-4 right-4 rounded-full h-12 w-12 shadow-xl"><Trash2 className="h-5 w-5" /></Button>
                    </div>
                )}
            </TabsContent>

            <TabsContent value="video" className="m-0">
                {!mediaUrl ? (
                    <MediaCapture onUpload={handleUpload} type="video" className="w-full" />
                ) : (
                    <VideoEditor userId={user?.uid || ''} onSave={(url) => setMediaUrl(url)} />
                )}
            </TabsContent>

            <div className="grid sm:grid-cols-2 gap-8 pt-8 border-t border-dashed">
                <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Caption</Label>
                    <Input placeholder="Establish context..." value={caption} onChange={e => setCaption(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold px-6" />
                </div>
                <AudienceSelector value={audience} onChange={setAudience} />
            </div>

            <Button 
                onClick={handlePublish}
                disabled={isUploading || !isFormValid}
                className="w-full h-18 py-8 rounded-[2.5rem] text-2xl font-black uppercase italic tracking-widest shadow-xl shadow-primary/20 transition-all"
            >
                {isUploading ? <Loader2 className="h-6 w-6 animate-spin mr-3" /> : <Zap className="h-6 w-6 mr-3 fill-current" />}
                {isUploading ? "ARCHIVING SIGNAL..." : "BROADCAST TO ECOSYSTEM"}
            </Button>
        </form>
      </Tabs>
    </div>
  );
}
