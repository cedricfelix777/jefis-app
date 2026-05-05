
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
import { ArrowLeft, Loader2, Shirt, Upload, X } from 'lucide-react';
import Image from 'next/image';
import { checkFileConstraints } from '@/lib/compression';

const ITEM_TYPES = ["Shirt", "Pants", "Dress", "Coat", "Jacket", "T-Shirt", "Skirts", "Suit", "Other"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const MATERIALS = ["Cotton", "Polyester", "Silk", "Wool", "Mixed"];

export default function PublishClothesPage() {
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
      const storageRef = ref(storage, `listings/clothes/${user.uid}/${Date.now()}_${imageFile.file.name}`);
      const res = await uploadBytes(storageRef, imageFile.file);
      const imageUrl = await getDownloadURL(res.ref);

      const newListing = {
        userId: user.uid,
        category: "clothes",
        itemType: formData.get("itemType"),
        brand: formData.get("brand"),
        size: formData.get("size"),
        color: formData.get("color"),
        material: formData.get("material"),
        condition: formData.get("condition"),
        price: Number(formData.get("price")),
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
      toast({ title: "Item Listed! 👕", description: "Your clothing item is now live." });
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
              <Shirt className="h-8 w-8 text-primary" />
              List Clothing
            </CardTitle>
            <CardDescription>Share your style with the community.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div 
              className="aspect-square max-w-[300px] mx-auto rounded-3xl border-4 border-dashed flex flex-col items-center justify-center relative overflow-hidden bg-muted/30 cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {imageFile ? (
                <Image src={imageFile.preview} alt="Preview" fill className="object-cover" />
              ) : (
                <>
                  <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                  <span className="text-sm font-bold text-muted-foreground text-center px-4">Upload Item Photo</span>
                </>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Item Type</Label>
                <Select name="itemType" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{ITEM_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Brand</Label>
                <Input name="brand" placeholder="e.g. Nike, Zara, Local" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
               <div className="space-y-2">
                <Label>Size</Label>
                <Select name="size" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Size" /></SelectTrigger>
                  <SelectContent>{SIZES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Color</Label>
                <Input name="color" placeholder="e.g. Navy Blue" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Material</Label>
                <Select name="material" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Material" /></SelectTrigger>
                  <SelectContent>{MATERIALS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select name="condition" defaultValue="New">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">New</SelectItem>
                    <SelectItem value="Like New">Like New</SelectItem>
                    <SelectItem value="Used">Used</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description (Min 15 chars)</Label>
              <Textarea name="description" placeholder="Mention fit, defects, or origin..." required minLength={15} className="rounded-2xl h-32" />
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
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Post to Marketplace"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
