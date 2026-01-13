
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
import { Camera, Image as ImageIcon, Loader2, RefreshCcw, Upload, Video, Mic, Wand2, Bold, Italic, Type, Pilcrow, Underline, Highlighter, Edit } from "lucide-react";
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

const filters = [
  { name: "None", class: "" },
  { name: "Vintage", class: "sepia-[.6] brightness-110 contrast-75" },
  { name: "Grayscale", class: "grayscale" },
  { name: "Warm", class: "sepia-[.2] contrast-125" },
  { name: "Cool", class: "hue-rotate-[-15deg] saturate-150" },
];

const fontColors = ['#000000', '#FFFFFF', '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#FFC300', '#C70039'];
const highlightColors = ['transparent', 'yellow', 'pink', 'lightblue', 'lightgreen'];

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


type Style = {
    fontWeight: 'normal' | 'bold';
    fontStyle: 'normal' | 'italic';
    textDecoration: 'none' | 'underline';
    backgroundColor: string;
    color: string;
    fontFamily: string;
    fontSize: string;
};

export default function PublishPostPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [caption, setCaption] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  const [contentStyle, setContentStyle] = useState<Style>({ fontWeight: 'normal', fontStyle: 'normal', textDecoration: 'none', backgroundColor: 'transparent', color: 'hsl(var(--foreground))', fontFamily: 'font-1', fontSize: 'normal' });
  const [captionStyle, setCaptionStyle] = useState<Style>({ fontWeight: 'normal', fontStyle: 'normal', textDecoration: 'none', backgroundColor: 'transparent', color: 'hsl(var(--foreground))', fontFamily: 'font-1', fontSize: 'normal' });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();

  const getMediaStream = async ({ video, audio }: { video: boolean, audio: boolean }) => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasCameraPermission(false);
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: video ? { width: { ideal: 1920 }, height: { ideal: 1080 }, facingMode: 'environment' } : false,
        audio 
      });
      streamRef.current = stream;
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return stream;
    } catch (error) {
      console.error("Error accessing media devices:", error);
      setHasCameraPermission(false);
      toast({
        variant: "destructive",
        title: "Media Access Denied",
        description: "Please enable camera/microphone permissions in your browser settings."
      })
      return null;
    }
  };

  useEffect(() => {
    if (!capturedImage && !recordedVideoUrl) {
      getMediaStream({ video: true, audio: false });
    }
    
    return () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }
  }, [capturedImage, recordedVideoUrl]);

  const stopCurrentStream = () => {
    if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
    }
    if (videoRef.current) {
        videoRef.current.srcObject = null;
    }
  }

  const handleTakePhoto = async () => {
    const stream = await getMediaStream({ video: true, audio: false });
    if (!stream) return;

    if (videoRef.current) {
        const videoTrack = stream.getVideoTracks()[0];
        const imageCapture = new ImageCapture(videoTrack);
        const blob = await imageCapture.takePhoto();
        
        const dataUrl = URL.createObjectURL(blob);
        setCapturedImage(dataUrl);
        setMediaBlob(blob);
        setRecordedVideoUrl(null);
        stopCurrentStream();
    }
};

  const handleStartRecording = async () => {
    setCapturedImage(null);
    const stream = await getMediaStream({ video: true, audio: true });
    if (!stream) return;

    setIsRecording(true);
    const recordedChunks: Blob[] = [];
    const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };

    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        setMediaBlob(blob);
        const url = URL.createObjectURL(blob);
        setRecordedVideoUrl(url);
        setIsRecording(false);
        stopCurrentStream();
    };

    mediaRecorder.start();
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setRecordedVideoUrl(null);
    setMediaBlob(null);
    setActiveFilter('');
    if(mediaRecorderRef.current && isRecording){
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
        if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
            toast({
                variant: "destructive",
                title: "Invalid File Type",
                description: "Please select an image or video file."
            });
            return;
        }
        setMediaBlob(file);
        const url = URL.createObjectURL(file);
        if (file.type.startsWith('image/')) {
            setCapturedImage(url);
            setRecordedVideoUrl(null);
        } else {
            setRecordedVideoUrl(url);
            setCapturedImage(null);
        }
        stopCurrentStream();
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

    if (!postContent.trim() && !mediaBlob && !caption.trim()) {
        toast({
            variant: "destructive",
            title: "Empty Post",
            description: "Please write something or add some media."
        });
        return;
    }
    
    setIsUploading(true);
    let mediaUrl = "";
    let mediaType = "";

    try {
        if (mediaBlob) {
            mediaType = mediaBlob.type.startsWith('video/') ? 'video' : 'image';
            const fileExtension = mediaBlob.type.split('/')[1];
            const storageRef = ref(storage, `social-posts/${user.uid}/${Date.now()}.${fileExtension}`);
            const uploadResult = await uploadBytes(storageRef, mediaBlob);
            mediaUrl = await getDownloadURL(uploadResult.ref);
        }

        const newPost = {
            userId: user.uid,
            userName: user.displayName,
            userAvatar: user.photoURL,
            content: postContent,
            contentStyle,
            caption,
            captionStyle,
            mediaUrl: mediaUrl,
            mediaType: mediaType,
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

  const hasMedia = capturedImage || recordedVideoUrl;

  const toggleStyle = (styleType: 'content' | 'caption', property: 'fontWeight' | 'fontStyle' | 'textDecoration') => {
      const setStyle = styleType === 'content' ? setContentStyle : setCaptionStyle;
      const currentStyle = styleType === 'content' ? contentStyle : captionStyle;
      
      let newValue: 'bold' | 'normal' | 'italic' | 'underline' | 'none';
      if (property === 'fontWeight') {
        newValue = currentStyle.fontWeight === 'bold' ? 'normal' : 'bold';
      } else if (property === 'fontStyle') {
        newValue = currentStyle.fontStyle === 'italic' ? 'normal' : 'italic';
      } else {
        newValue = currentStyle.textDecoration === 'underline' ? 'none' : 'underline';
      }

      setStyle(prev => ({...prev, [property]: newValue }));
  }

  const changeStyle = (styleType: 'content' | 'caption', property: 'color' | 'fontFamily' | 'fontSize' | 'backgroundColor', value: string) => {
    const setStyle = styleType === 'content' ? setContentStyle : setCaptionStyle;
    setStyle(prev => ({...prev, [property]: value}));
  }

  const StyleToolbar = ({ styleType, label }: { styleType: 'content' | 'caption', label: string }) => {
    const currentStyle = styleType === 'content' ? contentStyle : captionStyle;
    
    return (
        <div className="p-3 border rounded-lg space-y-4">
             <Label className="text-sm font-medium">{label}</Label>
            <div className="grid grid-cols-2 gap-4">
                 <div className="flex items-center gap-2">
                    <Button type="button" variant={currentStyle.fontWeight === 'bold' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => toggleStyle(styleType, 'fontWeight')}>
                        <Bold className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant={currentStyle.fontStyle === 'italic' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => toggleStyle(styleType, 'fontStyle')}>
                        <Italic className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant={currentStyle.textDecoration === 'underline' ? 'secondary' : 'ghost'} size="icon" className="h-8 w-8" onClick={() => toggleStyle(styleType, 'textDecoration')}>
                        <Underline className="h-4 w-4" />
                    </Button>
                </div>
                <Select value={currentStyle.fontSize} onValueChange={(value) => changeStyle(styleType, 'fontSize', value)}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="small">Small</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="big">Big</SelectItem>
                    </SelectContent>
                </Select>
                 <Select value={currentStyle.fontFamily} onValueChange={(value) => changeStyle(styleType, 'fontFamily', value)}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                        {Object.entries(fontFamilies).map(([key, value]) => (
                            <SelectItem key={key} value={key} style={{fontFamily: value}}>
                                {key.replace('-', ' ')}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
           
            <div className="space-y-2">
              <Label className="text-xs">Font Color</Label>
              <div className="flex flex-wrap items-center gap-1.5">
                  {fontColors.map(color => (
                      <button
                          key={color}
                          type="button"
                          className={cn("h-6 w-6 rounded-full border-2", currentStyle.color === color ? 'border-primary' : 'border-transparent')}
                          style={{ backgroundColor: color }}
                          onClick={() => changeStyle(styleType, 'color', color)}
                      />
                  ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs flex items-center"><Highlighter className="h-4 w-4 mr-2" /> Highlight Color</Label>
              <div className="flex flex-wrap items-center gap-1.5">
                  {highlightColors.map(color => (
                      <button
                          key={color}
                          type="button"
                          className={cn("h-6 w-6 rounded-full border-2", currentStyle.backgroundColor === color ? 'border-primary' : 'border-input')}
                          style={{ backgroundColor: color === 'transparent' ? 'hsl(var(--muted))' : color }}
                          onClick={() => changeStyle(styleType, 'backgroundColor', color)}
                      />
                  ))}
              </div>
            </div>
        </div>
    );
  };


  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <form onSubmit={handlePublish}>
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Create a Post</CardTitle>
            <CardDescription>
              Share a Framez (short text), a photo, or a video with your followers.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
                <Textarea 
                    placeholder="What's happening? Share your Framez here..." 
                    className="h-32"
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    style={{
                        ...contentStyle,
                        fontFamily: fontFamilies[contentStyle.fontFamily] || 'sans-serif',
                        fontSize: fontSizes[contentStyle.fontSize] || '1rem',
                        textDecoration: contentStyle.textDecoration,
                        backgroundColor: contentStyle.backgroundColor,
                    } as CSSProperties}
                />
                <StyleToolbar styleType="content" label="Content Styling"/>
            </div>

            <div className="grid gap-4">
                <div className="mt-2 grid gap-4">
                  <div className={cn("aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center relative transition-all", activeFilter)}>
                      {capturedImage ? (
                        <Image src={capturedImage} alt="Captured preview" layout="fill" objectFit="cover" />
                      ) : recordedVideoUrl ? (
                        <video src={recordedVideoUrl} className="w-full h-full object-cover" controls autoPlay loop playsInline />
                      ): (
                        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                      )}
                       <canvas ref={canvasRef} className="hidden"></canvas>
                        {!hasMedia && (
                            <div className="absolute flex flex-col items-center text-muted-foreground">
                                <ImageIcon className="h-10 w-10 mb-2"/>
                                <p>Add a photo or video to your post</p>
                            </div>
                        )}
                  </div>

                   {hasMedia && (
                    <div className="space-y-4">
                        <div className="grid gap-2">
                          <Input
                              placeholder="Write a caption..."
                              value={caption}
                              onChange={(e) => setCaption(e.target.value)}
                              style={{
                                ...captionStyle,
                                fontFamily: fontFamilies[captionStyle.fontFamily] || 'sans-serif',
                                fontSize: fontSizes[captionStyle.fontSize] || 'small',
                                textDecoration: captionStyle.textDecoration,
                                backgroundColor: captionStyle.backgroundColor,
                              } as CSSProperties}
                          />
                           <StyleToolbar styleType="caption" label="Caption Styling" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2"><Wand2 className="h-4 w-4" /> Filters</p>
                            <div className="flex flex-wrap gap-2">
                                {filters.map(filter => (
                                    <Button
                                        key={filter.name}
                                        type="button"
                                        variant={activeFilter === filter.class ? "default" : "outline"}
                                        size="sm"
                                        onClick={() => setActiveFilter(filter.class)}
                                    >
                                        {filter.name}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    </div>
                   )}

                  { !hasCameraPermission && (
                    <Alert variant="destructive">
                        <AlertTitle>Camera Access Required</AlertTitle>
                        <AlertDescription>
                          Please allow camera access to take photos or record videos.
                        </AlertDescription>
                    </Alert>
                  )}
                  <div className="flex items-center flex-wrap gap-4">
                      {hasMedia ? (
                        <>
                          <Button variant="outline" type="button" onClick={handleRetake}><RefreshCcw className="mr-2 h-4 w-4" /> Retake</Button>
                          <Button variant="secondary" type="button" asChild>
                            <Link href="/publish/post/edit"><Edit className="mr-2 h-4 w-4" /> Edit</Link>
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button variant="outline" type="button" onClick={handleTakePhoto} disabled={!hasCameraPermission}>
                            <Camera className="mr-2 h-4 w-4" /> Take Photo
                          </Button>
                           {isRecording ? (
                              <Button onClick={handleStopRecording} type="button" variant="destructive">
                                  <Mic className="mr-2 h-4 w-4 animate-pulse" /> Stop Recording
                              </Button>
                          ) : (
                              <Button variant="outline" type="button" onClick={handleStartRecording} disabled={!hasCameraPermission}>
                                  <Video className="mr-2 h-4 w-4" /> Record Video
                              </Button>
                          )}
                        </>
                      )}
                     <Button variant="outline" type="button" onClick={handleUploadClick}><Upload className="mr-2 h-4 w-4" /> Upload</Button>
                     <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*" />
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


    