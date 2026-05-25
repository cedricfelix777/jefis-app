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
  AlertTriangle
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
  
  const [textStyle, setTextStyle] = useState({
    fontWeight: 'normal',
    fontStyle: 'normal',
    fontFamily: 'font-sans',
    textAlign: 'left' as 'left' | 'center' | 'right',
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();
  const { mediaFile, setMediaFile } = useEditorStore();

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const check = checkFileConstraints(file);
    if (!check.isValid) {
        toast({ variant: 'destructive', title: 'Upload Blocked', description: check.error });
        return;
    }

    if (file.type.startsWith('image/')) {
        toast({ title: "Optimizing Image", description: "Converting to high-efficiency WebP." });
        const compressed = await compressImage(file);
        setMediaFile({ file: compressed.blob, previewUrl: compressed.url, type: 'image', name: compressed.name, size: compressed.blob.size });
    } else if (file.type.startsWith('video/')) {
        setMediaFile({ file, previewUrl: URL.createObjectURL(file), type: 'video', name: file.name, size: file.size });
    } else {
        setMediaFile({ file, previewUrl: '', type: 'file', name: file.name, size: file.size });
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !firestore) return router.push('/login');
    
    if (activeTab === 'framez' && !postContent.trim()) {
        return toast({ variant: 'destructive', title: "Empty Post", description: "Please write something for your Framez post." });
    }
    if (activeTab !== 'framez' && !mediaFile) {
        return toast({ variant: 'destructive', title: "Missing Media", description: `Please select a ${activeTab} to publish.` });
    }

    setIsUploading(true);

    try {
        let mediaUrl = "";
        if (mediaFile) {
            const ext = mediaFile.type === 'image' ? 'webp' : mediaFile.name?.split('.').pop() || 'dat';
            const folder = mediaFile.type === 'file' ? 'documents' : 'social_posts';
            const storageRef = ref(storage, `${folder}/${user.uid}/${Date.now()}.${ext}`);
            const result = await uploadBytes(storageRef, mediaFile.file!);
            mediaUrl = await getDownloadURL(result.ref);
        }

        const newPost = {
            userId: user.uid,
            userName: user.displayName || "Merchant",
            userAvatar: user.photoURL || "",
            type: activeTab,
            content: postContent,
            contentStyle: activeTab === 'framez' ? textStyle : null,
            caption,
            mediaUrl,
            mediaType: mediaFile?.type || (activeTab === 'framez' ? "text" : ""),
            mediaMetadata: mediaFile ? { name: mediaFile.name, size: mediaFile.size } : null,
            createdAt: serverTimestamp(),
            likes: 0,
            views: 0,
            isEdited: false,
            audience,
            allowDownload: activeTab === 'document' ? allowDownload : true
        };

        const postDoc = await addDocumentNonBlocking(collection(firestore, 'socialPosts'), newPost);
        
        // Register document in specific collection for optimization tracking
        if (activeTab === 'document' && postDoc) {
             await setDoc(doc(firestore, 'documents', postDoc.id), {
                postId: postDoc.id,
                userId: user.uid,
                originalName: mediaFile?.name,
                status: 'pending_optimization',
                createdAt: serverTimestamp()
             });
        }

        if (audience !== 'private') {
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
        setMediaFile(null);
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

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setMediaFile(null); }} className="w-full">
        <TabsList className="grid w-full grid-cols-4 h-14 p-1 bg-muted/50 rounded-2xl border-none shadow-inner mb-6">
          <TabsTrigger value="framez" className="rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-black uppercase text-[10px] tracking-widest gap-2">
            <Type className="h-3 w-3" /> Writes
          </TabsTrigger>
          <TabsTrigger value="photo" className="rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-black uppercase text-[10px] tracking-widest gap-2">
            <ImageIcon className="h-3 w-3" /> Photos
          </TabsTrigger>
          <TabsTrigger value="video" className="rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-black uppercase text-[10px] tracking-widest gap-2">
            <Video className="h-3 w-3" /> Video
          </TabsTrigger>
          <TabsTrigger value="document" className="rounded-xl data-[state=active]:bg-background data-[state=active]:text-primary font-black uppercase text-[10px] tracking-widest gap-2">
            <FileText className="h-3 w-3" /> Docs
          </TabsTrigger>
        </TabsList>

        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
          <CardHeader className="bg-primary/5 pb-6 border-b">
            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-2">
               {activeTab === 'framez' && <><Zap className="h-5 w-5 text-primary" /> Framez Post</>}
               {activeTab === 'photo' && <><Camera className="h-5 w-5 text-primary" /> Photo Update</>}
               {activeTab === 'video' && <><Video className="h-5 w-5 text-primary" /> Video Highlight</>}
               {activeTab === 'document' && <><FileText className="h-5 w-5 text-primary" /> Resource Share</>}
            </CardTitle>
            <CardDescription className="font-bold text-xs uppercase tracking-widest opacity-60">
              {activeTab === 'framez' ? "Best for articles, updates, and deep writes." : `Optimized ${activeTab} delivery enabled.`}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-8 space-y-8">
            <TabsContent value="framez" className="space-y-4 m-0">
                <div className="flex flex-wrap items-center gap-2 bg-muted/30 p-2 rounded-2xl border border-dashed">
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className={cn("h-10 w-10 rounded-xl", textStyle.fontWeight === 'bold' && "bg-background shadow-sm")} 
                        onClick={() => setTextStyle(s => ({...s, fontWeight: s.fontWeight === 'bold' ? 'normal' : 'bold'}))}
                    >
                        <Bold className="h-4 w-4" />
                    </Button>
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className={cn("h-10 w-10 rounded-xl", textStyle.fontStyle === 'italic' && "bg-background shadow-sm")} 
                        onClick={() => setTextStyle(s => ({...s, fontStyle: s.fontStyle === 'italic' ? 'normal' : 'italic'}))}
                    >
                        <Italic className="h-4 w-4" />
                    </Button>
                    <div className="h-6 w-px bg-border mx-1" />
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className={cn("h-10 w-10 rounded-xl", textStyle.textAlign === 'left' && "bg-background shadow-sm")} 
                        onClick={() => setTextStyle(s => ({...s, textAlign: 'left'}))}
                    >
                        <AlignLeft className="h-4 w-4" />
                    </Button>
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className={cn("h-10 w-10 rounded-xl", textStyle.textAlign === 'center' && "bg-background shadow-sm")} 
                        onClick={() => setTextStyle(s => ({...s, textAlign: 'center'}))}
                    >
                        <AlignCenter className="h-4 w-4" />
                    </Button>
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="icon" 
                        className={cn("h-10 w-10 rounded-xl", textStyle.textAlign === 'right' && "bg-background shadow-sm")} 
                        onClick={() => setTextStyle(s => ({...s, textAlign: 'right'}))}
                    >
                        <AlignRight className="h-4 w-4" />
                    </Button>
                    <div className="h-6 w-px bg-border mx-1" />
                    <Select value={textStyle.fontFamily} onValueChange={(v) => setTextStyle(s => ({...s, fontFamily: v}))}>
                        <SelectTrigger className="w-32 h-10 rounded-xl border-none bg-background/50">
                            <SelectValue placeholder="Font" />
                        </SelectTrigger>
                        <SelectContent>
                            {FONT_FAMILIES.map(f => <SelectItem key={f.value} value={f.value}>{f.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>

                <Textarea 
                    placeholder="Write your article or framez update here..." 
                    value={postContent}
                    onChange={e => setPostContent(e.target.value)}
                    className={cn(
                        "min-h-[250px] rounded-[2rem] bg-muted/20 border-none p-8 text-lg focus-visible:ring-1",
                        textStyle.fontWeight === 'bold' && "font-bold",
                        textStyle.fontStyle === 'italic' && "italic",
                        textStyle.fontFamily,
                        textStyle.textAlign === 'center' && "text-center",
                        textStyle.textAlign === 'right' && "text-right"
                    )}
                />
            </TabsContent>

            <TabsContent value="photo" className="m-0 space-y-6">
                <div 
                  className="aspect-video rounded-[2.5rem] border-4 border-dashed border-muted flex flex-col items-center justify-center relative overflow-hidden bg-muted/20 cursor-pointer group shadow-inner"
                  onClick={() => fileInputRef.current?.click()}
                >
                    {mediaFile?.type === 'image' ? (
                        <>
                            <Image src={mediaFile.previewUrl} alt="Preview" fill className="object-cover" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                                <ImageEditor 
                                    imageUrl={mediaFile.previewUrl}
                                    userId={user?.uid || ''}
                                    onSaveBlob={(blob, url) => {
                                        setMediaFile({
                                            ...mediaFile,
                                            file: blob,
                                            previewUrl: url,
                                            size: blob.size
                                        });
                                    }}
                                    className="h-10 px-6 rounded-full bg-white text-black font-black uppercase tracking-tighter italic"
                                />
                                <Button 
                                    type="button" 
                                    variant="destructive" 
                                    className="h-10 px-6 rounded-full font-black uppercase tracking-tighter italic"
                                    onClick={(e) => { e.stopPropagation(); setMediaFile(null); }}
                                >
                                    <Trash2 className="h-4 w-4 mr-2" /> Remove
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="text-center p-6 space-y-3">
                            <Upload className="h-10 w-10 text-muted-foreground mx-auto group-hover:text-primary transition-colors" />
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Select Photo</p>
                            <p className="text-[10px] text-muted-foreground opacity-60">High-efficiency WebP conversion active</p>
                        </div>
                    )}
                </div>
            </TabsContent>

            <TabsContent value="video" className="m-0 space-y-6">
                <div 
                  className="aspect-video rounded-[2.5rem] border-4 border-dashed border-muted flex flex-col items-center justify-center relative overflow-hidden bg-muted/20 cursor-pointer group shadow-inner"
                  onClick={() => fileInputRef.current?.click()}
                >
                    {mediaFile?.type === 'video' ? (
                        <>
                            <video src={mediaFile.previewUrl} className="h-full w-full object-cover" controls />
                            <div className="absolute top-4 right-4 z-20">
                                <Button 
                                    type="button" 
                                    variant="destructive" 
                                    size="icon" 
                                    className="rounded-full h-8 w-8 shadow-lg"
                                    onClick={(e) => { e.stopPropagation(); setMediaFile(null); }}
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </>
                    ) : (
                        <div className="text-center p-6 space-y-3">
                            <Video className="h-10 w-10 text-muted-foreground mx-auto group-hover:text-primary transition-colors" />
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Select Video Clip</p>
                            <p className="text-[10px] text-muted-foreground opacity-60">Optimized for social playback</p>
                        </div>
                    )}
                </div>
            </TabsContent>

            <TabsContent value="document" className="m-0 space-y-6">
                <div 
                  className="aspect-video rounded-[2.5rem] border-4 border-dashed border-muted flex flex-col items-center justify-center relative overflow-hidden bg-muted/20 cursor-pointer group shadow-inner"
                  onClick={() => fileInputRef.current?.click()}
                >
                    {mediaFile?.type === 'file' ? (
                        <div className="flex flex-col items-center gap-3">
                            <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                                <FileIcon className="h-8 w-8" />
                            </div>
                            <p className="font-bold text-sm truncate max-w-[200px]">{mediaFile.name}</p>
                            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setMediaFile(null); }} className="rounded-full text-destructive">Remove</Button>
                        </div>
                    ) : (
                        <div className="text-center p-6 space-y-3">
                            <FileText className="h-10 w-10 text-muted-foreground mx-auto group-hover:text-primary transition-colors" />
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Attach Document</p>
                            <p className="text-[10px] text-muted-foreground opacity-60">PDF, XLSX, or CSV (Max 50MB)</p>
                        </div>
                    )}
                </div>
                
                {mediaFile?.type === 'file' && (
                    <div className="space-y-4 animate-in slide-in-from-top-2">
                        <div className="bg-primary/5 p-4 rounded-2xl border-2 border-dashed border-primary/20 flex items-start gap-4">
                            <ShieldCheck className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <p className="text-xs font-black uppercase text-primary">Optimization Engine Active</p>
                                <p className="text-[10px] font-bold text-muted-foreground leading-relaxed uppercase">
                                    {mediaFile.name?.endsWith('.pdf') ? 'PDF metadata will be stripped and images compressed (~40–60%).' : 
                                     mediaFile.name?.endsWith('.csv') ? 'Large CSVs will be converted to XLSX for better efficiency.' :
                                     'Unused spreadsheet overhead will be purged and zipped at Level 9.'} 🌿
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border border-dashed">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-bold">Allow Downloads</Label>
                                <p className="text-[10px] text-muted-foreground font-medium">Let other members save this resource.</p>
                            </div>
                            <Switch checked={allowDownload} onCheckedChange={setAllowDownload} />
                        </div>
                    </div>
                )}
            </TabsContent>

            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept={activeTab === 'photo' ? "image/*" : activeTab === 'video' ? "video/*" : ".pdf,.xlsx,.xls,.csv"} 
            />

            <div className="grid sm:grid-cols-2 gap-8 pt-6 border-t">
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Caption / Heading</Label>
                    <Input 
                        placeholder="A short punchy title..." 
                        value={caption}
                        onChange={e => setCaption(e.target.value)}
                        className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"
                    />
                </div>
                <AudienceSelector value={audience} onChange={setAudience} />
            </div>
          </CardContent>

          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Broadcast Now</>}
            </Button>
          </CardFooter>
        </Card>
      </Tabs>
    </div>
  );
}
