'use client';

import { useState, useEffect } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Smartphone, Sparkles, Trash2, MapPin } from "lucide-react";
import { MediaCapture } from '@/components/media-capture';
import { IntegrityWarning } from "@/components/integrity-warning";
import { SafeImage } from "@/components/SafeImage";
import { generateGeohash } from "@/lib/spatial-logic";
import { generateQueryEmbedding } from "@/ai/estel-client";

const BRANDS = ["Apple", "Samsung", "Google", "Tecno", "Xiaomi", "OnePlus", "Infinix", "Oppo", "Huawei"];

/**
 * @fileOverview Hardened Phone Publication Node.
 * Features: Client-side Semantic Embeddings and Geo-Spatial hashing for Static Export compatibility.
 */
export default function PublishPhonePage() {
  const [isUploading, setIsUploading] = useState(false);
  const [price, setPrice] = useState<string>("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [integrityConfirmed, setIntegrityConfirmed] = useState(false);
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  
  const { user, firestore } = useFirebase() || {};
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
            setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        });
    }
  }, []);

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !firestore) return router.push("/login");
    if (!integrityConfirmed) return toast({ variant: "destructive", title: "Integrity Required" });
    if (imageUrls.length === 0) return toast({ variant: "destructive", title: "Missing Media" });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);
    const brand = formData.get("brand") as string;
    const model = formData.get("model") as string;
    const description = formData.get("description") as string;

    try {
      // 1. Generate Semantic Embedding for Vector Search (Client-Side Pulse)
      let embedding: number[] = [];
      try {
          embedding = await generateQueryEmbedding(`${brand} ${model} ${description}`);
      } catch (e) {
          console.warn("AI Sync: Semantic re-indexing deferred.");
      }
      
      // 2. Generate Geo-Spatial Hash
      const geohash = coords ? generateGeohash(coords.lat, coords.lng) : null;

      const newListing = {
        userId: user.uid,
        category: "phone",
        categorySlug: "phone",
        title: `${brand} ${model}`,
        brand,
        model,
        price: Number(price),
        currency: "TZS",
        description,
        images: imageUrls,
        embedding, 
        geohash,   
        location: {
          city: formData.get("city") as string || "Dar es Salaam",
          area: formData.get("area") as string || "General",
          lat: coords?.lat || null,
          lng: coords?.lng || null
        },
        condition: formData.get("condition") || "Used",
        is_negotiable: formData.get("negotiable") === "on",
        postedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        likes: 0,
        status: "available",
        seller: {
          id: user.uid,
          displayName: user.displayName || "Merchant",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          contact: formData.get("contact") as string,
        },
      };

      await addDocumentNonBlocking(collection(firestore, "listings"), newListing);
      toast({ title: "Listing Live! 📱✨", description: "Search coordinates established." });
      router.push("/");
    } catch (error) {
      toast({ variant: "destructive", title: "Publish Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
      <Button variant="ghost" onClick={() => router.back()} className="rounded-full h-12 px-6 gap-2 hover:bg-muted/20">
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <form onSubmit={handlePublish}>
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
          <CardHeader className="bg-primary/5 border-b pb-8 text-center">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center justify-center gap-3">
              <Smartphone className="h-8 w-8 text-primary" />
              Publish Listing
            </CardTitle>
            <CardDescription className="font-bold text-xs uppercase tracking-widest opacity-60">Strategic Search Indexing Active.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            <section className="space-y-6">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Visual Identity</Label>
                <MediaCapture onUpload={(url) => setImageUrls(prev => [...prev, url])} />

                {imageUrls.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 animate-in zoom-in-95">
                        {imageUrls.map((url, i) => (
                            <div key={i} className="aspect-square relative rounded-[1.5rem] overflow-hidden border-2 group bg-muted shadow-sm">
                                <SafeImage src={url} alt="Preview" fill className="object-cover" />
                                <button type="button" onClick={() => setImageUrls(p => p.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="h-3 w-3"/></button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Brand</Label>
                <Select name="brand" required>
                  <SelectTrigger className="rounded-2xl h-12 bg-muted/30 border-none shadow-inner font-bold"><SelectValue placeholder="Brand" /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Model</Label>
                <Input name="model" required className="rounded-2xl h-12 bg-muted/30 border-none shadow-inner font-bold" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Asking Value (TZS)</Label>
                    <Input name="price" type="number" required value={price} onChange={e => setPrice(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl text-primary" />
                </div>
                <div className="space-y-2 flex flex-col justify-end pb-3">
                    <div className="flex items-center space-x-2">
                        <input type="checkbox" name="negotiable" id="negotiable" className="h-4 w-4 accent-primary" />
                        <label htmlFor="negotiable" className="text-[10px] font-black uppercase tracking-widest opacity-60">Price Negotiable</label>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Strategic Description</Label>
                <Textarea name="description" placeholder="Specify state, battery health, accessories..." required className="min-h-[120px] rounded-2xl bg-muted/30 border-none shadow-inner p-4 font-medium italic" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Location / Area</Label>
                    <Input name="area" placeholder="e.g. Kinondoni, Dar" required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Contact Signal</Label>
                    <Input name="contact" placeholder="+255..." required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
                </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
                <MapPin className="h-5 w-5 text-indigo-600" />
                <div className="flex-1">
                    <p className="text-[9px] font-black uppercase text-indigo-600 tracking-widest">Spatial Sync</p>
                    <p className="text-[10px] font-medium text-indigo-900/60">{coords ? `Coordinates Locked: [${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}]` : 'Acquiring GPS Signal...'}</p>
                </div>
            </div>

            <IntegrityWarning checked={integrityConfirmed} onCheckedChange={setIntegrityConfirmed} />
          </CardContent>
          
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-16 rounded-2xl text-xl font-black uppercase italic tracking-widest shadow-xl shadow-primary/20 bg-primary text-white" type="submit" disabled={isUploading || !integrityConfirmed}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-6 w-6" /> Deploy Listing</>}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
