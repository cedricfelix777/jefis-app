
"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useFirebase } from "@/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Monitor, Upload, X } from "lucide-react";
import Image from "next/image";
import { checkFileConstraints } from "@/lib/compression";

const BRANDS = ["Apple", "Dell", "HP", "Lenovo", "ASUS", "Acer", "MSI", "Microsoft"];
const RAM_OPTIONS = ["4GB", "8GB", "16GB", "32GB", "64GB"];
const STORAGE_OPTIONS = ["256GB SSD", "512GB SSD", "1TB SSD", "2TB SSD", "500GB HDD", "1TB HDD"];

export default function PublishPCPage() {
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
      const storageRef = ref(storage, `listings/pc/${user.uid}/${Date.now()}_${imageFile.file.name}`);
      const uploadResult = await uploadBytes(storageRef, imageFile.file);
      const imageUrl = await getDownloadURL(uploadResult.ref);

      const extras = {
        keyboard: formData.get("keyboard") === "on",
        mouse: formData.get("mouse") === "on",
        charger: formData.get("charger") === "on",
      };

      const newListing = {
        userId: user.uid,
        category: "pc",
        brand: formData.get("brand"),
        processor: formData.get("processor"),
        ram: formData.get("ram"),
        storage: formData.get("storage"),
        condition: formData.get("condition"),
        price: Number(formData.get("price")),
        description: formData.get("description"),
        location: formData.get("location"),
        extras,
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
      toast({ title: "PC Listed!", description: "High-performance tech is now on sale." });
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
          <CardHeader className="bg-primary/5 border-b pb-8">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-3">
              <Monitor className="h-8 w-8 text-primary" />
              Sell PC / Laptop
            </CardTitle>
            <CardDescription>Provide accurate hardware specs to attract developers and pros.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {/* Image */}
            <div 
              className="aspect-video rounded-3xl border-4 border-dashed flex flex-col items-center justify-center relative overflow-hidden bg-muted/30 cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {imageFile ? (
                <Image src={imageFile.preview} alt="Preview" fill className="object-cover" />
              ) : (
                <>
                  <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                  <span className="text-sm font-bold text-muted-foreground">Upload PC Photo</span>
                </>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Brand</Label>
                <Select name="brand" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Brand" /></SelectTrigger>
                  <SelectContent>{BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Processor</Label>
                <Input name="processor" placeholder="e.g. Intel Core i7 / M2 Pro" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label>RAM</Label>
                <Select name="ram" defaultValue="8GB">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>{RAM_OPTIONS.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Storage</Label>
                <Select name="storage" defaultValue="512GB SSD">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>{STORAGE_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select name="condition" defaultValue="Used">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">New</SelectItem>
                    <SelectItem value="Used">Used</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Bundle Inclusions</Label>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center space-x-2">
                  <Checkbox id="keyboard" name="keyboard" />
                  <label htmlFor="keyboard" className="text-sm font-medium">Keyboard</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="mouse" name="mouse" />
                  <label htmlFor="mouse" className="text-sm font-medium">Mouse</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="charger" name="charger" />
                  <label htmlFor="charger" className="text-sm font-medium">Original Charger</label>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description (Min 20 chars)</Label>
              <Textarea name="description" placeholder="Graphics card, screen resolution, port availability..." required minLength={20} className="rounded-2xl h-32" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Asking Price (TZS)</Label>
                <Input name="price" type="number" placeholder="0.00" required className="rounded-2xl h-12 font-bold text-primary" />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input name="location" placeholder="City or Office" required className="rounded-2xl h-12" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Publish PC"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
