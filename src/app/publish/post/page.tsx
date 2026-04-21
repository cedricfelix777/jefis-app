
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
import { Camera, Image as ImageIcon, Loader2, RefreshCcw, Upload, Video, Mic, Wand2, Bold, Italic, Type, Pilcrow, Underline, Highlighter, Edit, X, File as FileIcon, FileArchive, FileSpreadsheet, FileText, Presentation, Download, ImagePlus } from "lucide-react";
import { useEffect, useRef, useState, CSSProperties } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Image from "next/image";
import { useFirebase } from "@/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useEditorStore, type MediaFile } from "@/lib/store";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { compressImage, checkFileConstraints } from "@/lib/compression";

const fontFamilies: Record<string, string> = {
  'font-1': 'var(--font-body)',
  'font-2': 'var(--font-serif)',
  'font-3': 'var(--font-mono)',
};

const fontSizes: Record<string, string> = {
  'small': '0.75rem',
  'normal': '1rem',
  'big': '1.5rem',
};

export default function PublishPostPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [caption, setCaption] = useState('');
  
  const [contentStyle, setContentStyle] = useState<any>({ fontWeight: 'normal', fontFamily: 'font-1', fontSize: 'normal' });
  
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
    if (check.alert) toast({ title: 'Constraint Alert', description: check.alert });

    if (file.type.startsWith('image/')) {
        toast({ title: "Optimizing...", description: "Converting to high-efficiency WebP." });
        const compressed = await compressImage(file);
        setMediaFile({ file: compressed.blob, previewUrl: compressed.url, type: 'image', name: compressed.name, size: compressed.blob.size });
    } else {
        setMediaFile({ file, previewUrl: URL.createObjectURL(file), type: file.type.startsWith('video/') ? 'video' : 'file', name: file.name, size: file.size });
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsUploading(true);

    let mediaUrl = "";
    try {
        if (mediaFile) {
            const ext = mediaFile.type === 'image' ? 'webp' : mediaFile.name?.split('.').pop() || 'dat';
            const storageRef = ref(storage, `social_posts/${user.uid}/${Date.now()}.${ext}`);
            const result = await uploadBytes(storageRef, mediaFile.file);
            mediaUrl = await getDownloadURL(result.ref);
        }

        const newPost = {
            userId: user.uid,
            userName: user.displayName,
            userAvatar: user.photoURL,
            content: postContent,
            contentStyle,
            caption,
            mediaUrl,
            mediaType: mediaFile?.type || "",
            createdAt: serverTimestamp(),
            likes: 0,
            views: 0,
            isEdited: false
        };

        await addDocumentNonBlocking(collection(firestore, 'socialPosts'), newPost);
        toast({ title: "Post Published!" });
        setMediaFile(null);
        router.push('/socialize');
    } catch (err) {
        console.error(err);
        toast({ variant: 'destructive', title: "Error", description: "Failed to publish post." });
    } finally {
        setIsUploading(true);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <Card>
        <CardHeader>
            <CardTitle>Create Post</CardTitle>
            <CardDescription>Optimized media delivery active (WebP/MP4).</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <Textarea 
                placeholder="Write your Framez..." 
                value={postContent}
                onChange={e => setPostContent(e.target.value)}
                className="min-h-[150px]"
            />
            {mediaFile && (
                <div className="aspect-video relative rounded-lg overflow-hidden bg-muted">
                    {mediaFile.type === 'image' ? (
                        <Image src={mediaFile.previewUrl} alt="Preview" fill className="object-cover" />
                    ) : (
                        <div className="flex items-center justify-center h-full text-sm font-bold">{mediaFile.name}</div>
                    )}
                    <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => setMediaFile(null)}><X className="h-3 w-3"/></Button>
                </div>
            )}
            <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}><ImageIcon className="mr-2"/> Add Optimized Media</Button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*,application/pdf" />
            <Input placeholder="Add a caption..." value={caption} onChange={e => setCaption(e.target.value)} />
        </CardContent>
        <CardFooter>
            <Button className="w-full" onClick={handlePublish} disabled={isUploading}>{isUploading ? "Uploading..." : "Publish"}</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
