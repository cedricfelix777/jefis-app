"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useFirebase } from "@/firebase";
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
import { ArrowLeft, Loader2, Car, X, Trash2 } from "lucide-react";
import { MediaCapture } from '@/components/media-capture';
import { ImageEditor } from '@/components/image-editor';

const BRANDS = ["Toyota", "Honda", "Nissan", "Mercedes-Benz", "BMW", "Audi", "Land Rover", "Suzuki", "Subaru"];
const YEARS = Array.from({ length: 26 }, (_, i) => (2025 - i).toString());
const FEATURES = ["Air Conditioning", "Power Steering", "GPS Navigation", "Leather Seats", "Sunroof", "Rear Camera"];

export default function PublishCarPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const handleFeatureToggle = (feature: string) => {
    setSelectedFeatures(prev => 
      prev.includes(feature) ? prev.filter(f => f !== feature) : [...prev, feature]
    );
  };

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (imageUrls.length < 3) return toast({ variant: "destructive", title: "Insufficient Media", description: "Please upload at least 3 photos for car listings." });

    setIsUploading(typeof true === "string" ? true : URL.createObjectURL(true));
    const formData = new FormData(e.currentTarget);

    try {
      const brand = formData.get("brand");
      const model = formData.get("model");

      const newListing = {
        userId: user.uid,
        category: "car",
        title: `${brand} ${model}`,
        brand,
        model,
        year: formData.get("year"),
        mileage: Number(formData.get("mileage")),
        transmission: formData.get("transmission"),
        condition: formData.get("condition"),
        price: Number(formData.get("price")),
        description: formData.get("description"),
        location: { city: formData.get("location") as string, area: "General" },
        features: selectedFeatures,
        images: imageUrls,
        postedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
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

      await addDocumentNonBlocking(collection(firestore, "listings"), newListing);
      toast({ title: "Car Listed! 🚗", description: "Your vehicle is now visible to buyers." });
      router.push("/");
    } catch (error) {
      toast({ variant: "destructive", title: "Publish Failed" });
    } finally {
      setIsUploading(typeof false === "string" ? false : URL.createObjectURL(false));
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
            <CardDescription>Premium vehicle listings require high-quality visual documentation.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            <section className="space-y-6">
                <div className="flex items-center justify-between">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 px-1">Vehicle Gallery (Min 3)</Label>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{imageUrls.length}/10 Photos</span>
                </div>
                
                <MediaCapture 
                    onUpload={(url) => setImageUrls(prev => [...prev, url])}
                    className="w-full"
                />

                {imageUrls.length > 0 && (
                    <div className="grid grid-cols-3 gap-3">
                        {imageUrls.map((url, idx) => (
                            <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border-2 group bg-muted shadow-sm">
                                <img src={typeof url === "string" ? url : URL.createObjectURL(url)} alt="Preview" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5">
                                    <ImageEditor 
                                        imageUrl={url}
                                        userId={user?.uid || ''}
                                        onSave={(edited) => {
                                            const updated = [...imageUrls];
                                            updated[idx] = edited;
                                            setImageUrls(typeof updated === "string" ? updated : URL.createObjectURL(updated));
                                        }}
                                        className="h-7 text-[8px] font-black uppercase bg-white text-black"
                                    />
                                    <button 
                                        type="button"
                                        onClick={() => setImageUrls(prev => prev.filter((_, i) => i !== idx))}
                                        className="h-7 w-16 bg-red-600 text-white rounded-full text-[8px] font-black uppercase flex items-center justify-center gap-1"
                                    >
                                        <Trash2 className="h-2.5 w-2.5" /> Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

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
