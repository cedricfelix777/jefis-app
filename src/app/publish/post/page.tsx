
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
  Camera, 
  ImageIcon, 
  Loader2, 
  Upload, 
  Video, 
  FileText, 
  Type, 
  Bold, 
  Italic, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  X,
  Palette,
  File as FileIcon,
  Zap,
  Sparkles,
  Trash2,
  ShieldCheck,
  AlertTriangle,
  Download,
  HelpCircle,
  BookOpen,
  Info
} from "lucide-react";
import { useRef, useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useFirebase } from "@/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp, getDocs, query, where, doc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEditorStore } from "@/lib/store";
import { compressImage, checkFileConstraints } from "@/lib/compression";
import { AudienceSelector, type AudienceType } from "@/components/audience-selector";
import { ImageEditor } from "@/components/image-editor";
import { Switch } from "@/components/ui/switch";
import { MediaCapture } from "@/components/media-capture";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const FONT_FAMILIES = [
  { name: 'Sans', value: 'font-sans' },
  { name: 'Serif', value: 'font-serif' },
  { name: 'Mono', value: 'font-mono' },
];

export default function PublishPostPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [caption, setCaption] = useState('');
  const [activeTab, setActiveTab] = useState('framez');
  const [audience, setAudience] = useState<AudienceType>('everyone');
  const [allowDownload, setAllowDownload] = useState(true);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaMetadata, setMediaMetadata] = useState<any>(null);
  const [isExplainModalOpen, setIsExplainModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  
  const [textStyle, setTextStyle] = useState({
    fontWeight: 'normal',
    fontStyle: 'normal',
    fontFamily: 'font-sans',
    textAlign: 'left' as 'left' | 'center' | 'right',
  });

  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();

  const tabPlaceholders = {
    framez: "A Framez is a curated daily post with a high-focus text layout. Perfect for morning engagement, business updates, or strategic news... 🌿",
    photo: "Add up to 10 photos of your new arrivals or lifestyle moments. Tap to reorder. First photo becomes the cover node.",
    video: "Upload a short clip (Max 3 mins). For immersive vertical loops, please use the 'Reels' broadcast channel instead.",
    document: "Share a PDF price list, catalog, or professional terms document (Max 20MB). Verified members can download these assets."
  };

  const handleUpload = (url: string, metadata?: any) => {
    setMediaUrl(url);
    if (metadata) setMediaMetadata(metadata);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return router.push('/login');
    
    if (activeTab === 'framez' && !postContent.trim()) {
        return toast({ variant: 'destructive', title: "Empty Post", description: "Please write something for your Framez post." });
    }
    if (activeTab !== 'framez' && !mediaUrl) {
        return toast({ variant: 'destructive', title: "Missing Media", description: `Please select a ${activeTab} to publish.` });
    }

    setIsUploading(true);

    try {
        const newPost = {
            userId: user.uid,
            userName: user.displayName || "Member",
            userAvatar: user.photoURL || "",
            type: activeTab,
            content: postContent,
            contentStyle: activeTab === 'framez' ? textStyle : null,
            caption,
            mediaUrl,
            mediaType: activeTab === 'photo' ? 'image' : activeTab === 'video' ? 'video' : 'file',
            mediaMetadata: mediaMetadata,
            createdAt: serverTimestamp(),
            likes: 0,
            views: 0,
            isEdited: false,
            audience,
            allowDownload: activeTab === 'document' ? allowDownload : true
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
                    content: `just published a new ${activeTab} post. 🌿`,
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

        toast({ title: "Post Published! ✨" });
        router.push('/socialize');
    } catch (err) {
        console.error(err);
        toast({ variant: 'destructive', title: "Error", description: "Failed to publish post." });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Create Post</h1>
        <p className="text-muted-foreground font-medium text-sm italic">Share your business vibes or community news.</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setMediaUrl(null); }} className="w-full">
        <div className="flex items-center justify-between mb-6 px-1">
            <TabsList className="grid w-[85%] grid-cols-4 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner">
                <TabsTrigger value="framez" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                    <Type className="h-3 w-3" /> Framez
                </TabsTrigger>
                <TabsTrigger value="photo" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                    <ImageIcon className="h-3 w-3" /> Photo
                </TabsTrigger>
                <TabsTrigger value="video" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                    <Video className="h-3 w-3" /> Video
                </TabsTrigger>
                <TabsTrigger value="document" className="rounded-xl font-black uppercase text-[10px] tracking-widest gap-2">
                    <FileText className="h-3 w-3" /> Doc
                </TabsTrigger>
            </TabsList>
            <Button variant="ghost" size="icon" className="h-14 w-14 rounded-2xl text-primary/40 hover:text-primary" onClick={() => setIsExplainModalOpen(true)}>
                <HelpCircle className="h-6 w-6" />
            </Button>
        </div>

        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
          <CardHeader className="bg-primary/5 pb-6 border-b">
            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-2">
               {activeTab === 'framez' && <><Zap className="h-5 w-5 text-primary" /> High-Focus Write</>}
               {activeTab === 'photo' && <><Camera className="h-5 w-5 text-primary" /> Visual Moment</>}
               {activeTab === 'video' && <><Video className="h-5 w-5 text-primary" /> Immersive Loop</>}
               {activeTab === 'document' && <><FileText className="h-5 w-5 text-primary" /> Resource Library</>}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="p-8 space-y-8">
            <TabsContent value="framez" className="space-y-4 m-0">
                <div className="flex flex-wrap items-center gap-2 bg-muted/30 p-2 rounded-2xl border border-dashed">
                    <Button type="button" variant="ghost" size="icon" onClick={() => setTextStyle(s => ({...s, fontWeight: s.fontWeight === 'bold' ? 'normal' : 'bold'}))}>
                        <Bold className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => setTextStyle(s => ({...s, fontStyle: s.fontStyle === 'italic' ? 'normal' : 'italic'}))}>
                        <Italic className="h-4 w-4" />
                    </Button>
                </div>

                <Textarea 
                    placeholder={tabPlaceholders.framez} 
                    value={postContent}
                    onChange={e => setPostContent(e.target.value)}
                    className={cn(
                        "min-h-[250px] rounded-[2rem] bg-muted/20 border-none p-8 text-lg placeholder:italic",
                        textStyle.fontWeight === 'bold' && "font-bold",
                        textStyle.fontStyle === 'italic' && "italic",
                        textStyle.fontFamily
                    )}
                />
            </TabsContent>

            {activeTab !== 'framez' && (
                <div className="space-y-6">
                    <div className="bg-primary/5 p-4 rounded-2xl border border-dashed border-primary/10">
                        <p className="text-xs font-medium italic text-muted-foreground leading-relaxed">{tabPlaceholders[activeTab as keyof typeof tabPlaceholders]}</p>
                    </div>
                    <MediaCapture onUpload={handleUpload} type={activeTab === 'photo' ? 'image' : activeTab === 'video' ? 'video' : 'both'} />
                    {mediaUrl && (
                        <div className="aspect-video relative rounded-[2rem] overflow-hidden border shadow-inner bg-muted">
                            {activeTab === 'video' ? <video src={mediaUrl} className="w-full h-full object-cover" controls /> : <Image src={mediaUrl} alt="Preview" fill className="object-cover" />}
                        </div>
                    )}
                    {activeTab === 'document' && mediaUrl && (
                        <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-dashed border-primary/20">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-black uppercase italic tracking-tighter">Allow Member Downloads</Label>
                                <p className="text-[10px] text-muted-foreground font-medium">Allow other users to save this document.</p>
                            </div>
                            <Switch checked={allowDownload} onCheckedChange={setAllowDownload} />
                        </div>
                    )}
                </div>
            )}

            <div className="grid sm:grid-cols-2 gap-8 pt-6 border-t">
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Caption / Heading</Label>
                    <Input 
                        placeholder="A catchy title for your post..." 
                        value={caption} 
                        onChange={e => setCaption(e.target.value.substring(0, 280))} 
                        className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" 
                    />
                    <div className="flex justify-end px-1">
                        <span className={cn("text-[8px] font-black uppercase tracking-widest", caption.length >= 250 ? "text-red-500" : "text-muted-foreground opacity-40")}>
                            {caption.length}/280
                        </span>
                    </div>
                </div>
                <div className="space-y-3">
                    <AudienceSelector value={audience} onChange={setAudience} />
                    <div className="flex items-center gap-1.5 px-1 opacity-40 cursor-pointer hover:opacity-100 transition-opacity" onClick={() => setIsPrivacyModalOpen(true)}>
                        <ShieldCheck className="h-3 w-3 text-primary" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Privacy Protocol 1.0</span>
                        <HelpCircle className="h-2.5 w-2.5" />
                    </div>
                </div>
            </div>
          </CardContent>

          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Broadcast Now</>}
            </Button>
          </CardFooter>
        </Card>
      </Tabs>

      {/* Framez Explanation Modal */}
      <Dialog open={isExplainModalOpen} onOpenChange={setIsExplainModalOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-card">
            <div className="bg-primary p-6 text-white text-center space-y-2">
                <BookOpen className="mx-auto h-12 w-12 mb-2 animate-pulse" />
                <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none">Framez Posts</DialogTitle>
                <DialogDescription className="text-white/80 font-medium italic">High-Focus Article Format</DialogDescription>
            </div>
            <div className="p-8 space-y-6">
                <p className="text-sm text-muted-foreground leading-relaxed font-medium">
                    Framez are high-performance text posts designed for sharing long-form content, business strategies, and community announcements without requiring media.
                </p>
                <div className="space-y-3">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Strategic Features</h4>
                    <ul className="space-y-2">
                        <li className="flex items-center gap-3 text-xs font-bold">
                            <Zap className="h-4 w-4 text-green-500" />
                            Rich text formatting (Bold, Italic)
                        </li>
                        <li className="flex items-center gap-3 text-xs font-bold">
                            <Zap className="h-4 w-4 text-green-500" />
                            Optimized for low-bandwidth reading
                        </li>
                        <li className="flex items-center gap-3 text-xs font-bold">
                            <Zap className="h-4 w-4 text-green-500" />
                            Priority indexing in the Socialize hub
                        </li>
                    </ul>
                </div>
                <DialogFooter className="pt-4">
                    <Button onClick={() => setIsExplainModalOpen(false)} className="w-full rounded-xl uppercase font-black tracking-widest h-12">Got It</Button>
                </DialogFooter>
            </div>
        </DialogContent>
      </Dialog>

      {/* Privacy Protocol Explanation Modal */}
      <Dialog open={isPrivacyModalOpen} onOpenChange={setIsPrivacyModalOpen}>
        <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-0 overflow-hidden bg-card">
            <div className="bg-indigo-950 p-6 text-white text-center space-y-2">
                <ShieldCheck className="mx-auto h-12 w-12 mb-2 text-primary" />
                <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter leading-none">Privacy Protocol 1.0</DialogTitle>
                <DialogDescription className="text-indigo-200 font-medium italic">Hardened Community Shield</DialogDescription>
            </div>
            <div className="p-8 space-y-6">
                <div className="bg-indigo-50 p-6 rounded-[2rem] flex items-start gap-4">
                    <Info className="h-6 w-6 text-indigo-600 shrink-0 mt-0.5" />
                    <p className="text-xs text-indigo-900 leading-relaxed font-medium">
                        "Privacy Protocol 1.0 ensures your post complies with the Jefis Community Audit. Spam, harmful content, and fraudulent listings are automatically filtered to protect our members."
                    </p>
                </div>
                <div className="space-y-4">
                    <p className="text-sm font-bold uppercase tracking-widest text-primary">Core Safeguards:</p>
                    <ul className="space-y-3">
                        <li className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                            <p className="text-xs font-medium">Encryption at rest and in transit for all media nodes.</p>
                        </li>
                        <li className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                            <p className="text-xs font-medium">Automatic toxicity and scam detection on all text transmissions.</p>
                        </li>
                        <li className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                            <p className="text-xs font-medium">Strict audience controls (Everyone vs Followers vs Private).</p>
                        </li>
                    </ul>
                </div>
                <DialogFooter className="pt-4">
                    <Button onClick={() => setIsPrivacyModalOpen(false)} className="w-full rounded-xl uppercase font-black tracking-widest h-12 bg-indigo-950">Confirm Knowledge</Button>
                </DialogFooter>
            </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CheckCircle2(props: any) {
    return <Zap {...props} />
}
