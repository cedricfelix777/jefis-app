
"use client";

import { useState, useEffect, useRef } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Smartphone, Zap, Info, Upload, X } from "lucide-react";
import Image from "next/image";
import { checkFileConstraints } from "@/lib/compression";

const BRANDS = ["Apple", "Samsung", "Google", "Tecno", "Xiaomi", "OnePlus", "Infinix", "Oppo", "Huawei"];
const CITIES = ["Dar es Salaam", "Arusha", "Mwanza", "Dodoma", "Zanzibar"];

export default function PublishPhonePage() {
  const [isUploading, setIsUploading] = useState(false);
  const [condition, setCondition] = useState<string>("New");
  const [price, setPrice] = useState<string>("");
  const [marketPrice, setMarketPrice] = useState<string>("");
  const [suggestedPrice, setSuggestedPrice] = useState<number | null>(null);
  const [imageFile, setImageFile] = useState<{ file: File; preview: string } | null>(null);
  
  const { storage, user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Depreciation Calculation
  useEffect(() => {
    const mPrice = parseFloat(marketPrice);
    if (!isNaN(mPrice) && condition !== "New") {
      const factor = condition === "Used" ? 0.7 : 0.85; // 30% off for used, 15% for refurbished
      setSuggestedPrice(Math.round(mPrice * factor));
    } else {
      setSuggestedPrice(null);
    }
  }, [condition, marketPrice]);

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
    if (!imageFile) return toast({ variant: "destructive", title: "Missing Image" });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const storageRef = ref(storage, `listings/phones/${user.uid}/${Date.now()}_${imageFile.file.name}`);
      const uploadResult = await uploadBytes(storageRef, imageFile.file);
      const imageUrl = await getDownloadURL(uploadResult.ref);

      const newListing = {
        userId: user.uid,
        category: "phone",
        brand: formData.get("brand"),
        model: formData.get("model"),
        storage: formData.get("storage"),
        condition: condition,
        price: Number(formData.get("price")),
        description: formData.get("description"),
        location: formData.get("location"),
        contact: formData.get("contact"),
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
      toast({ title: "Listing Live! 📱", description: "Your phone is now on the marketplace." });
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
              <Smartphone className="h-8 w-8 text-primary" />
              Sell Phone
            </CardTitle>
            <CardDescription>List your device with Estel's smart price suggestions.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {/* Image Upload */}
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Primary Photo</Label>
              <div 
                className="aspect-video rounded-3xl border-4 border-dashed flex flex-col items-center justify-center relative overflow-hidden bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                {imageFile ? (
                  <>
                    <Image src={imageFile.preview} alt="Preview" fill className="object-cover" />
                    <Button variant="destructive" size="icon" className="absolute top-2 right-2 rounded-full h-8 w-8" onClick={(e) => { e.stopPropagation(); setImageFile(null); }}>
                      <X className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <>
                    <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                    <span className="text-sm font-bold text-muted-foreground">Tap to upload (Max 5MB)</span>
                  </>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Brand</Label>
                <Select name="brand" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Brand" /></SelectTrigger>
                  <SelectContent>
                    {BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Specific Model</Label>
                <Input name="model" placeholder="e.g. iPhone 15 Pro" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Storage</Label>
                <Select name="storage" defaultValue="128GB">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="128GB">128GB</SelectItem>
                    <SelectItem value="256GB">256GB</SelectItem>
                    <SelectItem value="512GB">512GB</SelectItem>
                    <SelectItem value="1TB">1TB</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select value={condition} onValueChange={setCondition}>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">New / Sealed</SelectItem>
                    <SelectItem value="Used">Used</SelectItem>
                    <SelectItem value="Refurbished">Refurbished</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-primary">
                <Zap className="h-4 w-4 fill-current" />
                <span className="text-xs font-black uppercase tracking-widest">Price Assistant</span>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Market Value (New)</Label>
                  <Input 
                    type="number" 
                    placeholder="Original store price" 
                    value={marketPrice}
                    onChange={(e) => setMarketPrice(e.target.value)}
                    className="rounded-2xl h-12"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Your Asking Price (TZS)</Label>
                  <Input 
                    name="price" 
                    type="number" 
                    placeholder="0.00" 
                    required 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="rounded-2xl h-12 font-bold text-primary" 
                  />
                </div>
              </div>
              
              {suggestedPrice && (
                <div className="bg-primary/5 p-4 rounded-2xl flex items-start gap-3 border border-primary/10 animate-in zoom-in">
                  <Info className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold">Condition: {condition}</p>
                    <p className="text-sm">Based on market trends, a suggested price is <span className="font-black text-primary">TZS {suggestedPrice.toLocaleString()}</span>.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea 
                name="description" 
                placeholder="Explain the battery health, screen state, etc. (Min 20 chars)" 
                required 
                minLength={20}
                className="min-h-[100px] rounded-2xl p-4" 
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Location</Label>
                <Select name="location" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="City" /></SelectTrigger>
                  <SelectContent>
                    {CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>WhatsApp / Contact</Label>
                <Input name="contact" placeholder="+255..." required className="rounded-2xl h-12" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Post Listing"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
