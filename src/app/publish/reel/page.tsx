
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
import { Camera, RefreshCcw, Upload, Video, Loader2 } from "lucide-react";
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
import { products } from "@/lib/data";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { mainCategories } from "@/components/category-nav";

type MediaFile = {
    file: Blob;
    previewUrl: string;
}

const businessCategories = mainCategories.filter(c => c.query !== '' && c.query !== 'events');

export default function PublishReelPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [mediaFile, setMediaFile] = useState<MediaFile | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [reelType, setReelType] = useState<'social' | 'business' | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();

  const userProducts = products.filter(p => p.seller.id === user?.uid || p.seller.id === 'seller-1'); 

  useEffect(() => {
    if (typeof window !== 'undefined' && 'mediaDevices' in navigator) {
      navigator.mediaDevices.enumerateDevices()
        .then(devices => {
          const hasCamera = devices.some(device => device.kind === 'videoinput');
          if (!hasCamera) setHasCameraPermission(false);
        })
        .catch(() => setHasCameraPermission(false));
    } else {
      setHasCameraPermission(false);
    }
  }, []);

  const handleStartRecording = async () => {
    setMediaFile(null);
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    if (!stream) return;
    
    if (videoRef.current) {
        videoRef.current.srcObject = stream;
    }

    setIsRecording(true);
    const recordedChunks: Blob[] = [];
    const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordedChunks.push(event.data);
    };

    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setMediaFile({ file: blob, previewUrl: url });
        stream.getTracks().forEach(track => track.stop());
        if (videoRef.current) videoRef.current.srcObject = null;
    };

    mediaRecorder.start();
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        toast({ variant: "destructive", title: "Invalid File", description: "Please select a video file." });
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      setMediaFile({ file, previewUrl });
    }
  };

  const handleRetake = () => {
    setMediaFile(null);
    if(mediaRecorderRef.current && isRecording){
        mediaRecorderRef.current.stop();
        setIsRecording(false);
    }
  };

  const handlePublish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Required", description: "Please log in to publish a reel." });
      router.push('/login');
      return;
    }
    if (!mediaFile) {
      toast({ variant: 'destructive', title: 'No Video', description: 'Please record or upload a video for your reel.' });
      return;
    }
     if (!reelType) {
      toast({ variant: 'destructive', title: 'Reel Type Required', description: 'Please select whether this is a Social or Business reel.' });
      return;
    }
    
    setIsUploading(true);
    const formData = new FormData(event.currentTarget);
    
    try {
      const fileExtension = mediaFile.file.type.split('/')[1];
      const storageRef = ref(storage, `reels/${user.uid}/${Date.now()}.${fileExtension}`);
      const uploadResult = await uploadBytes(storageRef, mediaFile.file);
      const downloadUrl = await getDownloadURL(uploadResult.ref);

      const newReel = {
        userId: user.uid,
        productId: reelType === 'business' ? (formData.get("productId") as string) || null : null,
        caption: formData.get("caption") as string,
        videoUrl: downloadUrl,
        createdAt: serverTimestamp(),
        likes: 0,
        commentsCount: 0,
        type: reelType,
        category: reelType === 'business' ? (formData.get("category") as string) : undefined,
      };

      const reelsCollection = collection(firestore, 'reels');
      await addDocumentNonBlocking(reelsCollection, newReel);
      
      toast({ title: "Reel Published!", description: "Your reel is now live." });
      router.push('/reels');

    } catch (error) {
      console.error("Error publishing reel:", error);
      toast({ variant: "destructive", title: "Upload Failed", description: "There was an error publishing your reel." });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <form onSubmit={handlePublish}>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Publish a Reel</CardTitle>
            <CardDescription>
              Record or upload a short video. Choose a reel type to determine where it appears.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
              <Label>Video</Label>
              <div className="aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center relative">
                {mediaFile ? (
                  <video src={mediaFile.previewUrl} className="w-full h-full object-cover" controls autoPlay loop playsInline />
                ) : (
                  <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                )}
                {!mediaFile && (
                  <div className="absolute flex flex-col items-center text-muted-foreground">
                    <Video className="h-10 w-10 mb-2"/>
                    <p>Record or upload a video</p>
                  </div>
                )}
              </div>
              {!hasCameraPermission && (
                <Alert variant="destructive">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>Please allow camera/mic access to record video.</AlertDescription>
                </Alert>
              )}
              <div className="flex items-center flex-wrap gap-4">
                {mediaFile ? (
                  <Button variant="outline" type="button" onClick={handleRetake}><RefreshCcw className="mr-2 h-4 w-4" /> Retake</Button>
                ) : (
                  <>
                    {isRecording ? (
                      <Button onClick={handleStopRecording} type="button" variant="destructive"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Stop</Button>
                    ) : (
                      <Button variant="outline" type="button" onClick={handleStartRecording} disabled={!hasCameraPermission}><Video className="mr-2 h-4 w-4" /> Record</Button>
                    )}
                  </>
                )}
                <Button variant="outline" type="button" onClick={handleUploadClick}><Upload className="mr-2 h-4 w-4" /> Upload</Button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="video/*" />
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Reel Type</Label>
              <RadioGroup name="type" onValueChange={(value) => setReelType(value as 'social' | 'business')} className="flex items-center gap-4 pt-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="social" id="r-social" />
                  <Label htmlFor="r-social">Social Reel</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="business" id="r-business" />
                  <Label htmlFor="r-business">Business Reel</Label>
                </div>
              </RadioGroup>
            </div>

            {reelType === 'business' && (
              <div className="grid gap-4 p-4 border rounded-lg bg-muted/50">
                 <div className="grid gap-2">
                    <Label htmlFor="category">Business Category</Label>
                    <Select name="category">
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select a business category" />
                      </SelectTrigger>
                      <SelectContent>
                        {businessCategories.map(category => (
                            <SelectItem key={category.query} value={category.query}>{category.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                <div className="grid gap-2">
                    <Label htmlFor="productId">Link to Product (Optional)</Label>
                    <Select name="productId">
                        <SelectTrigger id="productId">
                        <SelectValue placeholder="Select a product to feature" />
                        </SelectTrigger>
                        <SelectContent>
                        {userProducts.length > 0 ? userProducts.map(product => (
                            <SelectItem key={product.id} value={product.id}>{product.brand} {product.model}</SelectItem>
                        )) : (
                            <SelectItem value="none" disabled>You have no products to link.</SelectItem>
                        )}
                        </SelectContent>
                    </Select>
                </div>
              </div>
            )}
            
            <div className="grid gap-2">
              <Label htmlFor="caption">Caption</Label>
              <Textarea id="caption" name="caption" placeholder="Describe your video..." />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full md:w-auto ml-auto" type="submit" disabled={isUploading || !user}>
              {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Publishing...</> : "Publish Reel"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
