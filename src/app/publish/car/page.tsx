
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
import { ArrowLeft, Loader2, Car, Upload, X, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { checkFileConstraints } from "@/lib/compression";

const BRANDS = ["Toyota", "Honda", "Nissan", "Mercedes-Benz", "BMW", "Audi", "Land Rover", "Suzuki", "Subaru"];
const YEARS = Array.from({ length: 26 }, (_, i) => (2025 - i).toString());
const FEATURES = ["Air Conditioning", "Power Steering", "GPS Navigation", "Leather Seats", "Sunroof", "Rear Camera"];

export default function PublishCarPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<{ file: File; preview: string }[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  
  const { storage, user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    if (mediaFiles.length + files.length > 10) {
      toast({ variant: "destructive", title: "Too many photos", description: "Maximum 10 images allowed." });
      return;
    }

    const newFiles = Array.from(files).map(f => ({
      file: f,
      preview: URL.createObjectURL(f)
    }));
    setMediaFiles(prev => [...prev, ...newFiles]);
  };

  const handleFeatureToggle = (feature: string) => {
    setSelectedFeatures(prev => 
      prev.includes(feature) ? prev.filter(f => f !== feature) : [...prev, feature]
    );
  };

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (mediaFiles.length < 3) return toast({ variant: "destructive", title: "Insufficient Media", description: "Please upload at least 3 photos." });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const imageUrls: string[] = [];
      for (const m of mediaFiles) {
        const storageRef = ref(storage, `listings/cars/${user.uid}/${Date.now()}_${m.file.name}`);
        const res = await uploadBytes(storageRef, m.file);
        const url = await getDownloadURL(res.ref);
        imageUrls.push(url);
      }

      const newListing = {
        userId: user.uid,
        category: "car",
        brand: formData.get("brand"),
        model: formData.get("model"),
        year: formData.get("year"),
        mileage: Number(formData.get("mileage")),
        transmission: formData.get("transmission"),
        condition: formData.get("condition"),
        price: Number(formData.get("price")),
        description: formData.get("description"),
        location: formData.get("location"),
        features: selectedFeatures,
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
      toast({ title: "Car Listed! 🚗", description: "Your vehicle is now visible to buyers." });
      router.push("/");
    } catch (error) {
      toast({ variant: "destructive", title: "Publish Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 pb-24">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <form onSubmit={handlePublish}>
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
          <CardHeader className="bg-primary/5 border-b pb-8 text-center">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center justify-center gap-3">
              <Car className="h-8 w-8 text-primary" />
              List a Vehicle
            </CardTitle>
            <CardDescription>Premium vehicle listings require at least 3 high-quality photos.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {/* Multi-Image Upload */}
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Vehicle Gallery ({mediaFiles.length}/10)</Label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {mediaFiles.map((m, i) => (
                  <div key={i} className="aspect-square relative rounded-2xl overflow-hidden border bg-muted shadow-sm group">
                    <Image src={m.preview} alt="Preview" fill className="object-cover" />
                    <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setMediaFiles(prev => prev.filter((_, idx) => idx !== i))}>
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
                {mediaFiles.length < 10 && (
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center hover:bg-muted/30 transition-colors">
                    <Upload className="h-5 w-5 text-muted-foreground" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mt-1">Add Photo</span>
                  </button>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" multiple />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Brand</Label>
                <Select name="brand" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Brand" /></SelectTrigger>
                  <SelectContent>{BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Model</Label>
                <Input name="model" placeholder="e.g. Land Cruiser" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label>Manufacturing Year</Label>
                <Select name="year" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>{YEARS.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mileage (KM)</Label>
                <Input name="mileage" type="number" placeholder="50000" required className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Transmission</Label>
                <Select name="transmission" defaultValue="Automatic">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Automatic">Automatic</SelectItem>
                    <SelectItem value="Manual">Manual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Price (TZS)</Label>
                <Input name="price" type="number" placeholder="0.00" required className="rounded-2xl h-12 font-bold text-primary" />
              </div>
              <div className="space-y-2">
                <Label>Condition</Label>
                <Select name="condition" defaultValue="Used">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="New">Import / Zero KM</SelectItem>
                    <SelectItem value="Used">Used</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Features</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-muted/20 p-6 rounded-3xl">
                {FEATURES.map(feature => (
                  <div key={feature} className="flex items-center space-x-2">
                    <Checkbox id={feature} onCheckedChange={() => handleFeatureToggle(feature)} />
                    <label htmlFor={feature} className="text-sm font-medium leading-none cursor-pointer">{feature}</label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Detailed Description</Label>
              <Textarea name="description" placeholder="Describe engine state, paint condition, interior etc. (Min 30 chars)" required minLength={30} className="min-h-[120px] rounded-2xl" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Region</Label>
                <Input name="location" placeholder="e.g. Kinondoni, Dar" required className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input name="contact" placeholder="+255..." required className="rounded-2xl h-12" />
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
