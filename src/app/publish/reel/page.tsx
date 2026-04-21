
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
import { Camera, RefreshCcw, Upload, Video, Loader2, PlayCircle, AlertTriangle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFirebase } from "@/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { Label } from "@/components/ui/label";
import { checkFileConstraints } from "@/lib/compression";

export default function PublishReelPage() {
  const [mediaFile, setMediaFile] = useState<{file: Blob, previewUrl: string} | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const check = checkFileConstraints(file);
    if (!check.isValid) {
        toast({ variant: 'destructive', title: 'File Blocked', description: check.error });
        return;
    }
    
    setMediaFile({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !mediaFile) return;
    setIsUploading(true);

    const formData = new FormData(e.currentTarget as HTMLFormElement);

    try {
        const ext = mediaFile.file.type.split('/')[1] || 'mp4';
        const storageRef = ref(storage, `reels/${user.uid}/${Date.now()}.${ext}`);
        const result = await uploadBytes(storageRef, mediaFile.file);
        const url = await getDownloadURL(result.ref);

        const newReel = {
            userId: user.uid,
            userName: user.displayName,
            userAvatar: user.photoURL,
            videoUrl: url,
            caption: formData.get("caption"),
            category: formData.get("category") || "leisure",
            createdAt: serverTimestamp(),
            likes: 0,
            commentsCount: 0,
            isEdited: false
        };

        await addDocumentNonBlocking(collection(firestore, 'reels'), newReel);
        toast({ title: "Reel Published!" });
        router.push('/reels');
    } catch (err) {
        toast({ variant: 'destructive', title: "Upload Failed" });
    } finally {
        setIsUploading(false);
    }
  }

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
        <form onSubmit={handlePublish}>
            <Card>
                <CardHeader>
                    <CardTitle>New Reel</CardTitle>
                    <CardDescription>Max 50MB, 1080p suggested.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="aspect-[9/16] bg-black rounded-xl relative overflow-hidden flex items-center justify-center">
                        {mediaFile ? (
                            <video src={mediaFile.previewUrl} className="h-full w-full object-cover" controls />
                        ) : (
                            <PlayCircle className="h-16 w-16 text-muted-foreground opacity-20" />
                        )}
                    </div>
                    
                    <Button type="button" variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
                        <Video className="mr-2" /> Select Optimized Video
                    </Button>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="video/mp4,video/quicktime" />

                    <div className="space-y-2">
                        <Label>Category</Label>
                        <Select name="category" defaultValue="leisure">
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="business">Business</SelectItem>
                                <SelectItem value="leisure">Leisure</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <Textarea name="caption" placeholder="Describe your reel..." />
                </CardContent>
                <CardFooter>
                    <Button type="submit" className="w-full" disabled={isUploading || !mediaFile}>
                        {isUploading ? "Processing..." : "Publish Reel"}
                    </Button>
                </CardFooter>
            </Card>
        </form>
    </div>
  );
}
