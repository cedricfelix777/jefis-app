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
  Edit,
  ArrowLeft
} from "lucide-react";
import { useState, useEffect } from "react";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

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

  const handleUpload = (url: string, metadata?: any) => {
    setMediaUrl(url);
    if (metadata) setMediaMetadata(metadata);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return router.push('/login');
    
    if (activeTab === 'framez' && !postContent.trim()) {
        toast({ variant: 'destructive', title: "Archive Empty", description: "Please record your strategy for this Framez." });
        return;
    }
    if (activeTab !== 'framez' && !mediaUrl) {
        toast({ variant: 'destructive', title: "Signal Missing", description: `Please capture or select a ${activeTab} node.` });
        return;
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
            filter: activeFilter,
            createdAt: serverTimestamp(),
            likes: 0,
            views: 0,
            isEdited: false,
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
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.back()} className="rounded-full gap-2">
            <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <div className="text-center">
            <h1 className="text-4xl font-black italic uppercase tracking-tighter text-primary">Creative Studio</h1>
            <p className="text-muted-foreground font-medium text-[10px] uppercase tracking-widest">Share your vibes or business news.</p>
        </div>
        <Button variant="ghost" size="icon" className="h-10 w-10 text-primary/40" onClick={() => setIsExplainModalOpen(true)}>
            <HelpCircle className="h-6 w-6" />
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setMediaUrl(null); }} className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-8">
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

        <form onSubmit={handlePublish} className="space-y-8">
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
            <CardHeader className="bg-primary text-white p-10 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12"><Sparkles className="h-32 w-32" /></div>
              <CardTitle className="text-3xl font-black italic uppercase tracking-tighter relative z-10">
                {activeTab === 'framez' && 'High-Focus Write'}
                {activeTab === 'photo' && 'Visual Identity'}
                {activeTab === 'video' && 'Immersive Loop'}
                {activeTab === 'document' && 'Resource Vault'}
              </CardTitle>
            </CardHeader>
            
            <CardContent className="p-8 space-y-10">
              <TabsContent value="framez" className="space-y-6 m-0">
                  <div className="flex items-center gap-2 bg-muted/30 p-2 rounded-2xl border-2 border-dashed border-primary/20">
                      <Button type="button" variant="ghost" size="icon" className={cn("rounded-xl", textStyle.fontWeight === 'bold' && "bg-primary text-white")} onClick={() => setTextStyle(s => ({...s, fontWeight: s.fontWeight === 'bold' ? 'normal' : 'bold'}))}>
                          <Bold className="h-4 w-4" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon" className={cn("rounded-xl", textStyle.fontStyle === 'italic' && "bg-primary text-white")} onClick={() => setTextStyle(s => ({...s, fontStyle: s.fontStyle === 'italic' ? 'normal' : 'italic'}))}>
                          <Italic className="h-4 w-4" />
                      </Button>
                  </div>
                  <Textarea 
                      placeholder="Establish your vision here... 🌿" 
                      value={postContent}
                      onChange={e => setPostContent(e.target.value)}
                      className={cn(
                          "min-h-[250px] rounded-[2rem] bg-muted/20 border-none p-10 text-2xl placeholder:italic focus-visible:ring-2 focus-visible:ring-primary/20 transition-all",
                          textStyle.fontWeight === 'bold' && "font-bold",
                          textStyle.fontStyle === 'italic' && "italic",
                          textStyle.fontFamily
                      )}
                  />
              </TabsContent>

              <TabsContent value="photo" className="space-y-8 m-0">
                  {!mediaUrl ? (
                    <div className="animate-in zoom-in-95">
                        <MediaCapture onUpload={handleUpload} type="image" />
                    </div>
                  ) : (
                    <div className="space-y-6 animate-in slide-in-from-bottom-4">
                        <div className="relative aspect-video w-full rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-muted/20 group">
                            <Image src={mediaUrl} alt="Preview" fill className="object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                                <ImageEditor 
                                    imageUrl={mediaUrl} 
                                    userId={user?.uid || ''} 
                                    onSave={(url) => setMediaUrl(url)} 
                                    className="h-12 px-8 rounded-full bg-white text-black font-black uppercase italic shadow-xl"
                                />
                                <Button type="button" variant="destructive" onClick={() => setMediaUrl(null)} className="h-12 w-12 rounded-full shadow-xl">
                                    <Trash2 className="h-5 w-5" />
                                </Button>
                            </div>
                        </div>
                    </div>
                  )}
              </TabsContent>

              <TabsContent value="video" className="space-y-8 m-0">
                  {!mediaUrl ? (
                    <MediaCapture onUpload={handleUpload} type="video" />
                  ) : (
                    <div className="space-y-8 animate-in slide-in-from-bottom-4">
                        <VideoEditor 
                            userId={user?.uid || ''}
                            onSave={(url, filter) => {
                                setMediaUrl(url);
                                setActiveFilter(filter);
                            }} 
                        />
                        <Button type="button" variant="outline" onClick={() => setMediaUrl(null)} className="w-full h-12 rounded-xl border-dashed border-2">
                           <Trash2 className="h-4 w-4 mr-2" /> Discard & Re-record
                        </Button>
                    </div>
                  )}
              </TabsContent>

              <TabsContent value="document" className="space-y-8 m-0">
                  <div className="bg-primary/5 p-6 rounded-[2rem] border-2 border-dashed border-primary/20 text-center">
                      <p className="text-sm font-black italic uppercase tracking-tighter text-primary leading-relaxed">"Share PDF price lists, professional proposals, or catalogs (Max 20MB)."</p>
                  </div>
                  <MediaCapture onUpload={handleUpload} type="both" />
                  {mediaUrl && (
                      <div className="p-8 rounded-[2rem] bg-muted/30 border flex items-center justify-between shadow-inner">
                          <div className="flex items-center gap-4">
                              <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-sm"><FileText className="h-7 w-7" /></div>
                              <div>
                                  <p className="font-black italic uppercase tracking-tighter text-lg leading-none">Transmission Node Ready</p>
                                  <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mt-1">Resource Archive v1.0</p>
                              </div>
                          </div>
                          <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full" onClick={() => setMediaUrl(null)}><X /></Button>
                      </div>
                  )}
              </TabsContent>

              <div className="grid sm:grid-cols-2 gap-10 pt-8 border-t border-dashed">
                  <div className="space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Archive Caption</Label>
                      <Input 
                          placeholder="Tell the ecosystem about this moment..." 
                          value={caption} 
                          onChange={e => setCaption(e.target.value.substring(0, 280))} 
                          className="h-14 rounded-2xl bg-muted/40 border-none shadow-inner font-bold px-6 focus-visible:ring-1 focus-visible:ring-primary/20" 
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
            </CardContent>

            <CardFooter className="p-10 bg-muted/10 border-t">
              <Button className="w-full h-18 py-8 rounded-[2rem] text-2xl font-black italic uppercase tracking-widest shadow-2xl shadow-primary/20 group relative overflow-hidden transition-all active:scale-[0.98]" type="submit" disabled={isUploading}>
                {isUploading ? (
                    <div className="flex items-center gap-3"><Loader2 className="h-6 w-6 animate-spin" /> ARCHIVING...</div>
                ) : (
                    <div className="flex items-center gap-3">
                        <Zap className="h-6 w-6 fill-current group-hover:animate-pulse" />
                        BROADCAST SIGNAL
                    </div>
                )}
              </Button>
            </CardFooter>
          </Card>
        </form>
      </Tabs>

      <Dialog open={isExplainModalOpen} onOpenChange={setIsExplainModalOpen}>
          <DialogContent className="rounded-[3rem] border-none shadow-2xl bg-card max-w-md">
              <div className="bg-primary p-8 text-white text-center">
                  <BookOpen className="mx-auto h-12 w-12 mb-2" />
                  <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Creation Logic</DialogTitle>
              </div>
              <div className="p-8 space-y-6">
                  <p className="text-sm font-medium italic text-muted-foreground leading-relaxed">
                      "Each format is a specific communication node optimized for the Jefis Ecosystem."
                  </p>
                  <ul className="space-y-4">
                      <li className="flex gap-4">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0"><Type className="h-5 w-5"/></div>
                          <div><p className="font-bold">Framez</p><p className="text-[10px] opacity-60">High-focus textual strategy and news.</p></div>
                      </li>
                      <li className="flex gap-4">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0"><ImageIcon className="h-5 w-5"/></div>
                          <div><p className="font-bold">Visuals</p><p className="text-[10px] opacity-60">Lifestyle photography and immersive clips.</p></div>
                      </li>
                  </ul>
              </div>
          </DialogContent>
      </Dialog>
    </div>
  );
}
