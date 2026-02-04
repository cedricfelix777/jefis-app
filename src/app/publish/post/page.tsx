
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

const presetBackgrounds = PlaceHolderImages.filter(img => img.id.startsWith('bg-'));


type Style = {
    fontWeight: 'normal' | 'bold';
    fontStyle: 'normal' | 'italic';
    textDecoration: 'none' | 'underline';
    backgroundColor: string;
    color: string;
    fontFamily: string;
    fontSize: string;
};

const getFileIcon = (fileName?: string) => {
    if (!fileName) return <FileIcon className="h-10 w-10 text-muted-foreground" />;
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
        case 'pdf': return <FileText className="h-10 w-10 text-destructive" />;
        case 'zip':
        case 'rar': return <FileArchive className="h-10 w-10 text-primary" />;
        case 'docx':
        case 'doc': return <FileText className="h-10 w-10 text-blue-500" />;
        case 'xlsx':
        case 'xls':
        case 'csv': return <FileSpreadsheet className="h-10 w-10 text-green-500" />;
        case 'pptx':
        case 'ppt': return <Presentation className="h-10 w-10 text-orange-500" />;
        default: return <FileIcon className="h-10 w-10 text-muted-foreground" />;
    }
}

const formatFileSize = (bytes?: number) => {
    if (bytes === undefined) return '';
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}


export default function PublishPostPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [postContent, setPostContent] = useState('');
  const [caption, setCaption] = useState('');
  
  const [backgroundFile, setBackgroundFile] = useState<MediaFile | null>(null);
  const [presetBackgroundUrl, setPresetBackgroundUrl] = useState<string>('');


  const [contentStyle, setContentStyle] = useState<Style>({ fontWeight: 'normal', fontStyle: 'normal', textDecoration: 'none', backgroundColor: 'transparent', color: 'hsl(var(--foreground))', fontFamily: 'font-1', fontSize: 'normal' });
  const [captionStyle, setCaptionStyle] = useState<Style>({ fontWeight: 'normal', fontStyle: 'normal', textDecoration: 'none', backgroundColor: 'transparent', color: 'hsl(var(--foreground))', fontFamily: 'font-1', fontSize: 'normal' });

  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backgroundFileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();

  const { mediaFile, setMediaFile } = useEditorStore();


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
    if (!mediaFile) {
      getMediaStream({ video: true, audio: false });
    }
    
    return () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }
  }, [mediaFile]);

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
        
        const previewUrl = URL.createObjectURL(blob);
        setMediaFile({ file: blob, previewUrl, type: 'image', name: 'capture.jpg', size: blob.size });
        stopCurrentStream();
    }
};

  const handleStartRecording = async () => {
    setMediaFile(null);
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
        const url = URL.createObjectURL(blob);
        setMediaFile({ file: blob, previewUrl: url, type: 'video', name: 'recording.webm', size: blob.size });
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
    setMediaFile(null);
    if(mediaRecorderRef.current && isRecording){
        mediaRecorderRef.current.stop();
        setIsRecording(false);
    }
  };

  const handleUploadClick = (ref: React.RefObject<HTMLInputElement>) => {
    ref.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            toast({
                variant: "destructive",
                title: "File Too Large",
                description: "Please select a file smaller than 10MB.",
            });
            return;
        }
        const url = URL.createObjectURL(file);
        let type: 'image' | 'video' | 'file' = 'file';
        if (file.type.startsWith('image/')) type = 'image';
        if (file.type.startsWith('video/')) type = 'video';
        
        setMediaFile({ file, previewUrl: url, type, name: file.name, size: file.size });
        stopCurrentStream();
    }
  };
  
  const handleBackgroundFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
        if (!file.type.startsWith('image/')) {
            toast({ variant: "destructive", title: "Invalid File Type", description: "Please select an image file."});
            return;
        }
        const url = URL.createObjectURL(file);
        setBackgroundFile({ file, previewUrl: url, type: 'image' });
        setPresetBackgroundUrl(''); // Clear preset if a custom one is uploaded
    }
  }
  
  const handleSelectPresetBg = (url: string) => {
    setPresetBackgroundUrl(url);
    setBackgroundFile(null); // Clear custom file if a preset is selected
  }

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

    if (!postContent.trim() && !mediaFile && !caption.trim()) {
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
    let mediaMetadata = {};
    let contentBackgroundImageUrl = presetBackgroundUrl;

    try {
        if (backgroundFile) {
            const bgFileExtension = backgroundFile.file.type.split('/')[1];
            const bgStorageRef = ref(storage, `social_posts/${user.uid}/backgrounds/${Date.now()}.${bgFileExtension}`);
            const bgUploadResult = await uploadBytes(bgStorageRef, backgroundFile.file);
            contentBackgroundImageUrl = await getDownloadURL(bgUploadResult.ref);
        }

        if (mediaFile) {
            mediaType = mediaFile.type;
            const fileName = mediaFile.name || 'upload';
            const storageRef = ref(storage, `social_posts/${user.uid}/${Date.now()}-${fileName}`);
            const uploadResult = await uploadBytes(storageRef, mediaFile.file);
            mediaUrl = await getDownloadURL(uploadResult.ref);
            mediaMetadata = {
                name: mediaFile.name,
                size: mediaFile.size,
            };
        }

        const newPost = {
            userId: user.uid,
            userName: user.displayName,
            userAvatar: user.photoURL,
            content: postContent,
            contentStyle,
            contentBackgroundImageUrl: contentBackgroundImageUrl,
            caption,
            captionStyle,
            mediaUrl,
            mediaType,
            mediaMetadata: mediaFile ? { name: mediaFile.name, size: mediaFile.size } : null,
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

        setMediaFile(null); // Clear store after successful post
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

  const hasMedia = !!mediaFile;
  const effectiveBackgroundUrl = backgroundFile?.previewUrl || presetBackgroundUrl;

  const toggleStyle = (styleType: 'content' | 'caption', property: 'fontWeight' | 'fontStyle' | 'textDecoration') => {
      const setStyle = styleType === 'content' ? setContentStyle : setCaptionStyle;
      
      let newValue: 'bold' | 'normal' | 'italic' | 'underline' | 'none';
      setStyle(prev => {
        const currentStyle = prev;
        if (property === 'fontWeight') {
            newValue = currentStyle.fontWeight === 'bold' ? 'normal' : 'bold';
        } else if (property === 'fontStyle') {
            newValue = currentStyle.fontStyle === 'italic' ? 'normal' : 'italic';
        } else {
            newValue = currentStyle.textDecoration === 'underline' ? 'none' : 'underline';
        }
        return {...prev, [property]: newValue };
      });
  }

  const changeStyle = (styleType: 'content' | 'caption', property: 'color' | 'fontFamily' | 'fontSize' | 'backgroundColor', value: string) => {
    const setStyle = styleType === 'content' ? setContentStyle : setCaptionStyle;
    setStyle(prev => ({...prev, [property]: value}));
  }

  const renderStyleControls = (styleType: 'content' | 'caption') => {
    const currentStyle = styleType === 'content' ? contentStyle : captionStyle;

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label className="text-xs">Format</Label>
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
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label className="text-xs">Font Family</Label>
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
                    <Label className="text-xs">Font Size</Label>
                    <Select value={currentStyle.fontSize} onValueChange={(value) => changeStyle(styleType, 'fontSize', value)}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="small">Small</SelectItem>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="big">Big</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Font Color</Label>
              <div className="flex flex-wrap items-center gap-2">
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
              <Label className="text-xs flex items-center"><Highlighter className="h-4 w-4 mr-1" /> Highlight</Label>
              <div className="flex flex-wrap items-center gap-2">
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
              Share a Framez (short text), a photo, a video, or a document with your followers.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-8">
            
            <div className="grid gap-2">
                <Label htmlFor="post-content" className="text-lg font-semibold">1. Write your Framez</Label>
                <p className="text-sm text-muted-foreground">
                    This is the main text of your post. It will be displayed prominently. You can optionally add a background to it.
                </p>
                <div 
                    className="relative aspect-video w-full rounded-lg overflow-hidden flex items-center justify-center p-4 bg-muted bg-cover bg-center"
                    style={{ backgroundImage: effectiveBackgroundUrl ? `url(${effectiveBackgroundUrl})` : 'none' }}
                >
                    <Textarea 
                        id="post-content"
                        placeholder="What's happening? Share your Framez here..." 
                        className={cn(
                            "h-full w-full border-none resize-none focus-visible:ring-0",
                            effectiveBackgroundUrl ? "bg-black/30 text-white placeholder:text-gray-300" : "bg-transparent"
                        )}
                        value={postContent}
                        onChange={(e) => setPostContent(e.target.value)}
                        style={{
                            ...contentStyle,
                            fontFamily: fontFamilies[contentStyle.fontFamily] || 'sans-serif',
                            fontSize: fontSizes[contentStyle.fontSize] || '1rem',
                            textDecoration: contentStyle.textDecoration,
                            backgroundColor: effectiveBackgroundUrl ? 'transparent' : contentStyle.backgroundColor,
                            color: effectiveBackgroundUrl ? '#FFFFFF' : contentStyle.color,
                        } as CSSProperties}
                    />
                </div>
            </div>
            
            <Collapsible>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="w-full justify-start text-sm font-medium gap-2 -ml-2">
                  <ImagePlus className="h-4 w-4"/>
                  2. Add a Background (Optional)
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="space-y-4 pt-4 border-t mt-2">
                <p className="text-sm text-muted-foreground">Make your post stand out by uploading a custom background image.</p>
                <div className="flex items-center gap-4">
                    <Button type="button" variant="outline" onClick={() => handleUploadClick(backgroundFileInputRef)}><Upload className="mr-2"/> Upload Image</Button>
                    <input type="file" ref={backgroundFileInputRef} onChange={handleBackgroundFileChange} className="hidden" accept="image/*" />
                </div>
                {backgroundFile && (
                     <div className="relative aspect-video w-full max-w-xs rounded-md overflow-hidden">
                        <Image src={backgroundFile.previewUrl} alt="Background preview" layout="fill" objectFit="cover" />
                        <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute top-1 right-1 h-6 w-6"
                            onClick={() => setBackgroundFile(null)}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                     </div>
                )}
              </CollapsibleContent>
            </Collapsible>


            <div className="space-y-4">
                <div className="space-y-1">
                    <Label className="text-lg font-semibold">3. Attach Media (Optional)</Label>
                    <p className="text-sm text-muted-foreground">
                        Share a photo, video, or document (PDF, DOCX, etc.). Media appears below your Framez.
                    </p>
                </div>
                
                <div className="grid gap-6">
                    <div className={cn("aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center relative transition-all")}>
                        {mediaFile?.type === 'image' ? (
                            <Image src={mediaFile.previewUrl} alt="Captured preview" layout="fill" objectFit="cover" />
                        ) : mediaFile?.type === 'video' ? (
                            <video src={mediaFile.previewUrl} className="w-full h-full object-cover" controls autoPlay loop playsInline />
                        ): mediaFile?.type === 'file' ? (
                            <div className="flex flex-col items-center gap-2 text-center p-4">
                                {getFileIcon(mediaFile.name)}
                                <p className="font-semibold text-sm truncate max-w-full">{mediaFile.name}</p>
                                <p className="text-xs text-muted-foreground">{formatFileSize(mediaFile.size)}</p>
                            </div>
                        ) : (
                            <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                        )}
                        
                        {!hasMedia && (
                            <div className="absolute flex flex-col items-center text-muted-foreground">
                                <ImageIcon className="h-10 w-10 mb-2"/>
                                <p>Add a photo, video, or file</p>
                            </div>
                        )}
                    </div>

                    { !hasCameraPermission && (
                        <Alert variant="destructive">
                            <AlertTitle>Camera Access Required</AlertTitle>
                            <AlertDescription>
                            Please allow camera access to take photos or record videos.
                            </AlertDescription>
                        </Alert>
                    )}
                    <div className="grid gap-4">
                        {hasMedia ? (
                             <div className="flex items-center gap-4">
                                <Button variant="outline" type="button" onClick={handleRetake}><RefreshCcw className="mr-2 h-4 w-4" /> Replace Media</Button>
                                <Button variant="secondary" type="button" disabled={!mediaFile || mediaFile.type === 'file'} onClick={() => router.push('/publish/post/edit')}>
                                    <Edit className="mr-2 h-4 w-4" /> Edit
                                </Button>
                             </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                                <Button variant="outline" type="button" onClick={handleTakePhoto} disabled={!hasCameraPermission}>
                                    <Camera className="mr-2 h-4 w-4" /> Take Photo
                                </Button>
                                 <p className="text-sm text-muted-foreground sm:row-start-1 sm:col-start-2">Use your camera to snap a picture.</p>
                                
                                {isRecording ? (
                                    <Button onClick={handleStopRecording} type="button" variant="destructive">
                                        <Mic className="mr-2 h-4 w-4 animate-pulse" /> Stop Recording
                                    </Button>
                                ) : (
                                    <Button variant="outline" type="button" onClick={handleStartRecording} disabled={!hasCameraPermission}>
                                        <Video className="mr-2 h-4 w-4" /> Record Video
                                    </Button>
                                )}
                                <p className="text-sm text-muted-foreground">Record a short video clip.</p>
                                
                                <Button variant="outline" type="button" onClick={() => handleUploadClick(fileInputRef)}><Upload className="mr-2 h-4 w-4" /> Upload</Button>
                                <p className="text-sm text-muted-foreground">Choose any file from your device (Max 10MB).</p>
                            </div>
                        )}
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            className="hidden" 
                            accept="image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.csv" 
                        />
                    </div>
                </div>
            </div>

            {hasMedia && (
                <div className="grid gap-2">
                    <Label htmlFor="caption" className="text-lg font-semibold">4. Add a Caption (Optional)</Label>
                    <p className="text-sm text-muted-foreground">
                        Add a description for your photo, video, or file.
                    </p>
                    <Input
                        id="caption"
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
                </div>
            )}

            <Card>
                <CardHeader>
                    <CardTitle className="text-xl font-headline flex items-center gap-2"><Wand2 className="h-5 w-5" /> 5. Styling Tools (Optional)</CardTitle>
                    <CardDescription>Customize the look of your text content and caption.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="content" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="content"><Type className="mr-2" />Content</TabsTrigger>
                            <TabsTrigger value="caption" disabled={!hasMedia}><Pilcrow className="mr-2" />Caption</TabsTrigger>
                        </TabsList>
                        <TabsContent value="content" className="pt-6">
                            {renderStyleControls('content')}
                        </TabsContent>
                        <TabsContent value="caption" className="pt-6">
                            {renderStyleControls('caption')}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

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
