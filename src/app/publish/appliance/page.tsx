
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
import { ArrowLeft, Loader2, Tv, Upload, Shield } from 'lucide-react';
import Image from 'next/image';
import { checkFileConstraints } from '@/lib/compression';

const APPLIANCE_TYPES = ["Fridge", "Microwave", "Oven", "Washing Machine", "Air Conditioner", "Heater", "TV", "Water Dispenser", "Other"];

export default function PublishAppliancePage() {
  const [isUploading, setIsUploading] = useState(false);
  const [imageFile, setImageFile] = useState<{ file: File; preview: string } | null>(null);
  
  const { storage, user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = checkFileConstraints(file);
    if (!check.isValid) {
      toast({ variant: "destructive", title: "Error", description: check.error });
      return;
    }
    setImageFile({ file, preview: URL.createObjectURL(file) });
  };

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (!imageFile) return toast({ variant: "destructive", title: "Missing Photo" });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const storageRef = ref(storage, `listings/appliances/${user.uid}/${Date.now()}_${imageFile.file.name}`);
      const res = await uploadBytes(storageRef, imageFile.file);
      const imageUrl = await getDownloadURL(res.ref);

      const newListing = {
        userId: user.uid,
        category: "appliance",
        applianceType: formData.get("applianceType"),
        brand: formData.get("brand"),
        capacity: formData.get("capacity"),
        condition: formData.get("condition"),
        price: Number(formData.get("price")),
        energyRating: formData.get("energyRating"),
        warranty: formData.get("warranty"),
        description: formData.get("description"),
        location: formData.get("location"),
        imageUrls: [imageUrl],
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
      toast({ title: "Appliance Listed! 🏠", description: "Your item is now live." });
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
              <Tv className="h-8 w-8 text-primary" />
              List Appliance
            </CardTitle>
            <CardDescription>Upgrade homes by selling your quality appliances.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div 
              className="aspect-video rounded-3xl border-4 border-dashed flex flex-col items-center justify-center relative overflow-hidden bg-muted/30 cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {imageFile ? (
                <Image src={imageFile.preview} alt="Preview" fill className="object-cover" />
              ) : (
                <>
                  <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                  <span className="text-sm font-bold text-muted-foreground">Upload Appliance Photo</span>
                </>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Appliance Type</Label>
                <Select name="applianceType" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{APPLIANCE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Brand</Label>
                <Input name="brand" placeholder="e.g. LG, Samsung, Hisense" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Capacity / Size</Label>
                <Input name="capacity" placeholder="e.g. 200L or 55 inch" required className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Energy Rating</Label>
                <Select name="energyRating" defaultValue="3">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {[1,2,3,4,5].map(v => <SelectItem key={v} value={v.toString()}>{v} Star{v > 1 ? 's' : ''}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Warranty</Label>
                <Input name="warranty" placeholder="e.g. 1 Year Official" className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select name="condition" defaultValue="New">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">New</SelectItem>
                    <SelectItem value="Used">Used</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea name="description" placeholder="Power requirements, defects, features..." required className="rounded-2xl h-32" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Price (TZS)</Label>
                <Input name="price" type="number" placeholder="0.00" required className="rounded-2xl h-12 font-bold text-primary" />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input name="location" placeholder="City or Region" required className="rounded-2xl h-12" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Post Appliance"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
