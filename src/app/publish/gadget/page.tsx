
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Headphones, Upload, X, Shield } from "lucide-react";
import Image from "next/image";
import { checkFileConstraints } from "@/lib/compression";

const GADGET_TYPES = ["Headphones", "Smartwatch", "Power Bank", "Camera", "Speaker", "Monitor", "Keyboard/Mouse", "Other"];

export default function PublishGadgetPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [imageFile, setImageFile] = useState<{ file: File; preview: string } | null>(null);
  const [hasWarranty, setHasWarranty] = useState<string>("no");
  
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
      const storageRef = ref(storage, `listings/gadgets/${user.uid}/${Date.now()}_${imageFile.file.name}`);
      const uploadResult = await uploadBytes(storageRef, imageFile.file);
      const imageUrl = await getDownloadURL(uploadResult.ref);

      const newListing = {
        userId: user.uid,
        category: "gadget",
        gadgetType: formData.get("gadgetType"),
        brand: formData.get("brand"),
        model: formData.get("model"),
        condition: formData.get("condition"),
        price: Number(formData.get("price")),
        description: formData.get("description"),
        location: formData.get("location"),
        warranty: {
          available: hasWarranty === "yes",
          period: formData.get("warrantyPeriod") || "None",
        },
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
      toast({ title: "Gadget Listed! ✨", description: "Your item is now available for purchase." });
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
              <Headphones className="h-8 w-8 text-primary" />
              List a Gadget
            </CardTitle>
            <CardDescription>Sell small electronics and accessories with warranty details.</CardDescription>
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
                  <span className="text-sm font-bold text-muted-foreground">Upload Gadget Photo</span>
                </>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Gadget Type</Label>
                <Select name="gadgetType" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Type" /></SelectTrigger>
                  <SelectContent>{GADGET_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Brand</Label>
                <Input name="brand" placeholder="e.g. Sony" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Model</Label>
                <Input name="model" placeholder="e.g. WH-1000XM5" required className="rounded-2xl h-12" />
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

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-primary">
                <Shield className="h-4 w-4" />
                <span className="text-xs font-black uppercase tracking-widest">Warranty Protection</span>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label>Is Warranty Available?</Label>
                  <RadioGroup value={hasWarranty} onValueChange={setHasWarranty} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="w-yes" />
                      <Label htmlFor="w-yes" className="font-normal">Yes</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="w-no" />
                      <Label htmlFor="w-no" className="font-normal">No</Label>
                    </div>
                  </RadioGroup>
                </div>
                {hasWarranty === "yes" && (
                  <div className="space-y-2 animate-in slide-in-from-left-2">
                    <Label>Warranty Period</Label>
                    <Input name="warrantyPeriod" placeholder="e.g. 6 Months" className="rounded-2xl h-12" />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description (Min 20 chars)</Label>
              <Textarea name="description" placeholder="Explain the key features, accessories included, and condition details..." required minLength={20} className="rounded-2xl h-32" />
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
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Post Gadget"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
