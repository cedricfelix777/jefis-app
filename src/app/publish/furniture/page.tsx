
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Sofa, Upload, X, Truck } from 'lucide-react';
import Image from 'next/image';

const FURNITURE_TYPES = ["Sofa", "Bed", "Table", "Chair", "Cabinet", "Desk", "Wardrobe", "Other"];
const MATERIALS = ["Wood", "Leather", "Fabric", "Metal", "Glass", "Plastic"];

export default function PublishFurniturePage() {
  const [isUploading, setIsUploading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<{ file: File; preview: string }[]>([]);
  const [delivery, setDelivery] = useState<string>("no");
  
  const { storage, user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newFiles = Array.from(files).map(f => ({ file: f, preview: URL.createObjectURL(f) }));
    setMediaFiles(prev => [...prev, ...newFiles]);
  };

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (mediaFiles.length < 2) return toast({ variant: "destructive", title: "Missing Media", description: "Upload at least 2 photos." });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const imageUrls: string[] = [];
      for (const m of mediaFiles) {
        const storageRef = ref(storage, `listings/furniture/${user.uid}/${Date.now()}_${m.file.name}`);
        const res = await uploadBytes(storageRef, m.file);
        const url = await getDownloadURL(res.ref);
        imageUrls.push(url);
      }

      const newListing = {
        userId: user.uid,
        category: "furniture",
        furnitureType: formData.get("furnitureType"),
        material: formData.get("material"),
        dimensions: formData.get("dimensions"),
        color: formData.get("color"),
        condition: formData.get("condition"),
        price: Number(formData.get("price")),
        deliveryAvailable: delivery === "yes",
        description: formData.get("description"),
        location: formData.get("location"),
        imageUrls,
        postedAt: serverTimestamp(),
        likes: 0,
        status: "available",
        seller: {
          id: user.uid,
          displayName: user.displayName || "Merchant",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          location: formData.get("location") as string,
        }
      };

      await addDocumentNonBlocking(collection(firestore, "phoneListings"), newListing);
      toast({ title: "Furniture Listed! 🛋️", description: "Listing is now visible." });
      router.push("/");
    } catch (error) {
      toast({ variant: "destructive", title: "Publish Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <form onSubmit={handlePublish}>
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
          <CardHeader className="bg-primary/5 border-b pb-8 text-center">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center justify-center gap-3">
              <Sofa className="h-8 w-8 text-primary" />
              List Furniture
            </CardTitle>
            <CardDescription>Sell handcrafted or quality pre-owned furniture.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="space-y-4">
              <Label>Furniture Gallery (At least 2)</Label>
              <div className="grid grid-cols-4 gap-3">
                {mediaFiles.map((m, i) => (
                  <div key={i} className="aspect-square relative rounded-2xl overflow-hidden border group">
                    <Image src={m.preview} alt="Preview" fill className="object-cover" />
                    <button type="button" className="absolute top-1 right-1 h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setMediaFiles(prev => prev.filter((_, idx) => idx !== i))}>
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {mediaFiles.length < 10 && (
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-2xl border-4 border-dashed flex flex-col items-center justify-center hover:bg-muted/30">
                    <Upload className="h-5 w-5 text-muted-foreground" />
                    <span className="text-[10px] font-bold mt-1">Add</span>
                  </button>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" multiple />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Furniture Type</Label>
                <Select name="furnitureType" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{FURNITURE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Material</Label>
                <Select name="material" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Material" /></SelectTrigger>
                  <SelectContent>{MATERIALS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Dimensions</Label>
                <Input name="dimensions" placeholder="e.g. 2m x 1.5m" required className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Color</Label>
                <Input name="color" placeholder="e.g. Oak Brown" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select name="condition" defaultValue="New">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">New / Custom</SelectItem>
                    <SelectItem value="Like New">Like New</SelectItem>
                    <SelectItem value="Used">Used</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Delivery Available?</Label>
                <Select value={delivery} onValueChange={setDelivery}>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No (Pickup Only)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description (Min 20 chars)</Label>
              <Textarea name="description" placeholder="Wood type, seating capacity, comfort level..." required minLength={20} className="rounded-2xl h-32" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Asking Price (TZS)</Label>
                <Input name="price" type="number" placeholder="0.00" required className="rounded-2xl h-12 font-bold text-primary" />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input name="location" placeholder="City or Workshop" required className="rounded-2xl h-12" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Publish Furniture"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
