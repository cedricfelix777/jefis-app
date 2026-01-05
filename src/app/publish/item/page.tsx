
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
import { Camera, RefreshCcw, Upload, Video, Mic, MapPin, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Image from "next/image";
import { useFirebase } from "@/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { carSubCategories, serviceSubCategories, phoneSubCategories, pcSubCategories, clothesSubCategories, gadgetSubCategories, shoeSubCategories, applianceSubCategories, furnitureSubCategories, hardwareSubCategories } from "@/lib/data";

type LocationState = {
    text: string;
    coordinates: { lat: number; lon: number } | null;
  };

export default function PublishItemPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [mediaBlob, setMediaBlob] = useState<Blob | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [location, setLocation] = useState<LocationState>({ text: '', coordinates: null });
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();


  const getMediaStream = async () => {
    if (streamRef.current) return streamRef.current;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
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

      canvas.toBlob((blob) => {
        if (blob) setMediaBlob(blob);
      }, 'image/png');
      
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
        setMediaBlob(file);
        const url = URL.createObjectURL(file);
        if (file.type.startsWith('image/')) {
            setCapturedImage(url);
            setRecordedVideoUrl(null);
        } else if (file.type.startsWith('video/')) {
            setRecordedVideoUrl(url);
            setCapturedImage(null);
        }
        stopCurrentStream();
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your browser does not support location services.",
      });
      return;
    }
  
    setIsFetchingLocation(true);
    setLocation({ text: "Fetching location...", coordinates: null });
  
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // In a real app, you would use a reverse geocoding API to get a city/region name
        const locationText = `Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`;
        setLocation({ text: locationText, coordinates: { lat: latitude, lon: longitude } });
        setIsFetchingLocation(false);
        toast({
          title: "Location Acquired!",
          description: "Your precise location has been set.",
        });
      },
      (error) => {
        console.error("Geolocation Error:", error);
        setLocation({ text: "", coordinates: null });
        setIsFetchingLocation(false);
        toast({
          variant: "destructive",
          title: "Location Error",
          description: "Could not fetch your location. Please enable location services or enter it manually.",
        });
      }
    );
  };


  const handlePublish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Required",
            description: "Please log in to publish an item."
        });
        router.push('/login');
        return;
    }
    
    setIsUploading(true);
    const formData = new FormData(event.currentTarget);
    let mediaUrl = "";
    let mediaType = "";

    try {
        if (mediaBlob) {
            mediaType = mediaBlob.type.startsWith('video/') ? 'video' : 'image';
            const fileExtension = mediaType === 'video' ? 'webm' : 'png';
            const storageRef = ref(storage, `uploads/${user.uid}/${Date.now()}.${fileExtension}`);
            const uploadResult = await uploadBytes(storageRef, mediaBlob);
            mediaUrl = await getDownloadURL(uploadResult.ref);
        }

        const newListing = {
            userId: user.uid,
            category: formData.get("category") as string,
            subCategory: formData.get("subCategory") as string | undefined,
            brand: formData.get("brand") as string,
            model: formData.get("model") as string,
            price: Number(formData.get("price")),
            storage: formData.get("storage") as string,
            condition: formData.get("condition") as string,
            color: formData.get("color") as string,
            location: location.text || formData.get("location") as string,
            coordinates: location.coordinates,
            contact: formData.get("contact") as string,
            description: formData.get("description") as string,
            mediaUrl: mediaUrl,
            mediaType: mediaType,
            postedAt: serverTimestamp(),
            likes: 0,
        };

        const listingsCollection = collection(firestore, 'phoneListings');
        await addDocumentNonBlocking(listingsCollection, newListing);
        
        toast({
            title: "Listing Published!",
            description: "Your item is now live for everyone to see."
        });

        router.push('/');

    } catch (error) {
        console.error("Error publishing listing:", error);
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: "There was an error publishing your item. Please try again."
        });
    } finally {
        setIsUploading(false);
    }
  };

  const isService = selectedCategory === 'services';
  const isCar = selectedCategory === 'car';
  const isPhysicalProduct = !isService;

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <form onSubmit={handlePublish}>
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
              <Select name="category" required onValueChange={setSelectedCategory}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="car">Cars & Motors</SelectItem>
                  <SelectItem value="pc">PC / Laptop</SelectItem>
                  <SelectItem value="gadget">Gadget / Accessory</SelectItem>
                  <SelectItem value="clothes">Clothes/Fittings</SelectItem>
                  <SelectItem value="shoes">Shoes</SelectItem>
                  <SelectItem value="appliance">Home Appliance</SelectItem>
                  <SelectItem value="furniture">Furniture</SelectItem>
                  <SelectItem value="hardware">Hardware</SelectItem>
                  <SelectItem value="services">Services</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedCategory === 'services' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Service Type</Label>
                <Select name="subCategory" required>
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a service type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(serviceSubCategories).map(([key, value]) => (
                        <SelectItem key={key} value={key}>{value.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {selectedCategory === 'car' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Vehicle Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a vehicle type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(carSubCategories).map((category) => {
                      if (category.query === '') return null;
                      return <SelectItem key={category.query} value={category.query}>{category.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedCategory === 'phone' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Listing Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a listing type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(phoneSubCategories).map(([key, value]) => {
                      if (value.query === '') return null; // Don't show "All Phones"
                      return <SelectItem key={key} value={value.query}>{value.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedCategory === 'pc' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">PC Service Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a service type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(pcSubCategories).map(([key, value]) => {
                      if (value.query === '') return null;
                      return <SelectItem key={key} value={value.query}>{value.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {selectedCategory === 'gadget' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Gadget Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a gadget type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(gadgetSubCategories).map(([key, value]) => {
                      if (value.query === '') return null;
                      return <SelectItem key={key} value={value.query}>{value.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedCategory === 'clothes' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Clothing Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a clothing type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(clothesSubCategories).map(([key, value]) => {
                      if (value.query === '') return null;
                      return <SelectItem key={key} value={value.query}>{value.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {selectedCategory === 'shoes' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Shoe Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a shoe type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(shoeSubCategories).map(([key, value]) => {
                      if (value.query === '') return null;
                      return <SelectItem key={key} value={value.query}>{value.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedCategory === 'appliance' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Appliance Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select an appliance type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(applianceSubCategories).map(([key, value]) => {
                      if (value.query === '') return null;
                      return <SelectItem key={key} value={value.query}>{value.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}

            {selectedCategory === 'furniture' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Furniture Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a furniture type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(furnitureSubCategories).map(([key, value]) => {
                      if (value.query === '') return null;
                      return <SelectItem key={key} value={value.query}>{value.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {selectedCategory === 'hardware' && (
              <div className="grid gap-2">
                <Label htmlFor="subCategory">Hardware Type</Label>
                <Select name="subCategory">
                  <SelectTrigger id="subCategory">
                    <SelectValue placeholder="Select a hardware type (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(hardwareSubCategories).map(([key, value]) => {
                      if (value.query === '') return null;
                      return <SelectItem key={key} value={value.query}>{value.name}</SelectItem>
                    })}
                  </SelectContent>
                </Select>
              </div>
            )}


            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="brand">{isService ? 'Company Name' : 'Brand'}</Label>
                <Input id="brand" name="brand" placeholder={isService ? 'e.g., Acme Inc.' : 'e.g., Samsung'} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="model">{isService ? 'Service Title' : 'Model'}</Label>
                <Input id="model" name="model" placeholder={isService ? 'e.g., Plumbing Services' : 'e.g., Galaxy S23'} required />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="price">Price (TZS)</Label>
                <Input id="price" name="price" type="number" placeholder={isService ? '50000 (per hour, etc.)' : '1800000'} required />
              </div>
               {isPhysicalProduct && (
                 <div className="grid gap-2">
                    <Label htmlFor="storage">{isCar ? 'Model Year' : 'Storage / Capacity / Size'}</Label>
                    <Input id="storage" name="storage" placeholder={isCar ? 'e.g., 2018' : 'e.g., 256GB, 10000mAh, Large'} />
                </div>
               )}
            </div>
            
             {isPhysicalProduct && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label>Condition</Label>
                        <RadioGroup name="condition" defaultValue="used" className="flex items-center gap-4 pt-2">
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
                        <Input id="color" name="color" placeholder="e.g., Phantom Black" />
                    </div>
                </div>
             )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="grid gap-2">
                  <Label htmlFor="location">Your Location</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="location" 
                      name="location" 
                      placeholder="e.g., Dar es Salaam" 
                      required 
                      value={location.text} 
                      onChange={(e) => setLocation({ text: e.target.value, coordinates: null })}
                      disabled={isFetchingLocation}
                    />
                    <Button type="button" variant="outline" size="icon" onClick={handleGetLocation} disabled={isFetchingLocation}>
                      {isFetchingLocation ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
                      <span className="sr-only">Get current location</span>
                    </Button>
                  </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contact">Contact Number</Label>
                <Input id="contact" name="contact" type="tel" placeholder="+255712345678" required />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" placeholder={isService ? "Describe the service you offer..." : "Briefly describe the item's condition, features, etc."} />
            </div>

            <div className="grid gap-4">
              <div>
                <Label>{isService ? 'Service Image / Logo' : 'Item Images & Video'}</Label>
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
                        <Button variant="outline" type="button" onClick={handleRetake}><RefreshCcw className="mr-2 h-4 w-4" /> Retake</Button>
                      ) : (
                        <>
                          <Button variant="outline" type="button" onClick={handleTakePhoto} disabled={!hasCameraPermission || isRecording}>
                            <Camera className="mr-2 h-4 w-4" /> Take Photo
                          </Button>
                          <Button variant="outline" type="button" onClick={handleStartRecording} disabled={!hasCameraPermission || isRecording}>
                                  {isRecording ? (
                                      <><Mic className="mr-2 h-4 w-4 animate-pulse" /> Stop</>
                                  ) : (
                                    <><Video className="mr-2 h-4 w-4" /> Record</>
                                  )}
                          </Button>
                        </>
                      )}
                     <Button variant="outline" type="button" onClick={handleUploadClick}><Upload className="mr-2 h-4 w-4" /> Upload</Button>
                     <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*" />
                  </div>
                  <p className="text-xs text-muted-foreground">You can take a photo, record a video, or upload from your device.</p>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full md:w-auto ml-auto" type="submit" disabled={isUploading || !user}>
              {isUploading ? "Publishing..." : "Publish Listing"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
