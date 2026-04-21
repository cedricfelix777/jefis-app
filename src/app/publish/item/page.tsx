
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
import { Camera, RefreshCcw, Upload, Video, Mic, MapPin, Loader2, X } from "lucide-react";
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
import { compressImage, checkFileConstraints } from "@/lib/compression";

type LocationState = {
    text: string;
    coordinates: { lat: number; lon: number } | null;
  };

type MediaFile = {
    file: Blob;
    previewUrl: string;
    type: 'image' | 'video';
    name?: string;
}

export default function PublishItemPage() {
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [location, setLocation] = useState<LocationState>({ text: '', coordinates: null });
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
  const router = useRouter();


  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const currentFilesCount = mediaFiles.length;
    if (files.length + currentFilesCount > 10) {
        toast({ title: "Limit Exceeded", description: `You can only select up to ${10 - currentFilesCount} more files.` });
        return;
    }

    const processedFiles: MediaFile[] = [];
    for (const file of Array.from(files)) {
        const check = checkFileConstraints(file);
        if (!check.isValid) {
            toast({ variant: 'destructive', title: 'File Blocked', description: check.error });
            continue;
        }
        if (check.alert) toast({ title: 'Note', description: check.alert });

        if (file.type.startsWith('image/')) {
            toast({ title: "Compressing...", description: "Optimizing photo for marketplace." });
            const compressed = await compressImage(file);
            processedFiles.push({ file: compressed.blob, previewUrl: compressed.url, type: 'image', name: compressed.name });
        } else {
            processedFiles.push({ file, previewUrl: URL.createObjectURL(file), type: 'video', name: file.name });
        }
    }
    setMediaFiles(prev => [...prev, ...processedFiles]);
  };

  const handlePublish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
        router.push('/login');
        return;
    }
    if(mediaFiles.length === 0) {
        toast({ variant: 'destructive', title: 'No Media', description: 'Please add at least one photo.' });
        return;
    }
    
    setIsUploading(true);
    const formData = new FormData(event.currentTarget);
    const mediaUrls: string[] = [];
    
    try {
        for (const media of mediaFiles) {
            const ext = media.type === 'image' ? 'webp' : media.name?.split('.').pop() || 'mp4';
            const storageRef = ref(storage, `uploads/${user.uid}/${Date.now()}.${ext}`);
            const result = await uploadBytes(storageRef, media.file);
            const url = await getDownloadURL(result.ref);
            mediaUrls.push(url);
        }

        const newListing = {
            userId: user.uid,
            category: formData.get("category"),
            subCategory: formData.get("subCategory"),
            brand: formData.get("brand"),
            model: formData.get("model"),
            price: Number(formData.get("price")),
            storage: formData.get("storage"),
            condition: formData.get("condition"),
            color: formData.get("color"),
            location: location.text || formData.get("location"),
            contact: formData.get("contact"),
            description: formData.get("description"),
            imageUrls: mediaUrls,
            postedAt: serverTimestamp(),
            likes: 0,
        };

        await addDocumentNonBlocking(collection(firestore, 'phoneListings'), newListing);
        toast({ title: "Listing Published!" });
        router.push('/');
    } catch (error) {
        console.error(error);
        toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <form onSubmit={handlePublish}>
        <Card>
          <CardHeader>
            <CardTitle>Publish Item</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select name="category" required onValueChange={setSelectedCategory}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="phone">Phone</SelectItem>
                  <SelectItem value="car">Cars & Motors</SelectItem>
                  <SelectItem value="pc">PC / Laptop</SelectItem>
                  <SelectItem value="appliance">Home Appliance</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Input name="brand" placeholder="Brand" required />
              <Input name="model" placeholder="Model" required />
            </div>

            <div className="grid gap-4">
              <Label>Media</Label>
              <div className="grid grid-cols-4 gap-2">
                {mediaFiles.map((m, i) => (
                    <div key={i} className="aspect-square relative rounded-md overflow-hidden bg-muted">
                        <Image src={m.previewUrl} alt="Preview" fill className="object-cover" />
                    </div>
                ))}
              </div>
              <Button type="button" variant="outline" onClick={() => fileInputRef.current?.click()}>
                 <Upload className="mr-2 h-4 w-4" /> Upload Media
              </Button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple accept="image/*,video/*" />
            </div>

            <Textarea name="description" placeholder="Item description..." />
            <Input name="price" type="number" placeholder="Price (TZS)" required />
            <Input name="contact" placeholder="Contact number" required />
          </CardContent>
          <CardFooter>
            <Button className="w-full" type="submit" disabled={isUploading}>
              {isUploading ? "Publishing..." : "Publish Listing"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
