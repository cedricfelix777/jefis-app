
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Camera, RefreshCcw, Upload, Video, Trash2, Mic } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Image from "next/image";

export default function PublishPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();

  const getMediaStream = async () => {
    if (streamRef.current) return streamRef.current;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error("Camera API is not available in this browser.");
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Not Supported',
        description: 'Your browser does not support the camera API.',
      });
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      setHasCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      return stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera and microphone permissions in your browser settings to use this app.',
      });
      return null;
    }
  };

  useEffect(() => {
    if (!capturedImage && !recordedVideoUrl) {
      getMediaStream();
    }
    
    return () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }
  }, [capturedImage, recordedVideoUrl]);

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
      setRecordedVideoUrl(null);
      stopCurrentStream();
    }
  };

  const handleStartRecording = async () => {
    setCapturedImage(null);
    const stream = await getMediaStream();
    if (!stream) return;

    setIsRecording(true);
    const recordedChunks: Blob[] = [];
    const mediaRecorder = new MediaRecorder(stream);
    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
            recordedChunks.push(event.data);
        }
    };

    mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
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
    if(mediaRecorderRef.current && isRecording){
        mediaRecorderRef.current.stop();
        setIsRecording(false);
    }
    // The useEffect will handle getting a new stream
  };


  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Publish an Item for Sale</CardTitle>
          <CardDescription>
            Fill in the details below to list your item on Simu Ze2.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          <div className="grid gap-2">
            <Label htmlFor="category">Category</Label>
            <Select>
              <SelectTrigger id="category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="phone">Phone</SelectItem>
                <SelectItem value="laptop">Laptop</SelectItem>
                <SelectItem value="accessory">Accessory</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="brand">Brand (e.g., Samsung)</Label>
              <Input id="brand" placeholder="Samsung" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="model">Model (e.g., Galaxy S23)</Label>
              <Input id="model" placeholder="Galaxy S23" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="price">Price (TZS)</Label>
              <Input id="price" type="number" placeholder="1800000" />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="storage">Storage / Capacity</Label>
                <Input id="storage" placeholder="e.g., 256GB or 10000mAh" />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label>Condition</Label>
              <RadioGroup defaultValue="used" className="flex items-center gap-4 pt-2">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="new" id="r-new" />
                  <Label htmlFor="r-new">New</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="used" id="r-used" />
                  <Label htmlFor="r-used">Used</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="grid gap-2">
                <Label htmlFor="color">Color</Label>
                <Input id="color" placeholder="e.g., Phantom Black" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="grid gap-2">
                <Label htmlFor="location">Your Location</Label>
                <Input id="location" placeholder="Dar es Salaam" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contact">Contact Number</Label>
              <Input id="contact" type="tel" placeholder="+255712345678" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" placeholder="Briefly describe the item's condition, features, etc." />
          </div>

          <div className="grid gap-4">
            <div>
              <Label>Item Images & Video</Label>
              <div className="mt-2 grid gap-4">
                <div className="aspect-video w-full bg-muted rounded-md overflow-hidden flex items-center justify-center relative">
                    {capturedImage ? (
                      <Image src={capturedImage} alt="Captured item" layout="fill" objectFit="cover" />
                    ) : recordedVideoUrl ? (
                      <video src={recordedVideoUrl} className="w-full h-full object-cover" controls autoPlay loop />
                    ) : (
                      <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                    )}
                     <canvas ref={canvasRef} className="hidden"></canvas>
                </div>
                { !hasCameraPermission && (
                  <Alert variant="destructive">
                      <AlertTitle>Camera Access Required</AlertTitle>
                      <AlertDescription>
                        Please allow camera and mic access in your browser to take photos and record video.
                      </AlertDescription>
                  </Alert>
                )}
                <div className="flex items-center flex-wrap gap-4">
                    {capturedImage || recordedVideoUrl ? (
                      <Button variant="outline" onClick={handleRetake}><RefreshCcw className="mr-2 h-4 w-4" /> Retake</Button>
                    ) : (
                      <>
                        <Button variant="outline" onClick={handleTakePhoto} disabled={!hasCameraPermission || isRecording}>
                          <Camera className="mr-2 h-4 w-4" /> Take Photo
                        </Button>
                        {isRecording ? (
                            <Button onClick={handleStopRecording} variant="destructive">
                                <Mic className="mr-2 h-4 w-4 animate-pulse" /> Stop Recording
                            </Button>
                        ) : (
                            <Button variant="outline" onClick={handleStartRecording} disabled={!hasCameraPermission}>
                                <Video className="mr-2 h-4 w-4" /> Take Video
                            </Button>
                        )}
                      </>
                    )}
                    <Button variant="outline"><Upload className="mr-2 h-4 w-4" /> Upload</Button>
                </div>
                <p className="text-xs text-muted-foreground">You can take a photo, record a video, or upload from your device.</p>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full md:w-auto ml-auto">Publish Listing</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
