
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
import { Camera, Image as ImageIcon, Loader2, RefreshCcw, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Image from "next/image";
import { useFirebase } from "@/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function PublishPostPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [postContent, setPostContent] = useState('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();


  const getMediaStream = async () => {
    if (streamRef.current) return streamRef.current;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasCameraPermission(false);
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream;
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return stream;
    } catch (error) {
      setHasCameraPermission(false);
      return null;
    }
  };

  useEffect(() => {
    if (!capturedImage) {
      getMediaStream();
    }
    
    return () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }
  }, [capturedImage]);

  const stopCurrentStream = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
     if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
  }

  const handleTakePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
      const dataUrl = canvas.toDataURL('image/png');
      setCapturedImage(dataUrl);

      canvas.toBlob((blob) => {
        if (blob) setMediaBlob(blob);
      }, 'image/png');
      
      stopCurrentStream();
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setMediaBlob(null);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
        setMediaBlob(file);
        const url = URL.createObjectURL(file);
        setCapturedImage(url);
        stopCurrentStream();
    } else {
        toast({
            variant: "destructive",
            title: "Invalid File Type",
            description: "Please select an image file."
        })
    }
  };

  const handlePublish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Required",
            description: "Please log in to create a post."
        });
        router.push('/login');
        return;
    }

    if (!postContent.trim() && !mediaBlob) {
        toast({
            variant: "destructive",
            title: "Empty Post",
            description: "Please write something or add an image."
        });
        return;
    }
    
    setIsUploading(true);
    let imageUrl = "";

    try {
        if (mediaBlob) {
            const fileExtension = 'png';
            const storageRef = ref(storage, `social-posts/${user.uid}/${Date.now()}.${fileExtension}`);
            const uploadResult = await uploadBytes(storageRef, mediaBlob);
            imageUrl = await getDownloadURL(uploadResult.ref);
        }

        const newPost = {
            userId: user.uid,
            userName: user.displayName,
            userAvatar: user.photoURL,
            content: postContent,
            imageUrl: imageUrl,
            createdAt: serverTimestamp(),
            likes: 0,
            views: 0,
            comments: [],
        };

        const postsCollection = collection(firestore, 'socialPosts');
        await addDocumentNonBlocking(postsCollection, newPost);
        
        toast({
            title: "Post Published!",
            description: "Your post is now live on the Socialize feed."
        });

        router.push('/socialize');

    } catch (error) {
        console.error("Error publishing post:", error);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: "There was an error publishing your post. Please try again."
        });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <form onSubmit={handlePublish}>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Create a Social Post</CardTitle>
            <CardDescription>
              Share what's on your mind or post a photo for your followers.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
                <Textarea 
                    placeholder="What's happening?" 
                    className="h-32 text-lg"
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                />
            </div>

            <div className="grid gap-4">
              <div>
                <div className="mt-2 grid gap-4">
                  <div className="aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center relative">
                      {capturedImage ? (
                        <Image src={capturedImage} alt="Captured preview" layout="fill" objectFit="cover" />
                      ) : (
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                      )}
                       <canvas ref={canvasRef} className="hidden"></canvas>
                        {!capturedImage && (
                            <div className="absolute flex flex-col items-center text-muted-foreground">
                                <ImageIcon className="h-10 w-10 mb-2"/>
                                <p>Add a photo to your post</p>
                            </div>
                        )}
                  </div>
                  { !hasCameraPermission && (
                    <Alert variant="destructive">
                        <AlertTitle>Camera Access Required</AlertTitle>
                        <AlertDescription>
                          Please allow camera access to take a photo.
                        </AlertDescription>
                    </Alert>
                  )}
                  <div className="flex items-center flex-wrap gap-4">
                      {capturedImage ? (
                        <Button variant="outline" type="button" onClick={handleRetake}><RefreshCcw className="mr-2 h-4 w-4" /> Retake Photo</Button>
                      ) : (
                          <Button variant="outline" type="button" onClick={handleTakePhoto} disabled={!hasCameraPermission}>
                            <Camera className="mr-2 h-4 w-4" /> Take Photo
                          </Button>
                      )}
                     <Button variant="outline" type="button" onClick={handleUploadClick}><Upload className="mr-2 h-4 w-4" /> Upload from Device</Button>
                     <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full md:w-auto ml-auto" type="submit" disabled={isUploading || !user}>
              {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Publishing...</> : "Publish Post"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
